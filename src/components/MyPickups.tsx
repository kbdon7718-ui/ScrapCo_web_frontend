"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clock, HandCoins, IndianRupee, Loader2, MapPin, Phone, RefreshCw, Repeat2, Search, Truck, UserRound, XCircle } from "lucide-react";

import CustomerSignIn from "@/components/CustomerSignIn";
import {
  acceptPartnerOffer,
  cancelMyPickup,
  changePartner,
  findPartnerAgain,
  listMyPickups,
  type CustomerPickup,
} from "@/lib/customerApi";
import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";
import {
  clearPasswordRecovery,
  isPasswordRecovery,
  signOutCustomer,
  useCustomerSession,
} from "@/lib/useCustomerSession";

const POLL_MS = 15000;

type Stage = "searching" | "assigned" | "on_the_way" | "completed" | "cancelled" | "no_partner";

function stageOf(status: string): Stage {
  switch (String(status || "").toUpperCase()) {
    case "ASSIGNED":
    case "ACCEPTED":
      return "assigned";
    case "ON_THE_WAY":
      return "on_the_way";
    case "COMPLETED":
    case "PICKED":
      return "completed";
    case "CANCELLED":
      return "cancelled";
    case "NO_VENDOR_AVAILABLE":
      return "no_partner";
    default:
      return "searching";
  }
}

const STAGE_COPY: Record<Stage, { label: string; text: string; tone: string }> = {
  searching: {
    label: "Finding a pickup partner",
    text: "We are offering your pickup to the nearest partners. Partners may also send you their price offers here.",
    tone: "bg-amber-50 text-amber-800 ring-amber-200",
  },
  assigned: {
    label: "Partner assigned",
    text: "A pickup partner accepted your request and will come in your chosen time slot.",
    tone: "bg-brand-50 text-brand-800 ring-brand-200",
  },
  on_the_way: {
    label: "Partner on the way",
    text: "Your pickup partner has left and is coming to your address.",
    tone: "bg-brand-50 text-brand-800 ring-brand-200",
  },
  completed: {
    label: "Completed",
    text: "Your scrap was picked up. Thank you for choosing ScrapCo.",
    tone: "bg-brand-50 text-brand-800 ring-brand-200",
  },
  cancelled: {
    label: "Cancelled",
    text: "This pickup was cancelled.",
    tone: "bg-slate-100 text-slate-700 ring-slate-200",
  },
  no_partner: {
    label: "Waiting for a partner",
    text: "No nearby partner has taken it yet. Your order stays open for all partners, and their price offers appear here.",
    tone: "bg-red-50 text-red-800 ring-red-200",
  },
};

const STEPS: Array<{ key: Stage; label: string }> = [
  { key: "searching", label: "Booked" },
  { key: "assigned", label: "Partner assigned" },
  { key: "on_the_way", label: "On the way" },
  { key: "completed", label: "Picked up" },
];

function stepIndex(stage: Stage) {
  if (stage === "completed") return 3;
  if (stage === "on_the_way") return 2;
  if (stage === "assigned") return 1;
  return 0;
}

function formatDate(value: string | null) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

function itemsSummary(p: CustomerPickup) {
  const parts = (p.items || [])
    .map((it) => {
      const name = it.scrapTypeName || "Scrap";
      const qty = Number(it.estimatedQuantity);
      if (!Number.isFinite(qty) || qty <= 0) return name;
      return it.unit === "unit" ? `${name} × ${qty}` : `${name} (${qty} kg)`;
    })
    .filter(Boolean);
  return parts.join(", ") || "Scrap pickup";
}

const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

