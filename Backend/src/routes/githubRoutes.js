
import express from "express";

const router = express.Router();

// Friendly, accurate messages (rate limiting used to look like "user not found").
const failMessage = (status, fallback) =>
  status === 404
    ? "GitHub user not found"
    : status === 403 || status === 429
      ? "GitHub rate limit reached. Unauthenticated requests are limited to 60 per hour. Try again later."
      : fallback;

router.get("/:username/events", async (req, res) => {
  try {
    const { username } = req.params;
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100`,
      { headers: { "User-Agent": "DevPulse Developer Dashboard" } }
    );

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: failMessage(response.status, "Unable to fetch public GitHub events"),
      });
    }

    const events = await response.json();
    res.json({
      success: true,
      events: events.map((event) => ({
        id: String(event.id),
        type: event.type,
        repo: event.repo?.name || null,
        createdAt: event.created_at,
        payload: event.payload || {},
      })),
    });
  } catch (error) {
    console.error("GitHub events API error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching public GitHub events",
    });
  }
});

router.get("/:username", async (req, res) => {
  try {
    const { username } = req.params;

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`
    );

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: failMessage(response.status, "GitHub user not found or API request failed"),
      });
    }

    const user = await response.json();

    const reposResponse = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`
    );

    if (!reposResponse.ok) {
      return res.status(reposResponse.status).json({
        success: false,
        message: failMessage(reposResponse.status, "Unable to fetch repositories"),
      });
    }

    const repos = await reposResponse.json();

    const totalStars = repos.reduce(
      (total, repo) => total + repo.stargazers_count,
      0
    );

    const languages = {};

    repos.forEach((repo) => {
      if (repo.language) {
        languages[repo.language] =
          (languages[repo.language] || 0) + 1;
      }
    });

    res.status(200).json({
      success: true,
      profile: {
        username: user.login,
        name: user.name,
        avatar: user.avatar_url,
        bio: user.bio,
        followers: user.followers,
        following: user.following,
        publicRepos: user.public_repos,
        profileUrl: user.html_url,
      },
      analytics: {
        totalRepositories: user.public_repos,
        totalStars,
        languages,
      },
      repositories: repos.slice(0, 6).map((repo) => ({
        name: repo.name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        url: repo.html_url,
        updatedAt: repo.updated_at,
      })),
      // Additive: all fetched repos (max 100) for client-side filter/sort.
      allRepositories: repos.map((repo) => ({
        name: repo.name,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        url: repo.html_url,
        updatedAt: repo.updated_at,
        createdAt: repo.created_at,
        isFork: repo.fork,
      })),
    });
  } catch (error) {
    console.error("GitHub API Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Server error while fetching GitHub data",
    });
  }
});

export default router;
