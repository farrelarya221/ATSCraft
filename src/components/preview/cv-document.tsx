import * as React from "react";
import { ClassicTemplate } from "@/components/preview/templates/classic-template";
import { ModernTemplate } from "@/components/preview/templates/modern-template";
import { cn } from "@/lib/utils";
import type { CVData } from "@/types/cv";

interface CVDocumentProps {
  cv: CVData;
  className?: string;
  showPageBreakGuides?: boolean;
  pageCount?: number;
}

export const CVDocument = React.forwardRef<HTMLDivElement, CVDocumentProps>(
  function CVDocument(
    { cv, className, showPageBreakGuides = false, pageCount = 1 },
    ref
  ) {
    const breakIndices =
      showPageBreakGuides && pageCount > 1
        ? Array.from({ length: pageCount - 1 }, (_, i) => i + 1)
        : [];

    return (
      <div
        ref={ref}
        className={cn(
          "cv-paper relative min-h-[297mm] h-auto text-left antialiased",
          className
        )}
      >
        {/* Wrap CV content in a print-safe layout table so multi-page PDFs keep 12mm top/bottom margins with @page { margin: 0 } without box-decoration-break: clone */}
        <table className="w-full border-collapse table-fixed">
          <thead className="hidden print:table-header-group" aria-hidden="true">
            <tr>
              <td className="h-[12mm] p-0" />
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-0 align-top">
                {cv.template === "modern" ? (
                  <ModernTemplate cv={cv} />
                ) : (
                  <ClassicTemplate cv={cv} />
                )}
              </td>
            </tr>
          </tbody>
          <tfoot className="hidden print:table-footer-group" aria-hidden="true">
            <tr>
              <td className="h-[12mm] p-0" />
            </tr>
          </tfoot>
        </table>

        {/* Non-print dashed page break indicators every 297mm */}
        {breakIndices.map((pageIndex) => (
          <div
            key={pageIndex}
            aria-hidden="true"
            className="cv-page-guide print:hidden pointer-events-none absolute inset-x-0 border-t border-dashed border-neutral-400/80 flex justify-end pr-3"
            style={{ top: `${pageIndex * 297}mm` }}
          >
            <span className="-translate-y-1/2 bg-neutral-700 text-white font-mono text-[9px] tracking-wider px-2 py-0.5 rounded shadow-xs">
              Batas Halaman {pageIndex} / Halaman {pageIndex + 1}
            </span>
          </div>
        ))}
      </div>
    );
  }
);
