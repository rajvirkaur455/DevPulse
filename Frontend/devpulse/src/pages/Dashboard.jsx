import { useEffect, useState } from "react";
import { Clock, Code2, GitFork, Star, Users, Trophy } from "lucide-react";

import { getGitHubData } from "../api/githubApi";
import { getCodeforcesData } from "../api/codeforcesApi";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";
import Welcome from "../components/dashboard/Welcome";
import ProfileCard from "../components/dashboard/ProfileCard";
import StatCard from "../components/dashboard/StatCard";
import RepoExplorer from "../components/dashboard/RepoExplorer";
import StarsChart from "../components/dashboard/StarsChart";
import LanguageBreakdown from "../components/dashboard/LanguageBreakdown";
import CodeforcesPanel from "../components/dashboard/CodeforcesPanel";
import ErrorState from "../components/ui/ErrorState";
import Badge from "../components/ui/Badge";
import { timeAgo } from "../lib/format";
import { updateMyProfile } from "../api/userApi";
import DeveloperComparison from "./DeveloperComparison";
import Achievements from "./Achievements";
import ActivityCenter from "./ActivityCenter";
import Settings from "./Settings";
import ProfileManagement from "./ProfileManagement";
import { getAchievementSummary } from "../lib/achievements";

export default function Dashboard({ user, page = "overview", onNavigate = () => {}, onUserUpdate = () => {}, onLogout = () => {} }) {
  // GITHUB STATES
  const [githubHandle, setGithubHandle] = useState(() => user?.githubUsername || "");
  const [activeGithubHandle, setActiveGithubHandle] = useState(() => user?.githubUsername || "");
  const [refreshKey, setRefreshKey] = useState(0);
  const [githubData, setGithubData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // CODEFORCES STATES
  const [codeforcesHandle, setCodeforcesHandle] = useState(() => user?.codeforcesUsername || "");
  const [activeCodeforcesHandle, setActiveCodeforcesHandle] = useState(() => user?.codeforcesUsername || "");
  const [codeforcesRefreshKey, setCodeforcesRefreshKey] = useState(0);
  const [codeforcesData, setCodeforcesData] = useState(null);
  const [codeforcesLoading, setCodeforcesLoading] = useState(false);
  const [codeforcesError, setCodeforcesError] = useState("");

  const [navOpen, setNavOpen] = useState(false);
  const [compact, setCompact] = useState(() => user?.settings?.compactMode ?? false);
  useEffect(() => {
    document.documentElement.dataset.theme = user?.settings?.theme === "light" ? "light" : "dark";
  }, [user?.settings?.theme]);
  useEffect(() => {
    const update = (event) => setCompact(event.detail?.compact ?? false);
    window.addEventListener("devpulse:preferences", update);
    return () => window.removeEventListener("devpulse:preferences", update);
  }, []);

  // FETCH GITHUB DATA (ignores stale responses if the handle changes mid-request)
  useEffect(() => {
    let cancelled = false;
    const fetchGitHubData = async () => {
      if (!activeGithubHandle.trim()) return;
      try {
        setLoading(true);
        setError("");
        setGithubData(null);
        const data = await getGitHubData(activeGithubHandle.trim());
        if (cancelled) return;
        if (!data.success) throw new Error(data.message || "GitHub API request failed");
        setGithubData(data);
      } catch (err) {
        if (cancelled) return;
        console.error("GitHub API Error:", err);
        setError(err.response?.data?.message || err.message || "Unable to fetch GitHub data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchGitHubData();
    return () => { cancelled = true; };
  }, [activeGithubHandle, refreshKey]);

  useEffect(() => {
    let cancelled = false;
    if (!activeCodeforcesHandle.trim()) return undefined;

    async function fetchCodeforcesData() {
      setCodeforcesLoading(true);
      setCodeforcesError("");
      try {
        const data = await getCodeforcesData(activeCodeforcesHandle.trim());
        if (!data.success) throw new Error(data.message || "Codeforces request failed");
        if (!cancelled) setCodeforcesData(data);
      } catch (err) {
        if (cancelled) return;
        console.error("Codeforces API Error:", err);
        setCodeforcesError(err.response?.data?.message || err.message || "Unable to fetch Codeforces data");
      } finally {
        if (!cancelled) setCodeforcesLoading(false);
      }
    }

    fetchCodeforcesData();
    return () => { cancelled = true; };
  }, [activeCodeforcesHandle, codeforcesRefreshKey]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setNavOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const refreshGitHub = () => setRefreshKey((k) => k + 1);

  function applyProfileUpdate(updatedUser) {
    onUserUpdate(updatedUser);
    setGithubHandle(updatedUser.githubUsername || "");
    setActiveGithubHandle(updatedUser.githubUsername || "");
    setCodeforcesHandle(updatedUser.codeforcesUsername || "");
    setActiveCodeforcesHandle(updatedUser.codeforcesUsername || "");
    if (!updatedUser.githubUsername) setGithubData(null);
    if (!updatedUser.githubUsername) {
      setLoading(false);
      setError("");
    }
    if (!updatedUser.codeforcesUsername) {
      setCodeforcesData(null);
      setCodeforcesError("");
      setCodeforcesLoading(false);
    }
  }

  // CONNECT GITHUB (re-submitting the same username now refetches)
  const handleGitHubConnect = async (e) => {
    e.preventDefault();
    const handle = githubHandle.trim();
    if (!handle) {
      setError("Please enter a GitHub username");
      return;
    }
    try {
      setError("");
      const updatedUser = await updateMyProfile({ githubUsername: handle });
      applyProfileUpdate(updatedUser);
      if (handle === activeGithubHandle) refreshGitHub();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save the GitHub username.");
    }
  };

  // CONNECT CODEFORCES
  const handleCodeforcesConnect = async (e) => {
    e?.preventDefault();
    if (!codeforcesHandle.trim()) {
      setCodeforcesError("Please enter a Codeforces handle");
      return;
    }
    try {
      setCodeforcesError("");
      const updatedUser = await updateMyProfile({ codeforcesUsername: codeforcesHandle.trim() });
      onUserUpdate(updatedUser);
      setActiveCodeforcesHandle(codeforcesHandle.trim());
      setCodeforcesRefreshKey((key) => key + 1);
    } catch (err) {
      console.error("Codeforces API Error:", err);
      setCodeforcesError(err.response?.data?.message || err.message || "Unable to save the Codeforces handle.");
    }
  };

  const profile = githubData?.profile;
  const analytics = githubData?.analytics;
  const topLanguage = Object.entries(analytics?.languages || {}).sort((a, b) => b[1] - a[1])[0]?.[0];

  // Derived from real API data. `allRepositories` is additive; older backends fall back to the 6 recent repos.
  const repoList = githubData?.allRepositories ?? githubData?.repositories ?? [];
  const originals = repoList.filter((r) => !r.isFork).length;
  const forksReceived = repoList.reduce((s, r) => s + r.forks, 0);
  const topRepo = [...repoList].sort((a, b) => b.stars - a.stars)[0];
  const lastUpdated = repoList.reduce((m, r) => (r.updatedAt > m ? r.updatedAt : m), "");
  const languageCount = Object.keys(analytics?.languages || {}).length;
  const achievementSummary = getAchievementSummary(githubData, codeforcesData);

  return (
    <div data-density={compact ? "compact" : "comfortable"} className="min-h-screen bg-canvas text-fg">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} profile={profile} page={page} onNavigate={onNavigate} />

      <div className="lg:pl-60">
        <Header
          handle={githubHandle}
          onHandleChange={setGithubHandle}
          onSubmit={handleGitHubConnect}
          onRefresh={refreshGitHub}
          loading={loading}
          onMenu={() => setNavOpen(true)}
          user={user}
          onNavigate={onNavigate}
          onLogout={onLogout}
          pageTitle={{comparison:"Developer comparison",achievements:"Achievements",activity:"Activity center",settings:"Settings",profile:"Profile management"}[page] || "Overview"}
        />

        <main id="overview" className="mx-auto max-w-[1200px] space-y-8 px-4 py-6 sm:px-6">
          {page === "comparison" ? <DeveloperComparison profile={profile} /> :
           page === "achievements" ? <Achievements data={githubData} codeforcesData={codeforcesData} loading={loading} /> :
           page === "activity" ? <ActivityCenter data={githubData} githubHandle={activeGithubHandle} codeforcesHandle={codeforcesHandle} /> :
           page === "settings" ? <Settings key={user?.id} user={user} onUserUpdate={applyProfileUpdate} /> :
           page === "profile" ? <ProfileManagement onUserUpdate={applyProfileUpdate} /> :
           <>
          {error && <ErrorState title="Couldn't load GitHub data" message={error} onRetry={refreshGitHub} />}

          <section id="github" className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2"><Welcome data={githubData} loading={loading} topLanguage={topLanguage} /></div>
            <ProfileCard profile={profile} loading={loading} codeforcesHandle={codeforcesData?.profile?.handle} />
          </section>

          <section aria-label="GitHub statistics">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-medium">GitHub overview</h2>
              {githubData && <Badge tone="live" dot>Live data</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-7">
              <StatCard label="Repositories" value={analytics?.totalRepositories} icon={GitFork} loading={loading} hint={repoList.length ? `${originals} original, ${repoList.length - originals} forks` : "Public"} />
              <StatCard label="Total stars" value={analytics?.totalStars} icon={Star} loading={loading} hint={topRepo?.stars ? `Top: ${topRepo.name}` : "Across recent 100 repos"} />
              <StatCard label="Forks received" value={githubData ? forksReceived : undefined} icon={GitFork} loading={loading} hint="Across fetched repos" />
              <StatCard label="Followers" value={profile?.followers} icon={Users} loading={loading} hint={profile && `Following ${profile.following}`} />
              <StatCard label="Languages" value={githubData ? languageCount : undefined} icon={Code2} loading={loading} hint={topLanguage && `Mostly ${topLanguage}`} />
              <StatCard label="Last updated" value={lastUpdated ? timeAgo(lastUpdated) : undefined} icon={Clock} loading={loading} hint="Most recent repo activity" />
              <StatCard
                label="Achievement completion"
                value={githubData ? `${achievementSummary.githubPercentage}%` : undefined}
                icon={Trophy}
                loading={loading}
                hint={githubData ? `${achievementSummary.githubUnlocked.length} of 4 GitHub achievements` : "GitHub milestones"}
              />
            </div>          </section>

          <section id="repositories" className="grid gap-4 xl:grid-cols-3">
            <div className="xl:col-span-2"><RepoExplorer repos={repoList} loading={loading} /></div>
            <div className="space-y-4">
              <LanguageBreakdown languages={analytics?.languages} loading={loading} />
              <StarsChart repos={repoList} loading={loading} />
            </div>
          </section>

          <section id="codeforces">
            <CodeforcesPanel
              handle={codeforcesHandle}
              onHandleChange={setCodeforcesHandle}
              onSubmit={handleCodeforcesConnect}
              onRetry={() => handleCodeforcesConnect()}
              data={codeforcesData}
              loading={codeforcesLoading}
              error={codeforcesError}
            />
          </section>

           </>
          }
        </main>
      </div>
    </div>
  );
}
