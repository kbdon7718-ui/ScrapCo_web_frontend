import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PasswordRecoveryWatcher from "@/components/PasswordRecoveryWatcher";

const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-heading", display: "swap" });

const siteUrl = "https://scrapco.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ScrapCo — Now Live in Selected Areas",
    template: "%s | ScrapCo",
  },
  description:
    "Now live in selected areas. Submit your pickup request and our team will confirm shortly.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.png",
  },
  verification: {
    google: "Iud51W3dGKuXnw64VK9fsRBgCHMZ3jvcX9VoHBG2uGI",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "ScrapCo",
    title: "ScrapCo — Now Live in Selected Areas",
    description:
      "Now live in selected areas. Submit your pickup request and our team will confirm shortly.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ScrapCo — Now Live in Selected Areas",
    description:
      "Now live in selected areas. Submit your pickup request and our team will confirm shortly.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ScrapCo",
    url: siteUrl,
    logo: `${siteUrl}/icon.png`,
  };

  return (
    <html lang="en" className={`${body.variable} ${heading.variable}`}>
      <body className="min-h-screen bg-paper text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <PasswordRecoveryWatcher />
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
