import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { findByUsername } from "../utils/db.js";
import { JWT_SECRET } from "../middleware/authenticate.js";

const router = express.Router();

function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword) return false;
  if (
    storedPassword.startsWith("$2a$") ||
    storedPassword.startsWith("$2b$") ||
    storedPassword.startsWith("$2y$")
  ) {
    return bcrypt.compareSync(plainPassword, storedPassword);
  }
  return plainPassword === storedPassword;
}

router.post("/login", (req, res) => {
  const { username, password } = req.body || {};

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required." });
  }

  const user = findByUsername(username);
  const storedPassword = user ? (user.passwordHash || user.password) : null;

  if (!user || !verifyPassword(password, storedPassword)) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "24h" }
  );

  return res.status(200).json({ token });
});

export default router;
