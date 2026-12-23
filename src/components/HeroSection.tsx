"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, MapPin } from "lucide-react";

import ItemArt from "@/components/ItemArt";
import { fetchScrapCatalog, formatRate, type ScrapItem } from "@/lib/scrapCatalog";

// The most common things people sell. Matched by name against the live catalog.
const QUICK_PICKS = ["Newspaper", "Cardboard", "Iron", "Split / Window AC (1.5 Ton)", "Laptop", "Bike"];
const QUICK_LABELS: Record<string, string> = { "Split / Window AC (1.5 Ton)": "AC" };

export default function HeroSection() {
  const [catalog, setCatalog] = useState<ScrapItem[]>([]);
  const [picked, setPicked] = useState<string[]>([]);

  useEffect(() => {
    fetchScrapCatalog().then(setCatalog).catch(() => setCatalog([]));
  }, []);

  const picks = useMemo(
    () =>
      QUICK_PICKS.map((name) => {
        const item = catalog.find((c) => c.name.toLowerCase() === name.toLowerCase());
        return { name, label: QUICK_LABELS[name] || name, item };
      }),
    [catalog],
  );

  const pickedIds = picks.filter((p) => picked.includes(p.name) && p.item).map((p) => p.item!.id);
  const bookHref = pickedIds.length ? `/request?items=${pickedIds.join(",")}` : "/rates";

  function toggle(name: string) {
    setPicked((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  }

  return (
    <section className="sc-wash relative overflow-hidden">
      <div className="sc-container relative grid items-center gap-12 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:grid-cols-[1fr_0.95fr] lg:pb-24 lg:pt-20">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            <MapPin className="h-3.5 w-3.5 text-sky-500" />
            Narnaul · Singhana · Gorakhpur
          </div>

          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] text-ink sm:text-6xl">
            Sell your scrap
            <br />
            <span className="relative inline-block">
              <span className="relative z-10 bg-gradient-to-r from-brand-500 to-sky-500 bg-clip-text text-transparent">from home</span>
              <svg aria-hidden="true" viewBox="0 0 220 14" className="absolute -bottom-1 left-0 z-0 w-full text-sky-200" preserveAspectRatio="none">
                <path d="M2 10 C 60 2, 140 2, 218 9" stroke="currentColor" strokeWidth="6" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Book a free doorstep pickup in under a minute. A verified ScrapCo partner comes to your home or shop, weighs your
            scrap on a digital scale and pays you on the spot.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/request" className="sc-btn-primary h-14 px-7 text-base">
              Book a free pickup <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/rates" className="sc-btn-ghost h-14 px-7 text-base">
              Check today&apos;s rates
            </Link>
          </div>
        </div>

        <div className="relative">
          <ItemArt name="1f4b8" size={64} animate className="absolute -left-3 -top-8 z-10 hidden animate-float drop-shadow-sm sm:block" />
          <ItemArt name="1f69a" size={72} className="absolute -bottom-9 -right-2 z-10 animate-float-slow drop-shadow-sm" hoverAnimate />

          <div className="sc-card relative p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <div className="font-display text-lg font-bold text-ink">What are you selling today?</div>
              <span className="shrink-0 text-xs font-medium text-slate-400">Tap to pick</span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {picks.map((p) => {
                const on = picked.includes(p.name);
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => toggle(p.name)}
                    aria-pressed={on}
                    className={
                      "group relative flex flex-col items-center rounded-2xl px-2 pb-3 pt-4 text-center transition " +
                      (on ? "bg-brand-50 ring-2 ring-brand-400" : "bg-paper ring-1 ring-slate-200/70 hover:-translate-y-0.5 hover:bg-white hover:ring-sky-300")
                    }
                  >
                    {on ? (
                      <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    ) : null}
                    <ItemArt name={p.name} size={48} animate={on} />
                    <span className="mt-2 text-sm font-semibold text-ink">{p.label}</span>
                    <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                      {p.item ? formatRate(p.item) : "\u00a0"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-sky-50 px-4 py-3">
              <span className="text-sm text-sky-900">
                {picked.length ? `${picked.length} item${picked.length > 1 ? "s" : ""} picked` : "Pick one or more"}
              </span>
              <Link href={bookHref} className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 hover:text-sky-800">
                {picked.length ? "Book these" : "See all 40+ items"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
