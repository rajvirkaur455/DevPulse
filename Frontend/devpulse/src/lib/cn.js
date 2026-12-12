// Tiny class-name joiner (replaces clsx; no dependency needed).
export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}
