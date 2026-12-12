import { cn } from "../../lib/cn";

// An empty screen is an invitation to act: say what to do next.
export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed",
        "border-line-strong px-6 py-10 text-center",
        className
      )}
    >
      {Icon && (
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-control bg-white/[0.05] text-fg-muted">
          <Icon size={18} aria-hidden="true" />
        </div>
      )}
      <h3 className="text-sm font-medium text-fg">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-[13px] leading-5 text-fg-subtle">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
