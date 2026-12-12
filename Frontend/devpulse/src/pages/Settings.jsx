import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import Panel from "../components/ui/Panel";
import { updateMyProfile, updateMySettings } from "../api/userApi";

const fieldClass = "mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg";

export default function Settings({ user, onUserUpdate }) {
  const [compact, setCompact] = useState(user?.settings?.compactMode ?? false);
  const [theme, setTheme] = useState(user?.settings?.theme || "dark");
  const [notifications, setNotifications] = useState(user?.settings?.notifications ?? true);
  const [github, setGithub] = useState(user?.githubUsername || "");
  const [codeforces, setCodeforces] = useState(user?.codeforcesUsername || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new CustomEvent("devpulse:preferences", {
      detail: { compact, theme },
    }));
  }, [compact, theme]);

  async function saveAccounts(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    const githubUsername = github.trim();
    const codeforcesUsername = codeforces.trim();
    if (githubUsername && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(githubUsername)) {
      setError("Enter a valid GitHub username.");
      return;
    }
    if (codeforcesUsername && !/^[A-Za-z0-9_.-]{1,24}$/.test(codeforcesUsername)) {
      setError("Enter a valid Codeforces handle.");
      return;
    }

    setSaving(true);
    try {
      const updatedUser = await updateMyProfile({ githubUsername, codeforcesUsername });
      onUserUpdate(updatedUser);
      setMessage("Account connections saved.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save account connections.");
    } finally {
      setSaving(false);
    }
  }

  async function saveSetting(field, value) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updatedUser = await updateMySettings({ [field]: value });
      onUserUpdate(updatedUser);
      if (field === "compactMode") setCompact(value);
      if (field === "theme") setTheme(value);
      if (field === "notifications") setNotifications(value);
      setMessage("Preference saved.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to save this preference.");
    } finally {
      setSaving(false);
    }
  }

  async function resetPreferences() {
    if (!window.confirm("Reset dashboard preferences and disconnect the saved GitHub and Codeforces usernames?")) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await updateMyProfile({ githubUsername: "", codeforcesUsername: "" });
      const updatedUser = await updateMySettings({
        theme: "dark",
        compactMode: false,
        notifications: true,
      });
      onUserUpdate(updatedUser);
      setGithub("");
      setCodeforces("");
      setTheme("dark");
      setCompact(false);
      setNotifications(true);
      setMessage("Preferences and account connections reset.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reset all preferences.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-fg-muted">Preferences</p>
        <h1 className="mt-1 text-2xl font-semibold">Settings</h1>
        <p className="mt-2 text-sm text-fg-muted">Settings and connected accounts are saved to your DevPulse account.</p>
      </div>

      <Panel title="Dashboard appearance" description="Choose the spacing and color theme for your dashboard.">
        <div className="divide-y divide-line">
          <label className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block text-sm font-medium">Compact spacing</span>
              <span className="text-xs text-fg-muted">Reduce vertical spacing between dashboard sections.</span>
            </span>
            <input type="checkbox" checked={compact} disabled={saving} onChange={(event) => saveSetting("compactMode", event.target.checked)} aria-label="Compact spacing" />
          </label>
          <label className="flex items-center justify-between gap-4 py-3">
            <span className="text-sm font-medium">Light theme</span>
            <input type="checkbox" checked={theme === "light"} disabled={saving} onChange={(event) => saveSetting("theme", event.target.checked ? "light" : "dark")} aria-label="Light theme" />
          </label>
          <label className="flex items-center justify-between gap-4 py-3">
            <span>
              <span className="block text-sm font-medium">Notifications preference</span>
              <span className="text-xs text-fg-muted">Saved to your account for future dashboard notifications.</span>
            </span>
            <input type="checkbox" checked={notifications} disabled={saving} onChange={(event) => saveSetting("notifications", event.target.checked)} aria-label="Notifications preference" />
          </label>
        </div>
      </Panel>

      <Panel title="Account connections" description="Update the public accounts used by the dashboard.">
        <form onSubmit={saveAccounts} className="space-y-3">
          <label className="block text-xs text-fg-muted">
            GitHub username
            <input value={github} onChange={(event) => setGithub(event.target.value)} maxLength={39} className={fieldClass} />
          </label>
          <label className="block text-xs text-fg-muted">
            Codeforces handle
            <input value={codeforces} onChange={(event) => setCodeforces(event.target.value)} maxLength={24} className={fieldClass} />
          </label>
          <button type="submit" disabled={saving} className="rounded-control bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50">
            Save accounts
          </button>
        </form>
      </Panel>

      <Panel title="Reset preferences" description="This also disconnects your saved GitHub and Codeforces usernames.">
        <button type="button" disabled={saving} onClick={resetPreferences} className="rounded-control border border-danger/40 px-4 py-2 text-sm text-danger transition-colors hover:bg-danger/10 disabled:opacity-50">
          Reset all preferences
        </button>
      </Panel>

      {saving && <p role="status" className="flex items-center gap-2 text-xs text-fg-muted"><Loader2 size={14} className="animate-spin" /> Saving changes…</p>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {message && <p role="status" className="text-sm text-success">{message}</p>}
    </div>
  );
}
