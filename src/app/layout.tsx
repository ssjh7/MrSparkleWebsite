import type { Metadata } from "next";
import { FloatingMessage } from "@/components/FloatingMessage";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Brisbane Pool Cleaning & Maintenance`,
    template: `%s | ${site.name}`,
  },
  description:
    "Premium pool cleaning, maintenance, equipment installs, inspections, green pool recovery, and troubleshooting across Brisbane, Logan, Ipswich, Redlands, and Gold Coast surrounds.",
  keywords: [
    "pool cleaning Brisbane",
    "pool maintenance Brisbane",
    "green pool recovery",
    "pool equipment installs",
    "Mr Sparkle Swimming Pool Services",
  ],
  alternates: {
    canonical: site.url,
  },
  openGraph: {
    title: `${site.name} | Brisbane Pool Services`,
    description:
      "Clean, reliable pool servicing and equipment support by Shannon Stevens across Brisbane and surrounding areas.",
    url: site.url,
    siteName: site.name,
    locale: "en_AU",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-950">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <FloatingMessage />
      </body>
    </html>
  );
}
