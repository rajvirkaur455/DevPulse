import { cn } from "../../lib/cn";

// `label` is required: icon-only buttons must have an accessible name.
export default function IconButton({
  label,
  children,
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control",
        "text-fg-muted transition-colors duration-150 hover:bg-white/[0.06] hover:text-fg",
        "disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
