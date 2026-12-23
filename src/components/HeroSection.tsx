"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, Newspaper, Cpu, Recycle, ShieldCheck } from "lucide-react";

import { useShineVars } from "@/components/useShineVars";

type ScrapTypeApiRow = {
  id?: string;
  name?: string;
  ratePerKg?: number | null;
};

function getApiBaseUrl() {
  const url = process.env.NEXT_PUBLIC_API_BASE ?? process.env.NEXT_PUBLIC_API_URL;
  return url ? url.replace(/\/$/, "") : "";
}

function formatRupeesPerKg(rate: number) {
  const n = Number(rate);
  const rounded = Number.isFinite(n) ? Math.round(n) : 0;
  return `₹${rounded}`;
}

export default function HeroSection() {
  const shine = useShineVars();

  const [ratesLoading, setRatesLoading] = useState(true);
  const [allRateRows, setAllRateRows] = useState<Array<{ label: string; price: string }>>([]);
  const [showAllRates, setShowAllRates] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadRates() {
      setRatesLoading(true);
      try {
        const baseUrl = getApiBaseUrl();
        if (!baseUrl) {
          if (!cancelled) setAllRateRows([]);
          return;
        }

        const res = await fetch(`${baseUrl}/api/scrap-types`, {
          method: "GET",
          headers: { Accept: "application/json" },
        });

        const data = (await res.json().catch(() => null)) as
          | { success?: boolean; types?: ScrapTypeApiRow[] }
          | null;

        const rows = (data?.types || [])
          .map((t) => ({
            label: String(t?.name ?? "").trim(),
            rate: t?.ratePerKg,
          }))
          .filter((t) => t.label && typeof t.rate === "number" && Number.isFinite(t.rate))
          .map((t) => ({ label: t.label, price: formatRupeesPerKg(Number(t.rate)) }));

        if (!cancelled) setAllRateRows(rows);
      } catch {
        if (!cancelled) setAllRateRows([]);
      } finally {
        if (!cancelled) setRatesLoading(false);
      }
    }

    loadRates();
    return () => {
      cancelled = true;
    };
  }, []);

  const topRateRows = useMemo(() => {
    return [...allRateRows]
      .sort((a, b) => {
        const ar = Number(String(a.price).replace(/[^0-9.]/g, ""));
        const br = Number(String(b.price).replace(/[^0-9.]/g, ""));
        return br - ar;
      })
      .slice(0, 3);
  }, [allRateRows]);

  const visibleRateRows = showAllRates
    ? [...allRateRows].sort((a, b) => a.label.localeCompare(b.label))
    : topRateRows;

  const updatedBadge = useMemo(() => {
    if (ratesLoading) return "Loading";
    if (allRateRows.length) return "Live";
    return "Unavailable";
  }, [allRateRows.length, ratesLoading]);

  return (
    <section className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 -top-48 h-[30rem] w-[30rem] rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute -right-48 -top-28 h-[34rem] w-[34rem] rounded-full bg-emerald-200/25 blur-3xl" />
      </div>

      {/* Two balanced rows on desktop: text | illustration, then benefits | live rates.
          On phones the blocks simply stack in this order. */}
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="lg:col-start-1 lg:row-start-1"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200/60 backdrop-blur">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Narnaul · Singhana · Gorakhpur
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Sell your scrap from home
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 md:text-base">
            Book a free doorstep pickup in under a minute. A verified ScrapCo partner comes to your
          home or shop, weighs your scrap on a digital scale and pays you on the spot.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/request"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-green-500 px-6 text-sm font-semibold text-white shadow-sm transition-all duration-300 ease-out hover:bg-green-600 sm:w-auto"
              >
                Book Pickup
              </Link>
            </motion.div>
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/about"
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-white/70 px-6 text-sm font-semibold text-slate-900 shadow-sm ring-1 ring-slate-200/60 transition-all duration-300 ease-out hover:bg-white sm:w-auto"
              >
                Learn more
              </Link>
            </motion.div>
          </div>

        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="lg:col-start-2 lg:row-start-1"
        >
          <div className="relative overflow-hidden rounded-3xl bg-white/70 p-4 shadow-sm ring-1 ring-slate-200/60 backdrop-blur">
            <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
              <Image
                src="/illustrations/hero-pickup.png"
                alt="Pickup booking illustration"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid gap-3 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:grid-cols-1 lg:self-stretch lg:content-center"
        >
          {[
            { title: "Fair rates", desc: "Weighed on a digital scale in front of you", icon: CheckCircle2 },
            { title: "Quick pickup", desc: "The nearest partner gets your request in minutes", icon: Clock },
            { title: "Cash or UPI", desc: "Paid on the spot, right after weighing", icon: ShieldCheck },
          ].map((item) => (
            <div
              key={item.title}
              className="flex gap-4 rounded-2xl bg-white/70 p-5 shadow-sm ring-1 ring-slate-200/60 backdrop-blur sm:flex-col sm:gap-2 lg:flex-row lg:items-center lg:gap-4"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 ring-1 ring-green-100">
                <item.icon className="h-5 w-5 text-green-600" />
              </span>
              <div>
                <div className="text-sm font-semibold text-slate-900">{item.title}</div>
                <div className="mt-1 text-sm text-slate-600">{item.desc}</div>
              </div>
            </div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14 }}
          className="lg:col-start-2 lg:row-start-2"
        >
            <div
              onMouseMove={shine.onMove}
              onMouseLeave={shine.onLeave}
              className="shine relative overflow-hidden rounded-3xl bg-white/70 p-6 shadow-md ring-1 ring-slate-200/60 backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="mt-1 text-xl font-semibold text-slate-900">
                    Today’s live rates
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-100">
                  {updatedBadge}
                </span>
              </div>

            <div className="mt-5 grid gap-3">
              {visibleRateRows.length ? (
                visibleRateRows.map((r, idx) => (
                  <PriceRow
                    key={`${r.label}-${idx}`}
                    icon={idx === 0 ? <Recycle className="h-4 w-4" /> : idx === 1 ? <Newspaper className="h-4 w-4" /> : <Cpu className="h-4 w-4" />}
                    label={r.label}
                    price={r.price}
                    unit="/kg"
                  />
                ))
              ) : (
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                  <div className="text-sm font-semibold text-slate-900">Rates currently unavailable</div>
                  <div className="mt-1 text-xs text-slate-600">Please check back later.</div>
                </div>
              )}
            </div>

            {allRateRows.length > 3 ? (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => setShowAllRates((v) => !v)}
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50"
                >
                  {showAllRates ? "Show less" : "More rates"}
                </button>


              </div>
            ) : null}

            <div className="mt-6">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/request"
                    className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-green-500 px-6 text-sm font-semibold text-white shadow-sm transition-all duration-300 ease-out hover:bg-green-600"
                >
                  Schedule Pickup
                </Link>
              </motion.div>
              <div className="mt-3 text-xs text-slate-500">
                Final price is set after weighing.
              </div>
            </div>
            </div>
        </motion.div>
      </div>
    </section>
  );
}

function PriceRow({
  icon,
  label,
  price,
  unit,
}: {
  icon: React.ReactNode;
  label: string;
  price: string;
  unit: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
          {icon}
        </span>
        <div>
          <div className="text-sm font-semibold text-slate-900">{label}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-slate-900">{price}</div>
        <div className="text-xs text-slate-500">{unit}</div>
      </div>
    </div>
  );
}
