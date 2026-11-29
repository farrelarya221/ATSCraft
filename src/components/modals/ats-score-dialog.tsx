"use client";

import * as React from "react";
import {
  CheckCircle2,
  CircleAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ATS_QUICK_FIX_TEMPLATES } from "@/lib/ats-scorer";
import { cn } from "@/lib/utils";
import type { ATSCheckId, ATSScoreResult, SectionId } from "@/types/cv";

interface ATSScoreChecklistProps {
  atsResult: ATSScoreResult;
  originalScore?: number | null;
  onHelpFix?: (
    checkId: ATSCheckId,
    section: SectionId | "personalInfo"
  ) => void;
}

export function ATSScoreChecklist({
  atsResult,
  originalScore,
  onHelpFix,
}: ATSScoreChecklistProps) {
  const passedCount = atsResult.checks.filter((c) => c.passed).length;
  const delta =
    originalScore !== null && originalScore !== undefined
      ? atsResult.score - originalScore
      : null;

  const levelMeta =
    atsResult.level === "excellent"
      ? {
          label: "Siap Lolos ATS",
          badgeClass:
            "border-emerald-600/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-400",
          barClass: "bg-emerald-600 dark:bg-emerald-500",
          scoreClass: "text-emerald-600 dark:text-emerald-400",
        }
      : atsResult.level === "good"
        ? {
            label: "Cukup Baik · Bisa Dioptimalkan",
            badgeClass:
              "border-amber-600/30 bg-amber-500/12 text-amber-700 dark:text-amber-300",
            barClass: "bg-amber-500",
            scoreClass: "text-amber-600 dark:text-amber-400",
          }
        : {
            label: "Perlu Perbaikan Segera",
            badgeClass:
              "border-red-600/30 bg-red-500/10 text-red-700 dark:text-red-400",
            barClass: "bg-red-500",
            scoreClass: "text-red-600 dark:text-red-400",
          };

  return (
    <div className="space-y-4">
      {/* Flat Editorial Summary Header */}
      <div className="rounded-lg border border-border bg-secondary/50 p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              ATS Readiness Index
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span
                className={cn(
                  "font-mono text-3xl font-bold tracking-tight tabular-nums",
                  levelMeta.scoreClass
                )}
              >
                {atsResult.score}
              </span>
              <span className="font-mono text-sm text-muted-foreground">
                / 100
              </span>
              {delta !== null && delta > 0 && (
                <span className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  (+{delta} dari Before)
                </span>
              )}
            </div>
          </div>

          <Badge
            variant="outline"
            className={cn("font-medium", levelMeta.badgeClass)}
          >
            {levelMeta.label}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-300",
                levelMeta.barClass
              )}
              style={{ width: `${atsResult.score}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
            <span>
              {passedCount} dari {atsResult.checks.length} kriteria lolos
            </span>
            <span>Target ideal: ≥ 80</span>
          </div>
        </div>
      </div>

      {/* Hairline-separated Audit Rows */}
      <div className="divide-y divide-border border-y border-border">
        {atsResult.checks.map((check) => {
          const guide = ATS_QUICK_FIX_TEMPLATES[check.id];
          return (
            <div
              key={check.id}
              className={cn(
                "py-3 px-1 transition-colors",
                !check.passed && "bg-red-500/[0.02]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {check.passed ? (
                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <CircleAlert className="size-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground leading-snug">
                      {check.label}
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {check.tip}
                    </p>
                    {!check.passed && guide && (
                      <p className="font-mono text-[10px] text-muted-foreground/90 pt-0.5">
                        Formula: {guide.formula}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span
                    className={cn(
                      "font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded",
                      check.passed
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    +{check.weight}
                  </span>

                  {!check.passed && onHelpFix && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onHelpFix(check.id, check.targetSection)}
                      className="h-6 px-2 text-[11px] border-border hover:border-foreground/40 text-foreground"
                    >
                      <Wrench className="size-3 mr-1" />
                      Bantu Perbaiki
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface ATSScoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  atsResult: ATSScoreResult;
  originalScore?: number | null;
  onHelpFix: (
    checkId: ATSCheckId,
    section: SectionId | "personalInfo"
  ) => void;
}

export function ATSScoreDialog({
  open,
  onOpenChange,
  atsResult,
  originalScore,
  onHelpFix,
}: ATSScoreDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[88vh] flex flex-col overflow-hidden p-0 gap-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-secondary border border-border text-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <DialogTitle className="text-base font-semibold tracking-tight">
                Evaluasi ATS Readiness Score
              </DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Audit struktur CV real-time dengan panduan perbaikan langsung.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          <ATSScoreChecklist
            atsResult={atsResult}
            originalScore={originalScore}
            onHelpFix={(checkId, sec) => {
              onHelpFix(checkId, sec);
              onOpenChange(false);
            }}
          />
        </div>

        <DialogFooter className="px-6 py-3.5 mx-0 mb-0 rounded-b-xl border-t border-border bg-secondary/40">
          <Button type="button" onClick={() => onOpenChange(false)}>
            Tutup &amp; Lanjutkan Edit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
