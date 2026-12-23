"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Check, MapPin, X } from "lucide-react";

import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

type ScrapTypeOption = { id: string; name: string };

type PickupApiBody = {
  address: string;
  timeSlot: string;
  latitude?: number;
  longitude?: number;
  items: Array<{ scrapTypeId: string; estimatedQuantity: number }>;
};

type ApiSuccess = { success: true; pickupId: string };
type ApiError = { success: false; error: string };

const FALLBACK_SCRAP_TYPES: ScrapTypeOption[] = [
  { id: "paper", name: "Paper" },
  { id: "plastic", name: "Plastic" },
  { id: "metal", name: "Metal" },
  { id: "electronics", name: "Electronics" },
  { id: "mixed", name: "Mixed" },
];

const TIME_SLOTS = [
  { value: "Morning", hint: "9 AM – 12 PM" },
  { value: "Afternoon", hint: "12 PM – 4 PM" },
  { value: "Evening", hint: "4 PM – 7 PM" },
];

function getApiBaseUrl() {
  const url = process.env.NEXT_PUBLIC_API_BASE ?? process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("Missing NEXT_PUBLIC_API_BASE");
  return url.replace(/\/$/, "");
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function capitalize(s: string) {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

async function readJsonSafely(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

const inputBase =
  "h-11 w-full rounded-xl bg-white px-3 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-green-500/30";

export default function RequestPickupForm({
  accessToken,
}: {
  accessToken?: string | null;
}) {
  const formId = useId();

  const [authGateOpen, setAuthGateOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [pendingBody, setPendingBody] = useState<PickupApiBody | null>(null);
  const [pendingAutoSubmit, setPendingAutoSubmit] = useState<boolean>(false);

  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authStatus, setAuthStatus] = useState<"idle" | "loading">("idle");
  const [authError, setAuthError] = useState<string>("");
  const [sessionAccessToken, setSessionAccessToken] = useState<string>("");
  const [sessionEmail, setSessionEmail] = useState<string>("");

  const [scrapTypes, setScrapTypes] = useState<ScrapTypeOption[]>([]);
  const [scrapTypesLoading, setScrapTypesLoading] = useState(true);

  // Selected items in the order the user picked them, each with its own weight (kg).
  const [items, setItems] = useState<Array<{ id: string; weight: string }>>([]);
  const [address, setAddress] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("");

  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lon, setLon] = useState<number | undefined>(undefined);
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "denied" | "ready">("idle");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string>("");
  const [successPickupId, setSuccessPickupId] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (accessToken && String(accessToken).trim()) {
      setSessionAccessToken(String(accessToken).trim());
      return;
    }

    let unsub: { data: { subscription: { unsubscribe: () => void } } } | null = null;
    let cancelled = false;

    async function initSession() {
      try {
        const supabase = getSupabaseBrowserClient();
        const { data } = await supabase.auth.getSession();
        if (!cancelled) {
          setSessionAccessToken(data.session?.access_token ?? "");
          setSessionEmail(data.session?.user?.email ?? "");
        }
        unsub = supabase.auth.onAuthStateChange((_event, session) => {
          setSessionAccessToken(session?.access_token ?? "");
          setSessionEmail(session?.user?.email ?? "");
        });
      } catch {
        // Supabase not configured; login shows an error on submit.
      }
    }

    initSession();
    return () => {
      cancelled = true;
      try {
        unsub?.data?.subscription?.unsubscribe();
      } catch {
        // ignore
      }
    };
  }, [accessToken]);

  useEffect(() => {
    let cancelled = false;

    async function loadTypes() {
      setScrapTypesLoading(true);
      try {
        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/api/scrap-types`, {
          method: "GET",
          headers: { Accept: "application/json" },
        });
        const data = (await readJsonSafely(res)) as
          | { success?: boolean; types?: Array<{ id?: string; name?: string }> }
          | null;

        const fromApi = (data?.types || [])
          .map((t) => ({ id: String(t.id ?? "").trim(), name: capitalize(String(t.name ?? "").trim()) }))
          .filter((t) => t.id && t.name);

        if (!cancelled) setScrapTypes(fromApi.length ? fromApi : FALLBACK_SCRAP_TYPES);
      } catch {
        if (!cancelled) setScrapTypes(FALLBACK_SCRAP_TYPES);
      } finally {
        if (!cancelled) setScrapTypesLoading(false);
      }
    }

    loadTypes();
    return () => {
      cancelled = true;
    };
  }, []);

  const typeOptions = scrapTypesLoading ? FALLBACK_SCRAP_TYPES : scrapTypes;
  const nameById = useMemo(() => new Map(typeOptions.map((t) => [t.id, t.name] as const)), [typeOptions]);

  const totalWeight = useMemo(
    () =>
      round2(
        items.reduce((acc, it) => {
          const n = Number(it.weight);
          return acc + (Number.isFinite(n) && n > 0 ? n : 0);
        }, 0),
      ),
    [items],
  );

  function toggleType(id: string) {
    setItems((prev) => (prev.some((x) => x.id === id) ? prev.filter((x) => x.id !== id) : [...prev, { id, weight: "" }]));
  }

  function setItemWeight(id: string, weight: string) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, weight } : x)));
  }

  function validate(): PickupApiBody | null {
    const nextErrors: Record<string, string> = {};

    if (items.length === 0) {
      nextErrors.items = "Select at least one item.";
    } else {
      for (const it of items) {
        const n = Number(it.weight);
        if (!Number.isFinite(n) || n <= 0) nextErrors[`w_${it.id}`] = "Enter weight";
      }
    }
    if (!address.trim()) nextErrors.address = "Address is required.";
    if (!timeSlot.trim()) nextErrors.timeSlot = "Choose a time slot.";

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length) return null;

    return {
      address: address.trim(),
      timeSlot: timeSlot.trim(),
      items: items.map((it) => ({ scrapTypeId: it.id, estimatedQuantity: round2(Number(it.weight)) })),
      ...(lat !== undefined ? { latitude: lat } : {}),
      ...(lon !== undefined ? { longitude: lon } : {}),
    };
  }

  async function submitPickupRequest(body: PickupApiBody, token: string) {
    setSubmitting(true);
    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/pickups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = (await readJsonSafely(res)) as ApiSuccess | ApiError | null;

      if (!res.ok) {
        const message =
          (data && typeof (data as ApiError).error === "string" && (data as ApiError).error) ||
          `Request failed (${res.status})`;
        setSubmitError(message);
        return;
      }

      if (!data || (data as ApiSuccess).success !== true || typeof (data as ApiSuccess).pickupId !== "string") {
        setSubmitError("Unexpected server response.");
        return;
      }

      setSuccessPickupId((data as ApiSuccess).pickupId);
      setItems([]);
      setAddress("");
      setTimeSlot("");
      setLat(undefined);
      setLon(undefined);
      setGeoStatus("idle");
      setFieldErrors({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  useEffect(() => {
    async function maybeAutoSubmit() {
      if (submitting) return;
      if (!pendingBody || !pendingAutoSubmit) return;

      const token = sessionAccessToken || (accessToken ? String(accessToken).trim() : "");
      if (!token) return;

      setPendingAutoSubmit(false);
      setPendingBody(null);
      setAuthGateOpen(false);
      setSubmitError("");

      await submitPickupRequest(pendingBody, token);
    }

    maybeAutoSubmit();
  }, [accessToken, pendingAutoSubmit, pendingBody, sessionAccessToken, submitting]);

  async function signInWithEmailPassword() {
    setAuthError("");
    setSuccessPickupId("");

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Email and password are required.");
      return;
    }

    setAuthStatus("loading");
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail.trim(),
        password: authPassword,
      });
      if (error) {
        setAuthError(error.message || "Could not sign in.");
        return;
      }
      setSessionAccessToken(data.session?.access_token ?? "");
      setSessionEmail(data.session?.user?.email ?? "");
      setAuthPassword("");
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Could not sign in.");
    } finally {
      setAuthStatus("idle");
    }
  }

  async function signUpWithEmailPassword() {
    setAuthError("");
    setSuccessPickupId("");

    if (!authEmail.trim() || !authPassword.trim()) {
      setAuthError("Email and password are required.");
      return;
    }

    setAuthStatus("loading");
    try {
      const supabase = getSupabaseBrowserClient();
      const email = authEmail.trim();
      const password = authPassword;
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthError(error.message || "Could not create account.");
        return;
      }

      setSessionAccessToken(data.session?.access_token ?? "");
      setSessionEmail(data.user?.email ?? "");
      setAuthPassword("");

      if (!data.session) {
        const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({ email, password });
        if (loginError) {
          setAuthError("Account created. Please confirm your email, then sign in.");
          return;
        }
        setSessionAccessToken(loginData.session?.access_token ?? "");
        setSessionEmail(loginData.session?.user?.email ?? "");
      }
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : "Could not create account.");
    } finally {
      setAuthStatus("idle");
    }
  }

  function useGeolocation() {
    if (!("geolocation" in navigator)) {
      setGeoStatus("denied");
      return;
    }
    setGeoStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLon(pos.coords.longitude);
        setGeoStatus("ready");
      },
      () => setGeoStatus("denied"),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError("");
    setSuccessPickupId("");

    const body = validate();
    if (!body) return;

    const token = sessionAccessToken || (accessToken ? String(accessToken).trim() : "");
    if (!token) {
      setPendingBody(body);
      setPendingAutoSubmit(true);
      setAuthGateOpen(true);
      setAuthMode("signin");
      return;
    }

    await submitPickupRequest(body, token);
  }

  const isLoggedIn = !!(sessionAccessToken || (accessToken ? String(accessToken).trim() : ""));

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-3xl bg-white/70 p-5 shadow-sm ring-1 ring-slate-200/60 backdrop-blur sm:p-8"
      aria-describedby={submitError ? `${formId}-submit-error` : undefined}
    >
      {isLoggedIn && sessionEmail ? (
        <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-100">
          Logged in as {sessionEmail}
        </div>
      ) : null}

      {/* Items */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Scrap items</legend><p className="mt-1 text-xs text-slate-500">Select items and enter approx. weight for each.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {typeOptions.map((t) => {
            const checked = items.some((x) => x.id === t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleType(t.id)}
                aria-pressed={checked}
                className={
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition " +
                  (checked
                    ? "bg-green-600 text-white ring-green-600"
                    : "bg-white text-slate-700 ring-slate-200 hover:ring-slate-300")
                }
              >
                {checked ? <Check className="h-4 w-4" /> : null}
                {t.name}
              </button>
            );
          })}
        </div>
        {fieldErrors.items ? <p className="mt-2 text-sm text-red-700">{fieldErrors.items}</p> : null}

        {items.length ? (
          <div className="mt-4 space-y-2">
            {items.map((it) => {
              const err = fieldErrors[`w_${it.id}`];
              return (
                <div
                  key={it.id}
                  className={
                    "flex items-center gap-3 rounded-xl bg-white px-3 py-2 ring-1 " +
                    (err ? "ring-red-200" : "ring-slate-200")
                  }
                >
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
                    {nameById.get(it.id) ?? it.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      inputMode="decimal"
                      value={it.weight}
                      onChange={(e) => setItemWeight(it.id, e.target.value)}
                      placeholder="0"
                      aria-label={`Weight of ${nameById.get(it.id) ?? it.id} in kg`}
                      aria-invalid={err ? true : undefined}
                      className="h-9 w-20 rounded-lg bg-slate-50 px-2 text-right text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-green-500/30"
                    />
                    <span className="text-sm text-slate-500">kg</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleType(it.id)}
                    aria-label={`Remove ${nameById.get(it.id) ?? it.id}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
            <div className="flex justify-between px-1 pt-1 text-sm">
              <span className="text-slate-500">Approx. total</span>
              <span className="font-semibold text-slate-900">{totalWeight} kg</span>
            </div>
          </div>
        ) : null}
      </fieldset>

      {/* Time slot */}
      <fieldset className="mt-8">
        <legend className="text-sm font-semibold text-slate-900">Time slot</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((s) => {
            const active = timeSlot === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setTimeSlot(s.value)}
                aria-pressed={active}
                className={
                  "rounded-xl px-2 py-3 text-center ring-1 transition " +
                  (active ? "bg-green-50 ring-green-500" : "bg-white ring-slate-200 hover:ring-slate-300")
                }
              >
                <div className="text-sm font-semibold text-slate-900">{s.value}</div>
                <div className="mt-0.5 text-xs text-slate-500">{s.hint}</div>
              </button>
            );
          })}
        </div>
        {fieldErrors.timeSlot ? <p className="mt-2 text-sm text-red-700">{fieldErrors.timeSlot}</p> : null}
      </fieldset>

      {/* Address + current location */}
      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_240px]">
        <div>
          <label htmlFor={`${formId}-address`} className="text-sm font-semibold text-slate-900">
            Pickup address
          </label>
          <textarea
            id={`${formId}-address`}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={
              "mt-2 min-h-[120px] w-full rounded-xl bg-white px-3 py-2 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-green-500/30 " +
              (fieldErrors.address ? "ring-red-200" : "ring-slate-200/70")
            }
            placeholder="House no., street, area, city"
            aria-invalid={fieldErrors.address ? true : undefined}
          />
          {fieldErrors.address ? <p className="mt-1 text-sm text-red-700">{fieldErrors.address}</p> : null}
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-900">
            Current location <span className="font-normal text-slate-500">(optional)</span>
          </div>
          <div
            className={
              "mt-2 flex min-h-[120px] flex-col justify-between gap-3 rounded-xl p-3 ring-1 " +
              (geoStatus === "ready" ? "bg-green-50 ring-green-200" : "bg-white ring-slate-200/70")
            }
          >
            <div className="flex items-start gap-2 text-sm">
              <MapPin className={"mt-0.5 h-4 w-4 shrink-0 " + (geoStatus === "ready" ? "text-green-600" : "text-slate-400")} />
              {geoStatus === "ready" && lat !== undefined && lon !== undefined ? (
                <div>
                  <div className="font-medium text-green-800">Location added</div>
                  <div className="mt-0.5 font-mono text-xs text-green-700">
                    {lat.toFixed(5)}, {lon.toFixed(5)}
                  </div>
                </div>
              ) : geoStatus === "denied" ? (
                <span className="text-slate-600">Location access was blocked. Your address is enough.</span>
              ) : (
                <span className="text-slate-600">Helps our partner find you faster.</span>
              )}
            </div>
            <button
              type="button"
              onClick={useGeolocation}
              disabled={geoStatus === "loading"}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-green-700 ring-1 ring-green-200 transition hover:bg-green-50 disabled:opacity-60"
            >
              <MapPin className="h-4 w-4" />
              {geoStatus === "loading"
                ? "Getting location…"
                : geoStatus === "ready"
                  ? "Update location"
                  : "Use current location"}
            </button>
          </div>
        </div>
      </div>

      {/* Sign-in step (only when needed) */}
      {!isLoggedIn && authGateOpen ? (
        <div className="mt-8 rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200/60">
          <div className="text-sm font-semibold text-slate-900">
            {authMode === "signin" ? "Sign in to confirm your pickup" : "Create an account to confirm your pickup"}
          </div>
          <p className="mt-1 text-xs text-slate-600">Your request is sent as soon as you sign in.</p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <input
              type="email"
              autoComplete="email"
              value={authEmail}
              onChange={(e) => setAuthEmail(e.target.value)}
              className={inputBase + " ring-slate-200/70"}
              placeholder="Email"
              aria-label="Email"
            />
            <input
              type="password"
              autoComplete={authMode === "signin" ? "current-password" : "new-password"}
              value={authPassword}
              onChange={(e) => setAuthPassword(e.target.value)}
              className={inputBase + " ring-slate-200/70"}
              placeholder="Password"
              aria-label="Password"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={authMode === "signin" ? signInWithEmailPassword : signUpWithEmailPassword}
              disabled={authStatus === "loading"}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {authStatus === "loading"
                ? "Please wait…"
                : authMode === "signin"
                  ? "Sign in & submit"
                  : "Create account & submit"}
            </button>
            <button
              type="button"
              onClick={() => setAuthMode((m) => (m === "signin" ? "signup" : "signin"))}
              disabled={authStatus === "loading"}
              className="text-sm font-semibold text-slate-700 hover:text-slate-900"
            >
              {authMode === "signin" ? "New here? Create account" : "Have an account? Sign in"}
            </button>
          </div>

          {authError ? (
            <div role="alert" className="mt-3 rounded-xl bg-white px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
              {authError}
            </div>
          ) : null}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 inline-flex h-12 w-full items-center justify-center rounded-xl bg-green-500 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Booking…" : "Book pickup"}
      </button>

      {submitError ? (
        <div
          id={`${formId}-submit-error`}
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100"
        >
          {submitError}
        </div>
      ) : null}

      {successPickupId ? (
        <div role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700 ring-1 ring-green-100">
          <div className="font-semibold">Pickup booked. We will call you shortly to confirm.</div>
          <div className="mt-1 text-xs text-green-800">
            Pickup ID: <span className="font-mono">{successPickupId}</span>
          </div>
        </div>
      ) : null}
    </form>
  );
}
