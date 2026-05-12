import { cn } from "@/lib/utils"

export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        "w-full bg-input border border-border rounded-[7px] px-3 py-2 pr-8 text-[13px] text-foreground transition-colors focus:outline-none focus:border-ring/60 appearance-none cursor-pointer disabled:opacity-45",
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-no-repeat bg-[right_10px_center]",
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
}
