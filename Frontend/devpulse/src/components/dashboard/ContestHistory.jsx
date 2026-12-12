import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import Panel from "../ui/Panel";
import Segmented from "../ui/Segmented";
import Button from "../ui/Button";
import Skeleton from "../ui/Skeleton";
import { formatDate } from "../../lib/format";

const PAGE = 10;
const filters = [{ value: "all", label: "All" }, { value: "up", label: "Gains" }, { value: "down", label: "Losses" }];
const cols = [["contestName", "Contest"], ["date", "Date"], ["rank", "Rank"], ["newRating", "Rating"], ["ratingChange", "Change"]];
const sortable = new Set(["date", "rank", "newRating", "ratingChange"]);

export default function ContestHistory({ history, loading }) {
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const [visible, setVisible] = useState(PAGE);

  const rows = useMemo(() => {
    const f = history.filter((c) => filter === "all" || (filter === "up" ? c.ratingChange > 0 : c.ratingChange < 0));
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...f].sort((a, b) => (sort.key === "date" ? new Date(a.date) - new Date(b.date) : a[sort.key] - b[sort.key]) * dir);
  }, [history, filter, sort]);

  const toggle = (key) => { setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "rank" ? "asc" : "desc" })); setVisible(PAGE); };

  return (
    <Panel
      title="Contest history"
      description={loading ? "Loading contests…" : `${rows.length} of ${history.length} rated contests`}
      action={<Segmented label="Filter contests" options={filters} value={filter} onChange={(v) => { setFilter(v); setVisible(PAGE); }} />}
      bodyClassName="p-0 sm:p-0"
    >
      {loading ? (
        <div className="space-y-2 p-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8" />)}</div>
      ) : rows.length === 0 ? (
        <p className="p-6 text-center text-sm text-fg-subtle">{history.length ? "No contests match this filter." : "No contest history for this account."}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-y border-line bg-raised text-xs text-fg-subtle">
              <tr>
                {cols.map(([key, label]) => (
                  <th key={key} scope="col" className="px-4 py-2 font-medium" aria-sort={sort.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                    {sortable.has(key) ? (
                      <button type="button" onClick={() => toggle(key)} className="inline-flex items-center gap-1 hover:text-fg">
                        {label}{sort.key === key && (sort.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
                      </button>
                    ) : label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, visible).map((c) => (
                <tr key={`${c.contestName}-${c.date}`} className="border-b border-line last:border-0 hover:bg-white/[0.03]">
                  <td className="max-w-[280px] truncate px-4 py-2.5">{c.contestName}</td>
                  <td className="px-4 py-2.5 text-fg-subtle">{formatDate(c.date)}</td>
                  <td className="px-4 py-2.5 tabular-nums text-fg-muted">#{c.rank}</td>
                  <td className="px-4 py-2.5 tabular-nums text-fg-muted"><span className="text-fg-subtle">{c.oldRating} →</span> {c.newRating}</td>
                  <td className={`px-4 py-2.5 font-medium tabular-nums ${c.ratingChange >= 0 ? "text-success" : "text-danger"}`}>{c.ratingChange > 0 ? "+" : ""}{c.ratingChange}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > visible && <div className="p-3"><Button className="w-full" onClick={() => setVisible((v) => v + PAGE)}>Show more</Button></div>}
        </div>
      )}
    </Panel>
  );
}
