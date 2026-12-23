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
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink">My Pickups</h1>
          <p className="mt-2 text-sm text-slate-600">Live status of your bookings. This page updates on its own.</p>
        </div>
        <Link
          href="/request"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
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
