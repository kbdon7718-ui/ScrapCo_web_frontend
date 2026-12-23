"use client";

import { useState } from "react";

import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

const inputBase =
  "h-11 w-full rounded-xl bg-white px-3 text-sm shadow-sm ring-1 ring-slate-200/70 outline-none transition focus:ring-2 focus:ring-brand-600/30";

function friendlyError(message: string) {
  if (/invalid login credentials/i.test(message)) return "Wrong email or password. Please try again.";
  if (/already registered|already been registered/i.test(message)) return "This email already has an account. Sign in instead.";
  if (/password should be at least/i.test(message)) return "Password must be at least 6 characters.";
  if (/failed to fetch|network/i.test(message)) return "No internet connection. Please try again.";
  return message;
}

/**
 * Email sign-in / sign-up panel for customers. Calls `onSignedIn` once a
 * session exists. `title` / `subtitle` adapt it to the booking form or the
 * "My pickups" page.
 */
export default function CustomerSignIn({
  title,
  subtitle,
  submitLabel,
  onSignedIn,
}: {
  title?: string;
  subtitle?: string;
  submitLabel?: { signin: string; signup: string };
  onSignedIn?: () => void;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setError("");
    setNotice("");
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");

    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (err) return setError(friendlyError(err.message || "Could not sign in."));
      } else {
        const { data, error: err } = await supabase.auth.signUp({ email: cleanEmail, password });
        if (err) return setError(friendlyError(err.message || "Could not create the account."));
        if (!data.session) {
          const { error: loginError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
          if (loginError) {
            setNotice("Account created. Check your email to confirm it, then sign in.");
            setMode("signin");
            return;
          }
        }
      }
      setPassword("");
      onSignedIn?.();
    } catch (err) {
      setError(err instanceof Error ? friendlyError(err.message) : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function forgotPassword() {
    setError("");
    setNotice("");
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return setError("Enter your email above first.");
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: err } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/my-pickups`,
      });
      if (err) return setError(friendlyError(err.message || "Could not send the reset email."));
      setNotice("We sent a password reset link to your email.");
    } finally {
      setLoading(false);
    }
  }

  const label = submitLabel ?? { signin: "Sign in", signup: "Create account" };

  return (
    <form onSubmit={submit} className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200/60" noValidate>
      <div className="text-sm font-semibold text-slate-900">
        {title ?? (mode === "signin" ? "Sign in" : "Create your account")}
      </div>
      {subtitle ? <p className="mt-1 text-xs text-slate-600">{subtitle}</p> : null}

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputBase}
          placeholder="Email address"
          aria-label="Email address"
        />
        <input
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputBase}
          placeholder={mode === "signin" ? "Password" : "Choose a password (6+ characters)"}
          aria-label="Password"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {loading ? "Please wait…" : mode === "signin" ? label.signin : label.signup}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode((m) => (m === "signin" ? "signup" : "signin"));
            setError("");
            setNotice("");
          }}
          disabled={loading}
          className="text-sm font-semibold text-slate-700 hover:text-slate-900"
        >
          {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
        {mode === "signin" ? (
          <button
            type="button"
            onClick={forgotPassword}
            disabled={loading}
            className="text-sm text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
          >
            Forgot password?
          </button>
        ) : null}
      </div>

      {error ? (
        <div role="alert" className="mt-3 rounded-xl bg-white px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      ) : null}
      {notice ? (
        <div role="status" className="mt-3 rounded-xl bg-white px-4 py-3 text-sm text-brand-800 ring-1 ring-brand-100">
          {notice}
        </div>
      ) : null}
    </form>
  );
}
