import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[7px] text-[13px] font-medium transition-all duration-150 border cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed",
  {
    variants: {
      variant: {
        default:     "bg-foreground text-background border-foreground hover:opacity-88",
        outline:     "bg-transparent text-foreground border-border hover:bg-muted",
        ghost:       "bg-transparent text-muted-foreground border-transparent hover:bg-muted hover:text-foreground",
        brand:       "bg-[--brand] text-[--brand-foreground] border-[--brand] hover:opacity-88",
        destructive: "bg-destructive/15 text-destructive border-destructive/30 hover:bg-destructive/25",
        secondary:   "bg-secondary text-secondary-foreground border-secondary hover:bg-secondary/80",
        muted:       "bg-muted text-muted-foreground border-transparent hover:bg-muted/80",
      },
      size: {
        default: "px-4 py-2",
        sm:      "px-[10px] py-[5px] text-[12px] rounded-[6px] gap-1",
        lg:      "px-6 py-[11px] text-[14px]",
        icon:    "w-9 h-9 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

export function Button({ className, variant, size, children, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </button>
  )
}

export { buttonVariants }
