import { cn } from "../../lib/cn";

// Pass `label` for a visible label, or `aria-label` when the design hides it.
export default function Input({ label, id, className, icon: Icon, ...props }) {
  const field = (
    <div className="relative">
      {Icon && (
        <Icon
          size={15}
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-subtle"
        />
      )}
      <input
        id={id}
        className={cn(
          "h-8 w-full rounded-control border border-line-strong bg-surface text-sm text-fg",
          "placeholder:text-fg-subtle transition-colors duration-150",
          "hover:border-white/20 focus:border-accent-fg focus:outline-none",
          Icon ? "pl-8 pr-3" : "px-3",
          className
        )}
        {...props}
      />
    </div>
  );

  if (!label) return field;

  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-fg-muted">
        {label}
      </span>
      {field}
    </label>
  );
}
