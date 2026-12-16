import { useEffect, useMemo, useState } from "react";
import { Download, GitFork, Star, Users, Code2, Trophy, Share2, Award, Sparkles } from "lucide-react";
import Panel from "../components/ui/Panel";
import Button from "../components/ui/Button";
import {
  githubAchievements,
  codeforcesAchievements,
  getAchievementSummary,
} from "../lib/achievements";

const githubIcons = [GitFork, Users, Star, Code2];
const codeforcesIcons = [Trophy, Code2];

function AchievementCard({ item, done, Icon, compact = false }) {
  return (
    <Panel className={done ? "border-accent/40 bg-accent/[0.03]" : ""}>
      <div className="flex h-full items-start gap-3">
        <div className={`rounded-lg p-2 ${done ? "bg-accent/20 text-accent-fg" : "bg-raised text-fg-subtle"}`}>
          <Icon size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-medium">{item.name}</h2>
            <span className={`rounded-full px-2 py-0.5 text-[11px] ${done ? "bg-success/15 text-success" : "bg-raised text-fg-subtle"}`}>
              {done ? `Unlocked - ${item.xp} XP` : "In progress"}
            </span>
          </div>
          <p className={`mt-1 text-sm text-fg-muted ${compact ? "line-clamp-2" : ""}`}>{item.description}</p>
        </div>
      </div>
    </Panel>
  );
}

