import express from 'express';
import { getDb } from '../db/init.js';
import { authMiddleware } from '../middleware/auth.js';
import { US_STATES } from '../utils/ham.js';

const router = express.Router();

// Get overview statistics
router.get('/overview', authMiddleware, (req, res) => {
  const db = getDb();

  const totalQsos = db.prepare(
    'SELECT COUNT(*) as count FROM qsos WHERE user_id = ?'
  ).get(req.userId).count;

  const uniqueCallsigns = db.prepare(
    'SELECT COUNT(DISTINCT callsign) as count FROM qsos WHERE user_id = ?'
  ).get(req.userId).count;

  const uniqueCountries = db.prepare(
    'SELECT COUNT(DISTINCT country) as count FROM qsos WHERE user_id = ? AND country IS NOT NULL'
  ).get(req.userId).count;

  const uniqueGrids = db.prepare(
    'SELECT COUNT(DISTINCT grid_square) as count FROM qsos WHERE user_id = ? AND grid_square IS NOT NULL'
  ).get(req.userId).count;

  const confirmedQsos = db.prepare(
    "SELECT COUNT(*) as count FROM qsos WHERE user_id = ? AND qsl_received = 'Y'"
  ).get(req.userId).count;

  res.json({
    totalQsos,
    uniqueCallsigns,
    uniqueCountries,
    uniqueGrids,
    confirmedQsos
  });
});

// Get QSOs by band
router.get('/by-band', authMiddleware, (req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT band, COUNT(*) as count
    FROM qsos WHERE user_id = ?
    GROUP BY band ORDER BY count DESC
  `).all(req.userId);

  res.json(stats);
});

// Get QSOs by mode
router.get('/by-mode', authMiddleware, (req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT mode, COUNT(*) as count
    FROM qsos WHERE user_id = ?
    GROUP BY mode ORDER BY count DESC
  `).all(req.userId);

  res.json(stats);
});

// Get QSOs by date (for charts)
router.get('/by-date', authMiddleware, (req, res) => {
  const db = getDb();
  const { days = 30 } = req.query;

  const stats = db.prepare(`
    SELECT date, COUNT(*) as count
    FROM qsos WHERE user_id = ?
    AND date >= date('now', '-' || ? || ' days')
    GROUP BY date ORDER BY date ASC
  `).all(req.userId, parseInt(days));

  res.json(stats);
});

// Get QSOs by hour of day
router.get('/by-hour', authMiddleware, (req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT SUBSTR(time_utc, 1, 2) as hour, COUNT(*) as count
    FROM qsos WHERE user_id = ?
    GROUP BY hour ORDER BY hour ASC
  `).all(req.userId);

  res.json(stats);
});

// Get countries worked
router.get('/countries', authMiddleware, (req, res) => {
  const db = getDb();
  const countries = db.prepare(`
    SELECT country, dxcc, COUNT(*) as count,
      MAX(CASE WHEN qsl_received = 'Y' THEN 1 ELSE 0 END) as confirmed
    FROM qsos WHERE user_id = ? AND country IS NOT NULL
    GROUP BY country, dxcc ORDER BY count DESC
  `).all(req.userId);

  res.json(countries);
});

// Get DXCC progress
router.get('/dxcc', authMiddleware, (req, res) => {
  const db = getDb();
  const { band, mode } = req.query;

  let query = `
    SELECT dxcc, country,
      COUNT(*) as total,
      MAX(CASE WHEN qsl_received = 'Y' THEN 1 ELSE 0 END) as confirmed
    FROM qsos WHERE user_id = ? AND dxcc IS NOT NULL
  `;
  const params = [req.userId];

  if (band) {
    query += ' AND band = ?';
    params.push(band);
  }
  if (mode) {
    query += ' AND mode = ?';
    params.push(mode);
  }

  query += ' GROUP BY dxcc, country ORDER BY country ASC';

  const entities = db.prepare(query).all(...params);

  res.json({
    worked: entities.length,
    confirmed: entities.filter(e => e.confirmed).length,
    entities
  });
});

// Get WAS (Worked All States) progress
router.get('/was', authMiddleware, (req, res) => {
  const db = getDb();
  const { band, mode } = req.query;

  let query = `
    SELECT state,
      COUNT(*) as total,
      MAX(CASE WHEN qsl_received = 'Y' THEN 1 ELSE 0 END) as confirmed
    FROM qsos WHERE user_id = ? AND state IS NOT NULL
  `;
  const params = [req.userId];

  if (band) {
    query += ' AND band = ?';
    params.push(band);
  }
  if (mode) {
    query += ' AND mode = ?';
    params.push(mode);
  }

  query += ' GROUP BY state ORDER BY state ASC';

  const states = db.prepare(query).all(...params);

  const workedStates = states.map(s => s.state);
  const confirmedStates = states.filter(s => s.confirmed).map(s => s.state);
  const missingStates = US_STATES.filter(s => !workedStates.includes(s));

  res.json({
    worked: workedStates.length,
    confirmed: confirmedStates.length,
    total: US_STATES.length,
    states,
    missingStates
  });
});

// Get grid squares worked
router.get('/grids', authMiddleware, (req, res) => {
  const db = getDb();
  const grids = db.prepare(`
    SELECT grid_square, COUNT(*) as count,
      MAX(CASE WHEN qsl_received = 'Y' THEN 1 ELSE 0 END) as confirmed
    FROM qsos WHERE user_id = ? AND grid_square IS NOT NULL
    GROUP BY grid_square ORDER BY count DESC
  `).all(req.userId);

  res.json({
    total: grids.length,
    confirmed: grids.filter(g => g.confirmed).length,
    grids
  });
});

export default router;
