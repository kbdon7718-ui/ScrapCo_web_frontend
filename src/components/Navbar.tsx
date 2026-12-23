"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Download, Menu, X } from "lucide-react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/rates", label: "Scrap Rates" },
  { href: "/request", label: "Book Pickup" },
  { href: "/my-pickups", label: "My Pickups" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const APP_DOWNLOAD_URL =
  "https://expo.dev/accounts/azad_gupta/projects/scrapcocustomer/builds/09bcb281-6e49-45d6-b758-143926e23ecd";

const CAREERS_PHONE = "8053317489";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname() || "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      className={
        "sticky top-0 z-50 transition-all duration-300 " +
        (scrolled || open
          ? "bg-white/85 shadow-[0_1px_0_rgba(12,26,20,0.06)] backdrop-blur-xl"
          : "bg-paper/70 backdrop-blur-md")
      }
    >
      <div className="sc-container flex h-16 items-center justify-between gap-4 sm:h-[72px]">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="relative inline-flex h-9 w-9 overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
            <Image src="/icon.png" alt="ScrapCo logo" fill sizes="36px" className="object-contain p-1" priority />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-brand-950">ScrapCo</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = isActivePath(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={
                  "rounded-full px-3 py-2 text-sm font-semibold transition-colors " +
                  (active ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:text-brand-900")
                }
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={`tel:${CAREERS_PHONE}`}
            className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition-colors hover:text-brand-900"
          >
            Careers
          </a>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <a
            href={APP_DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            className="sc-btn-ghost h-10 px-4"
          >
            <Download className="h-4 w-4" />
            App
          </a>
          <Link href="/request" className="sc-btn-primary h-10 px-5">
            Schedule Pickup
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-950 ring-1 ring-black/10 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden lg:hidden"
          >
            <div className="sc-container pb-5">
              <div className="sc-card p-2">
                <div className="flex flex-col">
                  {navItems.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={
                          "rounded-2xl px-4 py-3 text-[15px] font-semibold " +
                          (active ? "bg-brand-50 text-brand-800" : "text-slate-800 hover:bg-slate-50")
                        }
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <a
                    href={`tel:${CAREERS_PHONE}`}
                    onClick={() => setOpen(false)}
                    className="rounded-2xl px-4 py-3 text-[15px] font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Careers
                  </a>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 p-2">
                  <a
                    href={APP_DOWNLOAD_URL}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                    className="sc-btn-ghost h-11 px-3"
                  >
                    <Download className="h-4 w-4" />
                    Download App
                  </a>
                  <Link href="/request" onClick={() => setOpen(false)} className="sc-btn-primary h-11 px-3">
                    Schedule Pickup
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
