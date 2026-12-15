"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiGrid, FiShoppingCart, FiStar, FiX } from "react-icons/fi";
import { site } from "@/lib/site";
import { ShopArt } from "@/components/ShopArt";

const trolleyKey = "mr-sparkle-quote-trolley-v1";
const styleKey = "mr-sparkle-water-style-v1";
const positionKey = "mr-sparkle-trolley-position";
type Basket = Record<string, number>;
type Item = [id: string, sku: string, name: string, category: string, ...rest: unknown[]];

function storedBasket(): Basket {
  try {
    const all = JSON.parse(localStorage.getItem(trolleyKey) ?? "{}");
    return Object.fromEntries(Object.entries(all).filter(([id, qty]) => /^[\w-]+$/.test(id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0 && qty <= 20).slice(0, 12)) as Basket;
  } catch { return {}; }
}

export function AquaControls() {
  const pathname = usePathname();
  const [basket, setBasket] = useState<Basket>({});
  const [items, setItems] = useState<Item[]>([]);
  const [visible, setVisible] = useState(false);
  const [style, setStyle] = useState("shimmer");
  const [y, setY] = useState(46);
  const [failed, setFailed] = useState(false);
  const handle = useRef<number | null>(null);
  const toggler = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const count = Object.values(basket).reduce((sum, units) => sum + units, 0);

  useEffect(() => {
    const syncBasket = () => setBasket(storedBasket());
    syncBasket();
    addEventListener("storage", syncBasket);
    addEventListener("sparkle-quote-change", syncBasket);
    try {
      if (localStorage.getItem(styleKey) === "lagoon") setStyle("lagoon");
      const saved = localStorage.getItem(positionKey);
      if (saved !== null && Number.isFinite(Number(saved))) setY(Math.max(22, Math.min(82, Number(saved))));
    } catch { /* Optional preference storage. */ }
    return () => {
      removeEventListener("storage", syncBasket);
      removeEventListener("sparkle-quote-change", syncBasket);
    };
  }, []);

  useEffect(() => { document.body.dataset.waterStyle = style; }, [style]);
  useEffect(() => { setVisible(false); }, [pathname]);
  useEffect(() => {
    if (!visible) return;
    closeButton.current?.focus();
    const keydown = (event: KeyboardEvent) => { if (event.key === "Escape") { setVisible(false); toggler.current?.focus(); } };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [visible]);

  useEffect(() => {
    if (!visible || !count || items.length) return;
    const controller = new AbortController();
    setFailed(false);
    fetch("/pool-shop-data.json", { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error("Catalogue is temporarily unavailable.");
      const data = await response.json();
      if (!controller.signal.aborted && Array.isArray(data.items)) setItems(data.items);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [visible, count, items.length]);

  const selected = items.filter(([id]) => Boolean(basket[id]));
  const destination = `${site.emailHref}?subject=${encodeURIComponent("Pool shop quote enquiry")}&body=${encodeURIComponent(["Hi Shannon,", "", "Please quote these pool items:", ...selected.map(([id, sku, name]) => `${basket[id]} × ${name.slice(0, 58)} [${sku}]`), "", "Pickup or delivery:", "Suburb and postcode:", "Installation needed:", "", "Thanks,"].join("\r\n"))}`;
  const change = (value: string) => { setStyle(value); try { localStorage.setItem(styleKey, value); } catch { /* Optional. */ } };
  function position(value: number, save = false) {
    const next = Math.max(22, Math.min(82, value));
    setY(next);
    if (save) try { localStorage.setItem(positionKey, String(next)); } catch { /* Optional. */ }
  }

  return <>
    <details className="aqua-style-control"><summary><FiStar aria-hidden="true"/> Water style</summary><div className="aqua-style-settings"><button type="button" aria-pressed={style === "shimmer"} onClick={() => change("shimmer")}>Aqua shimmer</button><button type="button" aria-pressed={style === "lagoon"} onClick={() => change("lagoon")}>Deep lagoon</button></div></details>
    <div className="aqua-trolley-anchor" style={{ top: `min(calc(100dvh - 70px), max(165px, ${y}%))` }}>
      <button className="aqua-trolley-grip" type="button" title="Drag to move the trolley or use arrow keys" aria-label="Move trolley up or down with arrow keys"
        onKeyDown={(e) => { if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); position(y + (e.key === "ArrowUp" ? -5 : 5), true); } }}
        onPointerDown={(e) => { if (e.button !== 0) return; handle.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (handle.current === e.pointerId) position(100 * (e.clientY - 19) / window.innerHeight); }}
        onPointerUp={(e) => { if (handle.current === e.pointerId) { handle.current = null; position(100 * (e.clientY - 19) / window.innerHeight, true); } }}
        onPointerCancel={() => { handle.current = null; }}><FiGrid aria-hidden="true" /></button>
      <button ref={toggler} type="button" className="aqua-trolley-toggle" aria-controls="aqua-trolley-panel" aria-expanded={visible} aria-label={`Quote trolley, ${count} items`} onClick={() => setVisible((was) => !was)}><FiShoppingCart aria-hidden="true"/><span>Trolley</span><i aria-hidden="true">{count}</i></button>
    </div>
    {visible && <aside id="aqua-trolley-panel" className="aqua-trolley-panel" aria-labelledby="aqua-trolley-title">
      <header><div><h2 id="aqua-trolley-title">Your trolley</h2><p>{count} {count === 1 ? "item" : "items"} for a quote</p></div><button ref={closeButton} type="button" className="aqua-round" aria-label="Close trolley" onClick={() => { setVisible(false); toggler.current?.focus(); }}><FiX aria-hidden="true"/></button></header>
      <article>{count === 0 ? <p>Add equipment in the pool shop to request a quote.</p> : failed ? <p>Couldn't load the saved items. Open the shop to try again.</p> : !items.length ? <p role="status">Loading saved items.</p> : <ul>{selected.map(([id, sku, name, category]) => <li key={id}><div className="shop-drawer-item"><ShopArt category={category} sizes="60px" /><div><strong>{name}</strong><p>{sku} · Qty {basket[id]}</p></div></div></li>)}</ul>}</article>
      <footer>{selected.length > 0 && <><a href={destination} className="aqua-button">Open quote email</a><p>Press Send in your email app. This doesn't take payment.</p></>}<Link href="/pool-shop" className="aqua-button aqua-secondary" onClick={() => setVisible(false)}>{count > 0 ? "Edit items in pool shop" : "Browse the pool shop"}</Link></footer>
    </aside>}
  </>;
}
