import { cn } from "../../lib/cn";

/*
  tone="demo"  -> sample data that is NOT connected to a real account
  tone="soon"  -> feature not built yet
  tone="live"  -> value comes from a real API response
*/
const tones = {
  neutral: "bg-white/[0.06] text-fg-muted border-transparent",
  accent: "bg-accent/15 text-accent-fg border-transparent",
  success: "bg-success/10 text-success border-transparent",
  warning: "bg-warning/10 text-warning border-transparent",
  danger: "bg-danger/10 text-danger border-transparent",
  live: "bg-success/10 text-success border-transparent",
  demo: "bg-transparent text-warning border-warning/40 border-dashed",
  soon: "bg-transparent text-fg-subtle border-line-strong",
};

export default function Badge({ tone = "neutral", dot, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5",
        "text-[11px] font-medium leading-4",
        tones[tone],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-current"
        />
      )}
      {children}
    </span>
  );
}
