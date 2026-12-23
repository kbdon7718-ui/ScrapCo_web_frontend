import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Mail, Phone, Twitter, Youtube } from "lucide-react";

const APP_DOWNLOAD_URL =
  "https://expo.dev/accounts/azad_gupta/projects/scrapcocustomer/builds/09bcb281-6e49-45d6-b758-143926e23ecd";

const CAREERS_PHONE = "8053317489";

const linkClass = "text-sm text-white/70 transition-colors hover:text-white";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-brand-950 text-white">
      <div className="sc-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="sc-container relative grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="relative inline-flex h-10 w-10 overflow-hidden rounded-xl bg-white">
              <Image src="/icon.png" alt="ScrapCo logo" fill sizes="40px" className="object-contain p-1" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">ScrapCo</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-white/70">Now live in selected areas.</p>
          <div className="mt-5 flex items-center gap-2">
            <SocialIcon label="Instagram" href="https://www.instagram.com/_scrapco/" icon={<Instagram className="h-4 w-4" />} />
            <SocialIcon label="Twitter" icon={<Twitter className="h-4 w-4" />} />
            <SocialIcon
              label="Facebook"
              href="https://www.facebook.com/profile.php?id=61588204657663"
              icon={<Facebook className="h-4 w-4" />}
            />
            <SocialIcon
              label="YouTube"
              href="https://www.youtube.com/channel/UChhnTXkJlzzQS8-00DMz4Iw"
              icon={<Youtube className="h-4 w-4" />}
            />
            <SocialIcon label="LinkedIn" icon={<Linkedin className="h-4 w-4" />} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-lime-accent">Services</div>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link className={linkClass} href="/request">Book Pickup</Link>
              <Link className={linkClass} href="/rates">Scrap Rates</Link>
              <Link className={linkClass} href="/my-pickups">My Pickups</Link>
              <Link className={linkClass} href="/service-areas">Service Areas</Link>
              <a className={linkClass} href={APP_DOWNLOAD_URL} target="_blank" rel="noreferrer">Download App</a>
            </div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-lime-accent">Company</div>
            <div className="mt-4 flex flex-col gap-2.5">
              <Link className="text-sm font-semibold text-white hover:text-lime-accent" href="/partner-portal">
                Partner Portal
              </Link>
              <Link className={linkClass} href="/about">About</Link>
              <Link className={linkClass} href="/blog">Blog</Link>
              <Link className={linkClass} href="/contact">Contact</Link>
              <a className={linkClass} href={`tel:${CAREERS_PHONE}`}>Careers</a>
            </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <div className="text-xs font-bold uppercase tracking-[0.14em] text-lime-accent">Contact</div>
          <div className="mt-4 flex flex-col gap-3">
            <a href="mailto:kbdon7718@gmail.com" className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
              <Mail className="h-4 w-4 text-white/50" />
              kbdon7718@gmail.com
            </a>
            <a href="tel:7015277924" className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
              <Phone className="h-4 w-4 text-white/50" />
              7015277924
            </a>
          </div>
          <a
            className="mt-5 inline-flex text-sm font-semibold text-white/60 hover:text-white"
            href="https://scrap-co-admin-frontend-2yao.vercel.app/"
          >
            Admin Panel
          </a>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="sc-container flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ScrapCo. All rights reserved.</p>
          <p>Doorstep scrap pickup · Digital weighing · Instant payment</p>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ label, icon, href }: { label: string; icon: React.ReactNode; href?: string }) {
  const className =
    "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition-colors hover:bg-white/20";

  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className={className}>
        {icon}
      </a>
    );
  }

  return (
    <span aria-label={label} title={`${label} (coming soon)`} className={className + " cursor-not-allowed opacity-50"}>
      {icon}
    </span>
  );
}
