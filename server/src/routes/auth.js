import express from "express";
import bcrypt from "bcrypt";
import { getDb } from "../db/init.js";
import { generateToken, authMiddleware } from "../middleware/auth.js";

const router = express.Router();

// Check if setup is needed (no users exist)
router.get("/setup-required", (req, res) => {
  const db = getDb();
  const user = db.prepare("SELECT COUNT(*) as count FROM users").get();
  res.json({ setupRequired: user.count === 0 });
});

// Initial setup - create first user
router.post("/setup", async (req, res) => {
  const db = getDb();
  const { username, password, callsign, gridSquare } = req.body;

  // Check if users already exist
  const existingUser = db.prepare("SELECT COUNT(*) as count FROM users").get();
  if (existingUser.count > 0) {
    return res.status(400).json({ error: "Setup already completed" });
  }

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    // First user is always admin
    const result = db
      .prepare(
        "INSERT INTO users (username, password_hash, callsign, grid_square, is_admin) VALUES (?, ?, ?, ?, 1)",
      )
      .run(username, passwordHash, callsign || null, gridSquare || null);

    const token = generateToken(result.lastInsertRowid);
    res.json({ token, userId: result.lastInsertRowid, isAdmin: true });
  } catch (error) {
    console.error("Setup error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

// Login
router.post("/login", async (req, res) => {
  const db = getDb();
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and password required" });
  }

  const user = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const validPassword = await bcrypt.compare(password, user.password_hash);

  if (!validPassword) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = generateToken(user.id);
  res.json({
    token,
    userId: user.id,
    callsign: user.callsign,
    gridSquare: user.grid_square,
    isAdmin: user.is_admin === 1,
  });
});

// Get current user info
router.get("/me", authMiddleware, (req, res) => {
  const db = getDb();
  const user = db
    .prepare(
      "SELECT id, username, callsign, grid_square, is_admin, created_at FROM users WHERE id = ?",
    )
    .get(req.userId);

  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  res.json({
    ...user,
    isAdmin: user.is_admin === 1,
  });
});

// Update profile
router.put("/profile", authMiddleware, async (req, res) => {
  const db = getDb();
  const { callsign, gridSquare, currentPassword, newPassword } = req.body;

  // Callsign and grid_square are identity-bearing fields (they appear in
  // ADIF exports as STATION_CALLSIGN and feed QSL/award validity). Any
  // mutation requires current password — same bar as password rotation.
  const current = db
    .prepare(
      "SELECT callsign, grid_square, password_hash FROM users WHERE id = ?",
    )
    .get(req.userId);
  const callsignChange =
    callsign !== undefined && callsign !== current.callsign;
  const gridChange =
    gridSquare !== undefined && gridSquare !== current.grid_square;
  const needsPasswordCheck = !!newPassword || callsignChange || gridChange;

  try {
    if (needsPasswordCheck) {
      if (!currentPassword) {
        return res
          .status(400)
          .json({
            error:
              "currentPassword is required to change callsign, grid, or password",
          });
      }
      const validPassword = await bcrypt.compare(
        currentPassword,
        current.password_hash,
      );
      if (!validPassword) {
        return res.status(401).json({ error: "Current password is incorrect" });
      }
    }

    if (newPassword) {
      const passwordHash = await bcrypt.hash(newPassword, 10);
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        passwordHash,
        req.userId,
      );
    }

    db.prepare(
      "UPDATE users SET callsign = ?, grid_square = ? WHERE id = ?",
    ).run(callsign || null, gridSquare || null, req.userId);

    res.json({ success: true });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

// Register with invite code
router.post("/register", async (req, res) => {
  const db = getDb();
  const { inviteCode, username, password, callsign, gridSquare } = req.body;

  if (!inviteCode || !username || !password) {
    return res
      .status(400)
      .json({ error: "Invite code, username, and password required" });
  }

  // Validate invite code
  const invite = db
    .prepare("SELECT * FROM invite_codes WHERE code = ? AND used_by IS NULL")
    .get(inviteCode);

  if (!invite) {
    return res
      .status(400)
      .json({ error: "Invalid or already used invite code" });
  }

  // Check if expired
  if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
    return res.status(400).json({ error: "Invite code has expired" });
  }

  // Check if username already exists
  const existingUser = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(username);
  if (existingUser) {
    return res.status(400).json({ error: "Username already taken" });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = db
      .prepare(
        "INSERT INTO users (username, password_hash, callsign, grid_square, is_admin) VALUES (?, ?, ?, ?, 0)",
      )
      .run(username, passwordHash, callsign || null, gridSquare || null);

    // Mark invite as used
    db.prepare(
      "UPDATE invite_codes SET used_by = ?, used_at = CURRENT_TIMESTAMP WHERE id = ?",
    ).run(result.lastInsertRowid, invite.id);

    const token = generateToken(result.lastInsertRowid);
    res.json({ token, userId: result.lastInsertRowid, isAdmin: false });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Failed to create user" });
  }
});

export default router;
