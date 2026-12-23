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
      <section className="border-b border-black/5 bg-white">
        <div className="sc-container py-12 sm:py-16">
          <div className="sc-eyebrow">Scrap rates</div>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight text-ink sm:text-5xl">Know your price before we arrive</h1>
          <p className="sc-lead">
            Rates are shown upfront for every item. A verified partner weighs your scrap on a digital scale at your door and
            pays you on the spot.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/request" className="sc-btn-primary">
              Book a free pickup <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      <section className="sc-container py-10 sm:py-14">
        <RatesExplorer />
      </section>
    </main>
  );
}
