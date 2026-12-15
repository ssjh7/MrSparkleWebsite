import type { Metadata } from "next";
import { PoolShop } from "@/components/PoolShop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pool Shop",
  description: "Find pool pumps, filters, parts and equipment by model or part number. Compare supplier listings and request a quote from Mr Sparkle.",
  alternates: { canonical: `${site.url}/pool-shop` },
};

export default function PoolShopPage() {
  return (
    <div className="bg-slate-50">
      <section className="border-b border-cyan-100 bg-linear-to-br from-sky-50 via-cyan-50 to-sky-100">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <h1 className="text-5xl font-black tracking-tight text-sky-950 sm:text-6xl">Pool shop</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700">
            Find a part by name or model, check retailer listings, or send us a list for a quote on supply or installation.
          </p>
        </div>
      </section>
      <PoolShop />
    </div>
  );
}
