import { GitFork, Star, Users, Code2, Trophy } from "lucide-react";
import Panel from "../components/ui/Panel";
const rules = [
  ["First repository", "Publish at least one public repository", d=>d?.analytics?.totalRepositories>=1, GitFork],
  ["Community builder", "Reach 10 GitHub followers", d=>d?.profile?.followers>=10, Users],
  ["Star collector", "Earn 10 stars across fetched public repositories", d=>d?.analytics?.totalStars>=10, Star],
  ["Polyglot", "Use at least 3 languages across public repositories", d=>Object.keys(d?.analytics?.languages||{}).length>=3, Code2],
];
const codeforcesRules = [
  ["Contest participant","Participate in at least one rated contest",d=>d?.analytics?.totalContests>=1,Trophy],
  ["Problem solver","Solve at least 100 accepted problems",d=>d?.analytics?.problemsSolved>=100,Code2],
];
export default function Achievements({ data, codeforcesData, loading }) {
 const connected=!!data;
 return <div className="space-y-5"><div><p className="text-sm text-fg-muted">Achievements</p><h1 className="mt-1 text-2xl font-semibold">Milestones</h1><p className="mt-2 text-sm text-fg-muted">Milestones are calculated from your connected public GitHub profile. No sample awards are shown.</p></div>
 {!connected && <Panel title="Connect GitHub to unlock achievements"><p className="text-sm text-fg-muted">Connect a GitHub username from the dashboard to calculate your milestones.</p></Panel>}
 {connected && <div className="grid gap-3 sm:grid-cols-2">{rules.map(([name,desc,earned,Icon])=>{const done=earned(data);return <Panel key={name}><div className="flex items-start gap-3"><div className={`rounded-lg p-2 ${done?"bg-accent/20 text-accent-fg":"bg-raised text-fg-subtle"}`}><Icon size={19}/></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-medium">{name}</h2><span className={`rounded-full px-2 py-0.5 text-[11px] ${done?"bg-success/15 text-success":"bg-raised text-fg-subtle"}`}>{done?"Unlocked":"In progress"}</span></div><p className="mt-1 text-sm text-fg-muted">{desc}</p></div></div></Panel>})}</div>}
 {codeforcesData && <><h2 className="text-sm font-medium">Codeforces milestones</h2><div className="grid gap-3 sm:grid-cols-2">{codeforcesRules.map(([name,desc,earned,Icon])=>{const done=earned(codeforcesData);return <Panel key={name}><div className="flex items-start gap-3"><div className={`rounded-lg p-2 ${done?"bg-accent/20 text-accent-fg":"bg-raised text-fg-subtle"}`}><Icon size={19}/></div><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="font-medium">{name}</h2><span className={`rounded-full px-2 py-0.5 text-[11px] ${done?"bg-success/15 text-success":"bg-raised text-fg-subtle"}`}>{done?"Unlocked":"In progress"}</span></div><p className="mt-1 text-sm text-fg-muted">{desc}</p></div></div></Panel>})}</div></>}
 {loading && <p className="text-sm text-fg-muted">Refreshing GitHub data…</p>}</div>;
}
