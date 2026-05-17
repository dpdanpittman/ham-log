import express from 'express';

const router = express.Router();

// Cache for feeds
let newsCache = null;
let newsCacheTime = 0;
let contestCache = null;
let contestCacheTime = 0;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// Simple XML to JSON parser for RSS feeds
function parseRSS(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemXml = match[1];

    const getValue = (tag) => {
      const tagMatch = itemXml.match(new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>|<${tag}>([^<]*)</${tag}>`));
      return tagMatch ? (tagMatch[1] || tagMatch[2] || '').trim() : null;
    };

    items.push({
      title: getValue('title'),
      link: getValue('link'),
      description: getValue('description'),
      pubDate: getValue('pubDate'),
      category: getValue('category'),
    });
  }

  return items;
}

// Parse iCal format for contests
function parseICal(ical) {
  const events = [];
  const eventRegex = /BEGIN:VEVENT([\s\S]*?)END:VEVENT/g;
  let match;

  while ((match = eventRegex.exec(ical)) !== null) {
    const eventData = match[1];

    const getValue = (prop) => {
      const propMatch = eventData.match(new RegExp(`${prop}[^:]*:([^\\r\\n]+)`));
      return propMatch ? propMatch[1].trim() : null;
    };

    const parseDate = (dateStr) => {
      if (!dateStr) return null;
      // Handle various iCal date formats
      if (dateStr.includes('T')) {
        // DateTime format: 20240115T180000Z
        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);
        const hour = dateStr.substring(9, 11);
        const minute = dateStr.substring(11, 13);
        return new Date(`${year}-${month}-${day}T${hour}:${minute}:00Z`);
      } else {
        // Date only format: 20240115
        const year = dateStr.substring(0, 4);
        const month = dateStr.substring(4, 6);
        const day = dateStr.substring(6, 8);
        return new Date(`${year}-${month}-${day}`);
      }
    };

    const summary = getValue('SUMMARY');
    const dtstart = getValue('DTSTART');
    const dtend = getValue('DTEND');
    const description = getValue('DESCRIPTION');
    const url = getValue('URL');

    if (summary && dtstart) {
      events.push({
        title: summary.replace(/\\,/g, ',').replace(/\\n/g, ' '),
        start: parseDate(dtstart),
        end: parseDate(dtend),
        description: description ? description.replace(/\\n/g, '\n').replace(/\\,/g, ',') : null,
        url: url,
      });
    }
  }

  // Sort by start date
  events.sort((a, b) => (a.start || 0) - (b.start || 0));

  // Filter to upcoming events only
  const now = new Date();
  return events.filter(e => e.start && e.start >= now);
}

// GET /api/feeds/news - Get ARRL news feed
router.get('/news', async (req, res) => {
  try {
    const now = Date.now();

    // Return cached data if fresh
    if (newsCache && (now - newsCacheTime) < CACHE_DURATION) {
      return res.json({
        items: newsCache,
        cached: true,
        cacheAge: Math.round((now - newsCacheTime) / 1000),
      });
    }

    // Fetch ARRL news RSS
    const response = await fetch('http://www.arrl.org/arrl.rss', {
      headers: {
        'User-Agent': 'HamHub/1.0 (Amateur Radio Station Management)',
      },
    });

    if (!response.ok) {
      throw new Error(`ARRL returned ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRSS(xml);

    // Cache the results
    newsCache = items;
    newsCacheTime = now;

    res.json({
      items,
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching news:', error);

    // Return stale cache if available
    if (newsCache) {
      return res.json({
        items: newsCache,
        cached: true,
        stale: true,
      });
    }

    res.status(500).json({ error: 'Failed to fetch news feed' });
  }
});

// GET /api/feeds/contests - Get contest calendar
router.get('/contests', async (req, res) => {
  try {
    const now = Date.now();

    // Return cached data if fresh
    if (contestCache && (now - contestCacheTime) < CACHE_DURATION) {
      return res.json({
        events: contestCache,
        cached: true,
        cacheAge: Math.round((now - contestCacheTime) / 1000),
      });
    }

    // Fetch WA7BNM contest calendar (5-week calendar)
    const response = await fetch('https://www.contestcalendar.com/fivewkcal.ics', {
      headers: {
        'User-Agent': 'HamHub/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`Contest calendar returned ${response.status}`);
    }

    const ical = await response.text();
    const events = parseICal(ical);

    // Cache the results
    contestCache = events;
    contestCacheTime = now;

    res.json({
      events,
      cached: false,
    });
  } catch (error) {
    console.error('Error fetching contests:', error);

    // Return stale cache if available
    if (contestCache) {
      return res.json({
        events: contestCache,
        cached: true,
        stale: true,
      });
    }

    res.status(500).json({ error: 'Failed to fetch contest calendar' });
  }
});

// GET /api/feeds/dx - Get DX bulletins
router.get('/dx', async (req, res) => {
  try {
    const response = await fetch('http://www.arrl.org/w1aw-bulletins.rss', {
      headers: {
        'User-Agent': 'HamHub/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`ARRL DX returned ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRSS(xml);

    res.json({ items });
  } catch (error) {
    console.error('Error fetching DX bulletins:', error);
    res.status(500).json({ error: 'Failed to fetch DX bulletins' });
  }
});

export default router;