function PickupCard({
  pickup,
  busy,
  onCancel,
  onRetry,
  onAcceptOffer,
  onChangePartner,
}: {
  pickup: CustomerPickup;
  busy: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onAcceptOffer: (offerId: string, amount: number, vendorName: string) => void;
  onChangePartner: () => void;
}) {
  const offers = pickup.offers || [];
  const photos = pickup.photos || [];
  const stage = stageOf(pickup.status);
  const copy = STAGE_COPY[stage];
  const finished = stage === "completed" || stage === "cancelled";
  const current = stepIndex(stage);

  return (
    <article className="sc-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-display text-base font-bold text-ink">{itemsSummary(pickup)}</div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Booked {formatDate(pickup.createdAt)}</span>
            {pickup.timeSlot ? <span>Slot: {pickup.timeSlot}</span> : null}
          </div>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${copy.tone}`}>
          {stage === "searching" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
          {stage === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
          {stage === "cancelled" || stage === "no_partner" ? <XCircle className="h-3.5 w-3.5" /> : null}
          {stage === "assigned" || stage === "on_the_way" ? <Truck className="h-3.5 w-3.5" /> : null}
          {copy.label}
        </span>
      </div>

      {stage !== "cancelled" && stage !== "no_partner" ? (
        <ol className="mt-5 grid grid-cols-4 gap-2" aria-label="Pickup progress">
          {STEPS.map((step, i) => (
            <li key={step.key} className="flex flex-col gap-1.5">
              <span className={`h-1.5 rounded-full ${i <= current ? "bg-brand-600" : "bg-slate-200"}`} />
              <span className={`text-[11px] font-medium sm:text-xs ${i <= current ? "text-slate-900" : "text-slate-400"}`}>
                {step.label}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      <p className="mt-4 text-sm text-slate-600">{copy.text}</p>

      {pickup.agreedAmount || pickup.expectedAmount ? (
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800 ring-1 ring-sky-100">
          <IndianRupee className="h-3.5 w-3.5" />
          {pickup.agreedAmount ? `Agreed price ${rupees(pickup.agreedAmount)}` : `Your price ${rupees(pickup.expectedAmount as number)}`}
        </p>
      ) : null}

      {photos.length ? (
        <ul className="mt-3 flex gap-2" aria-label="Your photos">
          {photos.map((url, i) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer" className="block h-16 w-16 overflow-hidden rounded-xl ring-1 ring-slate-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Your photo ${i + 1}`} className="h-full w-full object-cover" loading="lazy" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}

      {offers.length && (stage === "searching" || stage === "no_partner") ? (
        <section className="mt-4 rounded-2xl bg-paper p-3 ring-1 ring-slate-200" aria-label="Price offers">
          <div className="flex items-center gap-2 px-1 text-sm font-bold text-ink">
            <HandCoins className="h-4 w-4 text-brand-600" /> {offers.length === 1 ? "1 price offer" : `${offers.length} price offers`}
          </div>
          <ul className="mt-2 space-y-2">
            {offers.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-slate-200">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-ink">{o.vendorName}</div>
                  {o.note ? <div className="mt-0.5 text-xs text-slate-500">“{o.note}”</div> : null}
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onAcceptOffer(o.id, o.amount, o.vendorName)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                >
                  Accept {rupees(o.amount)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {pickup.vendor && (stage === "assigned" || stage === "on_the_way") ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-800">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-900">{pickup.vendor.name || "Your pickup partner"}</div>
              <div className="text-xs text-slate-500">
                {pickup.etaMinutes ? `About ${pickup.etaMinutes} min away` : "Verified ScrapCo partner"}
              </div>
            </div>
          </div>
          {pickup.vendor.phone ? (
            <a
              href={`tel:${pickup.vendor.phone}`}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-brand-800 ring-1 ring-brand-200 hover:bg-brand-50"
            >
              <Phone className="h-4 w-4" /> Call partner
            </a>
          ) : null}
        </div>
      ) : null}

      {pickup.address ? (
        <div className="mt-3 flex items-start gap-2 text-sm text-slate-600">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="break-words">{pickup.address}</span>
        </div>
      ) : null}

      {!finished ? (
        <div className="mt-5 flex flex-wrap gap-2">
          {pickup.canChangePartner ? (
            <button
              type="button"
              onClick={onChangePartner}
              disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-sky-700 ring-1 ring-sky-200 hover:bg-sky-50 disabled:opacity-60"
            >
              <Repeat2 className="h-4 w-4" /> Change partner
            </button>
          ) : null}
          {stage === "no_partner" ? (
            <button
              type="button"
              onClick={onRetry}
              disabled={busy}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              <Search className="h-4 w-4" /> Find a partner again
            </button>
          ) : null}
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 items-center rounded-xl bg-white px-4 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-60"
          >
            Cancel pickup
          </button>
        </div>
      ) : null}
    </article>
  );
}

function SetNewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setSaving(true);
    try {
      const { error: err } = await getSupabaseBrowserClient().auth.updateUser({ password });
      if (err) return setError(err.message || "Could not update the password.");
      clearPasswordRecovery();
      onDone();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="text-sm font-semibold text-slate-900">Choose a new password</div>
      <div className="mt-3 flex flex-wrap gap-2">
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New password (6+ characters)"
          aria-label="New password"
          className="h-11 min-w-0 flex-1 rounded-xl bg-white px-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-brand-600/30"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save password"}
        </button>
      </div>
      {error ? <p role="alert" className="mt-2 text-sm text-red-700">{error}</p> : null}
    </form>
  );
}

