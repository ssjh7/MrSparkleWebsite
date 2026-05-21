import type { Metadata } from "next";
import { SocialLinks } from "@/components/SocialLinks";
import { services, site } from "@/lib/site";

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
    <>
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
              Use the form for booking details, or contact Mr Sparkle directly.
              This front-end form is ready to connect to your preferred delivery
              service later without hard-coded secret keys.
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

          <form className="rounded-3xl border border-sky-100 bg-white p-6 shadow-2xl shadow-sky-950/10 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Name
                <input
                  name="name"
                  required
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                  autoComplete="name"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Phone
                <input
                  name="phone"
                  required
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                  autoComplete="tel"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Email
                <input
                  name="email"
                  type="email"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                  autoComplete="email"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Suburb
                <input
                  name="suburb"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                  autoComplete="address-level2"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Service type
                <select
                  name="serviceType"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select a service
                  </option>
                  {services.map((service) => (
                    <option key={service} value={service}>
                      {service}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700">
                Preferred date
                <input
                  name="preferredDate"
                  type="date"
                  className="rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-slate-700 sm:col-span-2">
                Message
                <textarea
                  name="message"
                  rows={6}
                  className="resize-none rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-cyan-300 focus:ring-4 focus:ring-cyan-100"
                />
              </label>
            </div>
            <button
              type="button"
              className="mt-6 w-full rounded-full bg-cyan-300 px-7 py-4 text-sm font-black text-sky-950 transition hover:-translate-y-1 hover:bg-cyan-200"
            >
              Front-end enquiry form ready
            </button>
            <p className="mt-4 text-sm leading-6 text-slate-500">
              Connect this form later using Formspree, Resend, EmailJS, Netlify
              Forms, or a Vercel serverless function. Keep all secret API keys
              in environment variables, never in this component.
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
