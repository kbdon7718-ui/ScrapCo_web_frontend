import Image from "next/image";
import type { Metadata } from "next";

import HowItWorks from "@/components/HowItWorks";

export const metadata: Metadata = {
  title: "About ScrapCo",
  description:
    "ScrapCo provides doorstep scrap pickup with a transparent process, reliable scheduling, and verified pickup partners.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About ScrapCo",
    description:
      "ScrapCo provides doorstep scrap pickup with a transparent process, reliable scheduling, and verified pickup partners.",
    url: "https://scrapco.app/about",
  },
  twitter: {
    title: "About ScrapCo",
    description:
      "ScrapCo provides doorstep scrap pickup with a transparent process, reliable scheduling, and verified pickup partners.",
  },
};

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
      <div className="sc-eyebrow">About us</div>
      <h1 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">About ScrapCo</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
        ScrapCo is building a simple way for households and small businesses to
        sell scrap with transparent pricing, doorstep pickup, and payment on pickup.
      </p>

      <div className="mt-8 max-w-4xl">
        <div className="relative overflow-hidden rounded-3xl bg-paper p-4 ring-1 ring-slate-200">
          <div className="relative aspect-[16/9] w-full">
            <Image
              src="/illustrations/how-it-works.png"
              alt="Scrap pickup illustration"
              fill
              className="object-contain"
              priority
            />
          </div>
        </div>
      </div>

      <div className="mt-16">
        <HowItWorks />
      </div>
    </main>
  );
}
