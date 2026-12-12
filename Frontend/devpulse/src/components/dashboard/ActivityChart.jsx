import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Panel from "../ui/Panel";

// DEMO DATA: hardcoded sample. Real activity integration is not built yet.
const data = [
  { day: "Mon", commits: 12, problems: 5 }, { day: "Tue", commits: 19, problems: 8 },
  { day: "Wed", commits: 15, problems: 6 }, { day: "Thu", commits: 28, problems: 11 },
  { day: "Fri", commits: 21, problems: 9 }, { day: "Sat", commits: 32, problems: 14 },
  { day: "Sun", commits: 25, problems: 10 },
];

export default function ActivityChart() {
  return (
    <Panel demo title="Activity overview" description="Sample weekly commits and problems solved" className="xl:col-span-2">
      <div className="mb-3 flex gap-4 text-xs text-fg-subtle">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-accent-fg" />Sample commits</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" />Sample problems</span>
      </div>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="gc" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b93ff" stopOpacity={0.25} /><stop offset="100%" stopColor="#8b93ff" stopOpacity={0} /></linearGradient>
              <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3fb950" stopOpacity={0.2} /><stop offset="100%" stopColor="#3fb950" stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="day" stroke="#8a8a94" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis stroke="#8a8a94" tickLine={false} axisLine={false} fontSize={12} width={28} />
            <Tooltip contentStyle={{ background: "#16171a", border: "1px solid rgba(255,255,255,0.13)", borderRadius: 8, fontSize: 12 }} />
            <Area type="monotone" dataKey="commits" stroke="#8b93ff" strokeWidth={2} fill="url(#gc)" />
            <Area type="monotone" dataKey="problems" stroke="#3fb950" strokeWidth={2} fill="url(#gp)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  );
}
