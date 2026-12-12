import Card from "../ui/Card";
import Badge from "../ui/Badge";
import Skeleton from "../ui/Skeleton";
import { greeting } from "../../lib/format";

// Every figure in the summary line comes from the GitHub API response.
export default function Welcome({ data, loading, topLanguage }) {
  const p = data?.profile;
  const a = data?.analytics;
  return (
    <Card className="flex flex-col justify-between p-5 sm:p-6">
      <div>
        <Badge tone={data ? "live" : "warning"} dot>
          {data ? "GitHub connected" : loading ? "Connecting…" : "Not connected"}
        </Badge>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          {greeting()}, {p?.name || p?.username || "developer"}
        </h1>
        {loading ? (
          <Skeleton className="mt-3 h-4 w-2/3" />
        ) : (
          <p className="mt-2 max-w-xl text-sm leading-6 text-fg-muted">
            {data
              ? `You have ${a.totalRepositories} public repositories with ${a.totalStars} stars${
                  topLanguage ? `, mostly in ${topLanguage}` : ""
                }.`
              : "Enter a GitHub username in the header to load your profile."}
          </p>
        )}
      </div>
    </Card>
  );
}
