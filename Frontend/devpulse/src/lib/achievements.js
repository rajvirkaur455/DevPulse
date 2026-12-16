export const githubAchievements = [
  {
    id: "first-repository",
    name: "First repository",
    description: "Publish at least one public repository",
    xp: 100,
    earned: (data) => (data?.analytics?.totalRepositories || 0) >= 1,
  },
  {
    id: "community-builder",
    name: "Community builder",
    description: "Reach 10 GitHub followers",
    xp: 150,
    earned: (data) => (data?.profile?.followers || 0) >= 10,
  },
  {
    id: "star-collector",
    name: "Star collector",
    description: "Earn 10 stars across fetched public repositories",
    xp: 200,
    earned: (data) => (data?.analytics?.totalStars || 0) >= 10,
  },
  {
    id: "polyglot",
    name: "Polyglot",
    description: "Use at least 3 languages across public repositories",
    xp: 250,
    earned: (data) => Object.keys(data?.analytics?.languages || {}).length >= 3,
  },
];

export const codeforcesAchievements = [
  {
    id: "contest-participant",
    name: "Contest participant",
    description: "Participate in at least one rated contest",
    xp: 175,
    earned: (data) => (data?.analytics?.totalContests || 0) >= 1,
  },
  {
    id: "problem-solver",
    name: "Problem solver",
    description: "Solve at least 100 accepted problems",
    xp: 300,
    earned: (data) => (data?.analytics?.problemsSolved || 0) >= 100,
  },
];

export function getAchievementSummary(githubData, codeforcesData) {
  const githubUnlocked = githubAchievements.filter((item) => item.earned(githubData));
  const codeforcesUnlocked = codeforcesAchievements.filter((item) =>
    item.earned(codeforcesData)
  );
  const unlocked = [...githubUnlocked, ...codeforcesUnlocked];
  const total = githubAchievements.length + codeforcesAchievements.length;
  const githubComplete = githubUnlocked.length === githubAchievements.length;
  const totalXP = unlocked.reduce((sum, item) => sum + item.xp, 0);
  const masterBonusXP = githubComplete ? 500 : 0;

  return {
    githubUnlocked,
    codeforcesUnlocked,
    unlocked,
    total,
    percentage: total === 0 ? 0 : Math.round((unlocked.length / total) * 100),
    githubPercentage: Math.round(
      (githubUnlocked.length / githubAchievements.length) * 100
    ),
    githubComplete,
    totalXP: totalXP + masterBonusXP,
  };
}
