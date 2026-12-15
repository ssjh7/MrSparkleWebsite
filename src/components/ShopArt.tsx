import Image from "next/image";
import categoryVisuals from "@/lib/category-visuals.json";

export const shopCategories = categoryVisuals as Record<string, [name: string, art: string, description: string]>;
export const featuredShopCategories = ["pumps", "cartridge-filters", "sand-filters", "chlorinators", "heating", "robot-cleaners", "filter-elements", "lighting"];

export function ShopArt({ category, className = "", sizes = "(max-width: 640px) 48vw, 320px" }: { category: string; className?: string; sizes?: string }) {
  const art = category === "filter-media" ? "filter" : shopCategories[category]?.[1] ?? "pump";
  return <Image className={`shop-art-image ${className}`} width={460} height={460} sizes={sizes} src={`/aqua/shop/${art}.jpg`} alt="" draggable={false} />;
}
