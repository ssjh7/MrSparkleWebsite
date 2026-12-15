import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prototypes, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Products / Innovation",
  description:
    "The Squirter Blue, The Squirter Yellow, and Little Squirt prototype concepts from Mr Sparkle Swimming Pool Services. Future smart pool automation, currently in prototype development.",
  alternates: {
    canonical: `${site.url}/products-innovation`,
  },
};

const principles = [
  "Designed for modern pool care",
  "Currently in prototype development",
  "Future smart pool automation by Mr Sparkle",
  "More information coming soon",
];

export default function ProductsInnovationPage() {
  const blue = prototypes[0];
  const yellow = prototypes[1];
  const remote = prototypes[2];

  return (
    <div className="aqua-routed aqua-products-innovation">
      <section className="innovation-shell relative overflow-hidden px-5 py-20 text-white sm:px-8 lg:py-28">
        <div className="innovation-grid absolute inset-0 opacity-60" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
        <div className="relative mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-cyan-100 shadow-lg shadow-cyan-950/30 backdrop-blur">
              Products / Innovation
            </p>
            <h1 className="mt-6 max-w-4xl text-5xl font-black leading-tight sm:text-6xl">
              Pool automation reimagined.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-sky-100">
              The Squirter is a future smart pool automation direction from Mr
              Sparkle Swimming Pool Services. These concepts are currently in
              prototype development and are not commercially available.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {principles.map((principle) => (
                <span
                  key={principle}
                  className="rounded-full border border-white/12 bg-white/8 px-4 py-2 text-sm font-bold text-sky-100 backdrop-blur"
                >
                  {principle}
                </span>
              ))}
            </div>
          </div>

          <div className="relative min-h-[520px] overflow-hidden rounded-[2.25rem] border border-white/10 bg-white/8 shadow-2xl shadow-black/30">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_35%,rgba(34,211,238,0.3),transparent_35%),radial-gradient(circle_at_75%_50%,rgba(250,204,21,0.18),transparent_30%)]" />
            <Image
              src={blue.image}
              alt={`${blue.name} prototype render beside the Little Squirt companion concept`}
              fill
              priority
              sizes="(min-width: 1024px) 54vw, 92vw"
              className="product-float object-cover opacity-95"
            />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0)_0%,rgba(2,6,23,0.1)_45%,rgba(2,6,23,0.72)_100%)]" />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-cyan-100">
                Future product development
              </p>
              <h2 className="mt-3 text-3xl font-black">The Squirter Blue</h2>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
                Prototype family
              </p>
              <h2 className="mt-3 max-w-3xl text-4xl font-black text-sky-950">
                A premium look at the future Squirter range.
              </h2>
            </div>
            <p className="max-w-xl leading-7 text-slate-600">
              No technical internals, CAD details, manufacturing information,
              pricing, or release claims are published. This page is a curated
              preview only.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {[blue, yellow].map((product, index) => (
              <article
                key={product.name}
                className="group overflow-hidden rounded-[2rem] border border-sky-100 bg-slate-950 text-white shadow-2xl shadow-sky-950/10"
              >
                <div className="relative min-h-[440px] overflow-hidden">
                  <div
                    className={[
                      "absolute inset-0 opacity-80 blur-3xl transition duration-700 group-hover:opacity-100",
                      index === 0
                        ? "bg-[radial-gradient(circle_at_50%_42%,rgba(56,189,248,0.55),transparent_42%)]"
                        : "bg-[radial-gradient(circle_at_50%_42%,rgba(250,204,21,0.42),transparent_42%)]",
                    ].join(" ")}
                  />
                  <Image
                    src={product.image}
                    alt={`${product.name} prototype render`}
                    fill
                    sizes="(min-width: 1024px) 48vw, 92vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.02)_0%,rgba(2,6,23,0.05)_42%,rgba(2,6,23,0.82)_100%)]" />
                  <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-white/12 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-white backdrop-blur">
                    {product.status}
                  </div>
                </div>
                <div className="p-7 sm:p-8">
                  <p
                    className={[
                      "text-sm font-black uppercase tracking-[0.22em]",
                      index === 0 ? "text-cyan-200" : "text-yellow-200",
                    ].join(" ")}
                  >
                    {product.shortName}
                  </p>
                  <h3 className="mt-3 text-3xl font-black">{product.name}</h3>
                  <p className="mt-4 leading-7 text-sky-100">
                    {product.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-[2rem] border border-sky-100 bg-white p-6 shadow-xl shadow-sky-950/5 lg:grid-cols-[0.68fr_1fr] lg:items-center lg:p-10">
          <div className="relative mx-auto min-h-[430px] w-full max-w-md overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_50%_38%,rgba(34,211,238,0.32),transparent_48%),linear-gradient(145deg,#020617,#082f49)] shadow-2xl shadow-sky-950/15">
            <Image
              src={remote.image}
              alt="Little Squirt future companion concept render"
              fill
              sizes="(min-width: 1024px) 32vw, 86vw"
              className="object-contain p-8 product-float"
            />
          </div>
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Companion concept
            </p>
            <h2 className="mt-3 text-4xl font-black text-sky-950">
              The Little Squirt remote.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              A compact future companion concept for the Squirter family,
              designed to feel simple, modern, and pool-side ready. More
              information coming soon.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {["Prototype preview only", "No pricing published", "No release date claimed", "No technical internals shown"].map(
                (item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-sky-100 bg-slate-50 p-4 text-sm font-black text-sky-950"
                  >
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-[2rem] bg-sky-950 p-8 text-white shadow-2xl shadow-sky-950/20 lg:grid-cols-[1fr_auto] lg:items-center lg:p-12">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">
              Clear prototype disclosure
            </p>
            <h2 className="mt-3 text-4xl font-black">
              Exciting, visible, and intentionally limited.
            </h2>
            <p className="mt-4 max-w-3xl leading-7 text-sky-100">
              The Squirter Blue, The Squirter Yellow, and Little Squirt are
              shown as upcoming prototype and future product development
              concepts by Mr Sparkle Swimming Pool Services. They are not being
              advertised as commercially available products.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-cyan-300 px-7 py-4 text-center text-sm font-black text-sky-950 transition hover:-translate-y-1 hover:bg-cyan-200"
          >
            Ask about updates
          </Link>
        </div>
      </section>
    </div>
  );
}
