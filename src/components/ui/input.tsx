import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-card dark:bg-[#181C26] px-3 py-1.5 text-sm text-[#0F172A] dark:text-white caret-[#0F172A] dark:caret-white transition-all duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[#64748B]/75 dark:placeholder:text-[#94A3B8]/70 hover:border-slate-300 dark:hover:border-white/20 focus-visible:border-[#3B82F6] focus-visible:ring-2 focus-visible:ring-blue-500/25 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
