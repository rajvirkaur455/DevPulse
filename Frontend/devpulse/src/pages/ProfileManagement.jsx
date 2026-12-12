import { useEffect, useState } from "react";
import { Loader2, Save, UserRound } from "lucide-react";
import Panel from "../components/ui/Panel";
import Button from "../components/ui/Button";
import { getMyProfile, updateMyProfile } from "../api/userApi";

const fieldClass = "mt-1 w-full rounded-control border border-line bg-raised px-3 py-2 text-sm text-fg";

export default function ProfileManagement({ onUserUpdate }) {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", githubUsername: "", codeforcesUsername: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    getMyProfile()
      .then((user) => {
        if (!active) return;
        setProfile(user);
        setForm({
          name: user.name || "",
          githubUsername: user.githubUsername || "",
          codeforcesUsername: user.codeforcesUsername || "",
        });
      })
      .catch((requestError) => {
        if (!active) return;
        setError(
          requestError.response?.data?.message ||
            "Unable to load your profile. Please try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function changeField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const updatedProfile = await updateMyProfile({
        name: form.name,
        githubUsername: form.githubUsername,
        codeforcesUsername: form.codeforcesUsername,
      });
      setProfile(updatedProfile);
      setForm({
        name: updatedProfile.name || "",
        githubUsername: updatedProfile.githubUsername || "",
        codeforcesUsername: updatedProfile.codeforcesUsername || "",
      });
      onUserUpdate(updatedProfile);
      setMessage("Profile saved successfully.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-fg-muted">Account</p>
        <h1 className="mt-1 text-2xl font-semibold">My profile</h1>
        <p className="mt-2 text-sm text-fg-muted">Your profile is saved to your DevPulse account.</p>
      </div>

      <Panel title="Profile information" description="Only your name and developer account handles are editable here.">
        {loading ? (
          <div role="status" className="flex items-center gap-2 py-4 text-sm text-fg-muted">
            <Loader2 size={16} className="animate-spin" /> Loading profile…
          </div>
        ) : profile ? (
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="flex items-center gap-3">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20 text-lg font-semibold text-accent-fg">
                  {profile.name?.trim().charAt(0).toUpperCase() || <UserRound size={20} />}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate font-medium">{profile.name}</p>
                <p className="truncate text-sm text-fg-muted">{profile.email}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-fg-muted">
                Full name
                <input name="name" value={form.name} onChange={changeField} required maxLength={80} autoComplete="name" className={fieldClass} />
              </label>
              <label className="text-xs text-fg-muted">
                Email address
                <input value={profile.email} readOnly className={`${fieldClass} cursor-not-allowed opacity-75`} />
              </label>
              <label className="text-xs text-fg-muted">
                GitHub username
                <input name="githubUsername" value={form.githubUsername} onChange={changeField} maxLength={39} autoComplete="off" className={fieldClass} placeholder="Optional" />
              </label>
              <label className="text-xs text-fg-muted">
                Codeforces username
                <input name="codeforcesUsername" value={form.codeforcesUsername} onChange={changeField} maxLength={24} autoComplete="off" className={fieldClass} placeholder="Optional" />
              </label>
            </div>

            <p className="text-xs text-fg-subtle">
              Account created {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "date unavailable"}.
            </p>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            {message && <p role="status" className="text-sm text-success">{message}</p>}
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </form>
        ) : (
          <div role="alert" className="space-y-3">
            <p className="text-sm text-danger">{error || "Profile unavailable."}</p>
            <Button type="button" onClick={() => window.location.reload()}>Retry</Button>
          </div>
        )}
      </Panel>
    </div>
  );
}
