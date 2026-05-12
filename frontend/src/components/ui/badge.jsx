import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide border",
  {
    variants: {
      variant: {
        default:    "bg-muted text-muted-foreground border-transparent",
        pending:    "bg-warning/15 text-warning border-warning/20",
        reviewed:   "bg-blue-500/15 text-blue-400 border-blue-500/20",
        accepted:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
        rejected:   "bg-destructive/15 text-destructive border-destructive/20",
        outline:    "bg-transparent text-foreground border-border",
        secondary:  "bg-secondary text-secondary-foreground border-transparent",
        brand:      "bg-[--brand]/15 text-[--brand] border-[--brand]/20",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

export function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
