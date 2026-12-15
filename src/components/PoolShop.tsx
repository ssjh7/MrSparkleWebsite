"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import Link from "next/link";
import { ShopArt, shopCategories, featuredShopCategories } from "@/components/ShopArt";
import { FiArrowUpRight, FiChevronRight, FiGrid, FiSearch, FiShoppingCart } from "react-icons/fi";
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
  const [brand, setBrand] = useState("");
  const [sort, setSort] = useState("browse");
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
  const totals = useMemo(() => {
    const out: Record<string, number> = {};
    for (const entry of catalogue?.items ?? []) out[entry[3]] = (out[entry[3]] ?? 0) + 1;
    return out;
  }, [catalogue]);
  const brands = useMemo(() => Array.from(new Set((catalogue?.items ?? [])
    .filter((item) => (!category || item[3] === category) && item[4] && item[4] !== "Unspecified")
    .map((item) => item[4]))).sort((a, b) => a.localeCompare(b)), [catalogue, category]);
  const filtered = useMemo(() => {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const rows = catalogue?.items.filter((row) => {
      if (category && category !== row[3]) return false;
      if (brand && brand !== row[4]) return false;
      const haystack = `${row[1]} ${row[2]} ${row[4]}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    }) ?? [];
    if (sort === "name") return rows.sort((a, b) => a[2].localeCompare(b[2]));
    if (sort === "sku") return rows.sort((a, b) => a[1].localeCompare(b[1], undefined, { numeric: true }));
    if (category || terms.length || brand) return rows;
    const groups: Record<string, Item[]> = {};
    for (const row of rows) (groups[row[3]] ??= []).push(row);
    const order = [...featuredShopCategories, ...(catalogue?.categories.map(([id]) => id).filter((id) => !featuredShopCategories.includes(id)) ?? [])];
    const mixed: Item[] = [];
    for (let i = 0; mixed.length < rows.length; i++) {
      let added = 0;
      for (const id of order) if (groups[id]?.[i]) { mixed.push(groups[id][i]); added++; }
      if (!added) break;
    }
    return mixed;
  }, [catalogue, category, brand, sort, q]);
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

  const activeMeta = shopCategories[category];
  const chooseCategory = (id: string) => {
    setCategory(id);
    setBrand("");
    setPage(1);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("category", id);
    else url.searchParams.delete("category");
    window.history.replaceState(window.history.state, "", url);
  };
  const categoryHref = (id: string) => id ? `/pool-shop?category=${id}` : "/pool-shop";
  const pick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    chooseCategory(id);
  };

  return (
    <div className="shop-shell">
      <nav className="shop-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><FiChevronRight aria-hidden="true" />{category ? <><a href={categoryHref("")} onClick={(event) => pick(event, "")}>Pool shop</a><FiChevronRight aria-hidden="true" /><span aria-current="page">{activeMeta?.[0]}</span></> : <span aria-current="page">Pool shop</span>}</nav>
      <section className="shop-visual-hero" aria-labelledby="shop-title">
        <div><h1 id="shop-title">{activeMeta?.[0] ?? "Pool equipment catalogue"}</h1><p>{activeMeta?.[2] ?? "Find pumps, filters, cleaners and spare parts by brand, model or part number."}</p>{catalogue && <small>{(category ? (totals[category] ?? 0) : catalogue.items.length).toLocaleString("en-AU")} product references{!category && " · 19 categories"}</small>}</div>
        <figure><ShopArt category={category || "pumps"} sizes="(max-width: 440px) 100px, 330px" /></figure>
      </section>
      <div className="shop-filters">
        <label><span><FiSearch aria-hidden="true" /> Search products</span><input type="search" value={q} onChange={(event) => { setQ(event.target.value); setPage(1); }} placeholder="Search product name or part number…" /></label>
        <label className="shop-mobile-category"><span>Category</span><select value={category} onChange={(event) => chooseCategory(event.target.value)}><option value="">All categories</option>{catalogue?.categories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        <label><span>Brand</span><select value={brand} onChange={(event) => { setBrand(event.target.value); setPage(1); }}><option value="">All brands</option>{brands.map((label) => <option key={label}>{label}</option>)}</select></label>
        <label><span>Sort by</span><select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}><option value="browse">By equipment</option><option value="name">Name A–Z</option><option value="sku">Part number</option></select></label>
        <button type="button" className="aqua-button shop-toolbar-trolley" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="quote-trolley"><FiShoppingCart aria-hidden="true" /> Quote trolley <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">{itemCount}</span></button>
      </div>
      {notice && <p role="status" className="shop-visual-count">{notice}</p>}
      <section id="quote-trolley" hidden={!open} className={`${panel} mb-3`} aria-labelledby="trolley-title">
        <h2 id="trolley-title" className="text-xl font-bold text-sky-950">Your quote trolley</h2>
        {items.length === 0 ? <p className="mt-2 text-slate-600">Add products to request one quote for the lot.</p> : <>
          <ul className="my-3 divide-y divide-sky-100">{items.map(({ item, qty }) => <li className="flex flex-wrap items-center justify-between gap-3 py-2" key={item[0]}>
            <span className="shop-drawer-item text-sm font-bold text-sky-950"><ShopArt category={item[3]} sizes="60px" /><span>{item[2]} <span className="font-normal text-slate-600">({item[1]})</span></span></span>
            <div className="flex items-center gap-2"><button type="button" className={button} disabled={qty <= 1} aria-label={`Decrease quantity of ${item[2]}`} onClick={() => changeQuantity(item[0], qty - 1)}>−</button><span>{qty}</span><button type="button" className={button} disabled={qty >= 20} aria-label={`Increase quantity of ${item[2]}`} onClick={() => changeQuantity(item[0], qty + 1)}>+</button><button type="button" className={button} aria-label={`Remove ${item[2]}`} onClick={() => changeQuantity(item[0], 0)}>Remove</button></div>
          </li>)}</ul>
          <a href={email} className="aqua-button">Open quote email</a><p className="mt-2 text-sm text-slate-700">Press Send in your email app. We’ll confirm pricing, stock and pickup or delivery. No payment is taken.</p>
        </>}
      </section>
      {!catalogue && (failed ? <p role="alert" className={panel}>Couldn’t load the catalogue. <button className={button} type="button" onClick={() => { setFailed(false); setAttempt(attempt + 1); }}>Try again</button> or <Link href="/contact" className="underline">contact us</Link>.</p> : <p role="status" className={panel}>Loading products…</p>)}
      {catalogue && <div className="shop-layout">
        <aside className="shop-menu" aria-labelledby="shop-categories-heading">
          <h2 id="shop-categories-heading">Shop categories</h2>
          <a href={categoryHref("")} aria-current={!category ? "true" : undefined} onClick={(event) => pick(event, "")}><FiGrid aria-hidden="true" /><span>All catalogue</span><i>{catalogue.items.length.toLocaleString("en-AU")}</i></a>
          {catalogue.categories.map(([id, label]) => <a key={id} href={categoryHref(id)} aria-current={category === id ? "true" : undefined} onClick={(event) => pick(event, id)}><ShopArt category={id} sizes="36px" /><span>{label}</span><i>{totals[id] ?? 0}</i></a>)}
        </aside>
        <section className="shop-section" aria-label="Catalogue results">
          {!category && !q && !brand && <section className="shop-browse"><h2>Browse by equipment</h2><div className="shop-featured-grid">
            {featuredShopCategories.map((id) => <a key={id} href={categoryHref(id)} onClick={(event) => pick(event, id)}><ShopArt category={id} sizes="90px" /><span>{shopCategories[id][0]}</span></a>)}
          </div></section>}
          <div className="shop-visual-count"><strong role="status">{filtered.length.toLocaleString("en-AU")} {filtered.length === 1 ? "product" : "products"}</strong><span>Reference RRPs include GST. Check the supplier listing for the actual model.</span></div>
          {rows.length === 0 && <p className={panel}>{category === "covers" && !q ? "Ask us about pool covers and rollers." : "No matching products. Try another name or part number."} <Link href="/contact" className="font-bold underline">Contact Mr Sparkle</Link>.</p>}
          <ul className="shop-visual-results">
            {rows.map(([id, sku, name, kind, make, retailer, supplier, rrp]) => <li key={id} className="shop-visual-card">
              <figure><ShopArt category={kind} /><figcaption>Category illustration</figcaption></figure>
              <div className="shop-supplier-choices">
                <a href={`https://www.bestpoolsupplies.com.au${retailer[0]}`} target="_blank" rel="noopener noreferrer">Best Pool Supplies <FiArrowUpRight aria-hidden="true" /><small>{retailer[1] === "listing" ? "View product listing" : retailer[1] === "related" ? "Related listing" : "Search retailer"}</small></a>
                {supplier && <a href={`https://evolutionwls.com.au${supplier[0]}`} target="_blank" rel="noopener noreferrer">Evolution <FiArrowUpRight aria-hidden="true" /><small>{supplier[1] === "search" ? "Search trade catalogue" : "View product info"}</small></a>}
              </div>
              <div className="shop-visual-card-body"><div className="shop-visual-brand">{categoryNames.get(kind)}{make && make !== "Unspecified" ? ` · ${make}` : ""}</div><h2>{name}</h2><div className="shop-visual-line">{sku.startsWith("CART-REF-") ? "Catalogue reference" : "Part number"}: {sku}</div></div>
              <div className="shop-visual-actions">{rrp && <div><strong>{aud.format(rrp[0] / 100)}</strong><small>Reference RRP · {displayMonth(rrp[1])}</small></div>}<button type="button" className={button} disabled={(basket[id] ?? 0) >= 20} aria-label={`Add ${name} to quote`} onClick={() => changeQuantity(id, (basket[id] ?? 0) + 1, true)}>Add to quote{basket[id] ? ` (${basket[id]})` : ""}</button></div>
            </li>)}
          </ul>
          {rows.length < filtered.length && <div className="mt-5 text-center"><button className="aqua-button aqua-secondary" type="button" onClick={() => setPage(page + 1)}>Show more products ({rows.length} of {filtered.length})</button></div>}
        </section>
      </div>}
    </div>
  );
}
