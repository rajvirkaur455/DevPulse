import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, RefreshCw, Search, Settings, UserRound } from "lucide-react";
import Button from "../ui/Button";
import IconButton from "../ui/IconButton";
import Input from "../ui/Input";

export default function Header({
  handle,
  onHandleChange,
  onSubmit,
  onRefresh,
  loading,
  onMenu,
  pageTitle = "Overview",
  user,
  onNavigate = () => {},
  onLogout = () => {},
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (!profileMenuRef.current?.contains(event.target)) setMenuOpen(false);
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function choosePage(destination) {
    setMenuOpen(false);
    onNavigate(destination);
  }

  function confirmLogout() {
    setMenuOpen(false);
    if (window.confirm("Are you sure you want to log out of DevPulse?")) onLogout();
  }

  const initial = user?.name?.trim().charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas/80 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-2">
        <IconButton label="Open navigation" onClick={onMenu} className="lg:hidden">
          <Menu size={18} />
        </IconButton>
        <p className="text-sm text-fg-subtle">
          Workspace <span className="mx-1 text-fg-subtle/60">/</span>
          <span className="font-medium text-fg">{pageTitle}</span>
        </p>
      </div>

      <div className="flex items-center gap-2">
        <form onSubmit={onSubmit} className="flex items-center gap-2">
          <Input
            icon={Search}
            aria-label="GitHub username"
            value={handle}
            onChange={(e) => onHandleChange(e.target.value)}
            placeholder="GitHub username"
            className="w-36 sm:w-48"
          />
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Loading…" : "Connect"}
          </Button>
        </form>
        <IconButton label="Refresh GitHub data" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </IconButton>
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            aria-label="Open account menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-control px-1.5 py-1 transition-colors hover:bg-white/[0.06] focus-visible:outline"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent/20 text-sm font-semibold text-accent-fg">
              {initial}
              {user?.avatarUrl && (
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                />
              )}
            </span>
            <span className="hidden max-w-36 text-left sm:block">
              <span className="block truncate text-xs font-medium text-fg">{user?.name}</span>
              <span className="hidden max-w-36 truncate text-[11px] text-fg-subtle md:block">{user?.email}</span>
            </span>
            <ChevronDown size={14} className="hidden text-fg-subtle sm:block" />
          </button>

          {menuOpen && (
            <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-card border border-line-strong bg-surface p-1.5 shadow-xl">
              <div className="border-b border-line px-3 py-2 sm:hidden">
                <p className="truncate text-sm font-medium">{user?.name}</p>
                <p className="truncate text-xs text-fg-muted">{user?.email}</p>
              </div>
              <button type="button" role="menuitem" onClick={() => choosePage("profile")} className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg">
                <UserRound size={15} /> My Profile
              </button>
              <button type="button" role="menuitem" onClick={() => choosePage("settings")} className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm text-fg-muted transition-colors hover:bg-white/[0.06] hover:text-fg">
                <Settings size={15} /> Settings
              </button>
              <button type="button" role="menuitem" onClick={confirmLogout} className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm text-danger transition-colors hover:bg-danger/10">
                <LogOut size={15} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
