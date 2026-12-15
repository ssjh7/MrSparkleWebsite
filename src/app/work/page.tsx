import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Our work", description: "See pools and equipment work from Mr Sparkle's real jobs in south-east Queensland.", alternates: { canonical: `${site.url}/work` } };

const projects = [["renovation", "Pool renovations"], ["recovery", "Pool recovery"], ["installation", "Equipment installation"]];

export default function OurWork() {
  return <div className="aqua-page aqua-inner">
    <section className="aqua-page-title"><h1>Real pools. Real work.</h1><p>Photos from Mr Sparkle pool jobs.</p></section>
    <div className="aqua-work-grid">
      {projects.map(([file, label]) => <figure key={file} className="aqua-work-card"><div><Image src={`/aqua/${file}.jpg`} fill sizes="(max-width: 760px) 100vw, 33vw" alt={`${label} from a Mr Sparkle job`}/></div><figcaption>{label}</figcaption></figure>)}
    </div>
    <div className="aqua-block-heading aqua-map-enquiry"><div><h2>Want help with your pool?</h2><p>Tell Shannon what you'd like done.</p></div><Link href="/contact" className="aqua-button">Request a visit</Link></div>
  </div>;
}
