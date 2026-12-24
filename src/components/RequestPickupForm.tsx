"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Camera, Check, CheckCircle2, ImagePlus, IndianRupee, Loader2, MapPin, RefreshCw, X } from "lucide-react";

import CustomerSignIn from "@/components/CustomerSignIn";
import ItemArt from "@/components/ItemArt";
import { getApiBaseUrl, getMyProfile, isValidIndianMobile, localPhone, uploadPickupPhoto } from "@/lib/customerApi";
import { resizeImageToDataUrl } from "@/lib/imageResize";
import { CATEGORIES, fetchScrapCatalog, formatRate, type ScrapItem } from "@/lib/scrapCatalog";
import { signOutCustomer, useCustomerSession } from "@/lib/useCustomerSession";

type PickupApiBody = {
  address: string;
  timeSlot: string;
  contactName: string;
  contactPhone: string;
  latitude?: number;
  longitude?: number;
  items: Array<{ scrapTypeId: string; estimatedQuantity: number }>;
  expectedAmount?: number;
  mediaPaths?: string[];
};

const MAX_PHOTOS = 4;
type PhotoDraft = { key: string; dataUrl: string; path?: string };

const TIME_SLOTS = [
  { value: "Morning", hint: "9 AM – 12 PM" },
  { value: "Afternoon", hint: "12 PM – 4 PM" },
  { value: "Evening", hint: "4 PM – 7 PM" },
];

