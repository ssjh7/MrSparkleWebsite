import type { Metadata } from "next";
import { SocialLinks } from "@/components/SocialLinks";
import { site } from "@/lib/site";
import { EnquiryForm } from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact / Booking",
  description:
    "Book or enquire with Mr Sparkle Swimming Pool Services for pool cleaning, maintenance, equipment installs, inspections, and troubleshooting in Brisbane.",
  alternates: {
    canonical: `${site.url}/contact`,
  },
};

export default function ContactPage() {
  return (
    <div className="aqua-routed aqua-contact">
      <section className="bg-[linear-gradient(180deg,#f8fdff,#ffffff)] px-5 py-16 sm:px-8 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.22em] text-cyan-700">
              Contact / Booking
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight text-sky-950">
              Send a pool service enquiry.
            </h1>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Call or email Shannon to request a pool visit, equipment quote or advice. A preferred date is a request, not a confirmed booking.
            </p>
            <div className="mt-8 grid gap-3">
              <a
                href={site.phoneHref}
                className="rounded-full bg-sky-950 px-7 py-4 text-center text-sm font-black text-white transition hover:-translate-y-1 hover:bg-sky-800"
              >
                Click to call {site.phoneDisplay}
              </a>
              <a
                href={site.emailHref}
                className="rounded-full border border-sky-200 bg-white px-7 py-4 text-center text-sm font-black text-sky-900 transition hover:-translate-y-1 hover:bg-cyan-50"
              >
                Click to email {site.email}
              </a>
            </div>
            <div className="mt-8 rounded-3xl border border-sky-100 bg-white/80 p-5 shadow-sm">
              <p className="mb-4 text-sm font-black uppercase tracking-[0.18em] text-cyan-700">
                Social
              </p>
              <SocialLinks />
            </div>
          </div>

          <EnquiryForm />
        </div>
      </section>
    </div>
  );
}
