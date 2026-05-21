import Link from "next/link";
import { prototypes, services, site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f8fdff_0%,#e9f8ff_54%,#ffffff_100%)]">
        <div className="absolute inset-x-0 top-0 h-40 bg-[linear-gradient(90deg,rgba(14,165,233,0.12),rgba(34,211,238,0.2),rgba(255,255,255,0))]" />
        <div className="mx-auto grid min-h-[calc(100svh-76px)] max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div className="relative z-10">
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
            <div className="water-glow float-slow min-h-[480px] rounded-[2rem] border border-white p-5 shadow-2xl shadow-sky-950/15">
              <div className="flex h-full min-h-[440px] flex-col justify-between rounded-[1.5rem] border border-white/80 bg-white/45 p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-sky-800">
                    Logo placeholder
                  </span>
                  <span className="rounded-full bg-sky-950 px-4 py-2 text-xs font-black text-white">
                    Fast local response
                  </span>
                </div>
                <div className="grid gap-4">
                  <div className="rounded-3xl border border-white/80 bg-white/55 p-5 shadow-lg shadow-sky-950/10">
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                      Pool photo placeholder
                    </p>
                    <div className="mt-5 h-40 rounded-2xl bg-[linear-gradient(135deg,#0ea5e9,#22d3ee_45%,#f8fafc)] shadow-inner" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {["Clean", "Balanced", "Ready"].map((label) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/90 bg-white/70 p-4 text-center text-sm font-black text-sky-950"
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
          <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
                Services
              </p>
              <h2 className="mt-3 text-4xl font-black text-sky-950">
                Everyday service, urgent recoveries, and equipment support.
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 9).map((service) => (
                <Link
                  href="/services"
                  key={service}
                  className="rounded-2xl border border-sky-100 bg-slate-50 p-5 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:bg-white hover:text-sky-900 hover:shadow-lg"
                >
                  {service}
                </Link>
              ))}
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
