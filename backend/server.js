// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import helmet from "helmet";
// import rateLimit from "express-rate-limit";
// import mongoose from "mongoose";
// import path from "path";
// import fs from "fs";

// import publicRoutes from "./src/routes/publicRoutes.js";
// import apiRoutes from "./src/routes/apiRoutes.js";
// import { startScreenshotWorker } from "./src/workers/screenshotWorker.js";
// import { startUrl2PdfWorker } from "./src/workers/url2pdfWorker.js";
// import { startCleanupWorker } from "./src/workers/cleanupWorker.js";
// import monitorRoutes from "./src/routes/monitorRoutes.js";
// // import monitorRoutes from "./routes/monitorRoutes.js";
// import { startMonitorWorker } from "./src/workers/monitorWorker.js";




// dotenv.config();

// const uploadsDir = path.join(process.cwd(), "uploads");
// if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// const app = express();

// // Security / headers
// app.use(
//   helmet({
//     crossOriginResourcePolicy: { policy: "cross-origin" },
//   })
// );
// app.disable("x-powered-by");

// // Body parsing
// app.use(express.json({ limit: "2mb" }));
// app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// // CORS
// app.use(
//   cors({
//     origin: process.env.CLIENT_ORIGIN,
//     credentials: false,
//   })
// );

// // Rate limit for public endpoint (guest users)
// app.use(
//   "/public",
//   rateLimit({
//     windowMs: 60 * 1000,
//     max: 20,
//     standardHeaders: true,
//     legacyHeaders: false,
//   })
// );

// // Serve uploads
// app.use(
//   "/uploads",
//   (req, res, next) => {
//     res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
//     next();
//   },
//   express.static(uploadsDir)
// );

// // Health
// app.get("/health", (req, res) => res.json({ ok: true }));

// // Routes
// app.use("/public", publicRoutes);
// app.use("/api", apiRoutes);
// app.use("/api/monitors", monitorRoutes);

// const PORT = process.env.PORT || 5000;

// async function start() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("MongoDB connected");

//     // Start worker loop
//     startScreenshotWorker();
//     startCleanupWorker();
//     startUrl2PdfWorker();
//     startMonitorWorker();

//     app.listen(PORT, () => console.log(`Server running on ${PORT}`));
//   } catch (err) {
//     console.error("Server start error:", err.message);
//     process.exit(1);
//   }
// }

// start();















// import express from "express";
// import cors from "cors";
// import dotenv from "dotenv";
// import helmet from "helmet";
// import rateLimit from "express-rate-limit";
// import mongoose from "mongoose";
// import path from "path";
// import fs from "fs";
// import { fileURLToPath } from "url";

// import publicRoutes from "./src/routes/publicRoutes.js";
// import apiRoutes from "./src/routes/apiRoutes.js";
// import monitorRoutes from "./src/routes/monitorRoutes.js";

// import { startScreenshotWorker } from "./src/workers/screenshotWorker.js";
// import { startUrl2PdfWorker } from "./src/workers/url2pdfWorker.js";
// import { startCleanupWorker } from "./src/workers/cleanupWorker.js";
// import { startMonitorWorker } from "./src/workers/monitorWorker.js";

// dotenv.config();

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const app = express();

// // ✅ Important when behind Nginx/Proxy (rate limit + correct IP)
// app.set("trust proxy", 1);

// // Ensure uploads directory exists (inside backend/)
// const uploadsDir = path.join(process.cwd(), "uploads");
// if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// // Security / headers
// app.use(
//   helmet({
//     crossOriginResourcePolicy: { policy: "cross-origin" },
//   })
// );
// app.disable("x-powered-by");

// // Body parsing
// app.use(express.json({ limit: "2mb" }));
// app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// // ✅ CORS (supports multiple origins via comma-separated CLIENT_ORIGIN)
// const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
//   .split(",")
//   .map((s) => s.trim())
//   .filter(Boolean);

// app.use(
//   cors({
//     origin: (origin, cb) => {
//       // allow server-to-server / curl / same-origin requests
//       if (!origin) return cb(null, true);

//       // if env not set, allow all (dev-friendly)
//       if (!allowedOrigins.length) return cb(null, true);

//       return allowedOrigins.includes(origin)
//         ? cb(null, true)
//         : cb(new Error("Not allowed by CORS"));
//     },
//     credentials: false,
//   })
// );

// // Rate limit for public endpoint (guest users)
// app.use(
//   "/public",
//   rateLimit({
//     windowMs: 60 * 1000,
//     max: 20,
//     standardHeaders: true,
//     legacyHeaders: false,
//   })
// );

