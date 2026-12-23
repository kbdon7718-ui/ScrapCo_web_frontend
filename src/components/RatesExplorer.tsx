"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Ban, Bike, Cpu, Package, RefreshCw, Search, Refrigerator, Fan } from "lucide-react";

import ItemArt from "@/components/ItemArt";
import {
  CATEGORIES,
  NOT_ACCEPTED,
  fetchScrapCatalog,
  formatRate,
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
    return preview ? list.slice(0, 8) : list;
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
                  (selected ? "bg-sky-500 text-white shadow-sm" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-sky-300")
                }
              >
                <Icon className="h-4 w-4" />
                {c.short}
                {items ? (
                  <span className={"rounded-full px-1.5 text-[11px] " + (selected ? "bg-white/25" : "bg-slate-100 text-slate-500")}>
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
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-paper p-5 text-sm text-slate-700 ring-1 ring-slate-200">
          Rates could not be loaded right now.
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline">
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
        </div>
      ) : !items ? (
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" aria-label="Loading rates">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[148px] animate-pulse rounded-3xl bg-paper" />
          ))}
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => (
            <RateTile key={item.id} item={item} />
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
            <Ban className="h-3.5 w-3.5" /> We don&apos;t pick up:
          </span>
          {NOT_ACCEPTED.map((n) => (
            <span key={n} className="rounded-full bg-paper px-2.5 py-1 ring-1 ring-slate-200">{n}</span>
          ))}
        </div>
        {preview ? (
          <Link href="/rates" className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800">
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

function RateTile({ item }: { item: ScrapItem }) {
  const [hover, setHover] = useState(false);
  return (
    <li>
      <Link
        href={`/request?items=${item.id}`}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="group flex h-full flex-col rounded-3xl bg-paper p-4 ring-1 ring-transparent transition hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_30px_-18px_rgba(2,132,199,0.45)] hover:ring-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-label={`Sell ${item.name}, ${formatRate(item)}`}
      >
        <ItemArt name={item.name} size={52} animate={hover} hoverAnimate={false} className="transition-transform duration-300 group-hover:scale-110" />
        <div className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-ink">{item.name}</div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <span className="font-display text-lg font-bold text-brand-700">
              {item.rate != null ? `₹${Math.round(item.rate).toLocaleString("en-IN")}` : "—"}
            </span>
            <span className="ml-1 text-xs text-slate-500">
              {item.rate == null ? "on inspection" : item.unit === "unit" ? "/item" : "/kg"}
            </span>
          </div>
          <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-sky-600 opacity-0 ring-1 ring-sky-200 transition group-hover:opacity-100">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </Link>
    </li>
  );
}
