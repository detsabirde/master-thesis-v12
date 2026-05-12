import { cn } from "@/lib/utils"

// ── Separator ──────────────────────────────────────────────────────
export function Separator({ className, orientation = "horizontal", ...props }) {
  return (
    <div
      role="separator"
      className={cn(
        "bg-border",
        orientation === "horizontal" ? "h-px w-full" : "w-px self-stretch",
        className
      )}
      {...props}
    />
  )
}

// ── Label ──────────────────────────────────────────────────────────
export function Label({ className, ...props }) {
  return (
    <label
      className={cn("block text-[12px] font-medium text-muted-foreground mb-1.5", className)}
      {...props}
    />
  )
}

// ── Alert ──────────────────────────────────────────────────────────
export function Alert({ className, variant = "default", children, ...props }) {
  const variants = {
    default:     "bg-muted border-border text-foreground",
    destructive: "bg-destructive/12 border-destructive/25 text-destructive",
    success:     "bg-emerald-500/12 border-emerald-500/25 text-emerald-400",
    warning:     "bg-warning/12 border-warning/25 text-warning",
    info:        "bg-blue-500/12 border-blue-500/25 text-blue-400",
  }
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 text-[13px]",
        variants[variant] || variants.default,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function AlertTitle({ className, ...props }) {
  return <p className={cn("font-semibold text-[13px] mb-0.5", className)} {...props} />
}

export function AlertDescription({ className, ...props }) {
  return <p className={cn("text-[12px] opacity-85", className)} {...props} />
}

// ── Progress ───────────────────────────────────────────────────────
export function Progress({ value = 0, className, indicatorClassName, ...props }) {
  return (
    <div
      className={cn("h-2 w-full rounded-full bg-muted overflow-hidden", className)}
      {...props}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-700 ease-out bg-foreground", indicatorClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

// ── Skeleton ───────────────────────────────────────────────────────
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

// ── Avatar ─────────────────────────────────────────────────────────
export function Avatar({ initials, color = "#333", size = 32, className, ...props }) {
  return (
    <div
      className={cn("rounded-[7px] grid place-items-center font-bold text-white flex-shrink-0", className)}
      style={{ width: size, height: size, background: color, fontSize: size * 0.35 }}
      {...props}
    >
      {initials}
    </div>
  )
}

// ── Breadcrumb ─────────────────────────────────────────────────────
export function Breadcrumb({ items = [], className }) {
  return (
    <nav className={cn("flex items-center gap-1.5 text-[12px] text-muted-foreground", className)}>
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span>/</span>}
          {item.href
            ? <a href={item.href} className="hover:text-foreground transition-colors">{item.label}</a>
            : <span className={i === items.length - 1 ? "text-foreground font-medium" : ""}>{item.label}</span>}
        </span>
      ))}
    </nav>
  )
}

// ── Tabs ───────────────────────────────────────────────────────────
export function Tabs({ tabs = [], active, onChange, className }) {
  return (
    <div className={cn("flex gap-0.5 bg-muted rounded-lg p-1 w-fit", className)}>
      {tabs.map(t => (
        <button
          key={t.value}
          onClick={() => onChange?.(t.value)}
          className={cn(
            "flex items-center gap-1.5 px-3.5 py-1.5 rounded-[6px] text-[13px] font-medium transition-all duration-150 border border-transparent",
            active === t.value
              ? "bg-card text-foreground shadow-sm border-border font-semibold"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t.icon && <span className="material-symbols-outlined text-[15px]">{t.icon}</span>}
          {t.label}
        </button>
      ))}
    </div>
  )
}

// ── Accordion Item ─────────────────────────────────────────────────
export function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(false)
  // Note: import useState from react in consuming file
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 text-[13px] font-medium text-foreground hover:bg-muted transition-colors"
      >
        {title}
        <span className="material-symbols-outlined text-[18px] text-muted-foreground transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'none' }}>
          expand_more
        </span>
      </button>
      {open && (
        <div className="px-4 py-3 border-t border-border text-[13px] text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  )
}
