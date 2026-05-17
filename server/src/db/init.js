import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DB_PATH || join(__dirname, '../../data/hamlog.db');

let db;

export function getDb() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
  return db;
}

export function initDatabase() {
  const database = getDb();

  // Users table
  database.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      callsign TEXT,
      grid_square TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // QSOs table
  database.exec(`
    CREATE TABLE IF NOT EXISTS qsos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      time_utc TEXT NOT NULL,
      frequency REAL,
      band TEXT NOT NULL,
      mode TEXT NOT NULL,
      callsign TEXT NOT NULL,
      rst_sent TEXT,
      rst_received TEXT,
      name TEXT,
      qth TEXT,
      grid_square TEXT,
      country TEXT,
      dxcc INTEGER,
      state TEXT,
      power REAL,
      notes TEXT,
      qsl_sent TEXT DEFAULT 'N',
      qsl_received TEXT DEFAULT 'N',
      contest_name TEXT,
      contest_exchange TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create indexes for common queries
  database.exec(`
    CREATE INDEX IF NOT EXISTS idx_qsos_user_id ON qsos(user_id);
    CREATE INDEX IF NOT EXISTS idx_qsos_date ON qsos(date);
    CREATE INDEX IF NOT EXISTS idx_qsos_callsign ON qsos(callsign);
    CREATE INDEX IF NOT EXISTS idx_qsos_band ON qsos(band);
    CREATE INDEX IF NOT EXISTS idx_qsos_mode ON qsos(mode);
    CREATE INDEX IF NOT EXISTS idx_qsos_country ON qsos(country);
    CREATE INDEX IF NOT EXISTS idx_qsos_dxcc ON qsos(dxcc);
  `);

  // Settings table
  database.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      UNIQUE(user_id, key),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Awards tracking table
  database.exec(`
    CREATE TABLE IF NOT EXISTS awards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      award_type TEXT NOT NULL,
      entity TEXT NOT NULL,
      band TEXT,
      mode TEXT,
      confirmed INTEGER DEFAULT 0,
      qso_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (qso_id) REFERENCES qsos(id)
    )
  `);

  // Invite codes table for multi-user registration
  database.exec(`
    CREATE TABLE IF NOT EXISTS invite_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      created_by INTEGER NOT NULL,
      used_by INTEGER,
      used_at DATETIME,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id),
      FOREIGN KEY (used_by) REFERENCES users(id)
    )
  `);

  // Migration: Add is_admin column to users if it doesn't exist
  const userColumns = database.prepare("PRAGMA table_info(users)").all();
  const hasIsAdmin = userColumns.some(col => col.name === 'is_admin');
  if (!hasIsAdmin) {
    database.exec('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0');
    // Set first user as admin if exists
    const firstUser = database.prepare('SELECT id FROM users ORDER BY id LIMIT 1').get();
    if (firstUser) {
      database.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(firstUser.id);
    }
    console.log('Migration: Added is_admin column to users');
  }

  console.log('Database initialized successfully');
}
