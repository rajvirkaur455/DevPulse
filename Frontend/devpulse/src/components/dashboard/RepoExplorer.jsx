import { useMemo, useState } from "react";
import { ExternalLink, GitFork, Search, Star } from "lucide-react";
import Panel from "../ui/Panel";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Badge from "../ui/Badge";
import Skeleton from "../ui/Skeleton";
import EmptyState from "../ui/EmptyState";
import { formatDate, languageColor } from "../../lib/format";

const PAGE = 8;
const sorters = {
  updated: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
  stars: (a, b) => b.stars - a.stars || a.name.localeCompare(b.name),
  forks: (a, b) => b.forks - a.forks || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
};

export default function RepoExplorer({ repos, loading }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [sort, setSort] = useState("updated");
  const [hideForks, setHideForks] = useState(false);
  const [visible, setVisible] = useState(PAGE);

  const languages = useMemo(() => [...new Set(repos.map((r) => r.language).filter(Boolean))].sort(), [repos]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos
      .filter((r) => (language === "all" || r.language === language) && !(hideForks && r.isFork))
      .filter((r) => !q || r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q))
      .sort(sorters[sort]);
  }, [repos, query, language, sort, hideForks]);

  const change = (setter) => (e) => { setter(e.target.value); setVisible(PAGE); };
  const clear = () => { setQuery(""); setLanguage("all"); setHideForks(false); setVisible(PAGE); };
  const filtersActive = query || language !== "all" || hideForks;

  return (
    <Panel
      title="Repositories"
      description={loading ? "Loading repositories…" : `${filtered.length} of ${repos.length} fetched repositories`}
      bodyClassName="p-2 sm:p-2"
      footer={!loading && filtered.length > 0 ? `Showing ${Math.min(visible, filtered.length)} of ${filtered.length}` : undefined}
    >
      <div className="flex flex-wrap items-center gap-2 p-2">
        <div className="min-w-[160px] flex-1">
          <Input icon={Search} aria-label="Search repositories" placeholder="Search repositories" value={query} onChange={change(setQuery)} />
        </div>
        <Select label="Filter by language" value={language} onChange={change(setLanguage)}>
          <option value="all">All languages</option>
          {languages.map((l) => <option key={l} value={l}>{l}</option>)}
        </Select>
        <Select label="Sort repositories" value={sort} onChange={change(setSort)}>
          <option value="updated">Recently updated</option>
          <option value="stars">Most stars</option>
          <option value="forks">Most forks</option>
          <option value="name">Name A–Z</option>
        </Select>
        <label className="flex h-8 items-center gap-2 px-1 text-[13px] text-fg-muted">
          <input type="checkbox" checked={hideForks} onChange={(e) => { setHideForks(e.target.checked); setVisible(PAGE); }} className="accent-[#5e6ad2]" />
          Hide forks
        </label>
      </div>

      {loading ? (
        <div className="space-y-2 p-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>
      ) : repos.length === 0 ? (
        <EmptyState title="No repositories found" description="This account has no public repositories yet." className="m-2" />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching repositories" description="Try a different search or remove a filter." className="m-2"
          action={filtersActive && <Button size="sm" onClick={clear}>Clear filters</Button>} />
      ) : (
        <>
          <ul>
            {filtered.slice(0, visible).map((r) => (
              <li key={r.name}>
                <a href={r.url} target="_blank" rel="noreferrer" className="group block rounded-control px-3 py-3 transition-colors duration-150 hover:bg-white/[0.04]">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <span className="truncate">{r.name}</span>
                    {r.isFork && <Badge>Fork</Badge>}
                    <ExternalLink size={12} className="shrink-0 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" />
                  </p>
                  <p className="mt-0.5 truncate text-[13px] text-fg-subtle">{r.description || "No description"}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fg-subtle">
                    {r.language && (
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: languageColor(r.language) }} />{r.language}
                      </span>
                    )}
                    <span className="flex items-center gap-1 tabular-nums"><Star size={12} /> {r.stars}</span>
                    <span className="flex items-center gap-1 tabular-nums"><GitFork size={12} /> {r.forks}</span>
                    <span className="sm:ml-auto">Updated {formatDate(r.updatedAt)}</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>
          {filtered.length > visible && (
            <div className="p-2"><Button className="w-full" onClick={() => setVisible((v) => v + PAGE)}>Show more</Button></div>
          )}
        </>
      )}
    </Panel>
  );
}
