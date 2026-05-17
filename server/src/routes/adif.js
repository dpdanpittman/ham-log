import express from "express";
import multer from "multer";
import { getDb } from "../db/init.js";
import { authMiddleware } from "../middleware/auth.js";
import { bandFromFrequency } from "../utils/ham.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB; ADIF logs of any reasonable size fit
  fileFilter: (req, file, cb) => {
    if (/\.(adi|adif)$/i.test(file.originalname)) cb(null, true);
    else cb(new Error("Only ADIF (.adi, .adif) files are accepted"));
  },
});

// Build an ADIF field with a byte-correct length prefix. The spec is bytes,
// not characters, so multi-byte UTF-8 in notes/qth must use Buffer.byteLength
// (otherwise downstream loggers reject the file).
function adifField(tag, value) {
  if (value === null || value === undefined || value === "") return "";
  const str = String(value);
  return `<${tag}:${Buffer.byteLength(str, "utf8")}>${str}`;
}

// ADIF field mapping to our schema
const ADIF_TO_DB = {
  QSO_DATE: "date",
  TIME_ON: "time_utc",
  FREQ: "frequency",
  BAND: "band",
  MODE: "mode",
  CALL: "callsign",
  RST_SENT: "rst_sent",
  RST_RCVD: "rst_received",
  NAME: "name",
  QTH: "qth",
  GRIDSQUARE: "grid_square",
  COUNTRY: "country",
  DXCC: "dxcc",
  STATE: "state",
  TX_PWR: "power",
  COMMENT: "notes",
  QSL_SENT: "qsl_sent",
  QSL_RCVD: "qsl_received",
  CONTEST_ID: "contest_name",
  SRX_STRING: "contest_exchange",
};

// Parse ADIF file content
function parseAdif(content) {
  const records = [];
  let currentRecord = {};

  // Remove header if present (everything before first <EOH>)
  const headerEnd = content.toUpperCase().indexOf("<EOH>");
  const data = headerEnd >= 0 ? content.substring(headerEnd + 5) : content;

  // Parse fields using regex
  const fieldRegex = /<([A-Z_0-9]+)(?::(\d+)(?::([A-Z]))?)?>/gi;
  let lastIndex = 0;
  let match;

  while ((match = fieldRegex.exec(data)) !== null) {
    const fieldName = match[1].toUpperCase();
    const fieldLength = match[2] ? parseInt(match[2]) : 0;
    const valueStart = match.index + match[0].length;

    if (fieldName === "EOR") {
      // End of record
      if (Object.keys(currentRecord).length > 0) {
        records.push(currentRecord);
        currentRecord = {};
      }
    } else if (fieldLength > 0) {
      const value = data.substring(valueStart, valueStart + fieldLength).trim();
      currentRecord[fieldName] = value;
    }
  }

  // Add last record if not empty
  if (Object.keys(currentRecord).length > 0) {
    records.push(currentRecord);
  }

  return records;
}

// Convert ADIF date format (YYYYMMDD) to our format (YYYY-MM-DD)
function formatDate(adifDate) {
  if (!adifDate || adifDate.length !== 8) return adifDate;
  return `${adifDate.substring(0, 4)}-${adifDate.substring(4, 6)}-${adifDate.substring(6, 8)}`;
}

// Convert ADIF time format (HHMM or HHMMSS) to our format (HH:MM)
function formatTime(adifTime) {
  if (!adifTime || adifTime.length < 4) return adifTime;
  return `${adifTime.substring(0, 2)}:${adifTime.substring(2, 4)}`;
}

