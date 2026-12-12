import { cn } from "../../lib/cn";

export default function Segmented({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-control border border-line-strong bg-surface p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-6 rounded-[4px] px-2.5 text-xs font-medium transition-colors duration-150",
            value === o.value ? "bg-white/[0.09] text-fg" : "text-fg-subtle hover:text-fg"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
