import { useState } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Panel from "../ui/Panel";
import Segmented from "../ui/Segmented";
import Skeleton from "../ui/Skeleton";
import { axisProps, gridStroke } from "../../lib/chartTheme";
import { formatDate, formatMonth } from "../../lib/format";

const ranges = [{ value: 0, label: "All" }, { value: 20, label: "Last 20" }, { value: 10, label: "Last 10" }];

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-control border border-line-strong bg-raised px-3 py-2 text-xs shadow-lg">
      <p className="max-w-[220px] font-medium text-fg">{p.contestName}</p>
      <p className="mt-1 tabular-nums text-fg-muted">
        Rating {p.newRating}{" "}
        <span className={p.ratingChange >= 0 ? "text-success" : "text-danger"}>({p.ratingChange > 0 ? "+" : ""}{p.ratingChange})</span>
      </p>
      <p className="text-fg-subtle">Rank #{p.rank} on {formatDate(p.date)}</p>
    </div>
  );
}

export default function RatingChart({ history, loading }) {
  const [range, setRange] = useState(0);
  const data = range ? history.slice(-range) : history;
  const peak = history.reduce((m, c) => Math.max(m, c.newRating), 0);

  return (
    <Panel
      title="Rating progression"
      description="Rating after each rated contest. Hover a point for details."
      action={history.length > 10 && <Segmented label="Contest range" options={ranges} value={range} onChange={setRange} />}
      className="xl:col-span-2"
    >
      {loading ? (
        <Skeleton className="h-64" />
      ) : history.length === 0 ? (
        <p className="py-10 text-center text-sm text-fg-subtle">No rated contests yet. Your rating chart appears after your first rated contest.</p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
              <CartesianGrid stroke={gridStroke} vertical={false} />
              <XAxis dataKey="date" {...axisProps} tickFormatter={formatMonth} minTickGap={48} />
              <YAxis {...axisProps} width={40} domain={[(m) => Math.floor(m / 100) * 100 - 100, (m) => Math.ceil(m / 100) * 100 + 100]} />
              <Tooltip content={<Tip />} cursor={{ stroke: "rgba(255,255,255,0.15)" }} />
              <ReferenceLine y={peak} stroke="#3fb950" strokeDasharray="4 4" label={{ value: `Max ${peak}`, fill: "#3fb950", fontSize: 11, position: "insideTopRight" }} />
              <Line type="monotone" dataKey="newRating" stroke="#8b93ff" strokeWidth={2} dot={data.length > 40 ? false : { r: 3, fill: "#8b93ff", strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
