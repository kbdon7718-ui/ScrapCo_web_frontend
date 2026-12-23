import { getApiBaseUrl } from "@/lib/customerApi";

export type ScrapUnit = "kg" | "unit";

export type ScrapItem = {
  id: string;
  name: string;
  description: string | null;
  category: string;
  unit: ScrapUnit;
  rate: number | null;
};

export const CATEGORIES: Array<{ key: string; label: string; short: string; blurb: string }> = [
  { key: "recyclables", label: "Everyday recyclables", short: "Recyclables", blurb: "Paper, plastic, metals and more, paid per kg." },
  { key: "large_appliances", label: "Large appliances", short: "Appliances", blurb: "ACs, fridges, washing machines. Paid per item." },
  { key: "small_appliances", label: "Small appliances", short: "Small appliances", blurb: "Fans, coolers, geysers, batteries and more." },
  { key: "e_waste", label: "IT & e-waste", short: "E-waste", blurb: "Laptops, CPUs, monitors and TVs." },
  { key: "vehicles", label: "Vehicle scrap", short: "Vehicles", blurb: "Old scooters, bikes and cars." },
];

/** Codes that also have an animated version in /public/items/anim. */
const ANIMATED = new Set([
  "1f4da", "1f4e6", "1f37e", "26d3_fe0f", "2699_fe0f", "1f6e0_fe0f", "1f3ba", "1f50c", "2744_fe0f", "1f976", "1fae7",
  "1f525", "1f32c_fe0f", "2668_fe0f", "1f4aa", "1f50b", "1faab", "1f4bb", "1f5a8_fe0f", "1f4fa", "1f3cd_fe0f", "1f697",
  "1f4b8", "1f69a", "2696_fe0f", "1f44b", "2728", "1f389", "1f331",
]);

// First matching rule wins, so specific names come before general ones.
const ART_RULES: Array<[RegExp, string]> = [
  [/news/i, "1f4f0"],
  [/office|paper/i, "1f4c4"],
  [/book/i, "1f4da"],
  [/cardboard|carton/i, "1f4e6"],
  [/cloth/i, "1f455"],
  [/glass/i, "1f37e"],
  [/\bcan\b/i, "1f96b"],
  [/cooler/i, "1f32c_fe0f"],
  [/plastic appliance/i, "1f964"],
  [/plastic/i, "1f9f4"],
  [/\bac\b/i, "2744_fe0f"],
  [/fridge/i, "1f976"],
  [/washing/i, "1fae7"],
  [/microwave/i, "1f525"],
  [/geyser/i, "2668_fe0f"],
  [/gym/i, "1f4aa"],
  [/inverter battery|battery/i, "1f50b"],
  [/\bups\b/i, "1faab"],
  [/metal appliance/i, "1f529"],
  [/laptop/i, "1f4bb"],
  [/cpu/i, "1f5a5_fe0f"],
  [/printer|scanner/i, "1f5a8_fe0f"],
  [/monitor/i, "1f5a5_fe0f"],
  [/\btv\b/i, "1f4fa"],
  [/tablet/i, "1f4f1"],
  [/scoot/i, "1f6f5"],
  [/bike|motorcycle/i, "1f3cd_fe0f"],
  [/\bcar\b/i, "1f697"],
  [/iron/i, "26d3_fe0f"],
  [/steel/i, "2699_fe0f"],
  [/alumin/i, "1f6e0_fe0f"],
  [/brass/i, "1f3ba"],
  [/copper/i, "1f50c"],
];

export type ItemArtSource = { still: string; animated: string | null };

/** Image for a scrap item (or any emoji code used for decoration). */
export function artFor(nameOrCode: string): ItemArtSource {
  const code = /^[0-9][0-9a-f]{3,}(_fe0f)?$/.test(nameOrCode)
    ? nameOrCode
    : ART_RULES.find(([re]) => re.test(nameOrCode))?.[1] ?? "267b_fe0f";
  return { still: `/items/${code}.webp`, animated: ANIMATED.has(code) ? `/items/anim/${code}.webp` : null };
}

/** Items we never collect (shown next to the rate list). */
export const NOT_ACCEPTED = ["Thermocol", "Wood", "Ceramics", "Construction & demolition waste"];

export function formatRate(item: Pick<ScrapItem, "rate" | "unit">) {
  if (item.rate == null) return "On inspection";
  const n = Math.round(item.rate);
  return `₹${n.toLocaleString("en-IN")}${item.unit === "unit" ? "/item" : "/kg"}`;
}

export async function fetchScrapCatalog(): Promise<ScrapItem[]> {
  const res = await fetch(`${getApiBaseUrl()}/api/scrap-types`, { headers: { Accept: "application/json" } });
  const data = (await res.json().catch(() => null)) as {
    source?: string;
    types?: Array<{ id?: string; name?: string; description?: string | null; category?: string; unit?: string; rate?: number | null; ratePerKg?: number | null }>;
  } | null;
  if (!res.ok || !data || data.source === "fallback") throw new Error("Scrap list unavailable");
  return (data.types || [])
    .map((t) => {
      const rateRaw = t.rate ?? t.ratePerKg;
      const rate = rateRaw != null && Number.isFinite(Number(rateRaw)) && Number(rateRaw) > 0 ? Number(rateRaw) : null;
      return {
        id: String(t.id ?? "").trim(),
        name: String(t.name ?? "").trim(),
        description: t.description ? String(t.description) : null,
        category: String(t.category || "recyclables"),
        unit: (t.unit === "unit" ? "unit" : "kg") as ScrapUnit,
        rate,
      };
    })
    .filter((t) => t.id && t.name);
}

export function groupByCategory(items: ScrapItem[]) {
  const map = new Map<string, ScrapItem[]>();
  for (const c of CATEGORIES) map.set(c.key, []);
  for (const item of items) {
    if (!map.has(item.category)) map.set(item.category, []);
    map.get(item.category)!.push(item);
  }
  return map;
}
