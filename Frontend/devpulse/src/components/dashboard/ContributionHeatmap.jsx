import Panel from "../ui/Panel";

// DEMO DATA: deterministic pseudo-random pattern (stable across reloads).
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const cells = Array.from({ length: 91 }, (_, i) => ({ id: i, level: Math.floor(rand() * 5) }));
const shade = ["bg-white/[0.05]", "bg-accent/25", "bg-accent/45", "bg-accent/70", "bg-accent-fg"];

export default function ContributionHeatmap() {
  return (
    <Panel
      demo
      title="Contribution activity"
      description="Sample 13-week pattern"
      footer="Sample pattern only. Real contribution history is not connected yet."
    >
      <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-1" role="img" aria-label="Sample contribution heatmap">
        {cells.map((c) => <div key={c.id} className={`h-3 w-3 rounded-[3px] ${shade[c.level]}`} />)}
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs text-fg-subtle">
        Less {shade.map((s) => <span key={s} className={`h-3 w-3 rounded-[3px] ${s}`} />)} More
      </div>
    </Panel>
  );
}
