import { useState } from "react";
import { GitCompareArrows } from "lucide-react";
import { getGitHubData } from "../api/githubApi";
import { getCodeforcesData } from "../api/codeforcesApi";
import Panel from "../components/ui/Panel";
import Button from "../components/ui/Button";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function DeveloperComparison({ profile }) {
  const [first, setFirst] = useState(profile?.username || "");
  const [second, setSecond] = useState("");
  const [a, setA] = useState(null);
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [cfHandleA, setCfHandleA] = useState("");
  const [cfHandleB, setCfHandleB] = useState("");
  const [cfA, setCfA] = useState(null);
  const [cfB, setCfB] = useState(null);
  const validHandle = (value) => /^[A-Za-z0-9_.-]{1,39}$/.test(value.trim());
  async function compare(e) {
    e.preventDefault();
    if (!first.trim() || !second.trim() || first.trim().toLowerCase() === second.trim().toLowerCase()) {
      setError("Enter two different GitHub usernames."); return;
    }
    if (!validHandle(first) || !validHandle(second)) {
      setError("GitHub usernames may contain letters, numbers, hyphens and underscores only."); return;
    }
    if ((cfHandleA.trim() && !validHandle(cfHandleA)) || (cfHandleB.trim() && !validHandle(cfHandleB))) {
      setError("Enter valid Codeforces handles."); return;
    }
    setLoading(true); setError(""); setA(null); setB(null);
    try {
      const [left, right] = await Promise.all([getGitHubData(first.trim()), getGitHubData(second.trim())]);
      if (!left.success || !right.success) throw new Error("One or both GitHub profiles could not be loaded. Check the usernames or API rate limit.");
      setA(left); setB(right);
      if (cfHandleA.trim() && cfHandleB.trim()) {
        const [leftCf, rightCf] = await Promise.allSettled([getCodeforcesData(cfHandleA.trim()), getCodeforcesData(cfHandleB.trim())]);
        setCfA(leftCf.status==="fulfilled"&&leftCf.value.success ? leftCf.value : null);
        setCfB(rightCf.status==="fulfilled"&&rightCf.value.success ? rightCf.value : null);
      } else {
        setCfA(null); setCfB(null);
      }
    } catch (err) { setError(err.response?.data?.message || err.message || "Comparison failed."); }
    finally { setLoading(false); }
  }
  const metrics = [
    ["Public repositories", x => x.profile.publicRepos],
    ["Followers", x => x.profile.followers],
    ["Following", x => x.profile.following],
    ["Stars on fetched repositories", x => x.analytics.totalStars],
    ["Languages used", x => Object.keys(x.analytics.languages || {}).length],
  ];
  return <div className="space-y-5">
    <div><p className="text-sm text-fg-muted">Developer comparison</p><h1 className="mt-1 text-2xl font-semibold">Compare GitHub profiles</h1><p className="mt-2 text-sm text-fg-muted">Compare public profile and repository data fetched live from GitHub.</p></div>
    <Panel title="Choose developers" description="Both profiles are fetched from the GitHub API.">
      <form onSubmit={compare} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="text-xs text-fg-muted">Developer 1<input value={first} onChange={e=>setFirst(e.target.value)} className="mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg" placeholder="GitHub username" /></label>
        <label className="text-xs text-fg-muted">Developer 2<input value={second} onChange={e=>setSecond(e.target.value)} className="mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg" placeholder="GitHub username" /></label>
        <div className="flex items-end"><Button type="submit" disabled={loading}><GitCompareArrows size={15}/>{loading ? "Comparing…" : "Compare"}</Button></div>
      </form>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-fg-muted">Optional Codeforces handle 1<input value={cfHandleA} onChange={e=>setCfHandleA(e.target.value)} className="mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg" placeholder="Codeforces handle" /></label>
        <label className="text-xs text-fg-muted">Optional Codeforces handle 2<input value={cfHandleB} onChange={e=>setCfHandleB(e.target.value)} className="mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg" placeholder="Codeforces handle" /></label>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
    </Panel>
    {a && b && <Panel title="Comparison results" description="Values reflect public data returned by GitHub at comparison time.">
      <div className="grid grid-cols-2 gap-3 border-b border-line pb-4">
        {[a,b].map((x,i)=><div key={i} className="flex items-center gap-3 min-w-0"><img src={x.profile.avatar} alt="" className="h-10 w-10 rounded-full"/><div className="min-w-0"><p className="truncate font-medium">{x.profile.name || x.profile.username}</p><a className="text-xs text-accent-fg" href={x.profile.profileUrl} target="_blank" rel="noreferrer">@{x.profile.username}</a></div></div>)}
      </div>
      <div className="divide-y divide-line">{metrics.map(([label,get])=><div key={label} className="grid grid-cols-[1fr_1fr_1fr] gap-2 py-3 text-sm"><span className="text-fg-muted">{label}</span><strong className="text-center tabular-nums">{get(a)}</strong><strong className="text-center tabular-nums">{get(b)}</strong></div>)}</div>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={metrics.map(([label,get])=>({name:label,Developer1:get(a),Developer2:get(b)}))}>
            <CartesianGrid stroke="rgba(255,255,255,.08)" />
            <XAxis dataKey="name" tick={{fill:"#a1a1aa",fontSize:11}} interval={0} />
            <YAxis tick={{fill:"#a1a1aa",fontSize:11}} allowDecimals={false} />
            <Tooltip contentStyle={{background:"#16171a",border:"1px solid rgba(255,255,255,.1)"}} />
            <Legend />
            <Bar dataKey="Developer1" fill="#5e6ad2" />
            <Bar dataKey="Developer2" fill="#3fb950" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {cfA&&cfB&&<div className="mt-4 border-t border-line pt-4"><h3 className="mb-3 text-sm font-medium">Codeforces comparison</h3><div className="grid grid-cols-3 gap-2 text-sm"><span className="text-fg-muted">Metric</span><strong className="text-center">{cfA.profile.handle}</strong><strong className="text-center">{cfB.profile.handle}</strong>{[
        ["Current rating",(x)=>x.profile.rating??"Unrated"],["Max rating",(x)=>x.profile.maxRating??"Unrated"],["Contests",(x)=>x.analytics.totalContests],["Problems solved",(x)=>x.analytics.problemsSolved],["Submissions",(x)=>x.analytics.totalSubmissions]
      ].map(([label,get])=><div className="contents" key={label}><span className="text-fg-muted">{label}</span><strong className="text-center">{get(cfA)}</strong><strong className="text-center">{get(cfB)}</strong></div>)}</div></div>}
      <p className="mt-3 text-xs text-fg-subtle">Repository stars are calculated from the repositories returned by the API (up to 100), not lifetime contribution totals.</p>
    </Panel>}
  </div>;
}
