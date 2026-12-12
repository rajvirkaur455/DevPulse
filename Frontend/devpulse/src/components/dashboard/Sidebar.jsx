import { Activity, LayoutDashboard, Code2, Target, GitFork, Trophy, Settings, GitCompareArrows, UserRound } from "lucide-react";
import { cn } from "../../lib/cn";
const links = [
 ["overview","Overview",LayoutDashboard],["github","GitHub",Code2],["codeforces","Codeforces",Target],["repositories","Repositories",GitFork],
 ["comparison","Developer comparison",GitCompareArrows],["achievements","Achievements",Trophy],["activity","Activity center",Activity],["profile","Profile management",UserRound],["settings","Settings",Settings],
];
export default function Sidebar({ open, onClose, profile, page="overview", onNavigate=()=>{} }) {
 return <>
 {open && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose}/>}
 <aside className={cn("fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-surface p-3","transition-transform duration-200 lg:translate-x-0",open?"translate-x-0":"-translate-x-full")}>
 <div className="flex items-center gap-2.5 px-2 py-2"><div className="flex h-7 w-7 items-center justify-center rounded-control bg-accent text-white"><Activity size={16}/></div><span className="text-sm font-semibold">DevPulse</span></div>
 <nav aria-label="Primary" className="mt-5 flex-1 space-y-0.5 overflow-y-auto">{links.map(([id,label,Icon])=><button key={id} type="button" onClick={()=>{onNavigate(id);onClose();}} aria-current={page===id?"page":undefined} className={cn("flex min-h-9 w-full items-center gap-2.5 rounded-control px-2.5 text-left text-sm transition-colors",page===id?"bg-white/[0.07] text-fg":"text-fg-muted hover:bg-white/[0.04] hover:text-fg")}><Icon size={15} className={page===id?"text-accent-fg":""}/>{label}</button>)}</nav>
 <div className="mt-3 flex items-center gap-2.5 border-t border-line px-2 pt-3">{profile?.avatar?<img src={profile.avatar} alt="" className="h-7 w-7 rounded-full"/>:<div className="h-7 w-7 rounded-full bg-raised"/>}<div className="min-w-0"><p className="truncate text-[13px] font-medium">{profile?.name||profile?.username||"No account"}</p><p className="truncate text-xs text-fg-subtle">{profile?`@${profile.username}`:"Not connected"}</p></div></div>
 </aside></>;
}
