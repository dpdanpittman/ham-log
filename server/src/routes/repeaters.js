import express from 'express';

const router = express.Router();

// Cache for repeater lookups
const repeaterCache = new Map();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Clean old cache entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of repeaterCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      repeaterCache.delete(key);
    }
  }
}, 60 * 60 * 1000); // Clean every hour

// US State FIPS codes for RepeaterBook API
const STATE_CODES = {
  'AL': '01', 'AK': '02', 'AZ': '04', 'AR': '05', 'CA': '06',
  'CO': '08', 'CT': '09', 'DE': '10', 'FL': '12', 'GA': '13',
  'HI': '15', 'ID': '16', 'IL': '17', 'IN': '18', 'IA': '19',
  'KS': '20', 'KY': '21', 'LA': '22', 'ME': '23', 'MD': '24',
  'MA': '25', 'MI': '26', 'MN': '27', 'MS': '28', 'MO': '29',
  'MT': '30', 'NE': '31', 'NV': '32', 'NH': '33', 'NJ': '34',
  'NM': '35', 'NY': '36', 'NC': '37', 'ND': '38', 'OH': '39',
  'OK': '40', 'OR': '41', 'PA': '42', 'RI': '44', 'SC': '45',
  'SD': '46', 'TN': '47', 'TX': '48', 'UT': '49', 'VT': '50',
  'VA': '51', 'WA': '53', 'WV': '54', 'WI': '55', 'WY': '56',
  'DC': '11', 'PR': '72', 'VI': '78', 'GU': '66', 'AS': '60',
};

// GET /api/repeaters/search - Search for repeaters
router.get('/search', async (req, res) => {
  try {
    const { state, city, frequency, mode, callsign } = req.query;

    if (!state) {
      return res.status(400).json({ error: 'State is required' });
    }

    const stateCode = STATE_CODES[state.toUpperCase()];
    if (!stateCode) {
      return res.status(400).json({ error: 'Invalid state code' });
    }

    // Build cache key
    const cacheKey = JSON.stringify({ state: stateCode, city, frequency, mode, callsign });
    const now = Date.now();

    // Check cache
    const cached = repeaterCache.get(cacheKey);
    if (cached && (now - cached.timestamp) < CACHE_DURATION) {
      return res.json({
        results: cached.data,
        count: cached.data.length,
        cached: true,
        cacheAge: Math.round((now - cached.timestamp) / 1000),
      });
    }

    // Build query parameters
    const params = new URLSearchParams();
    params.append('state_id', stateCode);

    if (city) params.append('city', city);
    if (frequency) params.append('frequency', frequency);
    if (mode) params.append('mode', mode);
    if (callsign) params.append('callsign', callsign);

    // Fetch from RepeaterBook
    const response = await fetch(
      `https://www.repeaterbook.com/api/export.php?${params.toString()}`,
      {
        headers: {
          'User-Agent': 'HamHub/1.0 (Amateur Radio Station Management, contact@hamhub.app)',
        },
      }
    );

    if (response.status === 429) {
      return res.status(429).json({
        error: 'Rate limited by RepeaterBook. Please try again in a minute.'
      });
    }

    if (!response.ok) {
      throw new Error(`RepeaterBook returned ${response.status}`);
    }

    const data = await response.json();

    // RepeaterBook returns { count: N, results: [...] }
    const repeaters = data.results || [];

    // Format and filter the results
    const formattedRepeaters = repeaters.map(r => ({
      callsign: r.Callsign,
      frequency: r.Frequency,
      offset: r.Input_Freq ? (parseFloat(r.Input_Freq) - parseFloat(r.Frequency)).toFixed(4) : r.Offset,
      tone: r.PL || r.Tone,
      city: r.Nearest_City,
      state: r.State,
      county: r.County,
      lat: r.Lat,
      lng: r.Long,
      use: r.Use,
      modes: r.FM || r.Operational_Status,
      notes: r.Notes,
      lastUpdate: r.Last_Update,
    }));

    // Cache the results
    repeaterCache.set(cacheKey, {
      data: formattedRepeaters,
      timestamp: now,
    });

    res.json({
      results: formattedRepeaters,
      count: formattedRepeaters.length,
      cached: false,
    });
  } catch (error) {
    console.error('Error searching repeaters:', error);
    res.status(500).json({ error: 'Failed to search repeaters' });
  }
});

// GET /api/repeaters/states - Get list of US states
router.get('/states', (req, res) => {
  const states = Object.keys(STATE_CODES).sort().map(code => ({
    code,
    fips: STATE_CODES[code],
  }));
  res.json({ states });
});

export default router;
