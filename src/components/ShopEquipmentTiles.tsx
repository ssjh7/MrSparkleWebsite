import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { ShopArt, shopCategories } from "@/components/ShopArt";

const groups = ["pumps", "sand-filters", "cartridge-filters", "chlorinators", "heating"];

export function ShopEquipmentTiles() {
  return <section className="shop-equipment-section" aria-labelledby="shop-equipment-title">
    <div><h2 id="shop-equipment-title">Explore pool equipment</h2><p>Browse pumps, filters, chlorinators and heaters. Ask us to confirm what suits your pool before ordering.</p></div>
    <div className="shop-equip-tiles">{groups.map((id) => <Link href={`/pool-shop?category=${id}`} key={id}><ShopArt category={id} sizes="120px" /><span>{shopCategories[id][0]} <FiArrowUpRight aria-hidden="true" /></span></Link>)}</div>
  </section>;
}
