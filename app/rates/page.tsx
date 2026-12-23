import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import RatesExplorer from "@/components/RatesExplorer";

export const metadata: Metadata = {
  title: "Scrap Rates Today",
  description:
    "Today's scrap rates in Narnaul, Singhana and Gorakhpur: newspaper, iron, copper, aluminium, ACs, fridges, e-waste and vehicles. Free doorstep pickup.",
  alternates: { canonical: "/rates" },
  openGraph: {
    title: "Scrap Rates Today | ScrapCo",
    description: "Check today's scrap rates and book a free doorstep pickup with ScrapCo.",
    url: "https://scrapco.app/rates",
  },
};

export default function RatesPage() {
  return (
    <main>
      <section className="sc-wash border-b border-slate-200/70">
        <div className="sc-container flex flex-col gap-6 py-12 sm:flex-row sm:items-end sm:justify-between sm:py-16">
          <div>
            <div className="sc-eyebrow">Scrap rates</div>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight text-ink sm:text-5xl">Know your price before we arrive</h1>
            <p className="sc-lead">Upfront rates for every item. Tap one to book it.</p>
          </div>
          <Link href="/request" className="sc-btn-primary shrink-0">
            Book a free pickup <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      <section className="sc-container py-10 sm:py-14">
        <RatesExplorer />
      </section>
    </main>
  );
}
