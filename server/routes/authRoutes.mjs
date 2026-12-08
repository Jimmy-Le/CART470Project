import express from "express";
import AdminUser from "../models/AdminUser.mjs";
import {
  verifyPassword, checkAgainstDummy, setSessionCookie, clearSessionCookie,
  currentAdmin, lockedFor, recordFailure, recordSuccess,
} from "../auth.mjs";

// Admin sign-in for the admin page (pages/Admin.jsx, AdminLogin.jsx).
const router = express.Router();

// Who is signed in: { username }, or 401.
router.get("/me", async (req, res) => {
  try {
    const admin = await currentAdmin(req);
    if (!admin) return res.status(401).json({ error: "Not signed in" });
    res.json(admin);
  } catch (error) {
    res.status(500).json({ error: "Could not check the session" });
  }
});

// Sign in with { username, password }.
// 200 { username } and the session cookie; 401 { error, attemptsLeft } on a
// wrong username or password (the same answer for both); 429 { error,
// retryAfter } (seconds) while sign-in is locked after too many attempts.
router.post("/login", async (req, res) => {
  const key = req.ip;
  try {
    const wait = lockedFor(key);
    if (wait) return res.status(429).json({ error: "locked", retryAfter: wait });

    const username = String(req.body?.username ?? "").trim().toLowerCase();
    const password = String(req.body?.password ?? "");
    const user = username && password ? await AdminUser.findOne({ username }) : null;
    const valid = user ? await verifyPassword(password, user.passwordHash) : await checkAgainstDummy(password);

    if (!valid) {
      const result = recordFailure(key);
      return result.locked
        ? res.status(429).json({ error: "locked", retryAfter: result.retryAfter })
        : res.status(401).json({ error: "invalid", attemptsLeft: result.attemptsLeft });
    }

    recordSuccess(key);
    user.lastLoginAt = new Date();
    await user.save();
    setSessionCookie(res, user.username);
    res.json({ username: user.username });
  } catch (error) {
    console.error("Sign-in failed:", error);
    res.status(500).json({ error: "Could not sign in" });
  }
});

router.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

export default router;
