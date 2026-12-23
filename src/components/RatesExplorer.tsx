"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Ban, Bike, Cpu, Package, RefreshCw, Search, Refrigerator, Fan } from "lucide-react";

import {
  CATEGORIES,
  NOT_ACCEPTED,
  fetchScrapCatalog,
  groupByCategory,
  type ScrapItem,
} from "@/lib/scrapCatalog";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  recyclables: Package,
  large_appliances: Refrigerator,
  small_appliances: Fan,
  e_waste: Cpu,
  vehicles: Bike,
};

/**
 * Category tabs with live rates from the backend.
 * `preview` shows a few items per category with a link to the full list.
 */
export default function RatesExplorer({ preview = false }: { preview?: boolean }) {
  const [items, setItems] = useState<ScrapItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(CATEGORIES[0].key);
  const [query, setQuery] = useState("");

  async function load() {
    setFailed(false);
    try {
      setItems(await fetchScrapCatalog());
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => groupByCategory(items || []), [items]);
  const q = query.trim().toLowerCase();
  const searching = !preview && q.length > 0;

  const visible = useMemo(() => {
    if (!items) return [];
    if (searching) {
      return items.filter((i) => i.name.toLowerCase().includes(q) || String(i.description || "").toLowerCase().includes(q));
    }
    const list = grouped.get(active) || [];
    return preview ? list.slice(0, 6) : list;
  }, [items, grouped, active, preview, searching, q]);

  const activeMeta = CATEGORIES.find((c) => c.key === active) || CATEGORIES[0];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="sc-scroll-x -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Scrap categories">
          {CATEGORIES.map((c) => {
            const Icon = ICONS[c.key] || Package;
            const selected = !searching && c.key === active;
            return (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActive(c.key);
                  setQuery("");
                }}
                className={
                  "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition " +
                  (selected ? "bg-brand-900 text-white shadow-sm" : "bg-white text-slate-700 ring-1 ring-black/10 hover:ring-black/20")
                }
              >
                <Icon className="h-4 w-4" />
                {c.short}
                {items ? (
                  <span className={"rounded-full px-1.5 text-[11px] " + (selected ? "bg-white/15" : "bg-slate-100 text-slate-500")}>
                    {(grouped.get(c.key) || []).length}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {!preview ? (
          <label className="relative block sm:w-72">
            <span className="sr-only">Search scrap items</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search e.g. copper, fridge"
              className="h-11 w-full rounded-full bg-white pl-10 pr-4 text-sm ring-1 ring-black/10 outline-none focus:ring-2 focus:ring-brand-500/40"
            />
          </label>
        ) : null}
      </div>

      <p className="mt-4 text-sm text-slate-600">
        {searching ? `${visible.length} result${visible.length === 1 ? "" : "s"} for "${query.trim()}"` : activeMeta.blurb}
      </p>

      {failed ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-white p-5 text-sm text-slate-700 ring-1 ring-black/5">
          Rates could not be loaded right now.
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        </div>
      ) : !items ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading rates">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[76px] animate-pulse rounded-2xl bg-white ring-1 ring-black/5" />
          ))}
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4 rounded-2xl bg-white p-4 ring-1 ring-black/5 transition hover:ring-brand-500/30">
              <div className="min-w-0">
                <div className="font-semibold text-ink">{item.name}</div>
                {item.description ? <div className="mt-0.5 line-clamp-2 text-xs text-slate-500">{item.description}</div> : null}
              </div>
              <div className="shrink-0 text-right">
                <div className="font-display text-lg font-bold text-brand-800">
                  {item.rate != null ? `₹${Math.round(item.rate).toLocaleString("en-IN")}` : "—"}
                </div>
                <div className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  {item.rate == null ? "on inspection" : item.unit === "unit" ? "per item" : "per kg"}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
            <Ban className="h-3.5 w-3.5" /> We don&apos;t pick up:
          </span>
          {NOT_ACCEPTED.map((n) => (
            <span key={n} className="rounded-full bg-white px-2.5 py-1 ring-1 ring-black/5">{n}</span>
          ))}
        </div>
        {preview ? (
          <Link href="/rates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800">
            See all {items ? items.length : ""} rates <ArrowRight className="h-4 w-4" />
          </Link>
        ) : null}
      </div>
      <p className="mt-3 text-xs text-slate-400">
        Rates are indicative and may change with the market. Final amount is set after weighing or inspection at your door.
      </p>
    </div>
  );
}
