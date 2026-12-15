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
              <Link href="/pool-shop" className="rounded-full border border-sky-200 bg-white px-7 py-4 text-center text-sm font-black text-sky-900 shadow-sm transition hover:-translate-y-1 hover:border-cyan-300 hover:bg-cyan-50">Browse the pool shop</Link>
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

      <section id="meet-shannon" className="bg-cyan-50/70 px-5 py-12 sm:px-8 lg:py-16">
        <div className="mx-auto grid max-w-5xl gap-7 rounded-3xl border border-cyan-100 bg-white p-5 shadow-sm sm:grid-cols-[minmax(165px,240px)_1fr] sm:p-7 lg:items-center lg:gap-12">
          <figure className="mx-auto w-full max-w-[260px]">
            <Image src="/meet-shannon.jpg" alt="Shannon Stevens in his Mr Sparkle polo beside a blue pool on a job" width={640} height={800} sizes="260px" className="h-auto w-full rounded-2xl" />
            <figcaption className="mt-2 text-xs text-slate-600">AI-assisted crop of a real job photo.</figcaption>
          </figure>
          <div>
            <h2 className="text-3xl font-black tracking-tight text-sky-950 sm:text-4xl">Meet Shannon</h2>
            <p className="mt-2 text-sm font-bold text-sky-800">Owner and pool technician, Mr Sparkle</p>
            <p className="mt-4 max-w-[50ch] leading-7 text-slate-700">Whether you need a regular service, a new pump or help bringing an older pool back to life, I can help you work out what’s worth doing.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/contact" className="rounded-full bg-sky-950 px-5 py-3 text-sm font-bold text-white hover:bg-sky-800">Request a pool visit</Link>
              <Link href="/your-pool" className="rounded-full border border-sky-200 px-5 py-3 text-sm font-bold text-sky-950 hover:bg-cyan-50">Calculate pool volume</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="innovation-shell relative overflow-hidden px-5 py-20 text-white sm:px-8 lg:py-28">
        <div className="innovation-grid absolute inset-0 opacity-60" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-cyan-100 shadow-lg shadow-cyan-950/30 backdrop-blur">
              Smart Pool Innovation
            </p>
            <h2 className="mt-6 text-5xl font-black leading-tight sm:text-6xl">
              Future smart pool automation by Mr Sparkle.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-sky-100">
              Introducing The Squirter prototype family: a future-facing product
              direction for modern pool care, currently in prototype
              development and not commercially available.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-[1fr_1fr]">
            {prototypes.slice(0, 2).map((prototype, index) => (
              <Link
                href="/products-innovation"
                key={prototype.name}
                className="group relative min-h-[460px] overflow-hidden rounded-[2rem] border border-white/10 bg-white/8 shadow-2xl shadow-black/30 transition duration-500 hover:-translate-y-2 hover:border-cyan-200/40 hover:shadow-cyan-400/20"
              >
                <div
                  className={[
                    "absolute inset-0 opacity-75 blur-3xl transition duration-700 group-hover:opacity-100",
                    index === 0
                      ? "bg-[radial-gradient(circle_at_50%_35%,rgba(56,189,248,0.55),transparent_42%)]"
                      : "bg-[radial-gradient(circle_at_50%_35%,rgba(250,204,21,0.45),transparent_42%)]",
                  ].join(" ")}
                />
                <Image
                  src={prototype.cardImage}
                  alt={`${prototype.name} prototype render`}
                  fill
                  sizes="(min-width: 1024px) 48vw, 92vw"
                  className="object-cover opacity-90 transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.1)_0%,rgba(2,6,23,0.08)_40%,rgba(2,6,23,0.88)_100%)]" />
                <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
                  <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                    {prototype.status}
                  </p>
                  <h3 className="mt-3 text-3xl font-black">
                    {prototype.name}
                  </h3>
                  <p className="mt-3 max-w-xl leading-7 text-sky-100">
                    Designed for modern pool care. More information coming soon.
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-[2rem] border border-white/10 bg-white/8 p-6 backdrop-blur-md sm:flex-row">
            <p className="max-w-3xl text-sm leading-7 text-sky-100">
              The Squirter Blue, The Squirter Yellow, and Little Squirt are
              shown as future product development concepts. No pricing,
              availability, technical internals, or manufacturing details are
              published here.
            </p>
            <Link
              href="/products-innovation"
              className="shrink-0 rounded-full bg-cyan-300 px-7 py-4 text-sm font-black text-sky-950 shadow-xl shadow-cyan-950/20 transition hover:-translate-y-1 hover:bg-cyan-200"
            >
              Learn More
            </Link>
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
              Get in touch for availability, pool service or an equipment quote. Shannon will confirm the next steps with you.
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
