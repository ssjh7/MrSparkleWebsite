"use client";

import { useEffect, useMemo, useState } from "react";
import { FiArrowUpRight, FiSearch, FiShoppingCart } from "react-icons/fi";
import { site } from "@/lib/site";

type SupplierLink = [path: string, kind: "search" | "listing" | "related" | "range" | "info"];
type Item = [id: string, sku: string, name: string, category: string, brand: string,
  retailer: SupplierLink, supplier: SupplierLink | null, rrp?: [cents: number, month: string]];
type Catalogue = { categories: [string, string][]; items: Item[] };
type Basket = Record<string, number>;

const key = "mr-sparkle-quote-trolley-v1";
const perPage = 18;
const limit = 12;
const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
const panel = "rounded-2xl border border-sky-100 bg-white p-5 shadow-sm shadow-sky-950/5";
const input = "w-full rounded-lg border border-sky-200 bg-white px-3 py-2.5 text-sky-950 focus:border-sky-700 focus:outline-2 focus:outline-sky-600";
const button = "rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-950 hover:bg-sky-100 disabled:opacity-40";

function displayMonth(month: string) {
  const [year, value] = month.split("-").map(Number);
  return new Intl.DateTimeFormat("en-AU", { month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, value - 1, 1)));
}

export function PoolShop() {
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [basket, setBasket] = useState<Basket>({});
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/pool-shop-data.json", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Catalogue unavailable");
        return response.json() as Promise<Catalogue>;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setCatalogue(data);
        const requestedCategory = new URLSearchParams(window.location.search).get("category");
        if (requestedCategory && data.categories.some(([id]) => id === requestedCategory)) setCategory(requestedCategory);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);

  const lookup = useMemo(() => new Map(catalogue?.items.map((item) => [item[0], item]) ?? []), [catalogue]);
  useEffect(() => {
    if (!lookup.size) return;
    try {
      const stored = JSON.parse(window.localStorage.getItem(key) ?? "{}") as Basket;
      const clean = Object.entries(stored).filter(([id, qty]) => lookup.has(id) && Number.isInteger(qty) && qty >= 1 && qty <= 20).slice(0, limit);
      setBasket(Object.fromEntries(clean));
    } catch { /* Optional storage can be unavailable. */ }
  }, [lookup]);

  const categoryNames = new Map(catalogue?.categories ?? []);
  const filtered = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return catalogue?.items.filter((row) => {
      if (category && row[3] !== category) return false;
      const haystack = `${row[1]} ${row[2]} ${row[4]}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    }) ?? [];
  }, [catalogue, category, q]);
  const rows = filtered.slice(0, page * perPage);
  const items = Object.entries(basket).flatMap(([id, qty]) => {
    const item = lookup.get(id);
    return item ? [{ item, qty }] : [];
  });
  const itemCount = items.reduce((n, row) => n + row.qty, 0);
  const emailBody = ["Hi Shannon,", "", "Please quote these pool items:",
    ...items.map(({ item, qty }) => `${qty} × ${item[2].slice(0, 58)} [${item[1]}]`),
    "", "Pickup or delivery:", "Suburb and postcode:", "Installation needed:", "", "Thanks,"].join("\r\n");
  const email = `${site.emailHref}?subject=${encodeURIComponent("Pool shop quote enquiry")}&body=${encodeURIComponent(emailBody)}`;

  function changeQuantity(id: string, quantity: number, added = false) {
    if (!basket[id] && quantity > 0 && items.length >= limit) {
      setNotice(`This trolley holds up to ${limit} different products. Send this quote request or remove an item before adding more.`);
      return;
    }
    const update = { ...basket };
    if (quantity > 0) update[id] = Math.min(20, quantity);
    else delete update[id];
    setBasket(update);
    try { window.localStorage.setItem(key, JSON.stringify(update)); window.dispatchEvent(new Event("sparkle-quote-change")); } catch { /* Keep the current trolley usable. */ }
    setNotice(added ? `${lookup.get(id)?.[2] ?? "Item"} added to your quote trolley.` : "Quote trolley updated.");
  }

  return (
    <div className="mx-auto max-w-7xl pt-1 pb-6">
      <div className={`${panel} aqua-shop-controls flex flex-wrap items-end gap-4`}>
        <label className="min-w-[min(100%,15rem)] flex-1 space-y-1.5 text-sm font-bold text-sky-950">
          <span className="flex items-center gap-2"><FiSearch aria-hidden="true" /> Search products</span>
          <input type="search" value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} className={input} placeholder="Name, brand or part number" />
        </label>
        <label className="w-full space-y-1.5 text-sm font-bold text-sky-950 sm:w-64">
          <span>Category</span>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className={input}>
            <option value="">All categories</option>
            {catalogue?.categories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="quote-trolley" className="flex min-h-11 items-center gap-2 rounded-lg bg-sky-950 px-4 font-bold text-white hover:bg-sky-800">
          <FiShoppingCart size={19} aria-hidden="true" /> Quote trolley <span className="rounded-full bg-white/20 px-2 py-0.5 text-sm">{itemCount}</span>
        </button>
      </div>
      <p role="status" className={notice ? "mt-3 text-sm text-slate-700" : "sr-only"}>{notice}</p>
      <section id="quote-trolley" hidden={!open} className={`${panel} mt-4`} aria-labelledby="trolley-title">
        <h2 id="trolley-title" className="text-xl font-bold text-sky-950">Your quote trolley</h2>
        {items.length === 0 ? <p className="mt-2 text-slate-600">Add products to request one quote for the lot.</p> : (
          <>
            <ul className="my-3 divide-y divide-sky-100">
              {items.map(({ item, qty }) => (
                <li className="flex flex-wrap items-center justify-between gap-3 py-3" key={item[0]}>
                  <span className="text-sm font-bold text-sky-950">{item[2]} <span className="font-normal text-slate-600">({item[1]})</span></span>
                  <div className="flex items-center gap-2">
                    <button type="button" className={button} disabled={qty <= 1} aria-label={`Decrease quantity of ${item[2]}`} onClick={() => changeQuantity(item[0], qty - 1)}>−</button>
                    <span>{qty}</span>
                    <button type="button" className={button} disabled={qty >= 20} aria-label={`Increase quantity of ${item[2]}`} onClick={() => changeQuantity(item[0], qty + 1)}>+</button>
                    <button type="button" className={button} aria-label={`Remove ${item[2]}`} onClick={() => changeQuantity(item[0], 0)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <a href={email} className="inline-block rounded-lg bg-sky-950 px-4 py-2.5 font-bold text-white hover:bg-sky-800">Open quote email</a>
            <p className="mt-2 text-sm text-slate-700">Press Send in your email app. No payment is taken; we’ll confirm pricing, stock and pickup or delivery.</p>
          </>
        )}
      </section>
      {!catalogue && (failed ? (
        <p role="alert" className={`${panel} mt-4`}>Couldn’t load the catalogue. <button className={button} type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button> or <a href="/contact" className="underline">contact us</a>.</p>
      ) : <p role="status" className="mt-6 text-slate-600">Loading products…</p>)}
      {catalogue && (
        <>
          <div className="aqua-shop-count my-4 flex flex-wrap items-center justify-between gap-2 text-sm">
            <p role="status" className="font-bold text-sky-950">{filtered.length.toLocaleString("en-AU")} {filtered.length === 1 ? "product" : "products"}</p>
            <p>Reference RRPs are in AUD including GST. Retailers set their own prices, stock and shipping.</p>
          </div>
          {rows.length === 0 && <p className={panel}>No matching products. Try another name or part number, or <a href="/contact" className="font-bold underline">ask us to find it</a>.</p>}
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((item) => {
              const [id, sku, name, kind, brand, retailer, supplier, rrp] = item;
              return (
                <li key={id} className={`${panel} aqua-shop-card flex flex-col gap-3`}>
                  <p className="text-xs font-semibold text-sky-800">{categoryNames.get(kind)}{brand && brand !== "Unspecified" ? ` · ${brand}` : ""}</p>
                  <h2 className="text-lg leading-snug font-bold text-sky-950">{name}</h2>
                  <p className="text-sm text-slate-600">Part number: {sku}</p>
                  {rrp && <p className="text-sm text-slate-700"><strong className="text-base text-sky-950">{aud.format(rrp[0] / 100)}</strong> reference RRP · {displayMonth(rrp[1])}</p>}
                  <div className="mt-auto space-y-2 border-t border-sky-100 pt-3 text-sm">
                    <a className="flex items-center justify-between gap-2 font-bold text-sky-800 hover:underline" href={`https://www.bestpoolsupplies.com.au${retailer[0]}`} target="_blank" rel="noopener noreferrer">
                      {retailer[1] === "listing" ? "View at Best Pool Supplies" : retailer[1] === "related" ? "Related listing at Best Pool Supplies" : "Search Best Pool Supplies"}<FiArrowUpRight aria-hidden="true" />
                    </a>
                    {supplier && <a className="flex items-center justify-between gap-2 font-bold text-sky-800 hover:underline" href={`https://evolutionwls.com.au${supplier[0]}`} target="_blank" rel="noopener noreferrer">
                      {supplier[1] === "search" ? "Search Evolution trade catalogue" : "View Evolution product info"}<FiArrowUpRight aria-hidden="true" />
                    </a>}
                  </div>
                  <button type="button" className={`${button} self-start`} disabled={(basket[id] ?? 0) >= 20} aria-label={`Add ${name} to quote`} onClick={() => changeQuantity(id, (basket[id] ?? 0) + 1, true)}>Add to quote{basket[id] ? ` (${basket[id]})` : ""}</button>
                </li>
              );
            })}
          </ul>
          {rows.length < filtered.length && <div className="mt-7 text-center"><button className={button} type="button" onClick={() => setPage(page + 1)}>Show more products ({rows.length} of {filtered.length})</button></div>}
        </>
      )}
    </div>
  );
}
