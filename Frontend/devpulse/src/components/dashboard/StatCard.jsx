import Card from "../ui/Card";
import Skeleton from "../ui/Skeleton";

// `delta` (number) renders a green/red change next to the value.
export default function StatCard({ label, value, icon: Icon, hint, delta, loading }) {
  return (
    <Card interactive className="p-4">
      <div className="flex items-center justify-between text-fg-muted">
        <span className="text-[13px]">{label}</span>
        <Icon size={15} aria-hidden="true" />
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        {loading ? (
          <Skeleton className="h-7 w-16" />
        ) : (
          <>
            <span className="text-2xl font-semibold tabular-nums tracking-tight">{value ?? "—"}</span>
            {typeof delta === "number" && delta !== 0 && (
              <span className={`text-xs font-medium tabular-nums ${delta > 0 ? "text-success" : "text-danger"}`}>
                {delta > 0 ? "+" : ""}{delta}
              </span>
            )}
          </>
        )}
      </div>
      {loading ? <Skeleton className="mt-2 h-3 w-24" /> : hint && <p className="mt-1 truncate text-xs text-fg-subtle">{hint}</p>}
    </Card>
  );
}
