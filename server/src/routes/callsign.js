import express from "express";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Callsign lookup returns FCC name + home address (via callook). That's
// PII privacy regression vs. requiring users to hit callook directly, so
// gate the whole router behind authentication.
router.use(authMiddleware);

// Simple in-memory cache for callsign lookups
const callsignCache = new Map();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

// Clean old cache entries periodically
setInterval(
  () => {
    const now = Date.now();
    for (const [key, value] of callsignCache.entries()) {
      if (now - value.timestamp > CACHE_DURATION) {
        callsignCache.delete(key);
      }
    }
  },
  60 * 60 * 1000,
); // Clean every hour

// GET /api/callsign/:call - Look up a callsign
router.get("/:call", async (req, res) => {
  try {
    const callsign = req.params.call.toUpperCase().trim();

    // Validate callsign format (basic check)
    if (!/^[A-Z0-9]{3,10}$/.test(callsign)) {
      return res.status(400).json({ error: "Invalid callsign format" });
    }

    const now = Date.now();

    // Check cache
    const cached = callsignCache.get(callsign);
    if (cached && now - cached.timestamp < CACHE_DURATION) {
      return res.json({
        ...cached.data,
        cached: true,
        cacheAge: Math.round((now - cached.timestamp) / 1000),
      });
    }

    // Fetch from Callook.info
    const response = await fetch(`https://callook.info/${callsign}/json`, {
      headers: {
        "User-Agent": "HamHub/1.0 (Amateur Radio Station Management)",
      },
    });

    if (!response.ok) {
      throw new Error(`Callook returned ${response.status}`);
    }

    const data = await response.json();

    // Check if callsign was found
    if (data.status === "INVALID" || data.status === "UPDATING") {
      return res.status(404).json({
        error: "Callsign not found",
        status: data.status,
      });
    }

    // Format response
    const result = {
      callsign: data.current?.callsign || callsign,
      status: data.status,
      type: data.type,
      name: data.name,
      address: data.address,
      location: data.location,
      otherInfo: data.otherInfo,
      operClass: data.current?.operClass,
      previousCallsign: data.previous?.callsign,
      trustee: data.trustee,
      grantDate: data.current?.grantDate,
      expiryDate: data.current?.expiryDate,
      lastActionDate: data.current?.lastActionDate,
      frn: data.current?.frn,
    };

    // Cache the result
    callsignCache.set(callsign, {
      data: result,
      timestamp: now,
    });

    res.json({
      ...result,
      cached: false,
    });
  } catch (error) {
    console.error("Error looking up callsign:", error);
    res.status(500).json({ error: "Failed to look up callsign" });
  }
});

export default router;
