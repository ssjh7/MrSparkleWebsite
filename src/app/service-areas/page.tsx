import type { Metadata } from "next";
import Link from "next/link";
import { AreaFrame } from "@/components/AreaFrame";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Service areas", description: "Check Mr Sparkle's Brisbane, Logan and Gold Coast pool service zones and indicative visit rates.", alternates: { canonical: `${site.url}/service-areas` } };

export default function ServiceAreas() {
  return <div className="aqua-page aqua-inner">
    <section className="aqua-page-title">
      <div className="aqua-kicker">Brisbane, Logan &amp; Gold Coast</div>
      <h1>Service areas</h1><p>Check your zone and see the indicative visit rate, including GST.</p>
    </section>
    <AreaFrame />
    <div className="aqua-block-heading aqua-map-enquiry"><div><h2>Need a visit or a quote?</h2><p>Tell us your suburb and what your pool needs.</p></div><Link className="aqua-button" href="/contact">Request a visit</Link></div>
  </div>;
}
