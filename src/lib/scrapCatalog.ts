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
