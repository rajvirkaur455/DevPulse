import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Panel from "../ui/Panel";
import Skeleton from "../ui/Skeleton";
import { axisProps, tooltipStyle } from "../../lib/chartTheme";

export default function StarsChart({ repos, loading }) {
  const top = [...repos].filter((r) => r.stars > 0).sort((a, b) => b.stars - a.stars).slice(0, 6);
  return (
    <Panel title="Top repositories by stars" description="Most starred of your fetched repositories">
      {loading ? (
        <Skeleton className="h-44" />
      ) : top.length === 0 ? (
        <p className="text-sm text-fg-subtle">None of your repositories have stars yet.</p>
      ) : (
        <div style={{ height: top.length * 36 + 16 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={top} layout="vertical" margin={{ left: 0, right: 12 }}>
              <XAxis type="number" hide allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={96} {...axisProps} tickFormatter={(v) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)} />
              <Tooltip cursor={{ fill: "rgba(255,255,255,0.04)" }} contentStyle={tooltipStyle} formatter={(v) => [v, "Stars"]} />
              <Bar dataKey="stars" fill="#8b93ff" radius={[0, 4, 4, 0]} barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
