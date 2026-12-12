import { cn } from "../../lib/cn";

const variants = {
  primary:
    "bg-accent text-white hover:bg-accent-hover border border-transparent",
  secondary:
    "bg-raised text-fg border border-line-strong hover:bg-white/[0.07]",
  ghost:
    "bg-transparent text-fg-muted border border-transparent hover:bg-white/[0.06] hover:text-fg",
  danger:
    "bg-danger/10 text-danger border border-danger/25 hover:bg-danger/15",
};

const sizes = {
  sm: "h-7 gap-1.5 px-2.5 text-[13px]",
  md: "h-8 gap-2 px-3 text-sm",
  lg: "h-10 gap-2 px-4 text-sm",
};

export default function Button({
  variant = "secondary",
  size = "md",
  className,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-control font-medium",
        "transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
