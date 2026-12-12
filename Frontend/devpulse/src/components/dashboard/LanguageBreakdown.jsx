import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import Panel from "../ui/Panel";
import Skeleton from "../ui/Skeleton";
import { languageColor } from "../../lib/format";

// Hover a slice or a row: both highlight together and the centre shows the detail.
export default function LanguageBreakdown({ languages, loading }) {
  const [active, setActive] = useState(null);
  const entries = Object.entries(languages || {}).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, n]) => s + n, 0);
  const current = active !== null ? entries[active] : null;

  return (
    <Panel
      title="Languages"
      description="Share of repositories by primary language"
      footer="Counts repositories, not lines of code. Based on your 100 most recently updated repositories."
    >
      {loading ? (
        <Skeleton className="h-52" />
      ) : total === 0 ? (
        <p className="text-sm text-fg-subtle">No language data available.</p>
      ) : (
        <>
          <div className="relative h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={entries.map(([name, value]) => ({ name, value }))} dataKey="value" innerRadius="62%" outerRadius="92%"
                  paddingAngle={2} stroke="none" onMouseEnter={(_, i) => setActive(i)} onMouseLeave={() => setActive(null)}>
                  {entries.map(([name], i) => (
                    <Cell key={name} fill={languageColor(name)} opacity={active === null || active === i ? 1 : 0.3} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-semibold tabular-nums">{current ? `${Math.round((current[1] / total) * 100)}%` : entries.length}</span>
              <span className="max-w-[90px] truncate text-xs text-fg-subtle">{current ? current[0] : "languages"}</span>
            </div>
          </div>
          <ul className="mt-3 space-y-1">
            {entries.map(([name, n], i) => (
              <li key={name} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
                className={`flex items-center gap-2 rounded-control px-1.5 py-1 text-sm transition-opacity ${active === null || active === i ? "opacity-100" : "opacity-40"}`}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: languageColor(name) }} />
                <span className="text-fg-muted">{name}</span>
                <span className="ml-auto tabular-nums text-fg-subtle">{n}</span>
                <span className="w-10 text-right tabular-nums">{Math.round((n / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
