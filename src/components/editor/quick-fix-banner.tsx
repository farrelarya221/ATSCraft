"use client";

import * as React from "react";
import { Check, Copy, Lightbulb, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ATS_QUICK_FIX_TEMPLATES } from "@/lib/ats-scorer";
import { useCVStore } from "@/store/use-cv-store";
import type { ATSCheckId } from "@/types/cv";

interface QuickFixBannerProps {
  checkIds: ATSCheckId[];
}

export function QuickFixBanner({ checkIds }: QuickFixBannerProps) {
  const activeQuickFixId = useCVStore((s) => s.activeQuickFixId);
  const dismissQuickFix = useCVStore((s) => s.dismissQuickFix);
  const cv = useCVStore((s) => s.cv);
  const updateSummary = useCVStore((s) => s.updateSummary);
  const updatePersonalInfo = useCVStore((s) => s.updatePersonalInfo);
  const addExperienceHighlight = useCVStore((s) => s.addExperienceHighlight);
  const addExperience = useCVStore((s) => s.addExperience);
  const addProjectHighlight = useCVStore((s) => s.addProjectHighlight);
  const addSkillGroup = useCVStore((s) => s.addSkillGroup);

  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);

  if (!activeQuickFixId || !checkIds.includes(activeQuickFixId)) {
    return null;
  }

  const guide = ATS_QUICK_FIX_TEMPLATES[activeQuickFixId];
  if (!guide) return null;

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      toast.success("Contoh formula disalin ke clipboard.");
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      toast.error("Gagal menyalin teks.");
    }
  };

  const handleApplyExample = (label: string, text: string) => {
    if (activeQuickFixId === "summary") {
      updateSummary(text);
      toast.success("Template ringkasan diterapkan — sesuaikan dengan profil Anda.");
      return;
    }

    if (activeQuickFixId === "links") {
      if (label.toLowerCase().includes("linkedin")) {
        updatePersonalInfo({ linkedinUrl: text });
      } else if (label.toLowerCase().includes("github")) {
        updatePersonalInfo({ githubUrl: text });
      } else {
        updatePersonalInfo({ portfolioUrl: text });
      }
      toast.success(`Tautan ${label} diisi — ganti username dengan milik Anda.`);
      return;
    }

    if (activeQuickFixId === "skills") {
      const catName = label.split("—")[1]?.trim() || "Tech Stack";
      addSkillGroup(catName, text);
      toast.success(`Kategori "${catName}" ditambahkan.`);
      return;
    }

    if (activeQuickFixId === "entries" || activeQuickFixId === "metrics") {
      if (label.toLowerCase().includes("proyek") && cv.projects.length > 0) {
        addProjectHighlight(cv.projects[0].id, text);
        toast.success("Contoh bullet point disisipkan ke Proyek #01.");
      } else if (cv.experience.length > 0) {
        addExperienceHighlight(cv.experience[0].id, text);
        toast.success("Contoh bullet point disisipkan ke Pengalaman #01.");
      } else {
        addExperience();
        toast.info("Entri pengalaman baru ditambahkan. Tempel formula pada kolom poin.");
      }
    }
  };

  const canDirectApply =
    activeQuickFixId === "summary" ||
    activeQuickFixId === "links" ||
    activeQuickFixId === "skills" ||
    activeQuickFixId === "entries" ||
    activeQuickFixId === "metrics";

  return (
    <div className="mb-4 rounded-md border border-border bg-card p-3.5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <p className="text-xs font-medium text-ats-good flex items-center gap-1.5">
            <Lightbulb className="size-3.5 shrink-0" />
            <span>Bantu Perbaiki: {guide.title}</span>
          </p>
          <p className="font-mono text-[11px] text-muted-foreground leading-relaxed">
            Formula: {guide.formula}
          </p>
        </div>
        <button
          type="button"
          onClick={dismissQuickFix}
          aria-label="Tutup panduan perbaikan"
          className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="space-y-2">
        {guide.examples.map((ex, idx) => (
          <div
            key={idx}
            className="rounded-md border border-border/90 bg-card/90 p-2.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {ex.label}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleCopy(ex.text, idx)}
                  className="h-6 px-2 text-[11px]"
                >
                  {copiedIdx === idx ? (
                    <Check className="size-3 mr-1 text-emerald-600" />
                  ) : (
                    <Copy className="size-3 mr-1" />
                  )}
                  Salin
                </Button>
                {canDirectApply && (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => handleApplyExample(ex.label, ex.text)}
                    className="h-6 px-2 text-[11px] border-emerald-600/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
                  >
                    <Plus className="size-3 mr-1" />
                    Sisipkan
                  </Button>
                )}
              </div>
            </div>
            <p className="text-xs text-foreground/90 leading-relaxed">
              {ex.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
