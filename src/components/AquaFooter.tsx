import Link from "next/link";
import { site } from "@/lib/site";

export function AquaFooter() {
  return <footer className="aqua-footer"><div>
    <div><h2>Mr Sparkle Swimming Pool Services</h2><p>Brisbane region, Queensland � ABN {site.abn}</p><p><a href={site.emailHref}>{site.email}</a></p><p><a href={site.phoneHref}>{site.phoneDisplay}</a></p></div>
    <div><h2>Mr Sparkle</h2><ul><li><Link href="/about">About Shannon</Link></li><li><Link href="/products-innovation">Products &amp; innovation</Link></li><li><Link href="/contact">Contact / booking</Link></li></ul></div>
    <div><h2>Standard business hours</h2><p>Mon-Fri 7 am-5 pm � Sat 8 am-12 pm</p><p>Sunday closed � Brisbane time</p></div>
  </div></footer>;
}
