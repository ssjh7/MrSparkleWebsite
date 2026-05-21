import type { Metadata } from "next";
import Link from "next/link";
import { prototypes, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Products / Innovation",
  description:
    "Upcoming Squirter prototype concepts and future product development by Mr Sparkle Swimming Pool Services. Not currently for sale.",
  alternates: {
    canonical: `${site.url}/products-innovation`,
  },
};

export default function ProductsInnovationPage() {
  return (
    <>
      <section className="bg-[linear-gradient(180deg,#f8fdff,#ffffff)] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
            Products / Innovation
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight text-sky-950">
            Future Squirter prototype concepts from Mr Sparkle.
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
            These concepts are upcoming prototypes and future product
            development by {site.name}. They are not currently for sale, and no
            purchase availability is being claimed on this website.
          </p>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-3">
          {prototypes.map((prototype, index) => (
            <article
              key={prototype.name}
              className="chrome-panel rounded-3xl border border-white p-6"
            >
              <div
                className={[
                  "mb-6 flex h-56 items-end rounded-3xl border border-white p-5 shadow-inner",
                  index === 0
                    ? "bg-[linear-gradient(135deg,#0284c7,#67e8f9,#f8fafc)]"
                    : "",
                  index === 1
                    ? "bg-[linear-gradient(135deg,#facc15,#67e8f9,#f8fafc)]"
                    : "",
                  index === 2
                    ? "bg-[linear-gradient(135deg,#cbd5e1,#22d3ee,#ffffff)]"
                    : "",
                ].join(" ")}
              >
                <span className="rounded-full bg-white/90 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-sky-900">
                  Product render placeholder
                </span>
              </div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-700">
                Upcoming prototype
              </p>
              <h2 className="mt-3 text-2xl font-black text-sky-950">
                {prototype.name}
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                {prototype.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 px-5 py-14 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 rounded-3xl border border-sky-100 bg-white p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <h2 className="text-3xl font-black text-sky-950">
              Clear prototype disclosure
            </h2>
            <p className="mt-4 max-w-3xl leading-7 text-slate-600">
              The Squirter Blue, The Squirter Yellow, and The Squirter Mini /
              Little Squirt remote are shown as future development concepts
              only. Replace these placeholders with approved product renders and
              updated claims only when the products are ready.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-sky-950 px-7 py-4 text-center text-sm font-black text-white transition hover:-translate-y-1 hover:bg-sky-800"
          >
            Ask about innovation
          </Link>
        </div>
      </section>
    </>
  );
}
