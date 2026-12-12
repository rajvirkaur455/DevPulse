import { Activity, ExternalLink, Medal, Star, Target, Trophy } from "lucide-react";
import Panel from "../ui/Panel";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Input from "../ui/Input";
import ErrorState from "../ui/ErrorState";
import EmptyState from "../ui/EmptyState";
import StatCard from "./StatCard";
import RatingChart from "./RatingChart";
import SolvedByRating from "./SolvedByRating";
import ContestHistory from "./ContestHistory";

export default function CodeforcesPanel({ handle, onHandleChange, onSubmit, onRetry, data, loading, error }) {
  const p = data?.profile;
  const a = data?.analytics;
  // Full history when the backend provides it; fall back to the last 5 contests.
  const history = data?.ratingHistory ?? data?.recentContests ?? [];
  const last = history[history.length - 1];
  const bestRank = history.length ? Math.min(...history.map((c) => c.rank)) : null;
  const avgRank = history.length ? Math.round(history.reduce((s, c) => s + c.rank, 0) / history.length) : null;

  return (
    <div className="space-y-4">
      <Panel
        title="Codeforces"
        description="Rating, solved problems and contest history"
        action={data && <Badge tone="live" dot>Connected</Badge>}
      >
        <form onSubmit={onSubmit} className="flex gap-2">
          <Input aria-label="Codeforces handle" value={handle} onChange={(e) => onHandleChange(e.target.value)} placeholder="Codeforces handle" className="h-9" />
          <Button type="submit" variant="primary" disabled={loading} className="h-9">{loading ? "Connecting…" : "Connect"}</Button>
        </form>

        {error && (
          <ErrorState className="mt-4" title="Couldn't load Codeforces data" message={error} onRetry={handle.trim() ? onRetry : undefined} />
        )}
        {loading && <p className="mt-4 text-[13px] text-fg-subtle">Fetching data. This can take around 10 seconds because Codeforces limits request rates.</p>}
        {data && (
          <a href={`https://codeforces.com/profile/${encodeURIComponent(p.handle)}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-[13px] text-accent-fg hover:underline">
            @{p.handle} on Codeforces <ExternalLink size={12} />
          </a>
        )}
        {!data && !loading && !error && (
          <EmptyState className="mt-5" icon={Target} title="Connect your Codeforces account" description="Enter your handle to see your rating, solved problems and contest history." />
        )}
      </Panel>

      {(loading || data) && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard loading={loading} label="Rating" value={p?.rating ?? "Unrated"} icon={Trophy} hint={p?.rank} delta={last?.ratingChange} />
            <StatCard loading={loading} label="Max rating" value={p?.maxRating ?? "Unrated"} icon={Star} hint={p?.maxRank} />
            <StatCard loading={loading} label="Problems solved" value={a?.problemsSolved} icon={Target} hint={a && `${a.totalSubmissions} submissions`} />
            <StatCard loading={loading} label="Contests" value={a?.totalContests} icon={Activity} hint={last && `Last: ${last.contestName}`} />
            <StatCard loading={loading} label="Best rank" value={bestRank !== null ? `#${bestRank}` : "—"} icon={Medal} hint={avgRank !== null ? `Average #${avgRank}` : undefined} />
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <RatingChart history={history} loading={loading} />
            <SolvedByRating solvedByRating={a?.solvedByRating} loading={loading} />
          </div>
          <ContestHistory history={history} loading={loading} />
        </>
      )}
    </div>
  );
}