// Import ADIF file
router.post(
  "/import",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const content = req.file.buffer.toString("utf-8");
    const records = parseAdif(content);

    if (records.length === 0) {
      return res
        .status(400)
        .json({ error: "No valid QSO records found in file" });
    }

    const db = getDb();
    let imported = 0;
    let skipped = 0;
    let errors = [];

    const insertStmt = db.prepare(`
    INSERT INTO qsos (
      user_id, date, time_utc, frequency, band, mode, callsign,
      rst_sent, rst_received, name, qth, grid_square, country, dxcc, state,
      power, notes, qsl_sent, qsl_received, contest_name, contest_exchange
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    const checkDupeStmt = db.prepare(`
    SELECT id FROM qsos
    WHERE user_id = ? AND date = ? AND callsign = ? AND band = ? AND mode = ?
  `);

    for (const record of records) {
      try {
        const date = formatDate(record.QSO_DATE);
        const time = formatTime(record.TIME_ON);
        const callsign = record.CALL?.toUpperCase();
        const mode = record.MODE?.toUpperCase();
        const frequency = record.FREQ ? parseFloat(record.FREQ) : null;
        const band =
          record.BAND?.toLowerCase() ||
          (frequency ? bandFromFrequency(frequency) : null);

        if (!date || !callsign || !mode) {
          errors.push(
            `Missing required fields for record: ${JSON.stringify(record)}`,
          );
          skipped++;
          continue;
        }

        // Check for duplicate
        const dupe = checkDupeStmt.get(req.userId, date, callsign, band, mode);
        if (dupe) {
          skipped++;
          continue;
        }

        insertStmt.run(
          req.userId,
          date,
          time || "00:00",
          frequency,
          band,
          mode,
          callsign,
          record.RST_SENT || null,
          record.RST_RCVD || null,
          record.NAME || null,
          record.QTH || null,
          record.GRIDSQUARE || null,
          record.COUNTRY || null,
          record.DXCC ? parseInt(record.DXCC) : null,
          record.STATE || null,
          record.TX_PWR ? parseFloat(record.TX_PWR) : null,
          record.COMMENT || null,
          record.QSL_SENT || "N",
          record.QSL_RCVD || "N",
          record.CONTEST_ID || null,
          record.SRX_STRING || null,
        );

        imported++;
      } catch (error) {
        errors.push(`Error importing record: ${error.message}`);
        skipped++;
      }
    }

    res.json({
      imported,
      skipped,
      total: records.length,
      errors: errors.slice(0, 10), // Only return first 10 errors
    });
  },
);

// Export ADIF file
router.get("/export", authMiddleware, (req, res) => {
  const db = getDb();
  const { band, mode, startDate, endDate } = req.query;

  let query = "SELECT * FROM qsos WHERE user_id = ?";
  const params = [req.userId];

  if (band) {
    query += " AND band = ?";
    params.push(band);
  }
  if (mode) {
    query += " AND mode = ?";
    params.push(mode);
  }
  if (startDate) {
    query += " AND date >= ?";
    params.push(startDate);
  }
  if (endDate) {
    query += " AND date <= ?";
    params.push(endDate);
  }

  query += " ORDER BY date ASC, time_utc ASC";

  const qsos = db.prepare(query).all(...params);

  // Get user info for header
  const user = db
    .prepare("SELECT callsign FROM users WHERE id = ?")
    .get(req.userId);

  // Generate ADIF content
  let adif = "ADIF Export from HamHub\n";
  adif += `Generated: ${new Date().toISOString()}\n`;
  if (user?.callsign) {
    adif += `<STATION_CALLSIGN:${Buffer.byteLength(user.callsign, 'utf8')}>${user.callsign}\n`;
  }
  adif += "<ADIF_VER:5>3.1.4\n";
  adif += "<PROGRAMID:6>HamHub\n";
  adif += "<PROGRAMVERSION:5>1.0.0\n";
  adif += "<EOH>\n\n";

  for (const qso of qsos) {
    // Convert date format
    const date = qso.date.replace(/-/g, "");
    const time = qso.time_utc.replace(":", "") + "00";

    adif += `<QSO_DATE:8>${date}`;
    adif += `<TIME_ON:6>${time}`;
    if (qso.frequency)
      adif += `<FREQ:${Buffer.byteLength(String(qso.frequency), 'utf8')}>${qso.frequency}`;
    if (qso.band) adif += `<BAND:${Buffer.byteLength(qso.band, 'utf8')}>${qso.band}`;
    adif += `<MODE:${Buffer.byteLength(qso.mode, 'utf8')}>${qso.mode}`;
    adif += `<CALL:${Buffer.byteLength(qso.callsign, 'utf8')}>${qso.callsign}`;
    if (qso.rst_sent)
      adif += `<RST_SENT:${Buffer.byteLength(qso.rst_sent, 'utf8')}>${qso.rst_sent}`;
    if (qso.rst_received)
      adif += `<RST_RCVD:${Buffer.byteLength(qso.rst_received, 'utf8')}>${qso.rst_received}`;
    if (qso.name) adif += `<NAME:${Buffer.byteLength(qso.name, 'utf8')}>${qso.name}`;
    if (qso.qth) adif += `<QTH:${Buffer.byteLength(qso.qth, 'utf8')}>${qso.qth}`;
    if (qso.grid_square)
      adif += `<GRIDSQUARE:${Buffer.byteLength(qso.grid_square, 'utf8')}>${qso.grid_square}`;
    if (qso.country) adif += `<COUNTRY:${Buffer.byteLength(qso.country, 'utf8')}>${qso.country}`;
    if (qso.dxcc) adif += `<DXCC:${Buffer.byteLength(String(qso.dxcc), 'utf8')}>${qso.dxcc}`;
    if (qso.state) adif += `<STATE:${Buffer.byteLength(qso.state, 'utf8')}>${qso.state}`;
    if (qso.power)
      adif += `<TX_PWR:${Buffer.byteLength(String(qso.power), 'utf8')}>${qso.power}`;
    if (qso.notes) adif += `<COMMENT:${Buffer.byteLength(qso.notes, 'utf8')}>${qso.notes}`;
    if (qso.qsl_sent)
      adif += `<QSL_SENT:${Buffer.byteLength(qso.qsl_sent, 'utf8')}>${qso.qsl_sent}`;
    if (qso.qsl_received)
      adif += `<QSL_RCVD:${Buffer.byteLength(qso.qsl_received, 'utf8')}>${qso.qsl_received}`;
    if (qso.contest_name)
      adif += `<CONTEST_ID:${Buffer.byteLength(qso.contest_name, 'utf8')}>${qso.contest_name}`;
    if (qso.contest_exchange)
      adif += `<SRX_STRING:${Buffer.byteLength(qso.contest_exchange, 'utf8')}>${qso.contest_exchange}`;
    adif += "<EOR>\n";
  }

  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="hamlog-export-${new Date().toISOString().split("T")[0]}.adi"`,
  );
  res.send(adif);
});

export default router;
