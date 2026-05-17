import jwt from "jsonwebtoken";

const KNOWN_BAD_DEFAULTS = new Set([
  "ham-log-secret-change-in-production",
  "change-this-secret-in-production",
  "",
]);

const JWT_SECRET = process.env.JWT_SECRET;

if (
  !JWT_SECRET ||
  KNOWN_BAD_DEFAULTS.has(JWT_SECRET) ||
  JWT_SECRET.length < 32
) {
  console.error(
    "[FATAL] JWT_SECRET must be set to a strong (>=32 char) non-default value before boot.",
  );
  process.exit(1);
}

export function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyToken(token);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// Admin middleware - must be used after authMiddleware
export function adminMiddleware(getDb) {
  return (req, res, next) => {
    const db = getDb();
    const user = db
      .prepare("SELECT is_admin FROM users WHERE id = ?")
      .get(req.userId);

    if (!user || user.is_admin !== 1) {
      return res.status(403).json({ error: "Admin access required" });
    }

    next();
  };
}
