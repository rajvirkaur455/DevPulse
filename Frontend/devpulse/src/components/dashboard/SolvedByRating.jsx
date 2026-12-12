import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Panel from "../ui/Panel";
import Skeleton from "../ui/Skeleton";
import { axisProps, gridStroke, tooltipStyle } from "../../lib/chartTheme";

export default function SolvedByRating({ solvedByRating, loading }) {
  const data = Object.entries(solvedByRating || {}).map(([rating, count]) => ({ rating: Number(rating), count })).sort((a, b) => a.rating - b.rating);
  return (
    <Panel title="Solved by difficulty" description="Unique accepted problems per problem rating">
      {loading ? (
        <Skeleton className="h-64" />
      ) : data.length === 0 ? (
        <p className="py-10 text-center text-sm text-fg-subtle">No rated problems solved yet.</p>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ left: 0, right: 4, top: 8 }}>
              <CartesianGrid stroke={gridStroke} vertical={false} />
              <XAxis dataKey="rating" {...axisProps} minTickGap={12} />
              <YAxis {...axisProps} width={28} allowDecimals={false} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} contentStyle={tooltipStyle} labelFormatter={(l) => `Rating ${l}`} formatter={(v) => [v, "Solved"]} />
              <Bar dataKey="count" fill="#3fb950" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
