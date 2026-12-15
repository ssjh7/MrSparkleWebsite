import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { services, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pool Services",
  description:
    "Pool cleaning, maintenance, green pool recovery, equipment installs, repairs, inspections, handovers, and troubleshooting by Mr Sparkle in Brisbane.",
  alternates: {
    canonical: `${site.url}/services`,
  },
};

const serviceDetails = [
  {
    title: "Pool cleaning",
    copy: "Routine skimming, brushing, vacuuming, waterline attention, and clear presentation for family-ready pools.",
  },
  {
    title: "Regular maintenance",
    copy: "Reliable upkeep for water balance, visual checks, and the recurring care that keeps pool ownership simpler.",
  },
  {
    title: "Green pool recovery",
    copy: "A focused recovery process for algae-affected pools, with clear next steps to restore water quality.",
  },
  {
    title: "Pump installs",
    copy: "Pump replacement and installation support with practical advice around sizing, setup, and operation.",
  },
  {
    title: "Filter installs",
    copy: "Filter install help for better circulation, easier maintenance, and cleaner day-to-day performance.",
  },
  {
    title: "Chlorinator installs",
    copy: "Chlorinator installation and setup support so sanitisation equipment is ready to do its job.",
  },
  {
    title: "Equipment repairs",
    copy: "Practical fault-finding and repair support for common pool equipment issues.",
  },
  {
    title: "Pool inspections",
    copy: "Inspection support for buyers, owners, tenants, and anyone who needs a clearer picture of a pool system.",
  },
  {
    title: "Pool handovers",
    copy: "New home, rental, or ownership handovers that explain how the pool and equipment work.",
  },
  {
    title: "Troubleshooting",
    copy: "Help with cloudy water, equipment noise, poor circulation, leaks, odd readings, and mystery pool problems.",
  },
];

export default function ServicesPage() {
  return (
    <div className="aqua-routed aqua-services">
      <section className="bg-[linear-gradient(180deg,#ecfeff,#ffffff)] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.95fr_0.75fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Services
            </p>
            <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight text-sky-950">
              Pool care, recovery, inspections, and equipment support.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
              Mr Sparkle supports pool owners across{" "}
              {site.serviceAreas.join(", ")} with practical service, clear
              communication, and no published residential address.
            </p>
          </div>
          <div className="relative asset-shine overflow-hidden rounded-[2rem] border border-white bg-sky-950 shadow-2xl shadow-sky-950/15">
            <Image
              src="/brand/mr-sparkle-promo-services.webp"
              alt="Mr Sparkle swimming pool services promotional graphic"
              width={1080}
              height={1080}
              priority
              sizes="(min-width: 1024px) 38vw, 92vw"
              className="h-auto w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {serviceDetails.map((service) => (
            <article
              key={service.title}
              className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-xl hover:shadow-sky-950/10"
            >
              <div className="mb-5 h-2 w-16 rounded-full bg-cyan-300" />
              <h2 className="text-xl font-black text-sky-950">
                {service.title}
              </h2>
              <p className="mt-3 leading-7 text-slate-600">{service.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="aqua-dark-panel bg-sky-950 px-5 py-14 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.95fr_0.45fr] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">
              Service areas
            </p>
            <p className="mt-3 text-2xl font-black">
              {site.serviceAreas.join(" / ")}
            </p>
          </div>
          <div className="grid gap-4">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-2">
              <Image
                src="/brand/mr-sparkle-promo-pool.webp"
                alt="Clean pool promotional graphic by Mr Sparkle"
                width={1080}
                height={1080}
                sizes="(min-width: 1024px) 24vw, 92vw"
                className="aspect-[4/3] rounded-2xl object-cover"
              />
            </div>
            <Link
              href="/contact"
              className="rounded-full bg-cyan-300 px-7 py-4 text-center text-sm font-black text-sky-950 transition hover:-translate-y-1 hover:bg-cyan-200"
            >
              Request a booking
            </Link>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border border-dashed border-sky-200 bg-slate-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
            Full service list
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {services.map((service) => (
              <span
                key={service}
                className="rounded-full border border-sky-100 bg-white px-4 py-2 text-sm font-bold text-slate-700"
              >
                {service}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
