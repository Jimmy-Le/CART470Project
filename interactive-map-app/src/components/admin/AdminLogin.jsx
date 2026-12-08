import { useEffect, useRef, useState } from "react";

// Sign-in card for the admin page (pages/Admin.jsx; server/routes/authRoutes.mjs).
// After a wrong username or password it says how many attempts are left
// before sign-in is locked; while locked it counts down the minutes.
// expired: shown when a session ran out while editing (unsaved changes are
// kept on the page behind it).
export default function AdminLogin({ onSignedIn, expired = false }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(expired ? "Your session ended. Sign in again to keep editing; your changes are still here." : "");
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const usernameRef = useRef(null);

  useEffect(() => { usernameRef.current?.focus(); }, []);
  // Ticks while locked, for the countdown.
  useEffect(() => {
    if (!lockedUntil) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [lockedUntil]);
  const secondsLeft = Math.max(0, Math.ceil((lockedUntil - now) / 1000));
  const locked = secondsLeft > 0;

  async function submit(event) {
    event.preventDefault();
    if (busy || locked) return;
    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setPassword("");
        onSignedIn(data.username);
        return;
      }
      setPassword("");
      if (response.status === 429) {
        setLockedUntil(Date.now() + (data.retryAfter ?? 900) * 1000);
        setNow(Date.now());
        setMessage("");
      } else if (response.status === 401) {
        const left = data.attemptsLeft;
        setMessage(`Wrong username or password. ${left} ${left === 1 ? "attempt" : "attempts"} left before sign-in is locked for 15 minutes.`);
      } else {
        setMessage("Could not sign in. Is the server running?");
      }
    } catch {
      setMessage("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="adm-login-wrap">
      <form className="adm-login" onSubmit={submit} aria-labelledby="adm-login-title">
        <p className="adm-kicker">Archipel d’Hochelaga</p>
        <h1 id="adm-login-title" className="adm-title">Admin sign-in</h1>
        <label className="adm-field">
          <span>Username</span>
          <input ref={usernameRef} autoComplete="username" value={username} disabled={locked}
            onChange={(event) => setUsername(event.target.value)} required />
        </label>
        <label className="adm-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} disabled={locked}
            onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {locked ? (
          <p className="adm-login-message adm-login-message--locked" role="alert">
            Too many wrong attempts. Sign-in is locked; try again in {minutes}:{seconds}.
          </p>
        ) : message && (
          <p className="adm-login-message" role="alert">{message}</p>
        )}
        <button type="submit" className="adm-btn adm-btn--primary" disabled={busy || locked}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
