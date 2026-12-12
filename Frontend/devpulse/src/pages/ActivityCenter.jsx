import { useEffect, useMemo, useState } from "react";
import { Search, ExternalLink } from "lucide-react";
import Panel from "../components/ui/Panel";
import Select from "../components/ui/Select";
import { getGitHubEvents } from "../api/githubApi";
import { getCodeforcesData } from "../api/codeforcesApi";

export default function ActivityCenter({ githubHandle, codeforcesHandle }) {
 const [query,setQuery]=useState("");
 const [filter,setFilter]=useState("all");
 const [sort,setSort]=useState("newest");
 const [githubEvents,setGithubEvents]=useState([]);
 const [codeforcesData,setCodeforcesData]=useState(null);
 const [loading,setLoading]=useState(false);
 const [error,setError]=useState("");
 useEffect(()=>{
   let cancelled=false;
   async function load(){
     setLoading(true); setError("");
     try {
       const requests=[];
       if(githubHandle) requests.push(getGitHubEvents(githubHandle).then(r=>({github:r})));
       if(codeforcesHandle) requests.push(getCodeforcesData(codeforcesHandle).then(r=>({codeforces:r})));
       const results=await Promise.allSettled(requests);
       if(cancelled)return;
       const githubResult=results.find(r=>r.status==="fulfilled"&&r.value.github);
       const cfResult=results.find(r=>r.status==="fulfilled"&&r.value.codeforces);
       setGithubEvents(githubResult?.value.github.events||[]);
       setCodeforcesData(cfResult?.value.codeforces||null);
       if(results.every(r=>r.status==="rejected")) setError("Activity data could not be loaded.");
     } finally { if(!cancelled)setLoading(false); }
   }
   if(githubHandle||codeforcesHandle) load();
   return ()=>{cancelled=true};
 },[githubHandle,codeforcesHandle]);
 const items=useMemo(()=>{
   const github=githubEvents.map(event=>{
     const action=event.type?.replace(/([A-Z])/g," $1").trim()||"GitHub event";
     return {id:`gh-${event.id}`,source:"GitHub",title:`${action}${event.repo?` · ${event.repo}`:""}`,detail:action,at:event.createdAt,url:event.repo?`https://github.com/${event.repo}`:null};
   });
   const codeforces=(codeforcesData?.recentSubmissions||[]).map(submission=>({
     id:`cf-${submission.id}`,source:"Codeforces",title:`${submission.problemName||"Unknown problem"} · ${submission.verdict||"Submitted"}`,detail:[submission.language,submission.problemRating?`Rating ${submission.problemRating}`:""].filter(Boolean).join(" · "),at:submission.createdAt,
     url:submission.contestId&&submission.problemIndex?`https://codeforces.com/problemset/problem/${submission.contestId}/${submission.problemIndex}`:null
   }));
   return [...github,...codeforces].filter(item=>filter==="all"||item.source===filter)
     .filter(item=>`${item.title} ${item.detail||""}`.toLowerCase().includes(query.toLowerCase()))
     .sort((a,b)=>sort==="oldest"?new Date(a.at)-new Date(b.at):new Date(b.at)-new Date(a.at));
 },[githubEvents,codeforcesData,filter,query,sort]);
 return <div className="space-y-5"><div><p className="text-sm text-fg-muted">Activity center</p><h1 className="mt-1 text-2xl font-semibold">Developer activity</h1><p className="mt-2 text-sm text-fg-muted">Public GitHub events and Codeforces submissions fetched from the live APIs.</p></div>
 <Panel title="Activity feed" description={loading?"Loading activity…":`${items.length} matching events`}>
  <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_160px_160px]"><div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-fg-subtle"/><input aria-label="Search activity" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search activity" className="w-full rounded-control border border-line bg-raised py-2 pl-9 pr-3 text-sm"/></div><Select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Filter activity"><option value="all">All sources</option><option value="GitHub">GitHub</option><option value="Codeforces">Codeforces</option></Select><Select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort activity"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></Select></div>
  {error&&<p role="alert" className="mb-3 text-sm text-danger">{error}</p>}
  {!githubHandle&&!codeforcesHandle?<p className="text-sm text-fg-muted">Connect a GitHub or Codeforces account in Settings or the dashboard.</p>:items.length===0?<p className="text-sm text-fg-muted">{loading?"Fetching activity…":"No matching activity is available for the connected accounts."}</p>:<div className="divide-y divide-line">{items.map(item=><div key={item.id} className="flex flex-wrap items-start justify-between gap-3 py-3"><div className="min-w-0">{item.url?<a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-accent-fg">{item.title}<ExternalLink size={12}/></a>:<p className="text-sm font-medium">{item.title}</p>}<p className="mt-1 text-xs text-fg-muted">{item.source}{item.detail?` · ${item.detail}`:""}</p></div><time className="text-xs text-fg-subtle">{item.at?new Date(item.at).toLocaleString(): "Timestamp unavailable"}</time></div>)}</div>}
 </Panel></div>;
}