function round2(n: number) {
  return Math.round(n * 100) / 100;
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
  "h-11 w-full rounded-xl bg-white px-3 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-brand-600/30";

export default function RequestPickupForm() {
  const formId = useId();
  const router = useRouter();
  const session = useCustomerSession();

  const [scrapTypes, setScrapTypes] = useState<ScrapItem[]>([]);
  const [typesState, setTypesState] = useState<"loading" | "ready" | "error">("loading");
  const [category, setCategory] = useState<string>(CATEGORIES[0].key);

  // Selected items in the order the user picked them. `qty` is kg for weight items, a count for per-item types.
  const [items, setItems] = useState<Array<{ id: string; qty: string }>>([]);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [address, setAddress] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [expectedAmount, setExpectedAmount] = useState("");
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  // Read at submit time (also when the booking is sent after signing in).
  const photosRef = useRef<PhotoDraft[]>([]);
  photosRef.current = photos;
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      // Throws when the backend only has placeholder types, which cannot be booked.
      const fromApi = await fetchScrapCatalog();
      if (!fromApi.length) throw new Error("empty");
      // Items picked on the home page or rates page arrive as ?items=id1,id2.
      const wanted = new URLSearchParams(window.location.search).get("items")?.split(",").filter(Boolean) ?? [];
      const preset = fromApi.filter((t) => wanted.includes(t.id));
      if (preset.length) {
        setItems((prev) =>
          prev.length ? prev : preset.map((t) => ({ id: t.id, qty: t.unit === "unit" ? "1" : "" })),
        );
        setCategory(preset[0].category);
      }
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

  const typeById = useMemo(() => new Map(scrapTypes.map((t) => [t.id, t] as const)), [scrapTypes]);

  // Only show category tabs that actually have items.
  const categories = useMemo(
    () => CATEGORIES.filter((c) => scrapTypes.some((t) => t.category === c.key)),
    [scrapTypes],
  );
  const activeCategory = categories.some((c) => c.key === category) ? category : categories[0]?.key;
  const visibleTypes = useMemo(
    () => scrapTypes.filter((t) => t.category === activeCategory || !CATEGORIES.some((c) => c.key === t.category)),
    [scrapTypes, activeCategory],
  );
  const selectedCountByCategory = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of items) {
      const cat = typeById.get(it.id)?.category;
      if (cat) m.set(cat, (m.get(cat) || 0) + 1);
    }
    return m;
  }, [items, typeById]);

  // Estimated payout from the published rates (only items that have a rate).
  const estimatedAmount = useMemo(() => {
    let sum = 0;
    let priced = false;
    for (const it of items) {
      const rate = typeById.get(it.id)?.rate;
      const n = Number(it.qty);
      if (rate && Number.isFinite(n) && n > 0) {
        sum += rate * n;
        priced = true;
      }
    }
    return priced ? Math.round(sum) : null;
  }, [items, typeById]);

  const totals = useMemo(() => {
    let kg = 0;
    let units = 0;
    for (const it of items) {
      const n = Number(it.qty);
      if (!Number.isFinite(n) || n <= 0) continue;
      if (typeById.get(it.id)?.unit === "unit") units += n;
      else kg += n;
    }
    return { kg: round2(kg), units: Math.round(units) };
  }, [items, typeById]);

  function toggleType(id: string) {
    setItems((prev) => {
      if (prev.some((x) => x.id === id)) return prev.filter((x) => x.id !== id);
      // Per-item types usually come one at a time, so start at 1.
      return [...prev, { id, qty: typeById.get(id)?.unit === "unit" ? "1" : "" }];
    });
  }

  function setItemQty(id: string, qty: string) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, qty } : x)));
  }

  async function addPhotos(files: FileList | null) {
    setPhotoError("");
    const list = Array.from(files || []);
    if (!list.length) return;
    const room = MAX_PHOTOS - photosRef.current.length;
    if (room <= 0) {
      setPhotoError(`You can add up to ${MAX_PHOTOS} photos.`);
      return;
    }
    if (list.length > room) setPhotoError(`Only ${MAX_PHOTOS} photos can be added. The first ${room} were kept.`);
    setPhotoBusy(true);
    try {
      for (const file of list.slice(0, room)) {
        try {
          const dataUrl = await resizeImageToDataUrl(file);
          const key = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
          setPhotos((prev) => (prev.length >= MAX_PHOTOS ? prev : [...prev, { key, dataUrl }]));
        } catch (e) {
          setPhotoError(e instanceof Error ? e.message : "This photo could not be added.");
        }
      }
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removePhoto(key: string) {
    setPhotos((prev) => prev.filter((p) => p.key !== key));
    setPhotoError("");
  }

  function validate(): PickupApiBody | null {
    const next: Record<string, string> = {};

    if (items.length === 0) {
      next.items = "Select at least one item.";
    } else {
      for (const it of items) {
        const n = Number(it.qty);
        const perItem = typeById.get(it.id)?.unit === "unit";
        if (perItem) {
          if (!Number.isInteger(n) || n <= 0) next[`w_${it.id}`] = "Enter how many";
        } else if (!Number.isFinite(n) || n <= 0) {
          next[`w_${it.id}`] = "Enter weight";
        }
      }
    }
    if (!timeSlot.trim()) next.timeSlot = "Choose a time slot.";
    if (!contactName.trim()) next.contactName = "Enter your name.";
    if (!isValidIndianMobile(contactPhone)) next.contactPhone = "Enter a valid 10-digit mobile number.";
    if (address.trim().length < 8) next.address = "Enter your full address (house no., street, area, city).";
    const expected = expectedAmount.trim() ? Number(expectedAmount) : null;
    if (expected != null && (!Number.isInteger(expected) || expected <= 0 || expected > 10000000)) {
      next.expectedAmount = "Enter your price in whole rupees, or leave it empty.";
    }

    setFieldErrors(next);
    if (Object.keys(next).length) return null;

    return {
      address: address.trim(),
      timeSlot: timeSlot.trim(),
      contactName: contactName.trim(),
      contactPhone: localPhone(contactPhone),
      items: items.map((it) => ({ scrapTypeId: it.id, estimatedQuantity: round2(Number(it.qty)) })),
      ...(expectedAmount.trim() ? { expectedAmount: Number(expectedAmount) } : {}),
      ...(lat !== undefined ? { latitude: lat } : {}),
      ...(lon !== undefined ? { longitude: lon } : {}),
    };
  }

  const submitPickupRequest = useCallback(
    async (body: PickupApiBody, token: string) => {
      setSubmitting(true);
      setSubmitError("");
      try {
        // Upload photos first (each once, even if the booking is retried).
        const mediaPaths: string[] = [];
        for (const [i, photo] of photosRef.current.entries()) {
          if (!photo.path) {
            try {
              const path = await uploadPickupPhoto(token, photo.dataUrl);
              setPhotos((prev) => prev.map((p) => (p.key === photo.key ? { ...p, path } : p)));
              photo.path = path;
            } catch (e) {
              setSubmitError(
                `Photo ${i + 1} could not be uploaded (${e instanceof Error ? e.message : "error"}). Remove it or try again.`,
              );
              return;
            }
          }
          mediaPaths.push(photo.path);
        }

        const res = await fetch(`${getApiBaseUrl()}/api/pickups`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify(mediaPaths.length ? { ...body, mediaPaths } : body),
        });
        const data = await readJsonSafely(res);

        if (!res.ok || data?.success !== true) {
          const message = typeof data?.error === "string" ? data.error : `Booking failed (${res.status}). Please try again.`;
          setSubmitError(message);
          return;
        }

        setBooked(true);
        setItems([]);
        setPhotos([]);
        setExpectedAmount("");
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
      <div role="status" className="sc-card p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-brand-700" />
        <h2 className="mt-3 text-2xl font-bold text-ink">Pickup booked</h2>
        <p className="mt-2 text-sm text-slate-600">
          We are finding the nearest pickup partner now. You can follow every step on the tracking page.
        </p>
        <Link
          href="/my-pickups"
          className="sc-btn-primary mt-5"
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
      className="sc-card p-5 sm:p-8"
      aria-describedby={submitError ? `${formId}-submit-error` : undefined}
    >
      {session.token && session.email ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-800 ring-1 ring-brand-100">
          <span>Signed in as {session.email}</span>
          <button type="button" onClick={signOutCustomer} className="text-xs font-semibold text-brand-800 underline-offset-2 hover:underline">
            Not you? Sign out
          </button>
        </div>
      ) : null}

      {/* Items */}
      <fieldset>
        <legend className="font-display text-base font-bold text-ink">What do you want to sell?</legend>
        <p className="mt-1 text-xs text-slate-500">
          Pick items from any category. Enter an approximate weight, or the number of pieces for appliances and vehicles.
        </p>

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
          <>
            {categories.length > 1 ? (
              <div className="sc-scroll-x -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Scrap categories">
                {categories.map((c) => {
                  const active = c.key === activeCategory;
                  const count = selectedCountByCategory.get(c.key) || 0;
                  return (
                    <button
                      key={c.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(c.key)}
                      className={
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition " +
                        (active ? "bg-sky-500 text-white shadow-sm" : "bg-paper text-slate-700 ring-1 ring-slate-200 hover:bg-white")
                      }
                    >
                      {c.short}
                      {count ? (
                        <span className={"rounded-full px-1.5 text-[11px] " + (active ? "bg-white/25 text-white" : "bg-brand-100 text-brand-800")}>
                          {count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3" role="tabpanel">
              {visibleTypes.map((t) => {
                const checked = items.some((x) => x.id === t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleType(t.id)}
                    aria-pressed={checked}
                    className={
                      "relative flex items-center gap-2.5 rounded-2xl p-2.5 pr-3 text-left ring-1 transition " +
                      (checked ? "bg-brand-50 ring-2 ring-brand-400" : "bg-white ring-slate-200 hover:ring-sky-300")
                    }
                  >
                    <ItemArt name={t.name} size={36} animate={checked} className="shrink-0" />
                    <span className="min-w-0">
                      <span className="block text-[13px] font-semibold leading-tight text-ink">{t.name}</span>
                      {t.rate ? <span className="mt-0.5 block text-[11px] text-slate-500">{formatRate(t)}</span> : null}
                    </span>
                    {checked ? (
                      <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-brand-500 text-white">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {fieldErrors.items ? <p className="mt-2 text-sm text-red-700">{fieldErrors.items}</p> : null}

        {items.length ? (
          <div className="mt-4 space-y-2">
            {items.map((it) => {
              const err = fieldErrors[`w_${it.id}`];
              const type = typeById.get(it.id);
              const name = type?.name ?? "Item";
              const perItem = type?.unit === "unit";
              return (
                <div key={it.id} className={"flex items-center gap-3 rounded-2xl bg-white px-3 py-2 ring-1 " + (err ? "ring-red-300" : "ring-black/10")}>
                  <ItemArt name={name} size={32} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink">{name}</div>
                    {type ? <div className="text-xs text-slate-500">{formatRate(type)}</div> : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      inputMode={perItem ? "numeric" : "decimal"}
                      value={it.qty}
                      onChange={(e) => setItemQty(it.id, perItem ? e.target.value.replace(/\D/g, "") : e.target.value)}
                      placeholder="0"
                      aria-label={perItem ? `Number of ${name}` : `Weight of ${name} in kg`}
                      aria-invalid={err ? true : undefined}
                      className="h-9 w-20 rounded-lg bg-paper px-2 text-right text-sm ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-600/30"
                    />
                    <span className="w-9 text-sm text-slate-500">{perItem ? "pcs" : "kg"}</span>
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
              <span className="font-semibold text-ink">
                {[totals.kg ? `${totals.kg} kg` : "", totals.units ? `${totals.units} pcs` : ""].filter(Boolean).join(" + ") || "0 kg"}
              </span>
            </div>
            {estimatedAmount != null ? (
              <div className="flex justify-between rounded-xl bg-brand-50 px-3 py-2 text-sm ring-1 ring-brand-100">
                <span className="text-brand-800">Estimated amount you get</span>
                <span className="font-semibold text-brand-800">₹{estimatedAmount.toLocaleString("en-IN")}</span>
              </div>
            ) : null}
            {estimatedAmount != null ? (
              <p className="px-1 text-xs text-slate-500">Final amount depends on the actual weight and condition checked at your door.</p>
            ) : null}
          </div>
        ) : null}
      </fieldset>

      {/* Reference photos */}
      <fieldset className="mt-8">
        <legend className="font-display text-base font-bold text-ink">
          Photos <span className="font-normal text-slate-500">(optional)</span>
        </legend>
        <p className="mt-1 text-xs text-slate-500">
          Add up to {MAX_PHOTOS} photos of your scrap. Partners see how much there is before they come.
        </p>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {photos.map((p, i) => (
            <div key={p.key} className="relative h-20 w-20 overflow-hidden rounded-2xl ring-1 ring-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.dataUrl} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(p.key)}
                aria-label={`Remove photo ${i + 1}`}
                className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white hover:bg-black/75"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photoBusy}
              className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-600 transition hover:border-sky-400 hover:text-sky-700 disabled:opacity-60"
            >
              {photoBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : photos.length ? <ImagePlus className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
              {photoBusy ? "Adding…" : "Add photo"}
            </button>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => addPhotos(e.target.files)}
          />
        </div>
        {photoError ? <p className="mt-2 text-sm text-red-700">{photoError}</p> : null}
      </fieldset>

      {/* Customer's own price */}
      <fieldset className="mt-8">
        <legend className="font-display text-base font-bold text-ink">
          Your expected price <span className="font-normal text-slate-500">(optional)</span>
        </legend>
        <p className="mt-1 text-xs text-slate-500">
          Partners can accept your price or send you their own offer. You choose.
          {estimatedAmount != null ? ` By our rates it is about ₹${estimatedAmount.toLocaleString("en-IN")}.` : ""}
        </p>
        <div
          className={`mt-3 flex max-w-xs items-center rounded-xl bg-white shadow-sm ring-1 focus-within:ring-2 focus-within:ring-brand-600/30 ${errorRing("expectedAmount")}`}
        >
          <IndianRupee className="ml-3 h-4 w-4 text-slate-500" aria-hidden="true" />
          <input
            inputMode="numeric"
            value={expectedAmount}
            onChange={(e) => setExpectedAmount(e.target.value.replace(/\D/g, "").slice(0, 8))}
            placeholder={estimatedAmount != null ? String(estimatedAmount) : "e.g. 1500"}
            aria-label="Your expected price in rupees"
            aria-invalid={fieldErrors.expectedAmount ? true : undefined}
            className="h-11 w-full min-w-0 rounded-xl bg-transparent px-2 text-sm outline-none"
          />
        </div>
        {fieldErrors.expectedAmount ? <p className="mt-1 text-sm text-red-700">{fieldErrors.expectedAmount}</p> : null}
      </fieldset>

      {/* Time slot */}
      <fieldset className="mt-8">
        <legend className="font-display text-base font-bold text-ink">Preferred time</legend>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((s) => {
            const active = timeSlot === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setTimeSlot(s.value)}
                aria-pressed={active}
                className={"rounded-xl px-2 py-3 text-center ring-1 transition " + (active ? "bg-brand-50 ring-brand-600" : "bg-white ring-slate-200 hover:ring-slate-300")}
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
        <legend className="font-display text-base font-bold text-ink">Your contact details</legend>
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
            <div className={`flex items-center rounded-xl bg-white shadow-sm ring-1 focus-within:ring-2 focus-within:ring-brand-600/30 ${errorRing("contactPhone")}`}>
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
          <label htmlFor={`${formId}-address`} className="font-display text-base font-bold text-ink">Pickup address</label>
          <textarea
            id={`${formId}-address`}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address"
            className={
              "mt-2 min-h-[120px] w-full rounded-xl bg-white px-3 py-2 text-sm shadow-sm ring-1 outline-none transition focus:ring-2 focus:ring-brand-600/30 " +
              errorRing("address")
            }
            placeholder="House no., street, area, city"
            aria-invalid={fieldErrors.address ? true : undefined}
          />
          {fieldErrors.address ? <p className="mt-1 text-sm text-red-700">{fieldErrors.address}</p> : null}
        </div>

        <div>
          <div className="text-sm font-semibold text-slate-900">
            Exact location <span className="font-normal text-brand-800">(recommended)</span>
          </div>
          <div
            className={
              "mt-2 flex min-h-[120px] flex-col justify-between gap-3 rounded-xl p-3 ring-1 " +
              (geoStatus === "ready" ? "bg-brand-50 ring-brand-200" : "bg-white ring-slate-200/70")
            }
          >
            <div className="flex items-start gap-2 text-sm">
              <MapPin className={"mt-0.5 h-4 w-4 shrink-0 " + (geoStatus === "ready" ? "text-brand-700" : "text-slate-400")} />
              {geoStatus === "ready" ? (
                <div>
                  <div className="font-medium text-brand-800">Location added</div>
                  <div className="mt-0.5 text-xs text-brand-800">The nearest partner gets your request first.</div>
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
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-brand-800 ring-1 ring-brand-200 transition hover:bg-brand-50 disabled:opacity-60"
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
        className="sc-btn-primary mt-8 h-13 w-full text-base"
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
