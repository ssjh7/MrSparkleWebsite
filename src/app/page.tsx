import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { ShopArt } from "@/components/ShopArt";

const categories = [
  ["Pool pumps", "Circulation and variable-speed pumps", "pumps"],
  ["Cartridge filters", "Complete units and filter housings", "cartridge-filters"],
  ["Sand & media filters", "Filters for sand and glass media", "sand-filters"],
  ["Pool heating", "Heat pumps and spa heating", "heating"],
];

export default function Home() {
  return <div className="aqua-page aqua-home">
    <section className="aqua-hero">
      <div className="aqua-hero-copy">
        <div className="aqua-kicker">Local pool care, Brisbane</div>
        <h1>Your pool.<br/><em>Perfected.</em></h1>
        <p>From crystal-clear water to equipment upgrades and pool renovations, Mr Sparkle looks after your pool from Brisbane to the Gold Coast.</p>
        <div className="aqua-hero-actions">
          <Link className="aqua-button" href="/contact">Book a pool service</Link>
          <Link className="aqua-button aqua-secondary" href="/pool-shop">Explore pool equipment</Link>
        </div>
        <Link href="/service-areas" className="aqua-area-link">Service zones &amp; prices <FiArrowUpRight aria-hidden="true" /></Link>
        <Link href="/your-pool" className="aqua-hero-pool">Calculate your pool size</Link>
      </div>
      <figure className="aqua-hero-photo">
        <Image src="/aqua/hero.jpg" fill sizes="(max-width: 720px) 100vw, 50vw" priority alt="A long pool with clear blue water from a Mr Sparkle job"/>
        <figcaption>From our real pool jobs</figcaption>
      </figure>
    </section>
    <section className="aqua-promo shop-art-promo">
      <figure><ShopArt category="heating" sizes="(max-width: 600px) 120px, 320px" /></figure>
      <div><div className="aqua-kicker">Pool equipment upgrades</div><h2>Make pool season last longer.</h2>
        <p>Explore pool heat pumps or ask us what would suit your pool.</p>
        <Link className="aqua-button" href="/pool-shop?category=heating">Explore pool heating</Link>
      </div>
    </section>
    <section className="aqua-block">
      <div className="aqua-block-heading"><div><h2>Explore the pool shop</h2><p>Find equipment and parts by model or part number.</p></div><Link href="/pool-shop">View complete catalogue <FiArrowUpRight aria-hidden="true"/></Link></div>
      <div className="aqua-category-grid">{categories.map(([label, detail, category]) => <Link key={category} href={`/pool-shop?category=${category}`} className="aqua-category-card shop-home-card"><figure><ShopArt category={category} sizes="(max-width: 640px) 45vw, 280px" /></figure><div><strong>{label}</strong><span>{detail}</span><FiArrowUpRight aria-hidden="true" /></div></Link>)}</div>
    </section>
    <section className="aqua-profile" id="meet-shannon">
      <Image src="/meet-shannon.jpg" width={640} height={800} sizes="(max-width: 640px) 100vw, 260px" alt="Shannon Stevens in his Mr Sparkle polo beside a blue pool on a job"/>
      <div><h2>Meet Shannon</h2><p className="aqua-profile-role">Owner and pool technician, Mr Sparkle</p>
        <p>Whether you need a regular service, a new pump or help bringing an older pool back to life, I can help you work out what's worth doing.</p>
        <div className="aqua-hero-actions"><Link className="aqua-button" href="/contact">Request a pool visit</Link><Link className="aqua-button aqua-secondary" href="/about">More about Mr Sparkle</Link></div>
        <small>AI-assisted crop of a real job photo.</small>
      </div>
    </section>
    <section className="aqua-block"><div className="aqua-block-heading"><div><h2>Real pools. Real work.</h2><p>See examples of Mr Sparkle's pool care, renovations and equipment work.</p></div><Link href="/work">View our work <FiArrowUpRight aria-hidden="true"/></Link></div></section>
  </div>;
}
