"use client";

import * as React from "react";
import {
  AlertCircle,
  Columns2,
  Minus,
  Plus,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { CVDocument } from "@/components/preview/cv-document";
import { Button } from "@/components/ui/button";
import { compareCVImprovements } from "@/lib/ats-scorer";
import { cn } from "@/lib/utils";
import { useCVStore } from "@/store/use-cv-store";

// Standard CSS 96dpi conversion: 1mm = 3.7795275591px
const A4_WIDTH_PX = 210 * 3.7795275591; // ~793.7px
const A4_HEIGHT_PX = 297 * 3.7795275591; // ~1122.5px

interface PreviewPanelProps {
  onOpenUploadModal?: () => void;
}

export function PreviewPanel({ onOpenUploadModal }: PreviewPanelProps) {
  const cv = useCVStore((s) => s.cv);
  const originalCV = useCVStore((s) => s.originalCV);
  const originalFilePreviews = useCVStore((s) => s.originalFilePreviews);
  const previewMode = useCVStore((s) => s.previewMode);
  const setTemplate = useCVStore((s) => s.setTemplate);
  const loadMessyDemo = useCVStore((s) => s.loadMessyDemo);
  const captureOriginalSnapshot = useCVStore((s) => s.captureOriginalSnapshot);

  const viewportRef = React.useRef<HTMLDivElement>(null);
  const paperMeasureRef = React.useRef<HTMLDivElement>(null);

  const [customScale, setCustomScale] = React.useState<number | null>(null);
  const [viewportWidth, setViewportWidth] = React.useState<number>(680);
  const [paperHeightPx, setPaperHeightPx] = React.useState<number>(A4_HEIGHT_PX);
  const [mobileCompareSide, setMobileCompareSide] = React.useState<
    "before" | "after"
  >("after");

  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setViewportWidth(el.clientWidth);
      }
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const el = paperMeasureRef.current;
    if (!el) return;

    const measure = () => {
      setPaperHeightPx(el.scrollHeight);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cv, previewMode]);

  const innerWidth = Math.max(240, viewportWidth - 48);

  const fitScale = React.useMemo(() => {
    return Number(
      Math.max(0.32, Math.min(1, innerWidth / A4_WIDTH_PX)).toFixed(3)
    );
  }, [innerWidth]);

  const activeScale = customScale !== null ? customScale : fitScale;

  const isSideBySide = viewportWidth >= 640;

  const compareScale = React.useMemo(() => {
    const perColumnWidth = isSideBySide
      ? Math.floor((innerWidth - 24) / 2)
      : Math.min(innerWidth, 560);
    return Number(
      Math.max(0.26, Math.min(0.62, perColumnWidth / A4_WIDTH_PX)).toFixed(3)
    );
  }, [isSideBySide, innerWidth]);

  const colBoxWidth = Math.floor(A4_WIDTH_PX * compareScale);
  const colBoxHeight = Math.floor(A4_HEIGHT_PX * compareScale);

  const pageCount = Math.max(
    1,
    Math.ceil((paperHeightPx - 4) / A4_HEIGHT_PX)
  );

  const comparison = React.useMemo(() => {
    if (!originalCV) return null;
    return compareCVImprovements(originalCV, cv);
  }, [originalCV, cv]);

  const handleStepZoom = (delta: number) => {
    const next = Math.max(
      0.35,
      Math.min(1.25, Number((activeScale + delta).toFixed(2)))
    );
    setCustomScale(next);
  };

  const hasOriginalFileImages = originalFilePreviews.length > 0;

  const paperShadowClass =
    "shadow-[0_1px_2px_rgba(0,0,0,0.05),0_12px_32px_-4px_rgba(24,24,23,0.08)] ring-1 ring-black/[0.04]";

  const renderBeforeContent = () => {
    if (hasOriginalFileImages) {
      return (
        <div
          style={{
            width: `${colBoxWidth}px`,
            height: `${colBoxHeight}px`,
          }}
          className={cn(
            "relative overflow-y-auto overflow-x-hidden rounded-[2px] bg-white",
            paperShadowClass
          )}
        >
          <div className="divide-y divide-neutral-200">
            {originalFilePreviews.map((src, pageIdx) => (
              <div key={pageIdx} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Halaman ${pageIdx + 1} CV asli`}
                  className="w-full h-auto block select-none"
                />
                {originalFilePreviews.length > 1 && (
                  <span className="absolute top-2 right-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-white">
                    {pageIdx + 1}/{originalFilePreviews.length}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (!originalCV) return null;

    return (
      <div
        style={{
          width: `${colBoxWidth}px`,
          height: `${colBoxHeight}px`,
        }}
        className={cn(
          "relative overflow-y-auto overflow-x-hidden rounded-[2px] bg-white",
          paperShadowClass
        )}
      >
        <div
          style={{
            width: `${A4_WIDTH_PX}px`,
            transform: `scale(${compareScale})`,
            transformOrigin: "top left",
          }}
        >
          <CVDocument cv={originalCV} />
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full desk-canvas overflow-hidden select-none">
      {/* Zona C — Top Utility Strip */}
      <div className="no-print h-10 shrink-0 border-b border-border bg-editor-bg/85 backdrop-blur-xs px-4 flex items-center justify-between gap-2">
        {/* Left: Flat Template Switcher */}
        <div
          className="inline-flex items-center gap-3 text-xs"
          role="group"
          aria-label="Template CV"
        >
          <button
            type="button"
            onClick={() => setTemplate("classic")}
            className={cn(
              "py-1 transition-all duration-150 cursor-pointer border-b-2",
              cv.template === "classic"
                ? "border-[#2563EB] text-blue-600 dark:text-blue-400 font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Classic Serif
          </button>
          <button
            type="button"
            onClick={() => setTemplate("modern")}
            className={cn(
              "py-1 transition-all duration-150 cursor-pointer border-b-2",
              cv.template === "modern"
                ? "border-[#2563EB] text-blue-600 dark:text-blue-400 font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            Modern Sans
          </button>
        </div>

        {/* Center: Dynamic Page Info */}
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {pageCount} Halaman A4
        </span>

        {/* Right: Compact Zoom Controls */}
        <div className="inline-flex items-center gap-1">
          {previewMode === "live" ? (
            <>
              <button
                type="button"
                aria-label="Perkecil zoom"
                onClick={() => handleStepZoom(-0.1)}
                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <Minus className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCustomScale(null)}
                className={cn(
                  "px-1.5 py-0.5 rounded font-mono text-[11px] tabular-nums transition-colors cursor-pointer",
                  customScale === null
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {customScale === null
                  ? `Fit (${Math.round(activeScale * 100)}%)`
                  : `${Math.round(activeScale * 100)}%`}
              </button>
              <button
                type="button"
                aria-label="Perbesar zoom"
                onClick={() => handleStepZoom(0.1)}
                className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
              >
                <Plus className="size-3.5" />
              </button>
            </>
          ) : (
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              Compare {Math.round(compareScale * 100)}%
            </span>
          )}
        </div>
      </div>

      {/* Archival Paper Desk Viewport */}
      <div
        ref={viewportRef}
        className="flex-1 overflow-y-auto overflow-x-hidden py-8 px-6 flex flex-col items-center"
      >
        {previewMode === "live" ? (
          <div
            style={{
              width: `${A4_WIDTH_PX * activeScale}px`,
              height: `${Math.max(A4_HEIGHT_PX, paperHeightPx) * activeScale}px`,
            }}
            className="relative shrink-0 transition-[width,height] duration-150 ease-out"
          >
            <div
              style={{
                width: `${A4_WIDTH_PX}px`,
                transform: `scale(${activeScale})`,
                transformOrigin: "top left",
              }}
              className="select-text"
            >
              <CVDocument
                ref={paperMeasureRef}
                cv={cv}
                showPageBreakGuides
                pageCount={pageCount}
                className={cn("rounded-[2px]", paperShadowClass)}
              />
            </div>
          </div>
        ) : !originalCV || !comparison ? (
          <div className="my-auto max-w-md w-full rounded-xl border border-border bg-card p-6 text-center space-y-4">
            <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-md border border-border bg-secondary text-foreground">
              <Columns2 className="size-4" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-foreground">
                Belum Ada Snapshot File Asli
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unggah CV lama (PDF/foto) atau muat contoh bermasalah untuk
                membandingkan dokumen asli dengan hasil ATS secara berdampingan.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
              {onOpenUploadModal && (
                <Button
                  type="button"
                  size="sm"
                  onClick={onOpenUploadModal}
                  className="h-8 text-xs"
                >
                  <Upload className="size-3.5 mr-1.5" />
                  Upload CV Lama
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  loadMessyDemo();
                  toast.info("Contoh CV bermasalah dimuat sebagai snapshot Before.");
                }}
                className="h-8 text-xs"
              >
                <AlertCircle className="size-3.5 mr-1.5" />
                Contoh Bermasalah
              </Button>
            </div>
            <button
              type="button"
              onClick={() => {
                captureOriginalSnapshot();
                toast.success("CV saat ini disimpan sebagai snapshot Before.");
              }}
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer"
            >
              Atau simpan CV saat ini sebagai Before
            </button>
          </div>
        ) : (
          <div className="w-full space-y-6">
            {/* Slim Summary Strip */}
            <div className="rounded-lg border border-border bg-card px-4 py-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="text-muted-foreground">Skor ATS</span>
                  <span className="text-muted-foreground">
                    {comparison.originalScore}
                  </span>
                  <span className="text-muted-foreground">→</span>
                  <span className="font-semibold text-foreground">
                    {comparison.currentScore}
                  </span>
                  {comparison.delta !== 0 && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-[11px] font-medium",
                        comparison.delta > 0
                          ? "bg-ats-good-bg text-ats-good"
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {comparison.delta > 0
                        ? `+${comparison.delta}`
                        : comparison.delta}
                    </span>
                  )}
                </div>

                {!isSideBySide && (
                  <div className="inline-flex items-center rounded-md border border-border bg-secondary/70 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setMobileCompareSide("before")}
                      className={cn(
                        "px-2.5 py-1 rounded-[4px] cursor-pointer transition-colors",
                        mobileCompareSide === "before"
                          ? "bg-card text-foreground font-medium"
                          : "text-muted-foreground"
                      )}
                    >
                      FILE ASLI
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileCompareSide("after")}
                      className={cn(
                        "px-2.5 py-1 rounded-[4px] cursor-pointer transition-colors",
                        mobileCompareSide === "after"
                          ? "bg-card text-foreground font-medium"
                          : "text-muted-foreground"
                      )}
                    >
                      HASIL ATS
                    </button>
                  </div>
                )}
              </div>

              <p className="text-xs text-muted-foreground leading-relaxed">
                {comparison.improvements.join(" · ")}
              </p>
            </div>

            {/* Side-by-Side Sheets with Calm Typographic Labels */}
            {isSideBySide ? (
              <div className="flex items-start justify-center gap-6 w-full">
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    FILE ASLI
                    {hasOriginalFileImages && originalFilePreviews.length > 1
                      ? ` (${originalFilePreviews.length} HAL.)`
                      : ""}
                  </span>
                  {renderBeforeContent()}
                </div>

                <div className="flex flex-col items-center gap-2 shrink-0">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-foreground font-medium">
                    HASIL ATS ({pageCount} HAL.)
                  </span>
                  <div
                    style={{
                      width: `${colBoxWidth}px`,
                      height: `${colBoxHeight}px`,
                    }}
                    className={cn(
                      "relative overflow-y-auto overflow-x-hidden rounded-[2px] bg-white",
                      paperShadowClass
                    )}
                  >
                    <div
                      style={{
                        width: `${A4_WIDTH_PX}px`,
                        transform: `scale(${compareScale})`,
                        transformOrigin: "top left",
                      }}
                    >
                      <CVDocument ref={paperMeasureRef} cv={cv} />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                {mobileCompareSide === "before" ? (
                  renderBeforeContent()
                ) : (
                  <div
                    style={{
                      width: `${colBoxWidth}px`,
                      height: `${colBoxHeight}px`,
                    }}
                    className={cn(
                      "relative overflow-y-auto overflow-x-hidden rounded-[2px] bg-white",
                      paperShadowClass
                    )}
                  >
                    <div
                      style={{
                        width: `${A4_WIDTH_PX}px`,
                        transform: `scale(${compareScale})`,
                        transformOrigin: "top left",
                      }}
                    >
                      <CVDocument ref={paperMeasureRef} cv={cv} />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
