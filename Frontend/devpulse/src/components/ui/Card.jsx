import { cn } from "../../lib/cn";

// Base surface. `demo` = dashed border, signalling sample (non-real) data.
export default function Card({
  interactive,
  demo,
  className,
  as: Tag = "div",
  ...props
}) {
  return (
    <Tag
      className={cn(
        "rounded-card border bg-surface",
        demo ? "border-dashed border-warning/30" : "border-line",
        interactive &&
          "transition-colors duration-150 hover:border-line-strong hover:bg-raised",
        className
      )}
      {...props}
    />
  );
}
