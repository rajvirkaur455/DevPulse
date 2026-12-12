import { cn } from "../../lib/cn";

export default function Select({ label, className, children, ...props }) {
  return (
    <select
      aria-label={label}
      className={cn(
        "h-8 rounded-control border border-line-strong bg-surface px-2 text-sm text-fg",
        "transition-colors duration-150 hover:border-white/20 focus:border-accent-fg focus:outline-none",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
