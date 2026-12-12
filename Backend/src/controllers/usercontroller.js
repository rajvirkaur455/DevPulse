import User from "../models/User.js";

const publicProfile = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl || "",
  githubUsername: user.githubUsername || "",
  codeforcesUsername: user.codeforcesUsername || "",
  settings: user.settings,
  createdAt: user.createdAt,
});

const profileError = (error) => error?.name === "ValidationError"
  ? { status: 400, message: error.message }
  : { status: 500, message: "Unable to process the profile request." };

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.status(200).json({ user: publicProfile(user) });
  } catch (error) {
    console.error("Profile fetch error:", error.message);
    return res.status(500).json({ message: "Failed to fetch profile." });
  }
};

export const updateProfile = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "A profile object is required." });
    }

    const updates = {};
    if (Object.hasOwn(req.body, "name")) {
      if (typeof req.body.name !== "string" || !req.body.name.trim() || req.body.name.trim().length > 80) {
        return res.status(400).json({ message: "Name must be between 1 and 80 characters." });
      }
      updates.name = req.body.name.trim();
    }

    if (Object.hasOwn(req.body, "githubUsername")) {
      if (typeof req.body.githubUsername !== "string" || req.body.githubUsername.trim().length > 39 ||
          (req.body.githubUsername.trim() && !/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(req.body.githubUsername.trim()))) {
        return res.status(400).json({ message: "Enter a valid GitHub username." });
      }
      updates.githubUsername = req.body.githubUsername.trim();
    }

    if (Object.hasOwn(req.body, "codeforcesUsername")) {
      if (typeof req.body.codeforcesUsername !== "string" || req.body.codeforcesUsername.trim().length > 24 ||
          (req.body.codeforcesUsername.trim() && !/^[A-Za-z0-9_.-]+$/.test(req.body.codeforcesUsername.trim()))) {
        return res.status(400).json({ message: "Enter a valid Codeforces handle." });
      }
      updates.codeforcesUsername = req.body.codeforcesUsername.trim();
    }

    if (!Object.keys(updates).length) {
      return res.status(400).json({ message: "No editable profile fields were provided." });
    }

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found." });
    Object.assign(user, updates);
    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: publicProfile(user),
    });
  } catch (error) {
    console.error("Profile update error:", error.message);
    const { status, message } = profileError(error);
    return res.status(status).json({ message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "A settings object is required." });
    }
    const updates = {};

    if (Object.hasOwn(req.body, "theme")) {
      if (!["light", "dark"].includes(req.body.theme)) {
        return res.status(400).json({ message: "Theme must be light or dark." });
      }
      updates["settings.theme"] = req.body.theme;
    }
    if (Object.hasOwn(req.body, "compactMode")) {
      if (typeof req.body.compactMode !== "boolean") {
        return res.status(400).json({ message: "compactMode must be a boolean." });
      }
      updates["settings.compactMode"] = req.body.compactMode;
    }
    if (Object.hasOwn(req.body, "notifications")) {
      if (typeof req.body.notifications !== "boolean") {
        return res.status(400).json({ message: "notifications must be a boolean." });
      }
      updates["settings.notifications"] = req.body.notifications;
    }
    if (!Object.keys(updates).length) {
      return res.status(400).json({ message: "No settings were provided." });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );
    if (!user) return res.status(404).json({ message: "User not found." });

    return res.status(200).json({
      message: "Settings saved successfully.",
      user: publicProfile(user),
      settings: user.settings,
    });
  } catch (error) {
    console.error("Settings update error:", error.message);
    const { status, message } = profileError(error);
    return res.status(status).json({ message });
  }
};
