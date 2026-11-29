"use client";

import * as React from "react";
import { QuickFixBanner } from "@/components/editor/quick-fix-banner";
import { Textarea } from "@/components/ui/textarea";
import { cn, countWords } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

export function SummaryForm() {
  const summary = useCVStore((s) => s.cv.summary);
  const updateSummary = useCVStore((s) => s.updateSummary);

  const words = countWords(summary);
  const isIdeal = words >= 25 && words <= 75;

  return (
    <div className="space-y-4">
      <QuickFixBanner checkIds={["summary"]} />

      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor="cv-summary"
            className="text-xs font-medium text-muted-foreground"
          >
            Ringkasan Profesional
          </label>
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              isIdeal ? "text-ats-good" : "text-muted-foreground"
            )}
          >
            {words} kata · target 25–75
          </span>
        </div>

        <Textarea
          id="cv-summary"
          rows={5}
          value={summary}
          onChange={(e) => updateSummary(e.target.value)}
          placeholder="Tuliskan ringkasan 2–3 kalimat berisi spesialisasi, stack inti, dan pencapaian terukur..."
          className="resize-y leading-relaxed"
        />
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
          Fokus pada peran utama, keterampilan inti, dan dampak kerja yang
          terukur.
        </p>
      </div>
    </div>
  );
}
