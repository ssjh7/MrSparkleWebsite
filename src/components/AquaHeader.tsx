"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiInstagram, FiPhone, FiChevronDown } from "react-icons/fi";
import { FaFacebookF } from "react-icons/fa";
import { navItems, site, socialLinks } from "@/lib/site";

const clock = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Brisbane", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const schedule = [...Array(5).fill([420, 1020, "7 am", "5 pm"]), [480, 720, "8 am", "12 pm"], null] as (readonly [number, number, string, string] | null)[];

function opening(date: Date) {
  const parts = Object.fromEntries(clock.formatToParts(date).map((v) => [v.type, v.value]));
  const day = days.indexOf(parts.weekday);
  const mins = Number(parts.hour) * 60 + Number(parts.minute);
  const today = schedule[day];
  if (today && mins >= today[0] && mins < today[1]) return { open: true, detail: `Closes ${today[3]}` };
  for (let i = 0; i < 8; i++) {
    const index = (day + i) % 7;
    const next = schedule[index];
    if (next && (i > 0 || mins < next[0])) return { open: false, detail: `Opens ${i === 1 ? "tomorrow " : i > 1 ? `${days[index]} ` : ""}${next[2]}` };
  }
  return null;
}

export function AquaHeader() {
  const path = usePathname();
  const [hours, setHours] = useState<ReturnType<typeof opening>>(null);
  useEffect(() => {
    const update = () => setHours(opening(new Date()));
    update();
    const timer = setInterval(update, 30_000);
    return () => clearInterval(timer);
  }, []);
  const items = navItems.filter((i) => !["/about", "/products-innovation", "/contact"].includes(i.href));

  return <header className="aqua-header">
    <div className="aqua-mainbar">
      <Link href="/" className="aqua-logo" aria-label="Mr Sparkle Swimming Pool Services home">
        <span className="aqua-brand-drop" aria-hidden="true" />
        <span className="aqua-wordmark">MR SPARKLE<span className="aqua-brand-wave"/><small>SWIMMING POOL SERVICES</small></span>
      </Link>
      <nav aria-label="Main navigation" className="aqua-nav">
        {items.map(({ href, label }) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</Link>)}
      </nav>
      <Link className="aqua-button aqua-book" href="/contact" aria-current={path === "/contact" ? "page" : undefined}>Book a visit</Link>
    </div>
    <div className="aqua-subbar">
      <a className="aqua-abn" href="https://abr.business.gov.au/ABN/View?id=98417610810" target="_blank" rel="noopener noreferrer" aria-label="View Mr Sparkle on the Australian Business Register">
        <span aria-hidden="true">V</span> ABN {site.abn}
      </a>
      <div className="aqua-utilities">
        <a href={socialLinks[0].href} target="_blank" rel="noopener noreferrer" className="aqua-round" aria-label="Mr Sparkle on Instagram"><FiInstagram aria-hidden="true" /></a>
        <a href={socialLinks[1].href} target="_blank" rel="noopener noreferrer" className="aqua-round" aria-label="Mr Sparkle on Facebook"><FaFacebookF aria-hidden="true" /></a>
        <a href={site.phoneHref} className="aqua-round aqua-phone" aria-label={`Call ${site.phoneDisplay}`}><FiPhone aria-hidden="true" /> <span>{site.phoneDisplay}</span></a>
        <details className="aqua-hours" key={path} data-open={hours?.open === true ? "yes" : hours ? "no" : "unknown"}>
          <summary><i aria-hidden="true"/><strong>{hours ? (hours.open ? "Open now" : "Closed now") : "Business hours"}</strong>{hours && <span>{hours.detail}</span>}<FiChevronDown aria-hidden="true"/></summary>
          <div className="aqua-hours-menu">
            <strong>Business hours</strong><dl><dt>Mon-Fri</dt><dd>7 am-5 pm</dd><dt>Saturday</dt><dd>8 am-12 pm</dd><dt>Sunday</dt><dd>Closed</dd></dl>
            <small>Brisbane time. Public holiday hours may vary.</small>
          </div>
        </details>
      </div>
    </div>
  </header>;
}
