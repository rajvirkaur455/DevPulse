import { cn } from "../../lib/cn";
import Card from "./Card";
import Badge from "./Badge";

/*
  Card with a header (title / description / action) and a body.
  `demo` adds the Demo badge + dashed border automatically so sample
  data can never be mistaken for real data.
*/
export default function Panel({
  title,
  description,
  action,
  demo,
  footer,
  className,
  bodyClassName,
  children,
}) {
  return (
    <Card demo={demo} className={cn("flex flex-col", className)}>
      {(title || action || demo) && (
        <div className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-sm font-medium text-fg">{title}</h2>
              {demo && <Badge tone="demo">Demo</Badge>}
            </div>
            {description && (
              <p className="mt-0.5 text-[13px] text-fg-subtle">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      <div className={cn("flex-1 p-4 sm:p-5", bodyClassName)}>{children}</div>

      {footer && (
        <div className="border-t border-line px-4 py-3 text-[13px] text-fg-subtle sm:px-5">
          {footer}
        </div>
      )}
    </Card>
  );
}
