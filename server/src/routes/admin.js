import express from "express";
import crypto from "crypto";
import { getDb } from "../db/init.js";
import { authMiddleware, adminMiddleware } from "../middleware/auth.js";

const router = express.Router();

// All admin routes require auth + admin
router.use(authMiddleware);
router.use(adminMiddleware(getDb));

// Generate a random invite code. 16 bytes = 128 bits of entropy, way past
// any practical enumeration over the 30/hour proxy rate limit in index.js.
function generateInviteCode() {
  return crypto.randomBytes(16).toString("hex").toUpperCase();
}

// List all invite codes
router.get("/invites", (req, res) => {
  const db = getDb();
  const invites = db
    .prepare(
      `
    SELECT
      ic.id,
      ic.code,
      ic.created_at,
      ic.expires_at,
      ic.used_at,
      u1.username as created_by_username,
      u2.username as used_by_username
    FROM invite_codes ic
    LEFT JOIN users u1 ON ic.created_by = u1.id
    LEFT JOIN users u2 ON ic.used_by = u2.id
    ORDER BY ic.created_at DESC
  `,
    )
    .all();

  res.json(
    invites.map((invite) => ({
      ...invite,
      status: invite.used_by_username
        ? "used"
        : invite.expires_at && new Date(invite.expires_at) < new Date()
          ? "expired"
          : "available",
    })),
  );
});

// Create new invite code
router.post("/invites", (req, res) => {
  const db = getDb();
  const { expiresInDays } = req.body;

  const code = generateInviteCode();
  // Default 7-day expiry if caller didn't specify one. Open-ended invite
  // codes are a footgun.
  const ttlDays = expiresInDays ?? 7;
  const expiresAt = new Date(
    Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  ).toISOString();

  try {
    const result = db
      .prepare(
        "INSERT INTO invite_codes (code, created_by, expires_at) VALUES (?, ?, ?)",
      )
      .run(code, req.userId, expiresAt);

    res.json({
      id: result.lastInsertRowid,
      code,
      expires_at: expiresAt,
      created_at: new Date().toISOString(),
      status: "available",
    });
  } catch (error) {
    console.error("Failed to create invite code:", error);
    res.status(500).json({ error: "Failed to create invite code" });
  }
});

// Delete/revoke invite code
router.delete("/invites/:id", (req, res) => {
  const db = getDb();
  const { id } = req.params;

  const invite = db.prepare("SELECT * FROM invite_codes WHERE id = ?").get(id);

  if (!invite) {
    return res.status(404).json({ error: "Invite code not found" });
  }

  if (invite.used_by) {
    return res.status(400).json({ error: "Cannot delete used invite code" });
  }

  db.prepare("DELETE FROM invite_codes WHERE id = ?").run(id);
  res.json({ success: true });
});

// List all users (admin only)
router.get("/users", (req, res) => {
  const db = getDb();
  const users = db
    .prepare(
      `
    SELECT id, username, callsign, grid_square, is_admin, created_at
    FROM users
    ORDER BY created_at DESC
  `,
    )
    .all();

  res.json(
    users.map((user) => ({
      ...user,
      isAdmin: user.is_admin === 1,
    })),
  );
});

export default router;
