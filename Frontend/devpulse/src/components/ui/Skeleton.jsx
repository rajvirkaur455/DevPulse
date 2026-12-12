import { cn } from "../../lib/cn";

export default function Skeleton({ className }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-shimmer rounded-control bg-white/[0.06]", className)}
    />
  );
}