export default function MyPickups() {
  const session = useCustomerSession();
  const [pickups, setPickups] = useState<CustomerPickup[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (session.ready && session.token && isPasswordRecovery()) setRecovery(true);
  }, [session.ready, session.token]);

  const load = useCallback(async () => {
    if (!session.token) return;
    try {
      setPickups(await listMyPickups(session.token));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load your pickups.");
    }
  }, [session.token]);

  useEffect(() => {
    if (!session.token) {
      setPickups(null);
      return undefined;
    }
    load();
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [session.token, load]);

  async function act(id: string, action: "cancel" | "retry" | "change" | "offer", offer?: { id: string; amount: number; vendorName: string }) {
    if (!session.token) return;
    if (action === "cancel" && !window.confirm("Cancel this pickup?")) return;
    if (action === "change" && !window.confirm("Release this partner and find another one? They will not get this pickup again.")) return;
    if (action === "offer" && offer && !window.confirm(`Accept ${offer.vendorName}'s offer of ₹${Math.round(offer.amount).toLocaleString("en-IN")}?`)) return;
    setBusyId(id);
    setNotice("");
    try {
      if (action === "cancel") await cancelMyPickup(session.token, id);
      else if (action === "change") await changePartner(session.token, id);
      else if (action === "offer" && offer) await acceptPartnerOffer(session.token, id, offer.id);
      else await findPartnerAgain(session.token, id);
      setNotice(
        action === "cancel"
          ? "Your pickup was cancelled."
          : action === "change"
            ? "We released that partner and are finding you another one."
            : action === "offer"
              ? `${offer?.vendorName || "The partner"} will pick up your scrap.`
              : "We are looking for a partner again.",
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusyId("");
    }
  }

  if (!session.ready) {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }

  if (!session.token) {
    return (
      <CustomerSignIn
        title="Sign in to see your pickups"
        subtitle="Use the email address you booked with."
      />
    );
  }

  const active = (pickups || []).filter((p) => !["completed", "cancelled"].includes(stageOf(p.status)));
  const past = (pickups || []).filter((p) => ["completed", "cancelled"].includes(stageOf(p.status)));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">Signed in as <span className="font-semibold text-slate-900">{session.email}</span></span>
        <div className="flex items-center gap-3">
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 font-semibold text-slate-700 hover:text-slate-900">
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
          <button type="button" onClick={signOutCustomer} className="font-semibold text-slate-500 hover:text-slate-900">
            Sign out
          </button>
        </div>
      </div>

      {recovery ? (
        <SetNewPassword
          onDone={() => {
            setRecovery(false);
            setNotice("Your password was updated.");
          }}
        />
      ) : null}

      {notice ? (
        <div role="status" className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-800 ring-1 ring-brand-100">{notice}</div>
      ) : null}
      {error ? (
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-100">{error}</div>
      ) : null}

      {pickups === null ? (
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your pickups…
        </div>
      ) : pickups.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="text-base font-semibold text-slate-900">No pickups yet</div>
          <p className="mt-1 text-sm text-slate-600">Book your first pickup. It takes less than a minute.</p>
          <Link
            href="/request"
            className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Book a pickup
          </Link>
        </div>
      ) : (
        <>
          {active.length ? (
            <section className="space-y-3" aria-labelledby="active-title">
              <h2 id="active-title" className="text-sm font-semibold uppercase tracking-wider text-slate-500">Current</h2>
              {active.map((p) => (
                <PickupCard
                  key={p.id}
                  pickup={p}
                  busy={busyId === p.id}
                  onCancel={() => act(p.id, "cancel")}
                  onRetry={() => act(p.id, "retry")}
                  onAcceptOffer={(offerId, amount, vendorName) => act(p.id, "offer", { id: offerId, amount, vendorName })}
                  onChangePartner={() => act(p.id, "change")}
                />
              ))}
            </section>
          ) : null}
          {past.length ? (
            <section className="space-y-3" aria-labelledby="past-title">
              <h2 id="past-title" className="text-sm font-semibold uppercase tracking-wider text-slate-500">Past</h2>
              {past.map((p) => (
                <PickupCard
                  key={p.id}
                  pickup={p}
                  busy={busyId === p.id}
                  onCancel={() => act(p.id, "cancel")}
                  onRetry={() => act(p.id, "retry")}
                  onAcceptOffer={(offerId, amount, vendorName) => act(p.id, "offer", { id: offerId, amount, vendorName })}
                  onChangePartner={() => act(p.id, "change")}
                />
              ))}
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
