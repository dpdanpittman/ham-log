import express from 'express';
import { getDb } from '../db/init.js';
import { authMiddleware } from '../middleware/auth.js';
import { bandFromFrequency, lookupCallsign } from '../utils/ham.js';

const router = express.Router();

// Get all QSOs with filtering/pagination
router.get('/', authMiddleware, (req, res) => {
  const db = getDb();
  const { band, mode, callsign, startDate, endDate, limit = 100, offset = 0 } = req.query;

  let query = 'SELECT * FROM qsos WHERE user_id = ?';
  const params = [req.userId];

  if (band) {
    query += ' AND band = ?';
    params.push(band);
  }
  if (mode) {
    query += ' AND mode = ?';
    params.push(mode);
  }
  if (callsign) {
    query += ' AND callsign LIKE ?';
    params.push(`%${callsign}%`);
  }
  if (startDate) {
    query += ' AND date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND date <= ?';
    params.push(endDate);
  }

  query += ' ORDER BY date DESC, time_utc DESC LIMIT ? OFFSET ?';
  params.push(parseInt(limit), parseInt(offset));

  const qsos = db.prepare(query).all(...params);

  // Get total count for pagination
  let countQuery = 'SELECT COUNT(*) as total FROM qsos WHERE user_id = ?';
  const countParams = [req.userId];

  if (band) {
    countQuery += ' AND band = ?';
    countParams.push(band);
  }
  if (mode) {
    countQuery += ' AND mode = ?';
    countParams.push(mode);
  }
  if (callsign) {
    countQuery += ' AND callsign LIKE ?';
    countParams.push(`%${callsign}%`);
  }
  if (startDate) {
    countQuery += ' AND date >= ?';
    countParams.push(startDate);
  }
  if (endDate) {
    countQuery += ' AND date <= ?';
    countParams.push(endDate);
  }

  const { total } = db.prepare(countQuery).get(...countParams);

  res.json({ qsos, total, limit: parseInt(limit), offset: parseInt(offset) });
});

// Get single QSO
router.get('/:id', authMiddleware, (req, res) => {
  const db = getDb();
  const qso = db.prepare('SELECT * FROM qsos WHERE id = ? AND user_id = ?').get(
    req.params.id,
    req.userId
  );

  if (!qso) {
    return res.status(404).json({ error: 'QSO not found' });
  }

  res.json(qso);
});

// Create new QSO
router.post('/', authMiddleware, (req, res) => {
  const db = getDb();
  const {
    date,
    time_utc,
    frequency,
    band,
    mode,
    callsign,
    rst_sent,
    rst_received,
    name,
    qth,
    grid_square,
    country,
    dxcc,
    state,
    power,
    notes,
    qsl_sent,
    qsl_received,
    contest_name,
    contest_exchange
  } = req.body;

  if (!date || !time_utc || !mode || !callsign) {
    return res.status(400).json({ error: 'Date, time, mode, and callsign are required' });
  }

  // Auto-determine band from frequency if not provided
  const finalBand = band || (frequency ? bandFromFrequency(frequency) : null);
  if (!finalBand) {
    return res.status(400).json({ error: 'Band or frequency is required' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO qsos (
        user_id, date, time_utc, frequency, band, mode, callsign,
        rst_sent, rst_received, name, qth, grid_square, country, dxcc, state,
        power, notes, qsl_sent, qsl_received, contest_name, contest_exchange
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      req.userId,
      date,
      time_utc,
      frequency || null,
      finalBand,
      mode.toUpperCase(),
      callsign.toUpperCase(),
      rst_sent || null,
      rst_received || null,
      name || null,
      qth || null,
      grid_square || null,
      country || null,
      dxcc || null,
      state || null,
      power || null,
      notes || null,
      qsl_sent || 'N',
      qsl_received || 'N',
      contest_name || null,
      contest_exchange || null
    );

    const newQso = db.prepare('SELECT * FROM qsos WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(newQso);
  } catch (error) {
    console.error('Create QSO error:', error);
    res.status(500).json({ error: 'Failed to create QSO' });
  }
});

// Update QSO
router.put('/:id', authMiddleware, (req, res) => {
  const db = getDb();
  const {
    date,
    time_utc,
    frequency,
    band,
    mode,
    callsign,
    rst_sent,
    rst_received,
    name,
    qth,
    grid_square,
    country,
    dxcc,
    state,
    power,
    notes,
    qsl_sent,
    qsl_received,
    contest_name,
    contest_exchange
  } = req.body;

  // Check ownership
  const existing = db.prepare('SELECT * FROM qsos WHERE id = ? AND user_id = ?').get(
    req.params.id,
    req.userId
  );

  if (!existing) {
    return res.status(404).json({ error: 'QSO not found' });
  }

  const finalBand = band || (frequency ? bandFromFrequency(frequency) : existing.band);

  try {
    db.prepare(`
      UPDATE qsos SET
        date = ?, time_utc = ?, frequency = ?, band = ?, mode = ?, callsign = ?,
        rst_sent = ?, rst_received = ?, name = ?, qth = ?, grid_square = ?,
        country = ?, dxcc = ?, state = ?, power = ?, notes = ?,
        qsl_sent = ?, qsl_received = ?, contest_name = ?, contest_exchange = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(
      date || existing.date,
      time_utc || existing.time_utc,
      frequency ?? existing.frequency,
      finalBand,
      mode?.toUpperCase() || existing.mode,
      callsign?.toUpperCase() || existing.callsign,
      rst_sent ?? existing.rst_sent,
      rst_received ?? existing.rst_received,
      name ?? existing.name,
      qth ?? existing.qth,
      grid_square ?? existing.grid_square,
      country ?? existing.country,
      dxcc ?? existing.dxcc,
      state ?? existing.state,
      power ?? existing.power,
      notes ?? existing.notes,
      qsl_sent ?? existing.qsl_sent,
      qsl_received ?? existing.qsl_received,
      contest_name ?? existing.contest_name,
      contest_exchange ?? existing.contest_exchange,
      req.params.id,
      req.userId
    );

    const updatedQso = db.prepare('SELECT * FROM qsos WHERE id = ?').get(req.params.id);
    res.json(updatedQso);
  } catch (error) {
    console.error('Update QSO error:', error);
    res.status(500).json({ error: 'Failed to update QSO' });
  }
});

// Delete QSO
router.delete('/:id', authMiddleware, (req, res) => {
  const db = getDb();

  const existing = db.prepare('SELECT * FROM qsos WHERE id = ? AND user_id = ?').get(
    req.params.id,
    req.userId
  );

  if (!existing) {
    return res.status(404).json({ error: 'QSO not found' });
  }

  db.prepare('DELETE FROM qsos WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);
  res.json({ success: true });
});

// Check for duplicate
router.post('/check-duplicate', authMiddleware, (req, res) => {
  const db = getDb();
  const { date, callsign, band, mode } = req.body;

  const duplicate = db.prepare(`
    SELECT * FROM qsos
    WHERE user_id = ? AND date = ? AND callsign = ? AND band = ? AND mode = ?
  `).get(req.userId, date, callsign?.toUpperCase(), band, mode?.toUpperCase());

  res.json({ isDuplicate: !!duplicate, existingQso: duplicate || null });
});

export default router;
