import * as React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <div className={cn("inline-flex items-center gap-2 select-none", className)}>
      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#2563EB] shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] shrink-0">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M7 3.5H14.25L18.5 7.75V19.5C18.5 20.0523 18.0523 20.5 17.5 20.5H7.5C6.94772 20.5 6.5 20.0523 6.5 19.5V4.5C6.5 3.94772 6.94772 3.5 7.5 3.5Z"
            stroke="white"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M14 3.5V8H18.5"
            stroke="white"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.3L11.5 16.3L15.7 12"
            stroke="white"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="text-[15px] leading-none tracking-tight">
        <span className="font-bold text-foreground">ATS</span>
        <span className="font-medium text-muted-foreground">Craft</span>
      </span>
    </div>
  );
}
