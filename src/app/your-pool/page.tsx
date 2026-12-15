import type { Metadata } from "next";
import Link from "next/link";
import { ShopEquipmentTiles } from "@/components/ShopEquipmentTiles";
import { PoolVolume } from "@/components/PoolVolume";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Your Pool | Pool volume calculator",
  description: "Estimate your pool's water volume in litres before asking Mr Sparkle about pool equipment or servicing.",
  alternates: { canonical: site.url + "/your-pool" },
};

export default function YourPoolPage() {
  return (
    <div className="aqua-routed aqua-your-pool">
    <section className="bg-gradient-to-b from-cyan-50 to-white px-5 py-12 sm:px-8 lg:py-20">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[.85fr_1fr] lg:items-start">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-sky-950 sm:text-5xl">Your Pool</h1>
          <p className="mt-4 text-lg leading-8 text-slate-700">Estimate the litres in a rectangular, oval or round pool. It’s a useful starting point when you’re asking about pumps, filters or servicing.</p>
          <p className="mt-4 text-sm leading-6 text-slate-700">Free-form pools, steps and benches can make this estimate less accurate. Use a verified volume for chemical treatment and a site assessment for equipment selection.</p>
          <Link href="/contact" className="mt-5 inline-flex rounded-full border border-sky-200 px-5 py-3 font-bold text-sky-950 hover:bg-cyan-50">Ask about your setup</Link>
        </div>
        <PoolVolume />
      </div>
    </section>
    <ShopEquipmentTiles />
    </div>
  );
}
