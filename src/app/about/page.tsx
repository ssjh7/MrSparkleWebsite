import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Learn about Mr Sparkle Swimming Pool Services, owned by Shannon Stevens and serving Brisbane, Logan, Ipswich, Redlands, and Gold Coast surrounds.",
  alternates: {
    canonical: `${site.url}/about`,
  },
};

export default function AboutPage() {
  return (
    <div className="aqua-routed aqua-about">
      <section className="bg-[linear-gradient(180deg,#ecfeff,#ffffff)] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              About
            </p>
            <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight text-sky-950">
              Local Brisbane pool service with a premium finish.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
              {site.name} is owned by {site.owner}, supporting pool owners with
              cleaning, maintenance, equipment installs, repairs, inspections,
              handovers, and troubleshooting.
            </p>
          </div>
          <div className="rounded-3xl border border-dashed border-sky-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Photo placeholder
            </p>
            <div className="mt-5 h-64 rounded-3xl bg-[linear-gradient(135deg,#e2e8f0,#67e8f9,#ffffff)]" />
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-3">
          {[
            ["Local", "Based in Brisbane, servicing nearby regions without publishing a residential address."],
            ["Practical", "Focused on clear advice, tidy work, and pool care that makes ownership easier."],
            ["Forward-looking", "Exploring future Squirter prototype concepts while continuing hands-on service work."],
          ].map(([title, copy]) => (
            <article
              key={title}
              className="rounded-3xl border border-sky-100 bg-white p-7 shadow-sm"
            >
              <h2 className="text-2xl font-black text-sky-950">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl bg-sky-950 p-8 text-white lg:p-12">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">
            Business details
          </p>
          <div className="mt-6 grid gap-4 text-lg font-bold sm:grid-cols-2 lg:grid-cols-4">
            <span>{site.owner}</span>
            <span>ABN {site.abn}</span>
            <span>{site.location}</span>
            <span>{site.domain}</span>
          </div>
          <p className="mt-6 text-sky-100">
            Residential address intentionally not displayed.
          </p>
          <Link
            href="/contact"
            className="mt-8 inline-flex rounded-full bg-cyan-300 px-7 py-4 text-sm font-black text-sky-950 transition hover:-translate-y-1 hover:bg-cyan-200"
          >
            Contact Shannon
          </Link>
        </div>
      </section>
    </div>
  );
}