export default function Achievements({ data, codeforcesData, loading }) {
  const connected = !!data;
  const summary = useMemo(
    () => getAchievementSummary(data, codeforcesData),
    [data, codeforcesData]
  );
  const handle = data?.profile?.login || "DevPulse";
  const storageKey = `devpulse:achievements:${handle}`;
  const [celebration, setCelebration] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!connected) return undefined;
    let previous = [];
    try {
      previous = JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch {
      previous = [];
    }
    const newlyUnlocked = summary.unlocked.filter((item) => !previous.includes(item.id));
    const ids = summary.unlocked.map((item) => item.id);
    localStorage.setItem(storageKey, JSON.stringify(ids));
    if (newlyUnlocked.length) {
      const unlockedItem = newlyUnlocked[newlyUnlocked.length - 1];
      const startTimer = setTimeout(() => setCelebration(unlockedItem), 0);
      const clearTimer = setTimeout(() => setCelebration(null), 4200);
      return () => {
        clearTimeout(startTimer);
        clearTimeout(clearTimer);
      };
    }
    return undefined;
  }, [connected, storageKey, summary.unlocked]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2400);
  };

  const createCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const context = canvas.getContext("2d");
    const gradient = context.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, "#11131c");
    gradient.addColorStop(1, "#262d65");
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1200, 630);

    context.fillStyle = "#ededef";
    context.font = "700 58px sans-serif";
    context.fillText(summary.githubComplete ? "GitHub Master" : "DevPulse Achievements", 80, 120);
    context.font = "500 34px sans-serif";
    context.fillStyle = "#b9bdd2";
    context.fillText(`@${handle}`, 82, 180);

    context.fillStyle = "#5e6ad2";
    context.beginPath();
    context.arc(1000, 315, 170, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffffff";
    context.textAlign = "center";
    context.font = "800 72px sans-serif";
    context.fillText(`${summary.percentage}%`, 1000, 310);
    context.font = "600 28px sans-serif";
    context.fillText("COMPLETE", 1000, 355);

    context.textAlign = "left";
    context.font = "700 44px sans-serif";
    context.fillStyle = "#ffffff";
    context.fillText(`${summary.unlocked.length} / ${summary.total} achievements`, 80, 310);
    context.font = "600 34px sans-serif";
    context.fillStyle = "#8b93ff";
    context.fillText(`${summary.totalXP} XP earned`, 82, 370);

    context.fillStyle = "rgba(255,255,255,0.12)";
    context.fillRect(80, 430, 760, 18);
    context.fillStyle = "#3fb950";
    context.fillRect(80, 430, 760 * (summary.percentage / 100), 18);
    context.fillStyle = "#a1a1aa";
    context.font = "500 24px sans-serif";
    context.fillText("DEV PULSE", 82, 530);
    return canvas;
  };

  const downloadCard = () => {
    if (!connected) return;
    const canvas = createCard();
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `devpulse-achievements-${handle}.png`;
      link.click();
      URL.revokeObjectURL(url);
      showToast("Achievement card downloaded");
    }, "image/png");
  };

  const shareCard = async () => {
    if (!connected) return;
    const canvas = createCard();
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], `devpulse-achievements-${handle}.png`, { type: "image/png" });
      const text = `${handle} unlocked ${summary.unlocked.length}/${summary.total} achievements and earned ${summary.totalXP} XP on DevPulse!`;
      try {
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ title: "My DevPulse achievements", text, files: [file] });
        } else if (navigator.share) {
          await navigator.share({ title: "My DevPulse achievements", text, url: window.location.href });
        } else {
          await navigator.clipboard.writeText(text);
          showToast("Achievement summary copied");
        }
      } catch (error) {
        if (error?.name !== "AbortError") showToast("Unable to share right now");
      }
    }, "image/png");
  };

  return (
    <div className="space-y-5">
      {celebration && (
        <div className="achievement-celebration" role="status" aria-live="polite">
          <div className="confetti" aria-hidden="true">
            {Array.from({ length: 18 }, (_, index) => (
              <span key={index} style={{ "--i": index }} />
            ))}
          </div>
          <div className="achievement-celebration-card">
            <Sparkles size={22} />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-accent-fg">Achievement unlocked</p>
              <p className="mt-1 font-semibold">{celebration.name} - +{celebration.xp} XP</p>
            </div>
          </div>
        </div>
      )}
      {toast && <div className="achievement-toast" role="status">{toast}</div>}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-fg-muted">Achievements</p>
          <h1 className="mt-1 text-2xl font-semibold">Milestones</h1>
          <p className="mt-2 text-sm text-fg-muted">Milestones are calculated from your connected profiles.</p>
        </div>
        {connected && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={downloadCard}><Download size={15} />Download card</Button>
            <Button variant="primary" onClick={shareCard}><Share2 size={15} />Share</Button>
          </div>
        )}
      </div>

      {connected && (
        <div className="grid gap-3 lg:grid-cols-[1fr_280px]">
          <Panel title="Achievement progress" description={`${summary.unlocked.length} of ${summary.total} milestones unlocked`}>
            <div className="flex items-center gap-4">
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-raised">
                <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${summary.percentage}%` }} />
              </div>
              <span className="text-sm font-semibold">{summary.percentage}%</span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-fg-muted">Total XP</span>
              <span className="font-semibold text-accent-fg">{summary.totalXP} XP</span>
            </div>
          </Panel>
          {summary.githubComplete ? (
            <Panel className="border-warning/40 bg-warning/[0.07]">
              <div className="flex h-full items-center gap-3">
                <div className="rounded-full bg-warning/20 p-3 text-warning"><Award size={28} /></div>
                <div><p className="text-xs uppercase tracking-[0.16em] text-warning">Special badge</p><h2 className="mt-1 text-lg font-semibold">GitHub Master</h2><p className="text-xs text-fg-muted">All 4 GitHub achievements complete</p></div>
              </div>
            </Panel>
          ) : (
            <Panel title="GitHub Master" description={`${summary.githubUnlocked.length} / 4 GitHub badges unlocked`}>
              <div className="h-2 overflow-hidden rounded-full bg-raised"><div className="h-full rounded-full bg-warning" style={{ width: `${summary.githubPercentage}%` }} /></div>
            </Panel>
          )}
        </div>
      )}

      {!connected && <Panel title="Connect GitHub to unlock achievements"><p className="text-sm text-fg-muted">Connect a GitHub username from the dashboard to calculate your milestones.</p></Panel>}
      {connected && (
        <>
          <h2 className="text-sm font-medium">GitHub milestones</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {githubAchievements.map((item, index) => (
              <AchievementCard key={item.id} item={item} done={item.earned(data)} Icon={githubIcons[index]} />
            ))}
          </div>
        </>
      )}
      {codeforcesData && (
        <>
          <h2 className="text-sm font-medium">Codeforces milestones</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {codeforcesAchievements.map((item, index) => (
              <AchievementCard key={item.id} item={item} done={item.earned(codeforcesData)} Icon={codeforcesIcons[index]} />
            ))}
          </div>
        </>
      )}
      {loading && <p className="text-sm text-fg-muted">Refreshing GitHub data…</p>}
    </div>
  );
}
