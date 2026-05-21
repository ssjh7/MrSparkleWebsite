import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { prototypes, services, site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f8fdff_0%,#e9f8ff_54%,#ffffff_100%)]">
        <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(90deg,rgba(14,165,233,0.12),rgba(34,211,238,0.2),rgba(255,255,255,0))]" />
        <div className="mx-auto grid min-h-[calc(100svh-76px)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative z-10">
            <BrandLogo
              className="mb-7 h-28 w-44 rounded-[1.4rem] bg-white/95 shadow-xl shadow-cyan-200/40"
              sizes="176px"
              priority
            />
            <p className="mb-5 inline-flex rounded-full border border-cyan-200 bg-white/80 px-4 py-2 text-xs font-black uppercase tracking-[0.22em] text-sky-800 shadow-sm">
              Brisbane pool care by Shannon Stevens
            </p>
            <h1 className="max-w-4xl text-5xl font-black leading-[0.98] text-sky-950 sm:text-6xl lg:text-7xl">
              Premium pool service with a sharper sparkle.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              {site.name} delivers clean, reliable pool servicing, equipment
              support, inspections, green pool recovery, and troubleshooting
              across {site.serviceAreas.join(", ")}.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={site.phoneHref}
                className="rounded-full bg-sky-950 px-7 py-4 text-center text-sm font-black text-white shadow-xl shadow-sky-950/20 transition hover:-translate-y-1 hover:bg-sky-800"
              >
                Call {site.phoneDisplay}
              </a>
              <Link
                href="/contact"
                className="rounded-full border border-sky-200 bg-white px-7 py-4 text-center text-sm font-black text-sky-900 shadow-sm transition hover:-translate-y-1 hover:border-cyan-300 hover:bg-cyan-50"
              >
                Book an enquiry
              </Link>
              <a
                href={site.emailHref}
                className="rounded-full border border-transparent px-7 py-4 text-center text-sm font-black text-sky-900 transition hover:bg-white"
              >
                Email Mr Sparkle
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="water-glow float-slow min-h-[520px] rounded-[2rem] border border-white p-4 shadow-2xl shadow-sky-950/15 sm:p-5">
              <div className="relative asset-shine flex h-full min-h-[480px] overflow-hidden rounded-[1.5rem] border border-white/80 bg-sky-950 shadow-inner">
                <Image
                  src="/brand/mr-sparkle-promo-pool.webp"
                  alt="Mr Sparkle pool service promotional graphic with clean swimming pool"
                  fill
                  priority
                  sizes="(min-width: 1024px) 45vw, 92vw"
                  className="object-cover transition duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.04)_0%,rgba(3,105,161,0.08)_46%,rgba(8,47,73,0.5)_100%)]" />
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-3 sm:left-6 sm:right-6 sm:top-6">
                  <BrandLogo
                    className="h-20 w-28 rounded-2xl shadow-xl shadow-sky-950/20"
                    sizes="112px"
                  />
                  <span className="rounded-full border border-white/35 bg-white/85 px-4 py-2 text-xs font-black text-sky-950 shadow-lg backdrop-blur">
                    Brisbane pool service
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 rounded-3xl border border-white/25 bg-white/82 p-4 shadow-2xl shadow-sky-950/20 backdrop-blur-md sm:bottom-6 sm:left-6 sm:right-6 sm:p-5">
                  <div className="grid grid-cols-3 gap-3">
                    {["Clean", "Balanced", "Ready"].map((label) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-cyan-100 bg-white/80 p-4 text-center text-sm font-black text-sky-950 shadow-sm"
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-start">
            <div className="grid gap-6">
              <div>
                <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
                  Services
                </p>
                <h2 className="mt-3 text-4xl font-black text-sky-950">
                  Everyday service, urgent recoveries, and equipment support.
                </h2>
              </div>
              <div className="relative asset-shine overflow-hidden rounded-3xl border border-sky-100 bg-sky-950 shadow-xl shadow-sky-950/10">
                <Image
                  src="/brand/mr-sparkle-promo-services-card.webp"
                  alt="Mr Sparkle promotional graphic showing pool cleaning and maintenance services"
                  width={640}
                  height={640}
                  sizes="(min-width: 1024px) 32vw, 92vw"
                  className="h-auto w-full object-cover opacity-95 transition duration-700 hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-950/85 to-transparent p-5">
                  <p className="text-sm font-black uppercase tracking-[0.18em] text-cyan-100">
                    Local Queensland pool care
                  </p>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
                What Mr Sparkle handles
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {services.slice(0, 9).map((service) => (
                  <Link
                    href="/services"
                    key={service}
                    className="rounded-2xl border border-sky-100 bg-slate-50 p-5 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:bg-white hover:text-sky-900 hover:shadow-lg hover:shadow-cyan-100"
                  >
                    {service}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
          <div className="chrome-panel rounded-3xl border border-white p-8 lg:col-span-2">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Upcoming innovation
            </p>
            <h2 className="mt-3 text-4xl font-black text-sky-950">
              Squirter prototype concepts in development.
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-slate-600">
              Mr Sparkle is exploring future product ideas under The Squirter
              range. These are upcoming prototypes and future product
              development concepts, not products currently for sale.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {prototypes.map((prototype) => (
                <div
                  key={prototype.name}
                  className="rounded-2xl border border-white bg-white/75 p-5 shadow-sm"
                >
                  <div className="mb-4 h-24 rounded-2xl bg-[linear-gradient(135deg,#e2e8f0,#67e8f9,#ffffff)]" />
                  <h3 className="font-black text-sky-950">{prototype.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Upcoming prototype.
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-3xl border border-dashed border-sky-200 bg-white p-8">
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Reviews
            </p>
            <h2 className="mt-3 text-3xl font-black text-sky-950">
              Google reviews placeholder
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              Add real Google Business Profile reviews or a review widget here
              after launch assets are ready.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-[2rem] bg-sky-950 p-8 text-white shadow-2xl shadow-sky-950/20 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">
              Ready for a clearer pool?
            </p>
            <h2 className="mt-3 text-4xl font-black">
              Book pool service or ask Shannon a question.
            </h2>
            <p className="mt-4 max-w-2xl text-sky-100">
              Front-end booking is ready now, with form delivery options
              documented for Formspree, Resend, EmailJS, Netlify Forms, or a
              Vercel serverless function.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
            <Link
              href="/contact"
              className="rounded-full bg-cyan-300 px-7 py-4 text-center text-sm font-black text-sky-950 transition hover:-translate-y-1 hover:bg-cyan-200"
            >
              Contact / Booking
            </Link>
            <a
              href={site.phoneHref}
              className="rounded-full border border-white/30 px-7 py-4 text-center text-sm font-black text-white transition hover:-translate-y-1 hover:bg-white/10"
            >
              Click to call
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
