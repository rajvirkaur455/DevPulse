
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/authroutes.js";
import userRoutes from "./src/routes/userroutes.js";
import githubRoutes from "./src/routes/githubRoutes.js";
import codeforcesRoutes from "./src/routes/codeforcesRoutes.js";

dotenv.config();

const app = express();

const allowedOrigins = (
  process.env.FRONTEND_ORIGIN ||
  "http://localhost:5174,http://127.0.0.1:5174"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware first
app.use(
  cors({
    origin(origin, callback) {
      const isLocalDevOrigin =
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "");

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        isLocalDevOrigin
      ) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "10kb" }));

// API routes
// API routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/github", githubRoutes);
app.use("/api/codeforces", codeforcesRoutes);

// Health check
app.get("/", (req, res) => {
  res.send("DevPulse Backend is running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
