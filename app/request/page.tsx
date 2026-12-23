import RequestPickupForm from "@/components/RequestPickupForm";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book a Pickup",
  description:
    "Schedule a scrap pickup from your home or business. Serving Narnaul, Singhana, and Gorakhpur with verified pickup partners.",
  alternates: { canonical: "/request" },
  openGraph: {
    title: "Book a Scrap Pickup | ScrapCo",
    description:
      "Schedule a scrap pickup from your home or business. Serving Narnaul, Singhana, and Gorakhpur with verified pickup partners.",
    url: "https://scrapco.app/request",
  },
  twitter: {
    title: "Book a Scrap Pickup | ScrapCo",
    description:
      "Schedule a scrap pickup from your home or business. Serving Narnaul, Singhana, and Gorakhpur with verified pickup partners.",
  },
};

export default function RequestPage() {
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Doorstep Scrap Pickup",
    provider: {
      "@type": "Organization",
      name: "ScrapCo",
      url: "https://scrapco.app",
    },
    areaServed: "IN",
    serviceType: "Scrap collection and pickup",
    url: "https://scrapco.app/request",
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <div className="sc-eyebrow">Free doorstep pickup</div>
      <h1 className="mt-3 text-3xl font-extrabold text-ink sm:text-4xl">Book a Pickup</h1>
      <p className="mt-2 text-sm text-slate-600">
        Narnaul, Singhana and Gorakhpur. Free pickup, payment on the spot.
      </p>
      <div className="mt-6">
        <RequestPickupForm />
      </div>

      <div className="mt-8 rounded-3xl bg-sky-50 p-6 ring-1 ring-sky-100">
        <div className="font-display text-base font-bold text-ink">What happens after you book</div>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
          <li>We send your request to the nearest verified partner right away.</li>
          <li>The partner accepts and calls you, then comes in your chosen time slot. Follow each step on <a href="/my-pickups" className="font-semibold text-sky-700 hover:underline">My Pickups</a>.</li>
          <li>Scrap is weighed in front of you and you get paid in cash or UPI.</li>
        </ol>
      </div>

    </main>
  );
}
