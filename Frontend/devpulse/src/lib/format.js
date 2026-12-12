const colors = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572a5",
  Java: "#b07219", "C++": "#f34b7d", C: "#8a8a94", HTML: "#e34c26",
  CSS: "#8b6cf0", Shell: "#89e051", Go: "#00add8", Rust: "#dea584",
};

// Stable colour per language (hash fallback for unlisted ones).
export function languageColor(name) {
  if (colors[name]) return colors[name];
  let h = 0;
  for (const ch of name || "") h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 62%)`;
}

export function formatDate(date) {
  if (!date) return "Unknown";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export function timeAgo(date) {
  if (!date) return "—";
  const d = Math.floor((Date.now() - new Date(date).getTime()) / 864e5);
  if (d < 1) return "today";
  if (d < 30) return `${d}d ago`;
  if (d < 365) return `${Math.floor(d / 30)}mo ago`;
  return `${Math.floor(d / 365)}y ago`;
}

export const formatMonth = (date) =>
  new Date(date).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
