import express from 'express';
import { getDb } from '../db/init.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Get all settings for user
router.get('/', authMiddleware, (req, res) => {
  const db = getDb();
  const settings = db.prepare(
    'SELECT key, value FROM settings WHERE user_id = ?'
  ).all(req.userId);

  // Convert to object
  const settingsObj = {};
  for (const s of settings) {
    try {
      settingsObj[s.key] = JSON.parse(s.value);
    } catch {
      settingsObj[s.key] = s.value;
    }
  }

  res.json(settingsObj);
});

// Get single setting
router.get('/:key', authMiddleware, (req, res) => {
  const db = getDb();
  const setting = db.prepare(
    'SELECT value FROM settings WHERE user_id = ? AND key = ?'
  ).get(req.userId, req.params.key);

  if (!setting) {
    return res.json({ value: null });
  }

  try {
    res.json({ value: JSON.parse(setting.value) });
  } catch {
    res.json({ value: setting.value });
  }
});

// Set setting
router.put('/:key', authMiddleware, (req, res) => {
  const db = getDb();
  const { value } = req.body;

  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

  db.prepare(`
    INSERT INTO settings (user_id, key, value)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value
  `).run(req.userId, req.params.key, stringValue);

  res.json({ success: true });
});

// Delete setting
router.delete('/:key', authMiddleware, (req, res) => {
  const db = getDb();
  db.prepare(
    'DELETE FROM settings WHERE user_id = ? AND key = ?'
  ).run(req.userId, req.params.key);

  res.json({ success: true });
});

// Bulk update settings
router.post('/bulk', authMiddleware, (req, res) => {
  const db = getDb();
  const { settings } = req.body;

  if (!settings || typeof settings !== 'object') {
    return res.status(400).json({ error: 'Settings object required' });
  }

  const stmt = db.prepare(`
    INSERT INTO settings (user_id, key, value)
    VALUES (?, ?, ?)
    ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value
  `);

  for (const [key, value] of Object.entries(settings)) {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    stmt.run(req.userId, key, stringValue);
  }

  res.json({ success: true });
});

export default router;
