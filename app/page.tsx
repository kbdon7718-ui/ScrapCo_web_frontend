import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, ChevronDown, Factory, Home, MapPin, Scale, Store, Tag, Wallet } from "lucide-react";

import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import ItemArt from "@/components/ItemArt";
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

const WHY = [
  { icon: Tag, title: "No bargaining", desc: "Rates are shown upfront. You know the price before we arrive." },
  { icon: Scale, title: "Honest weighing", desc: "Digital scale at your door, weighed in front of you." },
  { icon: BadgeCheck, title: "Verified partners", desc: "Every pickup partner is checked and works directly with ScrapCo." },
  { icon: Wallet, title: "Paid on the spot", desc: "Cash or UPI as soon as the scrap is weighed." },
];

const STEPS = [
  { art: "1f4f1", title: "Book in 1 minute", desc: "Pick your items and a time slot." },
  { art: "2696_fe0f", title: "We weigh at your door", desc: "On a digital scale, in front of you." },
  { art: "1f4b8", title: "Get paid instantly", desc: "Cash or UPI before we leave." },
];

const PICKUP_FROM = [
  { icon: Home, title: "Household scrap", desc: "Newspaper, books, plastic bottles, old utensils, iron and small metal items." },
  { icon: Store, title: "Shop scrap", desc: "Cartons, cardboard, packaging material and damaged goods." },
  { icon: Factory, title: "Factory scrap", desc: "Bulk iron and metal, plastic waste and industrial scrap. Larger loads on request." },
];

const AREAS = [
  { label: "Narnaul", state: "Haryana", href: "/locations/narnaul" },
  { label: "Singhana", state: "Rajasthan", href: "/locations/singhana" },
  { label: "Gorakhpur", state: "Uttar Pradesh", href: "/locations/gorakhpur" },
];

const FAQ = [
  {
    q: "How do I book a scrap pickup?",
    a: "Open the Book Pickup page, fill your details, and submit. Our team confirms the slot and a verified pickup partner visits your location.",
  },
  {
    q: "Which areas do you serve today?",
    a: "Currently we serve Narnaul (Haryana), Singhana (Rajasthan), and Gorakhpur (UP).",
  },
  {
    q: "What scrap materials do you accept?",
    a: "We handle household and shop scrap like paper, plastic and metals, plus old appliances, e-waste and vehicles. We do not pick up thermocol, wood, ceramics or construction waste.",
  },
  {
    q: "How do I contact ScrapCo?",
    a: "Use the Contact Us page to send us a message and we’ll reach out shortly.",
  },
];

export default function HomePage() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <HeroSection />

      {/* Why ScrapCo */}
      <section className="border-y border-slate-200/70 bg-white">
        <div className="sc-container py-10 sm:py-12">
          <div className="sc-eyebrow">Why ScrapCo</div>
          <h2 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">Selling scrap, without the hassle</h2>
          <ul className="mt-7 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="flex items-start gap-3">
                <span className={"grid h-10 w-10 shrink-0 place-items-center rounded-xl " + (i % 2 ? "bg-sky-50 text-sky-600" : "bg-brand-50 text-brand-600")}>
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-ink">{title}</div>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Live rates */}
      <section className="sc-container pt-16 sm:pt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="sc-eyebrow">Today&apos;s rates</div>
            <h2 className="sc-h2">See the price before you book</h2>
            <p className="sc-lead">Upfront rates for paper, metals, appliances, e-waste and vehicles. No bargaining at the door.</p>
          </div>
          <p className="text-sm text-slate-500">Tap any item to book it.</p>
        </div>
        <div className="mt-6">
          <RatesExplorer preview />
        </div>
      </section>

      {/* Three steps */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="sc-eyebrow">Booking a pickup</div>
        <h2 className="sc-h2">Three steps. That&apos;s it.</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="group relative overflow-hidden rounded-3xl bg-paper p-6 transition hover:bg-white hover:shadow-[0_14px_30px_-20px_rgba(2,132,199,0.5)] hover:ring-1 hover:ring-sky-200">
              <span aria-hidden="true" className="pointer-events-none absolute right-5 top-3 font-display text-6xl font-extrabold leading-none text-slate-900/[0.05]">
                {i + 1}
              </span>
              <ItemArt name={s.art} size={56} className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110" />
              <h3 className="mt-5 text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Purpose and the ScrapCo network */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="rounded-[2rem] bg-paper p-6 ring-1 ring-slate-200/70 sm:p-10">
          <div className="max-w-3xl">
            <div className="sc-eyebrow">Our purpose</div>
            <p className="mt-3 font-display text-xl font-bold leading-snug text-ink sm:text-2xl">
              ScrapCo is building a simple way for households and small businesses to sell scrap with transparent pricing,
              doorstep pickup, and payment on pickup.
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Every pickup moves through one clear chain, from your door to verified vendors, sorting stores, godowns and
              recycling mills, so scrap is reused instead of wasted.
            </p>
          </div>
          <div className="mt-10">
            <HowItWorks />
          </div>
        </div>
      </section>

      {/* What we pick up */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <div className="sc-eyebrow">What we pick up</div>
            <h2 className="sc-h2">From homes, shops and factories</h2>
            <p className="mt-4 text-sm text-slate-600">
              Not sure if we take something?{" "}
              <Link href="/contact" className="font-semibold text-sky-700 hover:text-sky-800">
                Ask us
              </Link>
              .
            </p>
          </div>
          <div className="divide-y divide-slate-200 rounded-3xl ring-1 ring-slate-200">
            {PICKUP_FROM.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-5 sm:p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-sky-50 text-brand-700 ring-1 ring-slate-200/70">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-bold text-ink">{title}</h3>
                  <p className="mt-0.5 text-sm leading-6 text-slate-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service areas + CTA */}
      <section className="sc-container pt-20 sm:pt-24">
        <div className="sc-wash relative overflow-hidden rounded-[2rem] p-8 ring-1 ring-slate-200 sm:p-12">
          <ItemArt name="1f69a" size={88} className="pointer-events-none absolute bottom-8 right-10 hidden animate-float-slow sm:block" />
          <div className="relative max-w-xl">
            <div className="sc-eyebrow">
              <MapPin className="h-4 w-4" /> Service areas
            </div>
            <h2 className="sc-h2">Now live in your city</h2>
            <p className="mt-3 text-slate-600">Free doorstep pickup in Narnaul, Singhana and Gorakhpur. More cities soon.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {AREAS.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink ring-1 ring-slate-200 transition hover:ring-sky-300"
                >
                  {a.label} <span className="font-normal text-slate-500">· {a.state}</span>
                </Link>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/request" className="sc-btn-primary">
                Book a free pickup <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/rates" className="sc-btn-ghost">
                View all rates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sc-container py-20 sm:py-24">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <div className="sc-eyebrow">FAQ</div>
            <h2 className="sc-h2">Questions, answered</h2>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-4 pr-8 text-sm leading-6 text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
