"use client";

import { useEffect, useRef, useState } from "react";

type Line = { id: string; quantity: number };
type Product = { id: string; cents: number };
const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
const fmt = (cents: number) => aud.format(cents / 100);

export function PickupCheckout({ items }: { items: Line[] }) {
  const [prices, setPrices] = useState<Product[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const previous = useRef<{ basket: string; attempt: string } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/shop/availability", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (data.enabled === true && Array.isArray(data.products) && !controller.signal.aborted) {
          setPrices(data.products);
        }
      }).catch(() => { /* Keep the quote option usable if payment is off. */ });
    return () => controller.abort();
  }, []);

  const lookup = new Map(prices.map((p) => [p.id, p.cents]));
  const ready = items.length > 0 && items.every((line) => lookup.has(line.id));
  if (!ready) return null;

  const total = items.reduce((cents, line) => cents + (lookup.get(line.id) ?? 0) * line.quantity, 0);

  async function pay() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      const sorted = [...items].sort((a, b) => a.id.localeCompare(b.id));
      const basket = JSON.stringify({ total, items: sorted });
      if (previous.current?.basket !== basket) previous.current = { basket, attempt: crypto.randomUUID() };
      const response = await fetch("/api/shop/session", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attempt: previous.current.attempt, fulfilment: "pickup", expectedCents: total, items: sorted }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "Couldn't open Stripe Checkout.");
      const checkout = new URL(data.url);
      if (checkout.origin !== "https://checkout.stripe.com" || checkout.username || checkout.password) throw new Error("Couldn't verify the payment page.");
      window.location.assign(checkout.href);
    } catch (err) {
      setError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "Couldn't open Stripe Checkout. Please retry or request a quote.");
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }

  return (
    <div className="mt-5 border-t border-sky-100 pt-5">
      <h3 className="text-lg font-bold text-sky-950">Pay for local pickup</h3>
      <p className="mt-1 text-sm text-slate-700">{fmt(total)} including GST. Wait for collection details before visiting. Need delivery? Use the quote option above.</p>
      <button className="mt-3 rounded-lg bg-sky-800 px-4 py-2.5 font-bold text-white hover:bg-sky-950 disabled:opacity-50" type="button" disabled={busy} onClick={pay}>
        {busy ? "Opening Stripe." : `Pay ${fmt(total)} with Stripe`}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
    </div>
  );
}

export function PickupReceipt() {
  const [status, setStatus] = useState<string | null>(null);
  const [check, setCheck] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "cancelled") {
      setStatus("You left Stripe Checkout before paying. Your trolley is still here.");
      return;
    }
    const id = params.get("order");
    if (params.get("payment") !== "return" || !id) return;
    const controller = new AbortController();
    fetch(`/api/shop/receipt?order=${encodeURIComponent(id)}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Status unavailable");
        const data = await response.json();
        if (controller.signal.aborted) return;
        setStatus(data.status === "paid" && Number.isSafeInteger(data.totalCents)
          ? `Payment confirmed: ${fmt(data.totalCents)}. Please wait for your pickup details before visiting.`
          : data.status === "expired" ? "This checkout expired. No payment was recorded for this order."
          : "We're waiting for payment confirmation. Don't pay again. Check the status shortly or contact us for help.");
      }).catch(() => {
        if (!controller.signal.aborted) setStatus("We couldn't verify payment on this page. If your card was charged, contact us before paying again.");
      });
    return () => controller.abort();
  }, [check]);

  if (!status) return null;
  return <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-950" role="status">
    <p>{status}</p>
    <button className="mt-2 text-sm font-bold underline" type="button" onClick={() => setCheck((previous) => previous + 1)}>Refresh payment status</button>
  </div>;
}
