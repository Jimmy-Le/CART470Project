// Admin sign-in: password hashing, the signed session cookie, the check that
// guards every write to the API, and the limit on wrong attempts.
// Only Node's own crypto module is used (no extra dependency).
import crypto from "node:crypto";
import AdminUser from "./models/AdminUser.mjs";

// ---------------------------------------------------------------- Passwords
// scrypt with a random 16-byte salt per password; only the hash is stored.
const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export const MIN_PASSWORD_LENGTH = 12;

function scrypt(password, salt, length) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, length, SCRYPT_OPTIONS, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

export async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password, stored) {
  const [kind, saltHex, hashHex] = String(stored ?? "").split("$");
  if (kind !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(String(password), Buffer.from(saltHex, "hex"), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

// Checked when the username does not exist, so a wrong username takes as
// long as a wrong password and does not reveal which usernames exist.
let dummyHash = null;
export async function checkAgainstDummy(password) {
  dummyHash ??= await hashPassword(crypto.randomBytes(16).toString("hex"));
  await verifyPassword(password, dummyHash);
  return false;
}

// ----------------------------------------------------------------- Sessions
// The cookie holds "<payload>.<signature>": the payload is the username and
// the times it was signed and expires, the signature an HMAC of it with
// SESSION_SECRET (server/.env), so it cannot be forged or edited.
export const COOKIE_NAME = "atlas_admin";
const SESSION_HOURS = 8;

let warnedSecret = false;
let fallbackSecret = null;
function secret() {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 32) return fromEnv;
  if (!warnedSecret) {
    warnedSecret = true;
    console.warn("SESSION_SECRET is missing or shorter than 32 characters in server/.env: "
      + "using a temporary one, so everyone is signed out whenever the server restarts.");
  }
  fallbackSecret ??= crypto.randomBytes(48).toString("base64url");
  return fallbackSecret;
}

function sign(text) {
  return crypto.createHmac("sha256", secret()).update(text).digest("base64url");
}

export function createSession(username) {
  const now = Date.now();
  const payload = Buffer.from(JSON.stringify({ u: username, iat: now, exp: now + SESSION_HOURS * 3600 * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readSession(token) {
  const [payload, signature] = String(token ?? "").split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.u !== "string" || !(data.exp > Date.now())) return null;
    return data;
  } catch {
    return null;
  }
}

function cookieFrom(req) {
  for (const part of String(req.headers.cookie ?? "").split(";")) {
    const index = part.indexOf("=");
    if (index > 0 && part.slice(0, index).trim() === COOKIE_NAME) return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

// HttpOnly: page scripts cannot read it. SameSite=Strict: other sites cannot
// send it. Secure (HTTPS only) when the server runs in production or
// COOKIE_SECURE=true.
function cookieOptions(maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true";
  return `Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure ? "; Secure" : ""}`;
}

export function setSessionCookie(res, username) {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=${encodeURIComponent(createSession(username))}; ${cookieOptions(SESSION_HOURS * 3600)}`);
}

export function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${COOKIE_NAME}=; ${cookieOptions(0)}`);
}

// The signed-in account, or null: the session must be valid, the account
// must still exist, and its password must not have been reset since.
export async function currentAdmin(req) {
  const session = readSession(cookieFrom(req));
  if (!session) return null;
  const user = await AdminUser.findOne({ username: session.u }).lean();
  if (!user) return null;
  if (user.passwordChangedAt && new Date(user.passwordChangedAt).getTime() > session.iat) return null;
  return { username: user.username };
}

// Express middleware: only a signed-in admin gets through.
export async function requireAdmin(req, res, next) {
  try {
    const admin = await currentAdmin(req);
    if (!admin) return res.status(401).json({ error: "Sign in required" });
    req.admin = admin;
    next();
  } catch (error) {
    next(error);
  }
}

// Reading stays open (the map reads the islands); every other method needs
// a signed-in admin.
export function protectWrites(req, res, next) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
  return requireAdmin(req, res, next);
}

// ------------------------------------------------------- Wrong attempts
// Per address: after MAX_ATTEMPTS wrong attempts, sign-in is locked for
// LOCK_MINUTES. The count starts again after LOCK_MINUTES without a wrong
// attempt, after a lock, or after a successful sign-in. Kept in memory: it
// resets when the server restarts.
export const MAX_ATTEMPTS = 20;
const LOCK_MINUTES = 15;
const LOCK_MS = LOCK_MINUTES * 60 * 1000;
const attempts = new Map();

function entryFor(key) {
  const entry = attempts.get(key);
  if (!entry) return null;
  const now = Date.now();
  if (entry.lockedUntil && entry.lockedUntil <= now) { attempts.delete(key); return null; }
  if (!entry.lockedUntil && now - entry.lastAt > LOCK_MS) { attempts.delete(key); return null; }
  return entry;
}

// Seconds left in a lock, or 0.
export function lockedFor(key) {
  const entry = entryFor(key);
  return entry?.lockedUntil ? Math.ceil((entry.lockedUntil - Date.now()) / 1000) : 0;
}

// Records a wrong attempt; returns what the sign-in page should say.
export function recordFailure(key) {
  const entry = entryFor(key) ?? { failures: 0, lastAt: 0, lockedUntil: 0 };
  entry.failures += 1;
  entry.lastAt = Date.now();
  if (entry.failures >= MAX_ATTEMPTS) entry.lockedUntil = entry.lastAt + LOCK_MS;
  attempts.set(key, entry);
  return entry.lockedUntil
    ? { locked: true, retryAfter: Math.ceil(LOCK_MS / 1000) }
    : { locked: false, attemptsLeft: MAX_ATTEMPTS - entry.failures };
}

export function recordSuccess(key) {
  attempts.delete(key);
}
