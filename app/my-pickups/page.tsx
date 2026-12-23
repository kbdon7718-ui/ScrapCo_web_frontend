import Link from "next/link";
import type { Metadata } from "next";

import MyPickups from "@/components/MyPickups";

export const metadata: Metadata = {
  title: "My Pickups",
  description: "Track your ScrapCo pickups: partner details, live status and history.",
  alternates: { canonical: "/my-pickups" },
  robots: { index: false, follow: false },
};

export default function MyPickupsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My Pickups</h1>
          <p className="mt-2 text-sm text-slate-600">Live status of your bookings. This page updates on its own.</p>
        </div>
        <Link
          href="/request"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-green-500 px-4 text-sm font-semibold text-white hover:bg-green-600"
        >
          Book another pickup
        </Link>
      </div>
      <div className="mt-6">
        <MyPickups />
      </div>
    </main>
  );
}
