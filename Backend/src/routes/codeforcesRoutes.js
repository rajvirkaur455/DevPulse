
import express from "express";

const router = express.Router();

// Wait between Codeforces API requests
const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const fetchCodeforcesAPI = async (endpoint) => {
  const response = await fetch(
    `https://codeforces.com/api/${endpoint}`,
    {
      headers: {
        "User-Agent": "DevPulse Developer Dashboard",
      },
    }
  );

  // Codeforces sends a JSON body with a readable "comment" even on 4xx.
  const data = await response.json().catch(() => null);

  if (!data || data.status !== "OK") {
    throw new Error(
      data?.comment || `Codeforces API HTTP error: ${response.status}`
    );
  }

  return data.result;
};

router.get("/:handle", async (req, res) => {
  try {
    const { handle } = req.params;

    if (!handle || !handle.trim()) {
      return res.status(400).json({
        success: false,
        message: "Codeforces handle is required",
      });
    }

    // 1. Fetch user profile
    const users = await fetchCodeforcesAPI(
      `user.info?handles=${encodeURIComponent(handle.trim())}`
    );

    const user = users[0];

    // Wait before the next API request
    await delay(2100);

    // 2. Fetch contest history
    const contests = await fetchCodeforcesAPI(
      `user.rating?handle=${encodeURIComponent(handle.trim())}`
    );

    // Wait before the next API request
    await delay(2100);

    // 3. Fetch submissions
    const submissions = await fetchCodeforcesAPI(
      `user.status?handle=${encodeURIComponent(handle.trim())}`
    );

    // Count unique accepted problems in fetched submissions
    const solvedProblems = new Set();

    submissions.forEach((submission) => {
      if (
        submission.verdict === "OK" &&
        submission.problem.contestId &&
        submission.problem.index
      ) {
        solvedProblems.add(
          `${submission.problem.contestId}-${submission.problem.index}`
        );
      }
    });

    // Unique solved problems that have a difficulty rating -> {rating: count}
    const solvedRatings = new Map();
    submissions.forEach((s) => {
      if (s.verdict === "OK" && s.problem.contestId && s.problem.index && s.problem.rating) {
        solvedRatings.set(`${s.problem.contestId}-${s.problem.index}`, s.problem.rating);
      }
    });
    const solvedByRating = {};
    for (const r of solvedRatings.values()) {
      solvedByRating[r] = (solvedByRating[r] || 0) + 1;
    }

    // Additive: full contest history for rating progression.
    const ratingHistory = contests.map((c) => ({
      contestName: c.contestName,
      rank: c.rank,
      oldRating: c.oldRating,
      newRating: c.newRating,
      ratingChange: c.newRating - c.oldRating,
      date: new Date(c.ratingUpdateTimeSeconds * 1000).toISOString(),
    }));

    // Prepare recent contest data
    const recentContests = contests
      .slice(-5)
      .reverse()
      .map((contest) => ({
        contestName: contest.contestName,
        rank: contest.rank,
        oldRating: contest.oldRating,
        newRating: contest.newRating,
        ratingChange: contest.newRating - contest.oldRating,
      }));

    // Send complete response to frontend
    res.json({
      success: true,

      profile: {
        handle: user.handle,
        rating: user.rating ?? null,
        maxRating: user.maxRating ?? null,
        rank: user.rank ?? "Unrated",
        maxRank: user.maxRank ?? "Unrated",
        contribution: user.contribution,
        friendOfCount: user.friendOfCount,
      },

      analytics: {
        totalContests: contests.length,
        problemsSolved: solvedProblems.size,
        totalSubmissions: submissions.length,
        solvedByRating,
      },

      ratingHistory,

      recentContests,

      recentSubmissions: submissions
        .slice(0, 100)
        .map((submission) => ({
          id: submission.id,
          contestId: submission.problem.contestId ?? null,
          problemIndex: submission.problem.index ?? null,
          problemName: submission.problem.name,
          problemRating: submission.problem.rating ?? null,
          verdict: submission.verdict,
          language: submission.programmingLanguage,
          createdAt: new Date(submission.creationTimeSeconds * 1000).toISOString(),
        })),
    });

  } catch (error) {
    console.error("Codeforces API Error:", error);

    const notFound = /not found/i.test(error.message || "");

    res.status(notFound ? 404 : 500).json({
      success: false,
      message: error.message || "Failed to fetch Codeforces data",
    });
  }
});

export default router;
