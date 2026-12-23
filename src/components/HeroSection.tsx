"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, MapPin, Scale, Wallet } from "lucide-react";

const TRUST = [
  { icon: Scale, label: "Digital weighing" },
  { icon: BadgeCheck, label: "Verified partners" },
  { icon: Wallet, label: "Cash or UPI on the spot" },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-brand-950 text-white">
      <div aria-hidden="true" className="sc-dots pointer-events-none absolute inset-0" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-600/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-32 h-[30rem] w-[30rem] rounded-full bg-lime-accent/10 blur-3xl" />

      <div className="sc-container relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 ring-1 ring-white/15 backdrop-blur">
            <MapPin className="h-3.5 w-3.5 text-lime-accent" />
            Narnaul · Singhana · Gorakhpur
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            Sell your scrap
            <br />
            <span className="text-lime-accent">from home</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-white/75 sm:text-lg">
            Book a free doorstep pickup in under a minute. A verified ScrapCo partner comes to your home or shop, weighs your
            scrap on a digital scale and pays you on the spot.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/request" className="sc-btn-lime h-14 px-7 text-base">
              Book a free pickup <ArrowRight className="h-5 w-5" />
            </Link>
            <Link href="/rates" className="sc-btn-ghost-dark h-14 px-7 text-base">
              Check today&apos;s rates
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {TRUST.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-2 text-sm font-medium text-white/80">
                <Icon className="h-4 w-4 text-lime-accent" />
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
          className="relative"
        >
          <div className="relative overflow-hidden rounded-[2rem] bg-white/95 p-4 shadow-2xl ring-1 ring-white/20">
            <div className="relative mx-auto aspect-[4/3] w-full">
              <Image src="/illustrations/hero-pickup.png" alt="Booking a scrap pickup on the phone" fill priority className="object-contain" sizes="(min-width: 1024px) 40vw, 90vw" />
            </div>
          </div>

          <div className="absolute -bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-64">
            <div className="rounded-2xl bg-white p-4 text-ink shadow-xl ring-1 ring-black/5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>How it works</span>
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-brand-700">3 steps</span>
              </div>
              <ol className="mt-3 space-y-2 text-sm">
                {["Book in 1 minute", "Partner weighs at your door", "Get paid instantly"].map((s, i) => (
                  <li key={s} className="flex items-center gap-2.5">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-900 text-[11px] font-bold text-white">{i + 1}</span>
                    <span className="font-medium">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
