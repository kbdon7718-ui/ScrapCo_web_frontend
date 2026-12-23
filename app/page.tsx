import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, Building2, Factory, Home, MapPin, Scale, Store, Tag, Wallet } from "lucide-react";

import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import RatesExplorer from "@/components/RatesExplorer";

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

const PICKUP_FROM = [
  {
    icon: Home,
    title: "Household scrap",
    desc: "Newspaper, books, plastic bottles, old utensils, iron and small metal items.",
  },
  {
    icon: Store,
    title: "Shop scrap",
    desc: "Cartons, cardboard, packaging material and damaged goods.",
  },
  {
    icon: Factory,
    title: "Factory scrap",
    desc: "Bulk iron and metal, plastic waste and industrial scrap. Larger loads on request.",
  },
];

const WHY = [
  { icon: Tag, title: "No bargaining", desc: "Rates are shown upfront. You know the price before we arrive." },
  { icon: Scale, title: "Honest weighing", desc: "Digital scale at your door, weighed in front of you." },
  { icon: BadgeCheck, title: "Verified partners", desc: "Every pickup partner is checked and works directly with ScrapCo." },
  { icon: Wallet, title: "Paid on the spot", desc: "Cash or UPI as soon as the scrap is weighed." },
];

const AREAS = [
  { label: "Narnaul", state: "Haryana", href: "/locations/narnaul" },
  { label: "Singhana", state: "Rajasthan", href: "/locations/singhana" },
  { label: "Gorakhpur", state: "Uttar Pradesh", href: "/locations/gorakhpur" },
];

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
          text: "We handle household and shop scrap like paper, plastic and metals, plus old appliances, e-waste and vehicles. We do not pick up thermocol, wood, ceramics or construction waste.",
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
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <HeroSection />

      {/* Live rates */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="sc-eyebrow">Today&apos;s rates</div>
            <h2 className="sc-h2">See the price before you book</h2>
            <p className="sc-lead">Upfront rates for paper, metals, appliances, e-waste and vehicles. No bargaining at the door.</p>
          </div>
        </div>
        <div className="mt-8">
          <RatesExplorer preview />
        </div>
      </section>

      {/* What we pick up */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="sc-eyebrow">What we pick up</div>
        <h2 className="sc-h2">From homes, shops and factories</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {PICKUP_FROM.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="sc-card p-6 sm:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-xl font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="sc-card flex items-start gap-4 p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-lime-accent/40 text-brand-900">
              <Home className="h-5 w-5" />
            </span>
            <div>
              <div className="font-bold text-ink">For households</div>
              <p className="mt-1 text-sm leading-6 text-slate-600">Doorstep pickup on your chosen slot, digital weighing and payment before we leave.</p>
            </div>
          </div>
          <div className="sc-card flex items-start gap-4 p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-900 text-white">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <div className="font-bold text-ink">For shops & businesses</div>
              <p className="mt-1 text-sm leading-6 text-slate-600">Regular or bulk pickups, clear weights and prices for every load.</p>
            </div>
          </div>
        </div>
        <p className="mt-5 text-sm text-slate-600">
          Not sure if we take something?{" "}
          <Link href="/contact" className="font-semibold text-brand-700 hover:text-brand-800">
            Ask us
          </Link>
          .
        </p>
      </section>

      <section className="sc-container pt-20 sm:pt-24">
        <HowItWorks />
      </section>

      {/* Why ScrapCo */}
      <section className="mt-20 bg-white py-20 sm:mt-24 sm:py-24">
        <div className="sc-container">
          <div className="sc-eyebrow">Why ScrapCo</div>
          <h2 className="sc-h2">Selling scrap, without the hassle</h2>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, desc }) => (
              <div key={title}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-900 text-lime-accent">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service areas + CTA */}
      <section className="sc-container py-20 sm:py-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 p-8 text-white sm:p-12">
          <div aria-hidden="true" className="sc-dots pointer-events-none absolute inset-0" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-lime-accent/15 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-lime-accent">
                <MapPin className="h-4 w-4" /> Service areas
              </div>
              <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">Now live in your city</h2>
              <p className="mt-3 max-w-lg text-white/70">Free doorstep pickup in Narnaul, Singhana and Gorakhpur. More cities soon.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {AREAS.map((a) => (
                  <Link key={a.href} href={a.href} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 transition hover:bg-white/15">
                    {a.label}, <span className="font-normal text-white/70">{a.state}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
              <div className="text-lg font-bold">Ready to clear your scrap?</div>
              <p className="mt-1 text-sm text-white/70">It takes less than a minute to book.</p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link href="/request" className="sc-btn-lime flex-1">
                  Book a free pickup <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/rates" className="sc-btn-ghost-dark flex-1">
                  View all rates
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
