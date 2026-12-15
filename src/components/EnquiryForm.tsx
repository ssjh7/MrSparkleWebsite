"use client";
import { useEffect, useState, type FormEvent } from "react";
import { services, site } from "@/lib/site";

export function EnquiryForm() {
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => { setReady(true); }, []);

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (name: string) => String(data.get(name) ?? "").trim();
    const kind = get("service");
    const service = services.includes(kind) ? kind : "General pool enquiry";
    const body = [
      "Hi Mr Sparkle,",
      "",
      "I'd like to enquire about a pool service or quote.",
      "",
      "Name: " + get("name"),
      "Phone: " + get("phone"),
      "Suburb: " + get("suburb"),
      "Service: " + service,
      get("preferredDate") ? "Preferred date: " + get("preferredDate") : null,
      "",
      get("message") || null,
    ].filter((line) => line !== null).join("\r\n");
    setNotice("Your request has not been sent yet. Send the draft in your email app, or contact us directly if it didn’t open.");
    window.location.href = site.emailHref + "?subject=" + encodeURIComponent(
      "Pool enquiry - " + service
    ) + "&body=" + encodeURIComponent(body);
  }

  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-sky-600 focus:outline-2 focus:outline-offset-2 focus:outline-sky-600";
  const label = "grid gap-2 text-sm font-bold text-slate-700";
  return (
    <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-lg sm:p-8" aria-labelledby="enquiryDraftTitle">
      <h2 id="enquiryDraftTitle" className="text-2xl font-black text-sky-950">Prepare a service enquiry</h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        This opens a draft in your email app. Press Send there to contact Shannon. It doesn’t reserve a time or take a payment.
      </p>
      {!ready ? (
        <p className="mt-5 text-sm text-slate-700">You can <a className="font-bold underline" href={site.emailHref}>email us directly</a> or <a className="font-bold underline" href={site.phoneHref}>call {site.phoneDisplay}</a>.</p>
      ) : (
        <form className="mt-5" method="post" onSubmit={openDraft}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>Name<input name="name" autoComplete="name" maxLength={80} required className={field} /></label>
            <label className={label}>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={32} required className={field} /></label>
            <label className={label}>Suburb<input name="suburb" maxLength={80} required className={field} /></label>
            <label className={label}>Service<select name="service" className={field} defaultValue=""><option value="">General pool enquiry</option>{services.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className={label}>Preferred date (optional)<input name="preferredDate" type="date" className={field} /></label>
            <label className={label + " sm:col-span-2"}>Anything we should know? (optional)<textarea name="message" rows={4} maxLength={700} className={field} /></label>
          </div>
          <p className="mt-4 text-sm text-slate-600">Only include information needed for your enquiry. Please don’t include payment details.</p>
          <button type="submit" className="mt-4 w-full rounded-full bg-sky-950 px-5 py-3 font-bold text-white hover:bg-sky-800">
            Open email draft
          </button>
          <p className="mt-3 text-sm leading-6 text-slate-700" role="status">{notice}</p>
        </form>
      )}
    </section>
  );
}
