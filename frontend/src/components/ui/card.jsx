import { cn } from "@/lib/utils"

export function Card({ className, ...props }) {
  return (
    <div
      className={cn("bg-card text-card-foreground border border-border rounded-[10px] p-5", className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }) {
  return <div className={cn("flex flex-col gap-1 mb-4", className)} {...props} />
}

export function CardTitle({ className, ...props }) {
  return (
    <h3
      className={cn("text-[14px] font-semibold text-foreground tracking-tight", className)}
      {...props}
    />
  )
}

export function CardDescription({ className, ...props }) {
  return (
    <p className={cn("text-[12px] text-muted-foreground", className)} {...props} />
  )
}

export function CardContent({ className, ...props }) {
  return <div className={cn("", className)} {...props} />
}

export function CardFooter({ className, ...props }) {
  return (
    <div className={cn("flex items-center mt-4 pt-4 border-t border-border", className)} {...props} />
  )
}
