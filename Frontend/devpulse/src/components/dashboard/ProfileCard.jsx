import { ExternalLink } from "lucide-react";
import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Skeleton from "../ui/Skeleton";

export default function ProfileCard({ profile, loading, codeforcesHandle }) {
  return (
    <Card className="p-5">
      {loading ? (
        <div className="flex gap-3">
          <Skeleton className="h-14 w-14" />
          <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
        </div>
      ) : profile ? (
        <>
          <div className="flex items-center gap-3">
            <img src={profile.avatar} alt={`${profile.username} on GitHub`} className="h-14 w-14 rounded-card border border-line object-cover" />
            <div className="min-w-0">
              <p className="truncate font-medium">{profile.name || profile.username}</p>
              <a href={profile.profileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[13px] text-accent-fg hover:underline">
                @{profile.username} <ExternalLink size={12} />
              </a>
            </div>
          </div>
          {profile.bio && <p className="mt-3 text-[13px] leading-5 text-fg-muted">{profile.bio}</p>}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge tone="live" dot>GitHub</Badge>
            <Badge tone={codeforcesHandle ? "live" : "neutral"} dot={!!codeforcesHandle}>
              {codeforcesHandle ? `Codeforces @${codeforcesHandle}` : "Codeforces not connected"}
            </Badge>
          </div>
        </>
      ) : (
        <p className="text-sm text-fg-subtle">No profile loaded.</p>
      )}
    </Card>
  );
}
