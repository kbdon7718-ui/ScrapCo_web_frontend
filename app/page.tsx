import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import Link from "next/link";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scrap Pickup in Narnaul, Singhana & Gorakhpur",
  description:
    "Book doorstep scrap pickup with ScrapCo. Transparent process, verified pickup partners, and quick scheduling in Narnaul, Singhana, and Gorakhpur.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Scrap Pickup in Narnaul, Singhana & Gorakhpur | ScrapCo",
    description:
      "Book doorstep scrap pickup with ScrapCo. Transparent process, verified pickup partners, and quick scheduling in Narnaul, Singhana, and Gorakhpur.",
    url: "https://scrapco.app/",
  },
  twitter: {
    title: "Scrap Pickup in Narnaul, Singhana & Gorakhpur | ScrapCo",
    description:
      "Book doorstep scrap pickup with ScrapCo. Transparent process, verified pickup partners, and quick scheduling in Narnaul, Singhana, and Gorakhpur.",
  },
};

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "How do I book a scrap pickup?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Open the Book Pickup page, fill your details, and submit. Our team confirms the slot and a verified pickup partner visits your location.",
        },
      },
      {
        "@type": "Question",
        name: "Which areas do you serve today?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Currently we serve Narnaul (Haryana), Singhana (Rajasthan), and Gorakhpur (UP).",
        },
      },
      {
        "@type": "Question",
        name: "What scrap materials do you accept?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We handle common household and shop scrap like paper, plastic, and metal. Availability can vary by area.",
        },
      },
      {
        "@type": "Question",
        name: "How do I contact ScrapCo?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Use the Contact Us page to send us a message and we’ll reach out shortly.",
        },
      },
    ],
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <HeroSection />

      <section className="mt-16">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">What we pick up</div>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          From homes, shops and factories
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Household scrap",
              desc: "Newspaper, books, plastic bottles, old utensils, iron and small metal items.",
            },
            {
              title: "Shop scrap",
              desc: "Cartons, cardboard, packaging material and damaged goods.",
            },
            {
              title: "Factory scrap",
              desc: "Bulk iron and metal, plastic waste and industrial scrap. Larger loads on request.",
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">{c.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{c.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-600">
          Not sure if we take something?{" "}
          <Link href="/contact" className="font-semibold text-green-700 hover:text-green-800">
            Ask us
          </Link>
          .
        </p>
      </section>

      <div className="mt-16"><HowItWorks /></div>

      <section className="mt-16">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Why ScrapCo</div>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Selling scrap, without the hassle
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "No bargaining", desc: "Rates are shown upfront. You know the price before we arrive." },
            { title: "Honest weighing", desc: "Digital scale at your door, weighed in front of you." },
            { title: "Verified partners", desc: "Every pickup partner is checked and works directly with ScrapCo." },
            { title: "Paid on the spot", desc: "Cash or UPI as soon as the scrap is weighed." },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-semibold text-slate-900">{c.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-3xl bg-sky-50 p-8 ring-1 ring-sky-100">
        <h2 className="text-xl font-semibold text-slate-900">Service Areas</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { label: "Narnaul, Haryana", href: "/locations/narnaul" },
            { label: "Singhana, Rajasthan", href: "/locations/singhana" },
            { label: "Gorakhpur, UP", href: "/locations/gorakhpur" },
          ].map((area) => (
            <Link
              key={area.href}
              href={area.href}
              className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            >
              {area.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
