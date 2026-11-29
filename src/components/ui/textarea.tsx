import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-md border border-input bg-card dark:bg-[#181C26] px-3 py-2 text-sm text-[#0F172A] dark:text-white caret-[#0F172A] dark:caret-white transition-all duration-150 outline-none placeholder:text-[#64748B]/75 dark:placeholder:text-[#94A3B8]/70 hover:border-slate-300 dark:hover:border-white/20 focus-visible:border-[#3B82F6] focus-visible:ring-2 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
