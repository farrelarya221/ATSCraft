"use client";

import * as React from "react";
import {
  AlertCircle,
  ChevronDown,
  FileJson,
  FileText,
  FileUp,
  Loader2,
  Moon,
  Printer,
  RotateCcw,
  Sun,
  Upload,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { exportCVToDocx } from "@/lib/docx-exporter";
import { cn, parseCVJsonImport } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";
import type { ATSScoreResult } from "@/types/cv";

interface EditorNavbarProps {
  atsResult: ATSScoreResult;
  onOpenATSModal: () => void;
  onOpenUploadModal: () => void;
  onDownloadPDF: () => void;
}

const emptySubscribe = () => () => {};

function CircularScoreRing({
  score,
  level,
}: {
  score: number;
  level: ATSScoreResult["level"];
}) {
  const size = 22;
  const strokeWidth = 2.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const strokeClass =
    level === "excellent"
      ? "stroke-emerald-500"
      : level === "good"
        ? "stroke-amber-500"
        : "stroke-rose-500";

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="-rotate-90 shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        className="stroke-slate-200 dark:stroke-white/15"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        className={cn("transition-all duration-300", strokeClass)}
      />
    </svg>
  );
}

export function EditorNavbar({
  atsResult,
  onOpenATSModal,
  onOpenUploadModal,
  onDownloadPDF,
}: EditorNavbarProps) {
  const {
    cv,
    originalCV,
    originalScore,
    previewMode,
    setPreviewMode,
    updatePersonalInfo,
    importFullCV,
    resetDemo,
    loadMessyDemo,
  } = useCVStore();
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const jsonInputRef = React.useRef<HTMLInputElement>(null);
  const [isExportingDocx, setIsExportingDocx] = React.useState(false);

  const delta =
    originalScore !== null ? atsResult.score - originalScore : null;

  const handleDownloadDocx = async () => {
    setIsExportingDocx(true);
    try {
      const fileName = await exportCVToDocx(cv);
      toast.success(`File Word berhasil diunduh: ${fileName}`, {
        description: "Buka di Microsoft Word atau Google Docs untuk edit lanjutan.",
      });
    } catch {
      toast.error("Gagal membuat file Word (.docx).");
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(cv, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (cv.personalInfo.fullName || "cv-atscraft")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    a.href = url;
    a.download = `${slug || "atscraft"}-cv.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data CV berhasil diekspor sebagai JSON.");
  };

  const handleImportJsonFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = parseCVJsonImport(text);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      importFullCV(result.data);
      toast.success("Backup JSON CV berhasil dimuat.");
    } catch {
      toast.error("Gagal membaca file JSON.");
    } finally {
      e.target.value = "";
    }
  };

  return (
    <header className="no-print sticky top-0 z-40 h-12 w-full border-b border-border bg-editor-bg px-4 flex items-center justify-between gap-3">
      {/* Left: BrandLogo + / + Editable Document Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <BrandLogo className="shrink-0" />
        <span className="text-muted-foreground/45 select-none hidden sm:inline">
          /
        </span>
        <div className="hidden sm:flex items-center gap-1 min-w-0 text-xs text-muted-foreground">
          <span className="shrink-0">CV —</span>
          <input
            type="text"
            aria-label="Judul dokumen CV"
            value={cv.personalInfo.fullName}
            onChange={(e) => updatePersonalInfo({ fullName: e.target.value })}
            placeholder="Nama Kandidat"
            className="bg-transparent text-xs font-medium text-foreground dark:text-white outline-none border-b border-transparent focus:border-[#3B82F6] truncate max-w-[165px] py-0.5 transition-colors duration-150"
          />
        </div>
      </div>

      {/* Center: Mode Segmented Control */}
      <div
        className="hidden md:inline-flex items-center rounded-md border border-border bg-muted/70 dark:bg-white/[0.04] p-0.5"
        role="group"
        aria-label="Mode tampilan"
      >
        <button
          type="button"
          onClick={() => setPreviewMode("live")}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded-[4px] transition-all duration-150 cursor-pointer",
            previewMode === "live"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Editor
        </button>
        <button
          type="button"
          onClick={() => setPreviewMode("compare")}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded-[4px] transition-all duration-150 cursor-pointer inline-flex items-center gap-1.5",
            previewMode === "compare"
              ? "bg-card text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span>Before vs After</span>
          {originalCV && delta !== null && delta > 0 && (
            <span className="font-mono text-[10px] tabular-nums text-emerald-600 dark:text-emerald-400">
              +{delta}
            </span>
          )}
        </button>
      </div>

      {/* Right: Circular ATS Score Ring, Upload CV, Cobalt Export, Theme */}
      <div className="flex items-center gap-2 shrink-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onOpenATSModal}
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card hover:border-slate-300 dark:hover:border-white/20 px-2.5 py-1 text-xs transition-all duration-150 cursor-pointer"
            >
              <CircularScoreRing
                score={atsResult.score}
                level={atsResult.level}
              />
              <div className="flex items-baseline gap-1.5 leading-none">
                <span className="font-mono font-semibold tabular-nums text-foreground">
                  {atsResult.score}/100
                </span>
                <span className="hidden xl:inline text-[11px] text-muted-foreground">
                  Skor ATS
                </span>
              </div>
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Klik untuk melihat rincian &amp; panduan perbaikan ATS
          </TooltipContent>
        </Tooltip>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenUploadModal}
          className="h-8 rounded-md border-border bg-card hover:bg-muted dark:hover:bg-white/[0.08] text-xs font-medium text-foreground transition-all duration-150"
        >
          <Upload className="size-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Upload CV</span>
        </Button>

        <input
          ref={jsonInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleImportJsonFile}
          className="sr-only"
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              size="sm"
              className="h-8 rounded-md bg-[#2563EB] hover:bg-blue-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] text-xs font-medium gap-1 px-3 transition-all duration-150"
            >
              {isExportingDocx && <Loader2 className="size-3 animate-spin" />}
              <span>Export</span>
              <ChevronDown className="size-3 opacity-85" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64 rounded-lg">
            <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Ekspor Dokumen
            </DropdownMenuLabel>
            <DropdownMenuItem
              onClick={onDownloadPDF}
              className="flex items-start gap-2.5 py-2 cursor-pointer"
            >
              <Printer className="size-4 mt-0.5 shrink-0 text-blue-600 dark:text-blue-400" />
              <div className="space-y-0.5">
                <p className="text-xs font-medium">Download PDF (.pdf)</p>
                <p className="text-[11px] text-muted-foreground">
                  Pilih tujuan &quot;Save as PDF&quot; (bukan Microsoft Print to PDF) agar link tetap bisa diklik
                </p>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={isExportingDocx}
              onClick={() => void handleDownloadDocx()}
              className="flex items-start gap-2.5 py-2 cursor-pointer"
            >
              <FileText className="size-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <div className="space-y-0.5">
                <p className="text-xs font-medium">Download Word (.docx)</p>
                <p className="text-[11px] text-muted-foreground">
                  Edit ulang di MS Word / Google Docs
                </p>
              </div>
            </DropdownMenuItem>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              Data &amp; Simulasi
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={handleExportJson} className="cursor-pointer">
              <FileJson className="size-3.5" />
              Export JSON
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => jsonInputRef.current?.click()}
              className="cursor-pointer"
            >
              <FileUp className="size-3.5" />
              Import JSON
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                loadMessyDemo();
                toast.info(
                  "Contoh CV bermasalah dimuat & snapshot Before disimpan.",
                  {
                    action: {
                      label: "Bandingkan",
                      onClick: () => setPreviewMode("compare"),
                    },
                  }
                );
              }}
              className="cursor-pointer"
            >
              <AlertCircle className="size-3.5" />
              Coba Contoh CV Bermasalah
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                resetDemo();
                toast.success("Data dikembalikan ke contoh optimal.");
              }}
              className="cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              Reset Demo
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label="Ubah tema"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted dark:hover:bg-white/[0.08] transition-all duration-150 cursor-pointer"
            >
              {mounted && theme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {mounted && theme === "dark"
              ? "Mode Terang"
              : "Mode Gelap Obsidian"}
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
