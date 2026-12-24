import { getSupabaseBrowserClient } from "@/lib/supabaseBrowserClient";

export type PickupStatus =
  | "REQUESTED"
  | "FINDING_VENDOR"
  | "ASSIGNED"
  | "ACCEPTED"
  | "ON_THE_WAY"
  | "PICKED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_VENDOR_AVAILABLE";

export type CustomerPickup = {
  id: string;
  status: PickupStatus | string;
  address: string | null;
  timeSlot: string | null;
  createdAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  etaMinutes: number | null;
  vendor: { name: string | null; phone: string | null } | null;
  items: Array<{ id: string; scrapTypeName: string | null; estimatedQuantity: number | null; unit?: "kg" | "unit" }>;
  /** Price the customer asked for when booking. */
  expectedAmount?: number | null;
  /** Price agreed with the partner (customer's price or the chosen offer). */
  agreedAmount?: number | null;
  /** Signed links to the customer's reference photos. */
  photos?: string[];
  /** Price offers from partners, while no partner is assigned. */
  offers?: PartnerOffer[];
  canChangePartner?: boolean;
};

export type PartnerOffer = {
  id: string;
  vendorName: string;
  amount: number;
  note: string | null;
  updatedAt: string | null;
};

export function getApiBaseUrl() {
  const url = process.env.NEXT_PUBLIC_API_BASE ?? process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("Missing NEXT_PUBLIC_API_BASE");
  return url.replace(/\/$/, "");
}

async function readJson(res: Response): Promise<Record<string, unknown> | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function authed(path: string, token: string, init: RequestInit = {}) {
  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });
  const data = await readJson(res);
  if (!res.ok || data?.success === false) {
    const message = typeof data?.error === "string" ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data || {};
}

export async function listMyPickups(token: string): Promise<CustomerPickup[]> {
  const data = await authed("/api/pickups", token);
  return Array.isArray(data.pickups) ? (data.pickups as CustomerPickup[]) : [];
}

export async function cancelMyPickup(token: string, id: string) {
  await authed(`/api/pickups/${encodeURIComponent(id)}/cancel`, token, { method: "POST", body: "{}" });
}

export async function findPartnerAgain(token: string, id: string) {
  await authed(`/api/pickups/${encodeURIComponent(id)}/find-vendor`, token, { method: "POST", body: "{}" });
}

/** Upload one (already resized) reference photo; returns the storage path to send with the booking. */
export async function uploadPickupPhoto(token: string, dataUrl: string): Promise<string> {
  const data = await authed("/api/pickups/media", token, { method: "POST", body: JSON.stringify({ dataUrl }) });
  if (typeof data.path !== "string") throw new Error("Photo upload failed.");
  return data.path;
}

export async function acceptPartnerOffer(token: string, pickupId: string, offerId: string) {
  await authed(`/api/pickups/${encodeURIComponent(pickupId)}/offers/${encodeURIComponent(offerId)}/accept`, token, {
    method: "POST",
    body: "{}",
  });
}

export async function changePartner(token: string, pickupId: string) {
  await authed(`/api/pickups/${encodeURIComponent(pickupId)}/change-partner`, token, { method: "POST", body: "{}" });
}

/** The signed-in customer's own profile (RLS: select own row). */
export async function getMyProfile(userId: string): Promise<{ fullName: string; phone: string }> {
  try {
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase.from("profiles").select("full_name,phone").eq("id", userId).maybeSingle();
    return { fullName: String(data?.full_name || ""), phone: String(data?.phone || "") };
  } catch {
    return { fullName: "", phone: "" };
  }
}

/** "+919876543210" -> "9876543210" for display in the form. */
export function localPhone(phone: string) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
}

export function isValidIndianMobile(value: string) {
  return /^[6-9]\d{9}$/.test(localPhone(value));
}
