import express from 'express';

const router = express.Router();

// Simple in-memory cache
let solarCache = null;
let solarCacheTime = 0;
const SOLAR_CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// Parse XML to extract solar data
function parseSolarXML(xml) {
  const getValue = (tag) => {
    const match = xml.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
    return match ? match[1] : null;
  };

  // Extract band conditions
  const getBandConditions = () => {
    const conditions = {};
    const dayMatch = xml.match(/<calculatedconditions>([\s\S]*?)<\/calculatedconditions>/);
    if (dayMatch) {
      const bandRegex = /<band name="([^"]+)" time="([^"]+)">([^<]+)<\/band>/g;
      let match;
      while ((match = bandRegex.exec(dayMatch[1])) !== null) {
        const [, band, time, condition] = match;
        if (!conditions[band]) conditions[band] = {};
        conditions[band][time] = condition;
      }
    }
    return conditions;
  };

  return {
    updated: getValue('updated'),
    solarFluxIndex: parseFloat(getValue('solarflux')) || null,
    aIndex: parseInt(getValue('aindex')) || null,
    kIndex: parseInt(getValue('kindex')) || null,
    sunspots: parseInt(getValue('sunspots')) || null,
    xray: getValue('xray'),
    heliumLine: getValue('heliumline'),
    protonFlux: getValue('protonflux'),
    electronFlux: getValue('electonflux'),
    aurora: getValue('aurora'),
    solarWind: getValue('solarwind'),
    magneticField: getValue('magneticfield'),
    geomagField: getValue('geomagfield'),
    signalNoise: getValue('signalnoise'),
    fof2: getValue('fof2'),
    muffactor: getValue('muffactor'),
    muf: getValue('muf'),
    bandConditions: getBandConditions(),
  };
}

// GET /api/propagation/solar - Get solar and propagation data
router.get('/solar', async (req, res) => {
  try {
    const now = Date.now();

    // Return cached data if still valid
    if (solarCache && (now - solarCacheTime) < SOLAR_CACHE_DURATION) {
      return res.json({
        ...solarCache,
        cached: true,
        cacheAge: Math.round((now - solarCacheTime) / 1000),
      });
    }

    // Fetch fresh data from HamQSL
    const response = await fetch('https://www.hamqsl.com/solarxml.php', {
      headers: {
        'User-Agent': 'HamHub/1.0 (Amateur Radio Station Management)',
      },
    });

    if (!response.ok) {
      throw new Error(`HamQSL returned ${response.status}`);
    }

    const xml = await response.text();
    const data = parseSolarXML(xml);

    // Update cache
    solarCache = data;
    solarCacheTime = now;

    res.json({
      ...data,
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching solar data:', error);

    // Return stale cache if available
    if (solarCache) {
      return res.json({
        ...solarCache,
        cached: true,
        stale: true,
        error: 'Using cached data due to fetch error',
      });
    }

    res.status(500).json({ error: 'Failed to fetch solar data' });
  }
});

// GET /api/propagation/alerts - Get space weather alerts from NOAA
router.get('/alerts', async (req, res) => {
  try {
    const response = await fetch('https://services.swpc.noaa.gov/products/alerts.json', {
      headers: {
        'User-Agent': 'HamHub/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`NOAA returned ${response.status}`);
    }

    const alerts = await response.json();

    // Get recent alerts (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentAlerts = alerts.filter(alert => {
      const alertDate = new Date(alert.issue_datetime);
      return alertDate >= oneDayAgo;
    });

    res.json(recentAlerts);
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({ error: 'Failed to fetch space weather alerts' });
  }
});

export default router;
