import { AlertTriangle } from "lucide-react";
import { cn } from "../../lib/cn";
import Button from "./Button";

// States what failed; `onRetry` adds a retry action when one makes sense.
export default function ErrorState({ title, message, onRetry, className }) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-card border border-danger/25 bg-danger/[0.06] p-4",
        className
      )}
    >
      <AlertTriangle
        size={16}
        aria-hidden="true"
        className="mt-0.5 shrink-0 text-danger"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-fg">{title}</p>
        {message && (
          <p className="mt-0.5 text-[13px] leading-5 text-fg-muted">{message}</p>
        )}
      </div>
      {onRetry && (
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
