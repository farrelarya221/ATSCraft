"use client";

import * as React from "react";
import { useReactToPrint } from "react-to-print";
import { Eye, FileEdit, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { EditorPanel } from "@/components/editor/editor-panel";
import { EditorNavbar } from "@/components/layout/editor-navbar";
import {
  ATSScoreChecklist,
  ATSScoreDialog,
} from "@/components/modals/ats-score-dialog";
import { UploadCVDialog } from "@/components/modals/upload-cv-dialog";
import { CVDocument } from "@/components/preview/cv-document";
import { PreviewPanel } from "@/components/preview/preview-panel";
import { evaluateATSScore } from "@/lib/ats-scorer";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";
import type { ATSCheckId, ParsedCVResult, SectionId } from "@/types/cv";

type MobileTab = "edit" | "preview" | "ats";

export default function HomePage() {
  const cv = useCVStore((s) => s.cv);
  const originalScore = useCVStore((s) => s.originalScore);
  const openQuickFix = useCVStore((s) => s.openQuickFix);
  const setActiveSection = useCVStore((s) => s.setActiveSection);
  const setPreviewMode = useCVStore((s) => s.setPreviewMode);
  const applyImportedCV = useCVStore((s) => s.applyImportedCV);

  const [atsModalOpen, setAtsModalOpen] = React.useState(false);
  const [uploadModalOpen, setUploadModalOpen] = React.useState(false);
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("edit");

  const printRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    void useCVStore.persist.rehydrate();
  }, []);

  const atsResult = React.useMemo(() => evaluateATSScore(cv), [cv]);

  const handlePrintPDF = useReactToPrint({
    contentRef: printRef,
    documentTitle: () => {
      const slug = (cv.personalInfo.fullName || "CV-ATSCraft")
        .trim()
        .replace(/\s+/g, "_");
      return `${slug}_CV_ATS`;
    },
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 0 !important;
      }
      @media print {
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .cv-paper {
          width: 210mm !important;
          min-height: auto !important;
          padding: 0 14mm !important;
          margin: 0 !important;
          position: static !important;
          transform: none !important;
          pointer-events: auto !important;
          box-shadow: none !important;
          border: none !important;
          border-radius: 0 !important;
          box-decoration-break: slice !important;
          -webkit-box-decoration-break: slice !important;
        }
        a,
        a[href] {
          pointer-events: auto !important;
          position: static !important;
          transform: none !important;
          display: inline !important;
          cursor: pointer !important;
        }
      }
    `,
    onPrintError: () => {
      toast.error("Gagal membuka dialog cetak PDF browser.");
    },
  });

  const handleHelpFix = (
    checkId: ATSCheckId,
    section: SectionId | "personalInfo"
  ) => {
    openQuickFix(checkId, section);
    setMobileTab("edit");
  };

  const handleApplyParsedCV = (result: ParsedCVResult) => {
    applyImportedCV(result.parsed, result.originalFilePreviews);
    const mergedForCheck = {
      ...cv,
      personalInfo: {
        fullName: result.parsed.personalInfo?.fullName ?? "",
        headline: result.parsed.personalInfo?.headline ?? "",
        email: result.parsed.personalInfo?.email ?? "",
        phone: result.parsed.personalInfo?.phone ?? "",
        location: result.parsed.personalInfo?.location ?? "",
        linkedinUrl: result.parsed.personalInfo?.linkedinUrl ?? "",
        githubUrl: result.parsed.personalInfo?.githubUrl ?? "",
        portfolioUrl: result.parsed.personalInfo?.portfolioUrl ?? "",
      },
      summary: result.parsed.summary ?? "",
      experience: result.parsed.experience ?? [],
      organization: result.parsed.organization ?? [],
      projects: result.parsed.projects ?? [],
      education: result.parsed.education ?? [],
      skills: result.parsed.skills ?? [],
      certifications: result.parsed.certifications ?? [],
      hiddenSections: [],
    };
    const nextAts = evaluateATSScore(mergedForCheck);
    const firstFailing = nextAts.checks.find((c) => !c.passed);

    toast.success(
      `CV diterapkan & snapshot asli disimpan (Skor: ${nextAts.score}/100)`,
      {
        description: firstFailing
          ? `Prioritas perbaikan: ${firstFailing.label}`
          : "Struktur CV lengkap. Buka mode Before vs After untuk membandingkan.",
        action: {
          label: "Before vs After",
          onClick: () => setPreviewMode("compare"),
        },
      }
    );

    if (firstFailing) {
      setActiveSection(firstFailing.targetSection);
    }
    setAtsModalOpen(true);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Zona A — Calm Top Bar (48px) */}
      <EditorNavbar
        atsResult={atsResult}
        onOpenATSModal={() => setAtsModalOpen(true)}
        onOpenUploadModal={() => setUploadModalOpen(true)}
        onDownloadPDF={() => handlePrintPDF()}
      />

      {/* Desktop 3-Zone Studio Workspace (lg+) */}
      <main className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        {/* Zona B — Focused Section Nav + Active Section Canvas */}
        <section
          aria-label="Panel Editor CV"
          className="w-[46%] lg:w-[460px] xl:w-[590px] 2xl:w-[640px] shrink-0 h-full min-h-0 border-r border-border bg-editor-bg overflow-hidden flex flex-col"
        >
          <EditorPanel onOpenUploadModal={() => setUploadModalOpen(true)} />
        </section>

        {/* Zona C — Archival Paper Desk */}
        <section
          aria-label="Meja Preview Kertas A4"
          className="flex-1 min-w-0 h-full min-h-0 overflow-hidden flex flex-col"
        >
          <PreviewPanel onOpenUploadModal={() => setUploadModalOpen(true)} />
        </section>
      </main>

      {/* Mobile & Tablet Workspace (< 1024px) with Clean Bottom Tab Bar */}
      <main className="lg:hidden flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {mobileTab === "edit" && (
            <EditorPanel onOpenUploadModal={() => setUploadModalOpen(true)} />
          )}
          {mobileTab === "preview" && (
            <PreviewPanel onOpenUploadModal={() => setUploadModalOpen(true)} />
          )}
          {mobileTab === "ats" && (
            <div className="flex-1 overflow-y-auto p-4 bg-editor-bg">
              <ATSScoreChecklist
                atsResult={atsResult}
                originalScore={originalScore}
                onHelpFix={handleHelpFix}
              />
            </div>
          )}
        </div>

        <nav
          aria-label="Navigasi mobile"
          className="no-print h-13 shrink-0 border-t border-border bg-editor-bg grid grid-cols-3"
        >
          <button
            type="button"
            onClick={() => setMobileTab("edit")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              mobileTab === "edit"
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            <FileEdit className="size-4" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab("preview")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              mobileTab === "preview"
                ? "text-foreground"
                : "text-muted-foreground"
            )}
          >
            <Eye className="size-4" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab("ats")}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer",
              mobileTab === "ats" ? "text-foreground" : "text-muted-foreground"
            )}
          >
            <ShieldCheck className="size-4" />
            <span className="font-mono tabular-nums">
              Skor ATS ({atsResult.score})
            </span>
          </button>
        </nav>
      </main>

      {/* Offscreen unscaled A4 target dedicated to vector PDF export via react-to-print */}
      <div
        className="fixed -left-[10000px] top-0"
        aria-hidden="true"
      >
        <CVDocument ref={printRef} cv={cv} />
      </div>

      {/* Modals */}
      <ATSScoreDialog
        open={atsModalOpen}
        onOpenChange={setAtsModalOpen}
        atsResult={atsResult}
        originalScore={originalScore}
        onHelpFix={handleHelpFix}
      />

      <UploadCVDialog
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        onApplyParsed={handleApplyParsedCV}
      />
    </div>
  );
}
