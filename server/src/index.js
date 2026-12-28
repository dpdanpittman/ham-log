import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { initDatabase } from "./db/init.js";
import authRoutes from "./routes/auth.js";
import qsoRoutes from "./routes/qso.js";
import statsRoutes from "./routes/stats.js";
import adifRoutes from "./routes/adif.js";
import settingsRoutes from "./routes/settings.js";
import adminRoutes from "./routes/admin.js";
import propagationRoutes from "./routes/propagation.js";
import callsignRoutes from "./routes/callsign.js";
import issRoutes from "./routes/iss.js";
import feedsRoutes from "./routes/feeds.js";
import repeatersRoutes from "./routes/repeaters.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3105;

// Trust the single Caddy hop in front of us.
app.set("trust proxy", 1);

// Initialize database
initDatabase();

// Middleware
const ALLOWED_ORIGINS =
  process.env.NODE_ENV === "production"
    ? ["https://ham-log.mabus.ai"]
    : [
        "https://ham-log.mabus.ai",
        "http://localhost:5173",
        "http://localhost:3105",
      ];

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      return cb(null, ALLOWED_ORIGINS.includes(origin));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
      },
    },
  }),
);

// Auth endpoints get a strict per-IP limiter to defeat online password
// guessing and invite-code enumeration.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

// Outbound-proxy endpoints (call-sign lookup, news/RSS, ISS, propagation,
// repeaters) are bandwidth/quota pivots. Heavier limit per IP.
const proxyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

// Everything else gets a generous per-IP limit, far above normal use.
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(generalLimiter);

// API Routes
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/qso", qsoRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/adif", adifRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/propagation", proxyLimiter, propagationRoutes);
app.use("/api/callsign", proxyLimiter, callsignRoutes);
app.use("/api/iss", proxyLimiter, issRoutes);
app.use("/api/feeds", proxyLimiter, feedsRoutes);
app.use("/api/repeaters", proxyLimiter, repeatersRoutes);

// Serve static files in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(join(__dirname, "../../client/dist")));
  app.get("*", (req, res) => {
    res.sendFile(join(__dirname, "../../client/dist/index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`HamHub server running on port ${PORT}`);
});
