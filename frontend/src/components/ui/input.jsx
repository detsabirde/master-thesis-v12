import { cn } from "@/lib/utils"

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "w-full bg-input border border-border rounded-[7px] px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground transition-colors focus:outline-none focus:border-ring/60 focus:ring-2 focus:ring-foreground/6 disabled:opacity-45",
        className
      )}
      {...props}
    />
  )
}
