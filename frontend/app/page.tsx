"use client";

import { FormEvent, useEffect, useState } from "react";
import TripSheet from "./trip-sheet";

export default function Home() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAuthenticated(sessionStorage.getItem("trip-sheet-auth") === "true");
  }, []);

  useEffect(() => {
    if (!error) return;
    const timeout = window.setTimeout(() => setError(""), 5000);
    return () => window.clearTimeout(timeout);
  }, [error]);

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (username.trim() === "tripsheet.com" && password === "admin@123") {
      sessionStorage.setItem("trip-sheet-auth", "true");
      setAuthenticated(true);
      setError("");
      return;
    }
    if (username.trim() === "daybook.com" && password === "admin@321") {
      sessionStorage.setItem("daybook-auth", "true");
      window.location.href = "/daybook";
      return;
    }
    setError("Invalid username or password");
  }

  if (authenticated === null) return null;

  if (!authenticated) {
    return (
      <main className="login-page">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-brand">GM</div>
          <h1>GM Applications</h1>
          <p>Sign in to Trip Sheet or Daybook</p>
          <label>
            <span>Username</span>
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </label>
          <label>
            <span>Password</span>
            <div className="login-password-input">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
              <button
                type="button"
                className="login-password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword(visible => !visible)}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  {showPassword ? (
                    <>
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                      <path d="M9.9 5.2A10.7 10.7 0 0112 5c6.4 0 10 7 10 7a17 17 0 01-3.1 3.9M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.4 0 2.7-.3 3.8-.8" />
                    </>
                  ) : (
                    <>
                      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </div>
          </label>
          <button type="submit">Login</button>
          <div className="login-error" role="alert" aria-live="polite">{error}</div>
        </form>
      </main>
    );
  }

  return <TripSheet />;
}