// // Serve uploads
// app.use(
//   "/uploads",
//   (req, res, next) => {
//     res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
//     next();
//   },
//   express.static(uploadsDir)
// );

// // Health
// app.get("/health", (req, res) => res.json({ ok: true }));

// // Routes
// app.use("/public", publicRoutes);
// app.use("/api", apiRoutes);
// app.use("/api/monitors", monitorRoutes);

// // ✅ Serve frontend build in production (single domain MERN)
// const clientDist = path.join(__dirname, "..", "frontend", "dist");
// if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
//   app.use(express.static(clientDist));

//   // SPA fallback - only for non-API routes
//   app.get("*", (req, res) => {
//     if (
//       req.path.startsWith("/api") ||
//       req.path.startsWith("/public") ||
//       req.path.startsWith("/uploads") ||
//       req.path.startsWith("/health")
//     ) {
//       return res.status(404).json({ ok: false, error: "Not found" });
//     }
//     return res.sendFile(path.join(clientDist, "index.html"));
//   });
// }

// const PORT = process.env.PORT || 5000;

// async function start() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("MongoDB connected");

//     // Start worker loops
//     startScreenshotWorker();
//     startCleanupWorker();
//     startUrl2PdfWorker();
//     startMonitorWorker();

//     app.listen(PORT, () => console.log(`Server running on ${PORT}`));
//   } catch (err) {
//     console.error("Server start error:", err.message);
//     process.exit(1);
//   }
// }

// start();


















































// backend/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import publicRoutes from "./src/routes/publicRoutes.js";
import apiRoutes from "./src/routes/apiRoutes.js";
import monitorRoutes from "./src/routes/monitorRoutes.js";

import { startScreenshotWorker } from "./src/workers/screenshotWorker.js";
import { startUrl2PdfWorker } from "./src/workers/url2pdfWorker.js";
import { startCleanupWorker } from "./src/workers/cleanupWorker.js";
import { startMonitorWorker } from "./src/workers/monitorWorker.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ✅ Important when behind Nginx/Proxy (rate limit + correct IP)
app.set("trust proxy", 1);

// Ensure uploads directory exists (inside backend/)
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Security / headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.disable("x-powered-by");

// Body parsing
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

/* =========================
   ✅ CORS (WP + custom header x-api-key)
   - Express v5 safe (no "*" wildcard)
   ========================= */
const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const isProd = process.env.NODE_ENV === "production";

const corsOptions = {
  origin: (origin, cb) => {
    // allow server-to-server / curl / same-origin requests
    if (!origin) return cb(null, true);

    // In production, never allow-all by accident if env missing
    if (!allowedOrigins.length) {
      return isProd
        ? cb(new Error(`CORS blocked (CLIENT_ORIGIN not set). Origin: ${origin}`))
        : cb(null, true);
    }

    if (allowedOrigins.includes(origin)) return cb(null, true);

    return cb(new Error(`CORS blocked. Origin: ${origin}`));
  },
  credentials: false,
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "x-api-key"],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

// ✅ Express v5 fix: use regex instead of "*"
app.options(/.*/, cors(corsOptions));

// Rate limit for public endpoint (guest users)
app.use(
  "/public",
  rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Serve uploads
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    next();
  },
  express.static(uploadsDir)
);

// Health
app.get("/health", (req, res) => res.json({ ok: true }));

// Routes
app.use("/public", publicRoutes);
app.use("/api", apiRoutes);
app.use("/api/monitors", monitorRoutes);

// ✅ CORS error handler (clean response)
app.use((err, req, res, next) => {
  if (err?.message?.startsWith("CORS blocked")) {
    return res.status(403).json({ ok: false, error: err.message });
  }
  return next(err);
});

// ✅ Serve frontend build in production (single domain MERN)
const clientDist = path.join(__dirname, "..", "frontend", "dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));

  // ✅ Express v5 safe SPA fallback (regex) — only for non-API routes
  app.get(/^(?!\/(api|public|uploads|health)).*/, (req, res) => {
    return res.sendFile(path.join(clientDist, "index.html"));
  });
}

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    if (!process.env.MONGO_URI) {
      console.error("Missing MONGO_URI in .env");
      process.exit(1);
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    // Start worker loops
    startScreenshotWorker();
    startCleanupWorker();
    startUrl2PdfWorker();
    startMonitorWorker();

    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  } catch (err) {
    console.error("Server start error:", err.message);
    process.exit(1);
  }
}

start();
