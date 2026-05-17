import express from "express";

const router = express.Router();

// ISS NORAD ID
const ISS_NORAD_ID = 25544;

// Cache for ISS position (very short cache since it moves fast)
let positionCache = null;
let positionCacheTime = 0;
const POSITION_CACHE_DURATION = 3 * 1000; // 3 seconds

// Cache for pass predictions (longer cache)
const passCache = new Map();
const PASS_CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// GET /api/iss/position - Get current ISS position
router.get("/position", async (req, res) => {
  try {
    const now = Date.now();

    // Return cached position if fresh
    if (positionCache && now - positionCacheTime < POSITION_CACHE_DURATION) {
      return res.json({
        ...positionCache,
        cached: true,
      });
    }

    // Fetch from Open Notify API
    const response = await fetch("http://api.open-notify.org/iss-now.json", {
      headers: {
        "User-Agent": "HamHub/1.0 (Amateur Radio Station Management)",
      },
    });

    if (!response.ok) {
      throw new Error(`Open Notify returned ${response.status}`);
    }

    const data = await response.json();

    if (data.message !== "success") {
      throw new Error("ISS position data not available");
    }

    const position = {
      latitude: parseFloat(data.iss_position.latitude),
      longitude: parseFloat(data.iss_position.longitude),
      timestamp: data.timestamp,
      altitude: 420, // ISS orbits at approximately 420 km
      velocity: 27600, // ISS travels at approximately 27,600 km/h
    };

    // Update cache
    positionCache = position;
    positionCacheTime = now;

    res.json({
      ...position,
      cached: false,
    });
  } catch (error) {
    console.error("Error fetching ISS position:", error);

    // Return stale cache if available
    if (positionCache) {
      return res.json({
        ...positionCache,
        cached: true,
        stale: true,
      });
    }

    res.status(500).json({ error: "Failed to fetch ISS position" });
  }
});

// GET /api/iss/passes - Get ISS pass predictions for a location
router.get("/passes", async (req, res) => {
  try {
    const { lat, lon, alt = 0 } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: "Latitude and longitude required" });
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const altitude = parseFloat(alt);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: "Invalid latitude or longitude" });
    }

    const cacheKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
    const now = Date.now();

    // Check cache
    const cached = passCache.get(cacheKey);
    if (cached && now - cached.timestamp < PASS_CACHE_DURATION) {
      return res.json({
        ...cached.data,
        cached: true,
      });
    }

    // Check for N2YO API key
    const apiKey = process.env.N2YO_API_KEY;

    if (!apiKey) {
      // Return placeholder data if no API key
      return res.json({
        passes: [],
        info: {
          message:
            "N2YO API key not configured. Add N2YO_API_KEY to environment variables for pass predictions.",
          setup_url: "https://www.n2yo.com/api/",
        },
        cached: false,
      });
    }

    // Fetch from N2YO API. The key is required in the URL by their API;
    // we wrap fetch so any thrown error never carries the URL (and thus
    // the key) into logs or upstream error chains.
    const url = `https://api.n2yo.com/rest/v1/satellite/visualpasses/${ISS_NORAD_ID}/${latitude}/${longitude}/${altitude}/10/300/&apiKey=${apiKey}`;

    let response;
    try {
      response = await fetch(url, {
        headers: { "User-Agent": "HamHub/1.0" },
      });
    } catch (err) {
      // Drop the URL; keep only the underlying error message.
      throw new Error(
        `N2YO fetch failed: ${err.code || err.message || "unknown"}`,
      );
    }

    if (!response.ok) {
      throw new Error(`N2YO returned ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    const result = {
      satellite: data.info,
      passes: (data.passes || []).map((pass) => ({
        startTime: new Date(pass.startUTC * 1000).toISOString(),
        startAzimuth: pass.startAz,
        startAzCompass: pass.startAzCompass,
        startElevation: pass.startEl,
        maxTime: new Date(pass.maxUTC * 1000).toISOString(),
        maxAzimuth: pass.maxAz,
        maxAzCompass: pass.maxAzCompass,
        maxElevation: pass.maxEl,
        endTime: new Date(pass.endUTC * 1000).toISOString(),
        endAzimuth: pass.endAz,
        endAzCompass: pass.endAzCompass,
        endElevation: pass.endEl,
        magnitude: pass.mag,
        duration: pass.duration,
      })),
    };

    // Cache the result
    passCache.set(cacheKey, {
      data: result,
      timestamp: now,
    });

    res.json({
      ...result,
      cached: false,
    });
  } catch (error) {
    console.error("Error fetching ISS passes:", error);
    res.status(500).json({ error: "Failed to fetch ISS pass predictions" });
  }
});

// GET /api/iss/crew - Get current ISS crew
router.get("/crew", async (req, res) => {
  try {
    const response = await fetch("http://api.open-notify.org/astros.json", {
      headers: {
        "User-Agent": "HamHub/1.0",
      },
    });

    if (!response.ok) {
      throw new Error(`Open Notify returned ${response.status}`);
    }

    const data = await response.json();

    if (data.message !== "success") {
      throw new Error("Crew data not available");
    }

    // Filter for ISS crew only
    const issCrew = data.people.filter((p) => p.craft === "ISS");

    res.json({
      count: issCrew.length,
      crew: issCrew.map((p) => p.name),
      totalInSpace: data.number,
    });
  } catch (error) {
    console.error("Error fetching crew data:", error);
    res.status(500).json({ error: "Failed to fetch crew data" });
  }
});

export default router;
