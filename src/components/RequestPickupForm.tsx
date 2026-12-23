"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { Check, CheckCircle2, Loader2, MapPin, RefreshCw, X } from "lucide-react";

import CustomerSignIn from "@/components/CustomerSignIn";
import { getApiBaseUrl, getMyProfile, isValidIndianMobile, localPhone } from "@/lib/customerApi";
import { signOutCustomer, useCustomerSession } from "@/lib/useCustomerSession";

type ScrapTypeOption = { id: string; name: string; ratePerKg: number | null };

type PickupApiBody = {
  address: string;
  timeSlot: string;
  contactName: string;
  contactPhone: string;
  latitude?: number;
  longitude?: number;
  items: Array<{ scrapTypeId: string; estimatedQuantity: number }>;
};

const TIME_SLOTS = [
  { value: "Morning", hint: "9 AM – 12 PM" },
  { value: "Afternoon", hint: "12 PM – 4 PM" },
  { value: "Evening", hint: "4 PM – 7 PM" },
];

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
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

const fieldBase =
  "h-11 w-full rounded-xl bg-white px-3 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-green-500/30";

export default function RequestPickupForm() {
  const formId = useId();
  const router = useRouter();
  const session = useCustomerSession();

  const [scrapTypes, setScrapTypes] = useState<ScrapTypeOption[]>([]);
  const [typesState, setTypesState] = useState<"loading" | "ready" | "error">("loading");

  // Selected items in the order the user picked them, each with its own weight (kg).
  const [items, setItems] = useState<Array<{ id: string; weight: string }>>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");
  const [timeSlot, setTimeSlot] = useState("");

  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lon, setLon] = useState<number | undefined>(undefined);
  const [geoStatus, setGeoStatus] = useState<"idle" | "loading" | "denied" | "ready">("idle");

  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [pendingBody, setPendingBody] = useState<PickupApiBody | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [booked, setBooked] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const loadTypes = useCallback(async () => {
    setTypesState("loading");
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/scrap-types`, { headers: { Accept: "application/json" } });
      const data = (await readJsonSafely(res)) as {
        source?: string;
        types?: Array<{ id?: string; name?: string; ratePerKg?: number | string | null }>;
      } | null;
      // Placeholder types (backend could not reach the database) cannot be booked.
      if (data?.source === "fallback") throw new Error("fallback");
      const fromApi = (data?.types || [])
        .map((t) => {
          const rate = Number(t.ratePerKg);
          return {
            id: String(t.id ?? "").trim(),
            name: capitalize(String(t.name ?? "").trim()),
            ratePerKg: t.ratePerKg != null && Number.isFinite(rate) && rate > 0 ? rate : null,
          };
        })
        .filter((t) => t.id && t.name);
      if (!fromApi.length) throw new Error("empty");
      setScrapTypes(fromApi);
      setTypesState("ready");
    } catch {
      setTypesState("error");
    }
  }, []);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  // Prefill name and mobile from the customer's profile once signed in.
  useEffect(() => {
    if (!session.userId) return;
    let cancelled = false;
    getMyProfile(session.userId).then((p) => {
      if (cancelled) return;
      setContactName((v) => v || p.fullName);
      setContactPhone((v) => v || localPhone(p.phone));
    });
    return () => {
      cancelled = true;
    };
  }, [session.userId]);

  const nameById = useMemo(() => new Map(scrapTypes.map((t) => [t.id, t.name] as const)), [scrapTypes]);
  const rateById = useMemo(() => new Map(scrapTypes.map((t) => [t.id, t.ratePerKg] as const)), [scrapTypes]);

  // Estimated payout from the published rates (only items that have a rate).
  const estimatedAmount = useMemo(() => {
    let sum = 0;
    let priced = false;
    for (const it of items) {
      const rate = rateById.get(it.id);
      const n = Number(it.weight);
      if (rate && Number.isFinite(n) && n > 0) {
        sum += rate * n;
        priced = true;
      }
    }
    return priced ? Math.round(sum) : null;
  }, [items, rateById]);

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
    const next: Record<string, string> = {};

    if (items.length === 0) {
      next.items = "Select at least one item.";
    } else {
      for (const it of items) {
        const n = Number(it.weight);
        if (!Number.isFinite(n) || n <= 0) next[`w_${it.id}`] = "Enter weight";
      }
    }
    if (!timeSlot.trim()) next.timeSlot = "Choose a time slot.";
    if (!contactName.trim()) next.contactName = "Enter your name.";
    if (!isValidIndianMobile(contactPhone)) next.contactPhone = "Enter a valid 10-digit mobile number.";
    if (address.trim().length < 8) next.address = "Enter your full address (house no., street, area, city).";

    setFieldErrors(next);
    if (Object.keys(next).length) return null;

    return {
      address: address.trim(),
      timeSlot: timeSlot.trim(),
      contactName: contactName.trim(),
      contactPhone: localPhone(contactPhone),
      items: items.map((it) => ({ scrapTypeId: it.id, estimatedQuantity: round2(Number(it.weight)) })),
      ...(lat !== undefined ? { latitude: lat } : {}),
      ...(lon !== undefined ? { longitude: lon } : {}),
    };
  }

  const submitPickupRequest = useCallback(
    async (body: PickupApiBody, token: string) => {
      setSubmitting(true);
      setSubmitError("");
      try {
        const res = await fetch(`${getApiBaseUrl()}/api/pickups`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
        const data = await readJsonSafely(res);

        if (!res.ok || data?.success !== true) {
          const message = typeof data?.error === "string" ? data.error : `Booking failed (${res.status}). Please try again.`;
          setSubmitError(message);
          return;
        }

        setBooked(true);
        setItems([]);
        setAddress("");
        setTimeSlot("");
        setLat(undefined);
        setLon(undefined);
        setGeoStatus("idle");
        setFieldErrors({});
        // Take the customer to live tracking.
        setTimeout(() => router.push("/my-pickups"), 1800);
      } catch (err) {
        setSubmitError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "No internet connection. Please try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [router],
  );

  // Submit automatically once the customer signs in from the booking form.
  useEffect(() => {
    if (!pendingBody || !session.token || submitting) return;
    const body = pendingBody;
    setPendingBody(null);
    setNeedsSignIn(false);
    submitPickupRequest(body, session.token);
  }, [pendingBody, session.token, submitting, submitPickupRequest]);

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
    setBooked(false);

    const body = validate();
    if (!body) return;

    if (!session.token) {
      setPendingBody(body);
      setNeedsSignIn(true);
      return;
    }
    await submitPickupRequest(body, session.token);
  }

  if (booked) {
    return (
      <div role="status" className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-green-200">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
        <h2 className="mt-3 text-xl font-semibold text-slate-900">Pickup booked</h2>
        <p className="mt-2 text-sm text-slate-600">
          We are finding the nearest pickup partner now. You can follow every step on the tracking page.
        </p>
        <Link
          href="/my-pickups"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-green-500 px-5 text-sm font-semibold text-white hover:bg-green-600"
        >
          Track my pickup
        </Link>
      </div>
    );
  }

  const errorRing = (key: string) => (fieldErrors[key] ? "ring-red-300" : "ring-slate-200/70");

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-3xl bg-white/70 p-5 shadow-sm ring-1 ring-slate-200/60 backdrop-blur sm:p-8"
      aria-describedby={submitError ? `${formId}-submit-error` : undefined}
    >
      {session.token && session.email ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800 ring-1 ring-emerald-100">
          <span>Signed in as {session.email}</span>
          <button type="button" onClick={signOutCustomer} className="text-xs font-semibold text-emerald-900 underline-offset-2 hover:underline">
            Not you? Sign out
          </button>
        </div>
      ) : null}

      {/* Items */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">What do you want to sell?</legend>
        <p className="mt-1 text-xs text-slate-500">Select items and enter an approximate weight for each.</p>

        {typesState === "loading" ? (
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Loading scrap types">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="h-9 w-24 animate-pulse rounded-full bg-slate-100" />
            ))}
          </div>
        ) : typesState === "error" ? (
          <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
            Could not load the list of scrap items.
            <button type="button" onClick={loadTypes} className="inline-flex items-center gap-1 font-semibold text-red-800 hover:underline">
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            {scrapTypes.map((t) => {
              const checked = items.some((x) => x.id === t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => toggleType(t.id)}
                  aria-pressed={checked}
                  className={
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium ring-1 transition " +
                    (checked ? "bg-green-600 text-white ring-green-600" : "bg-white text-slate-700 ring-slate-200 hover:ring-slate-300")
                  }
                >
                  {checked ? <Check className="h-4 w-4" /> : null}
                  {t.name}
                  {t.ratePerKg ? (
                    <span className={checked ? "text-green-100" : "text-slate-500"}>₹{t.ratePerKg}/kg</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
        {fieldErrors.items ? <p className="mt-2 text-sm text-red-700">{fieldErrors.items}</p> : null}

        {items.length ? (
          <div className="mt-4 space-y-2">
            {items.map((it) => {
              const err = fieldErrors[`w_${it.id}`];
              const name = nameById.get(it.id) ?? "Item";
              return (
                <div key={it.id} className={"flex items-center gap-3 rounded-xl bg-white px-3 py-2 ring-1 " + (err ? "ring-red-300" : "ring-slate-200")}>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">{name}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      inputMode="decimal"
                      value={it.weight}
                      onChange={(e) => setItemWeight(it.id, e.target.value)}
                      placeholder="0"
                      aria-label={`Weight of ${name} in kg`}
                      aria-invalid={err ? true : undefined}
                      className="h-9 w-20 rounded-lg bg-slate-50 px-2 text-right text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-green-500/30"
                    />
                    <span className="text-sm text-slate-500">kg</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleType(it.id)}
                    aria-label={`Remove ${name}`}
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
            {estimatedAmount != null ? (
              <div className="flex justify-between rounded-xl bg-green-50 px-3 py-2 text-sm ring-1 ring-green-100">
                <span className="text-green-800">Estimated amount you get</span>
                <span className="font-semibold text-green-900">₹{estimatedAmount.toLocaleString("en-IN")}</span>
              </div>
            ) : null}
            {estimatedAmount != null ? (
              <p className="px-1 text-xs text-slate-500">Final amount depends on the actual weight measured at your door.</p>
            ) : null}
          </div>
        ) : null}
      </fieldset>

      {/* Time slot */}
      <fieldset className="mt-8">
        <legend className="text-sm font-semibold text-slate-900">Preferred time</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((s) => {
            const active = timeSlot === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setTimeSlot(s.value)}
                aria-pressed={active}
                className={"rounded-xl px-2 py-3 text-center ring-1 transition " + (active ? "bg-green-50 ring-green-500" : "bg-white ring-slate-200 hover:ring-slate-300")}
              >
                <div className="text-sm font-semibold text-slate-900">{s.value}</div>
                <div className="mt-0.5 text-xs text-slate-500">{s.hint}</div>
              </button>
            );
          })}
        </div>
        {fieldErrors.timeSlot ? <p className="mt-2 text-sm text-red-700">{fieldErrors.timeSlot}</p> : null}
      </fieldset>

      {/* Contact */}
      <fieldset className="mt-8">
        <legend className="text-sm font-semibold text-slate-900">Your contact details</legend>
        <p className="mt-1 text-xs text-slate-500">Your pickup partner uses these to find you and call before arriving.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${formId}-name`} className="sr-only">Your name</label>
            <input
              id={`${formId}-name`}
              autoComplete="name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Your name"
              aria-invalid={fieldErrors.contactName ? true : undefined}
              className={`${fieldBase} ${errorRing("contactName")}`}
            />
            {fieldErrors.contactName ? <p className="mt-1 text-sm text-red-700">{fieldErrors.contactName}</p> : null}
          </div>
          <div>
            <label htmlFor={`${formId}-phone`} className="sr-only">Mobile number</label>
            <div className={`flex items-center rounded-xl bg-white shadow-sm ring-1 focus-within:ring-2 focus-within:ring-green-500/30 ${errorRing("contactPhone")}`}>
              <span className="pl-3 text-sm text-slate-500">+91</span>
              <input
                id={`${formId}-phone`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={14}
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value.replace(/[^\d+\s-]/g, ""))}
                placeholder="10-digit mobile number"
                aria-invalid={fieldErrors.contactPhone ? true : undefined}
                className="h-11 w-full min-w-0 rounded-xl bg-transparent px-2 text-sm outline-none"
              />
            </div>
            {fieldErrors.contactPhone ? <p className="mt-1 text-sm text-red-700">{fieldErrors.contactPhone}</p> : null}
          </div>
        </div>
      </fieldset>

      {/* Address + current location */}
      <div className="mt-8 grid gap-4 md:grid-cols-[1fr_240px]">
        <div>
          <label htmlFor={`${formId}-address`} className="text-sm font-semibold text-slate-900">Pickup address</label>
          <textarea
            id={`${formId}-address`}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address"
            className={
              "mt-2 min-h-[120px] w-full rounded-xl bg-white px-3 py-2 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-green-500/30 " +
              errorRing("address")
            }
            placeholder="House no., street, area, city"
            aria-invalid={fieldErrors.address ? true : undefined}
          />
          {fieldErrors.address ? <p className="mt-1 text-sm text-red-700">{fieldErrors.address}</p> : null}
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-900">
            Exact location <span className="font-normal text-green-700">(recommended)</span>
          </div>
          <div
            className={
              "mt-2 flex min-h-[120px] flex-col justify-between gap-3 rounded-xl p-3 ring-1 " +
              (geoStatus === "ready" ? "bg-green-50 ring-green-200" : "bg-white ring-slate-200/70")
            }
          >
            <div className="flex items-start gap-2 text-sm">
              <MapPin className={"mt-0.5 h-4 w-4 shrink-0 " + (geoStatus === "ready" ? "text-green-600" : "text-slate-400")} />
              {geoStatus === "ready" ? (
                <div>
                  <div className="font-medium text-green-800">Location added</div>
                  <div className="mt-0.5 text-xs text-green-700">The nearest partner gets your request first.</div>
                </div>
              ) : geoStatus === "denied" ? (
                <span className="text-slate-600">Location access was blocked. We will use your address instead.</span>
              ) : (
                <span className="text-slate-600">Share it so the nearest partner gets your request and can navigate to you.</span>
              )}
            </div>
            <button
              type="button"
              onClick={useGeolocation}
              disabled={geoStatus === "loading"}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-green-700 ring-1 ring-green-200 transition hover:bg-green-50 disabled:opacity-60"
            >
              {geoStatus === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
              {geoStatus === "loading" ? "Getting location…" : geoStatus === "ready" ? "Update location" : "Use my current location"}
            </button>
          </div>
        </div>
      </div>

      {/* Sign-in step (only when needed) */}
      {!session.token && needsSignIn ? (
        <div className="mt-8">
          <CustomerSignIn
            title="Sign in to confirm your pickup"
            subtitle="Your booking is sent as soon as you sign in. New here? Create an account in seconds."
            submitLabel={{ signin: "Sign in and book", signup: "Create account and book" }}
          />
        </div>
      ) : null}

      <button
        type="submit"
        disabled={submitting || typesState !== "ready"}
        className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {submitting ? "Booking…" : "Book pickup"}
      </button>
      <p className="mt-2 text-center text-xs text-slate-500">Free pickup. You are paid in cash or UPI after weighing.</p>

      {submitError ? (
        <div id={`${formId}-submit-error`} role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">
          {submitError}
        </div>
      ) : null}
    </form>
  );
}
