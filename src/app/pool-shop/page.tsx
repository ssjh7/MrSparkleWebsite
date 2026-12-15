import type { Metadata } from "next";
import { PoolShop } from "@/components/PoolShop";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pool Shop",
  description: "Find pool pumps, filters, parts and equipment by model or part number. Compare supplier listings and request a quote from Mr Sparkle.",
  alternates: { canonical: `${site.url}/pool-shop` },
};

export default function PoolShopPage() {
  return <PoolShop />;
}
