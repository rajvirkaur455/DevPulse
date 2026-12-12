import { cn } from "../../lib/cn";

export default function Kbd({ className, children }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded border border-line-strong",
        "bg-raised px-1 font-sans text-[11px] font-medium text-fg-subtle",
        className
      )}
    >
      {children}
    </kbd>
  );
}
