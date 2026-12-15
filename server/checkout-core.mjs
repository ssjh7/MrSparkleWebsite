const HOSTS = new Set(['mrsparklepools.com.au', 'www.mrsparklepools.com.au']);
const ORIGIN = 'https://mrsparklepools.com.au';
const VERSION = '2026-11-18.endive';
const SID = /^cs_live_[A-Za-z0-9]{15,200}$/;
const SKU = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,99}$/;
const PRICE = /^price_[A-Za-z0-9]{8,100}$/;
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const CHECKOUT_EVENTS = new Set(['checkout.session.completed', 'checkout.session.expired']);
const bytes = new TextEncoder();

class ShopError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

function json(value, status = 200) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' } });
}

function disabled() { return new ShopError('Online payment is not available. You can still request a quote.', 503); }

function guarded(request, env) {
  const url = new URL(request.url);
  return url.protocol === 'https:' && HOSTS.has(url.hostname) && !url.port &&
    env.SHOP_ENABLED === 'true' && /^rk_live_[A-Za-z0-9]+$/.test(env.STRIPE_LIVE_KEY ?? '') &&
    /^acct_[A-Za-z0-9]+$/.test(env.SHOP_STRIPE_ACCOUNT ?? '') &&
    /^whsec_[A-Za-z0-9]+$/.test(env.STRIPE_SHOP_WEBHOOK_SECRET ?? '') &&
    (env.SHOP_RATE_SECRET?.length ?? 0) >= 32 && Boolean(env.SHOP_DB?.prepare);
}

async function boundedBody(request, limit) {
  const type = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
  if (type !== 'application/json') throw new ShopError('Expected JSON.', 415);
  const declared = request.headers.get('content-length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > limit)) throw new ShopError('Request is too large.', 413);
  const reader = request.body?.getReader();
  if (!reader) throw new ShopError('Missing body.', 400);
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw new ShopError('Request is too large.', 413); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const raw = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { raw.set(chunk, offset); offset += chunk.byteLength; }
  try { return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(raw); }
  catch { throw new ShopError('Invalid request encoding.', 400); }
}

function parseJson(text) {
  try { return JSON.parse(text); } catch { throw new ShopError('Invalid request.', 400); }
}

function decodeCart(body) {
  if (!body || typeof body.attempt !== 'string' || !UUID.test(body.attempt) || body.fulfilment !== 'pickup' || !Array.isArray(body.items) || !body.items.length || body.items.length > 12) {
    throw new ShopError('Choose pickup and add 1 to 12 different products.', 400);
  }
  const seen = new Set();
  const items = body.items.map((row) => {
    if (!row || typeof row.id !== 'string' || !SKU.test(row.id) || !Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 20 || seen.has(row.id)) {
      throw new ShopError('Check your trolley quantities.', 400);
    }
    seen.add(row.id);
    return { id: row.id, qty: row.quantity };
  }).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  return { attempt: body.attempt, items, basket: JSON.stringify(items) };
}

async function hmac(secret, input, operation = 'sign', signature = undefined) {
  const key = await crypto.subtle.importKey('raw', bytes.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [operation]);
  return operation === 'verify' ? crypto.subtle.verify('HMAC', key, signature, bytes.encode(input)) :
    Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, bytes.encode(input))), (n) => n.toString(16).padStart(2, '0')).join('');
}

async function rateLimit(db, request, env, now) {
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip || ip.length > 64) throw disabled();
  const slot = Math.floor(now / 600);
  const key = await hmac(env.SHOP_RATE_SECRET, `${slot}:${ip}`);
  await db.prepare('DELETE FROM live_shop_rate_limit WHERE expires_at < ?').bind(now).run();
  const use = (bucket, cap) => db.prepare(`INSERT INTO live_shop_rate_limit(bucket,attempts,expires_at) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET attempts=attempts+1 WHERE attempts < ? RETURNING attempts`).bind(bucket, (slot + 1) * 600, cap).first();
  if (!(await use(key, 8)) || !(await use(`global:${slot}`, 120))) throw new ShopError('Too many checkout attempts. Please wait or request a quote.', 429);
}

async function stripe(env, path, { form, idempotency, fetcher = fetch } = {}) {
  const headers = { Authorization: `Bearer ${env.STRIPE_LIVE_KEY}`, 'Stripe-Version': VERSION };
  if (idempotency) headers['Idempotency-Key'] = idempotency;
  const res = await fetcher(`https://api.stripe.com/v1${path}`, { method: form ? 'POST' : 'GET', headers, body: form, redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new ShopError('Payment is temporarily unavailable. Retry or request a quote.', 502);
  return res.json();
}

async function storefront(request, env) {
  if (!guarded(request, env)) return json({ enabled: false, products: [] });
  const { results } = await env.SHOP_DB.prepare('SELECT sku_id AS id,unit_cents AS cents FROM live_shop_products WHERE pickup_enabled=1 AND stock>0 ORDER BY sku_id LIMIT 250').all();
  return json({ enabled: results.length > 0, products: results });
}

async function createSession(request, env, now, fetcher) {
  if (!guarded(request, env)) throw disabled();
  if (request.headers.get('origin') !== new URL(request.url).origin) throw new ShopError('Open the pool shop first.', 403);
  const body = parseJson(await boundedBody(request, 8192));
  const { attempt, items, basket } = decodeCart(body);
  if (body.expectedCents !== undefined && (!Number.isSafeInteger(body.expectedCents) || body.expectedCents < 50)) throw new ShopError('Review the displayed total before continuing.', 400);
  const db = env.SHOP_DB;
  await rateLimit(db, request, env, now);
  const account = await stripe(env, '/account', { fetcher });
  if (account.id !== env.SHOP_STRIPE_ACCOUNT || account.charges_enabled !== true || account.country !== 'AU') throw disabled();

  const existing = () => db.prepare('SELECT * FROM live_shop_orders WHERE id=?').bind(attempt).first();
  let order = await existing();
  if (!order) {
    const params = items.map(() => '?').join(',');
    const { results } = await db.prepare(`SELECT * FROM live_shop_products WHERE pickup_enabled=1 AND sku_id IN (${params})`).bind(...items.map((x) => x.id)).all();
    const byId = new Map(results.map((row) => [row.sku_id, row]));
    const lines = items.map(({ id, qty }) => {
      const row = byId.get(id);
      if (!row || row.stock < qty || !PRICE.test(row.stripe_price) || !Number.isSafeInteger(row.unit_cents)) throw new ShopError('An item is not available for pickup checkout. Review your trolley or request a quote.', 409);
      return { id, qty, sku: row.sku, name: row.label, price: row.stripe_price, cents: row.unit_cents };
    });
    const total = lines.reduce((sum, line) => sum + line.qty * line.cents, 0);
    if (total < 50 || total > 2_000_000) throw new ShopError('This order is outside the checkout limit. Please request a quote.', 409);
    if (body.expectedCents !== undefined && body.expectedCents !== total) throw new ShopError('Pricing changed. Refresh the shop and review your trolley.', 409);
    const stripePrices = await Promise.all(lines.map((line) => stripe(env, `/prices/${line.price}`, { fetcher })));
    if (stripePrices.some((price, i) => price.id !== lines[i].price || price.livemode !== true || price.active !== true ||
      price.currency !== 'aud' || price.type !== 'one_time' || price.unit_amount !== lines[i].cents || price.tax_behavior !== 'inclusive')) {
      throw new ShopError('Pricing needs confirmation. Please request a quote.', 409);
    }
    try {
      await db.prepare('INSERT INTO live_shop_orders(id,basket_key,lines,total_cents,created_at) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING')
        .bind(attempt, basket, JSON.stringify(lines), total, now).run();
    } catch (e) {
      if (String(e).includes('stock_or_price_changed')) throw new ShopError('Stock or pricing changed. Review your trolley or request a quote.', 409);
      throw e;
    }
    order = await existing();
  }
  if (!order || order.basket_key !== basket || order.status !== 'reserved' || now - order.created_at > 600) {
    throw new ShopError('This checkout cannot be reused. Return to the shop or request a quote.', 409);
  }
  if (body.expectedCents !== undefined && body.expectedCents !== order.total_cents) throw new ShopError('Pricing changed. Refresh the shop and review your trolley.', 409);
  const form = new URLSearchParams({ mode: 'payment', ui_mode: 'hosted_page', client_reference_id: attempt,
    'metadata[order_id]': attempt, 'metadata[source]': 'mrsparkle-shop', 'metadata[fulfilment]': 'pickup',
    success_url: `${ORIGIN}/pool-shop?payment=return&order=${attempt}`,
    cancel_url: `${ORIGIN}/pool-shop?payment=cancelled`,
    'adaptive_pricing[enabled]': 'false', 'automatic_tax[enabled]': 'false',
    'allowed_payment_method_types[0]': 'card', expires_at: String(order.created_at + 3600),
    'custom_text[submit][message]': 'Local pickup only. Please wait for Mr Sparkle to confirm collection before visiting.' });
  JSON.parse(order.lines).forEach((line, index) => {
    form.set(`line_items[${index}][price]`, line.price);
    form.set(`line_items[${index}][quantity]`, String(line.qty));
  });
  const s = await stripe(env, '/checkout/sessions', { form, idempotency: `mr-sparkle-order-${attempt}`, fetcher });
  let url;
  try { url = new URL(s.url); } catch { throw disabled(); }
  if (!SID.test(s.id ?? '') || (order.session_id && order.session_id !== s.id) || s.status !== 'open' || s.livemode !== true ||
    s.currency !== 'aud' || s.amount_total !== order.total_cents || (s.amount_subtotal !== order.total_cents) ||
    url.origin !== 'https://checkout.stripe.com' || url.username || url.password || s.client_reference_id !== attempt) throw disabled();
  const saved = await db.prepare("UPDATE live_shop_orders SET session_id=? WHERE id=? AND status='reserved' AND (session_id IS NULL OR session_id=?)")
    .bind(s.id, attempt, s.id).run();
  if (saved.meta?.changes !== 1) throw disabled();
  return json({ url: url.href });
}

async function webhook(request, env, now) {
  const url = new URL(request.url);
  // Keep processing signed confirmations even after pausing new checkout sessions.
  if (url.origin !== ORIGIN || !env.SHOP_DB?.prepare || !/^whsec_[A-Za-z0-9]+$/.test(env.STRIPE_SHOP_WEBHOOK_SECRET ?? '')) throw disabled();
  const header = request.headers.get('stripe-signature');
  if (!header || header.length > 1024) throw new ShopError('Invalid signature.', 400);
  const parts = header.split(',').map((part) => part.trim());
  const timestamps = parts.filter((part) => /^t=\d{1,12}$/.test(part));
  const signatures = parts.filter((part) => /^v1=[0-9a-f]{64}$/.test(part));
  const time = timestamps[0]?.slice(2);
  if (timestamps.length !== 1 || !signatures.length || Math.abs(now - Number(time)) > 300) throw new ShopError('Invalid signature.', 400);
  const raw = await boundedBody(request, 250_000);
  const checks = await Promise.all(signatures.map((sig) => hmac(env.STRIPE_SHOP_WEBHOOK_SECRET, `${time}.${raw}`, 'verify', Uint8Array.from(sig.slice(3).match(/../g), (hex) => parseInt(hex, 16)))));
  if (!checks.some(Boolean)) throw new ShopError('Invalid signature.', 400);
  const event = parseJson(raw);
  const session = event?.data?.object;
  if (event?.livemode !== true || event.account || !CHECKOUT_EVENTS.has(event.type) || session?.metadata?.source !== 'mrsparkle-shop') return json({ received: true });
  const orderId = session.metadata.order_id;
  if (!UUID.test(orderId ?? '') || !SID.test(session.id ?? '') || !/^evt_[A-Za-z0-9]+$/.test(event.id ?? '') ||
    session.mode !== 'payment' || session.livemode !== true || session.client_reference_id !== orderId ||
    session.metadata.fulfilment !== 'pickup' || session.currency !== 'aud') throw new ShopError('Order details need review.', 409);
  const paid = event.type === 'checkout.session.completed' && session.status === 'complete' && session.payment_status === 'paid';
  const expired = event.type === 'checkout.session.expired' && session.status === 'expired' && session.payment_status === 'unpaid';
  if (!paid && !expired) throw new ShopError('Order payment status needs review.', 409);
  const db = env.SHOP_DB;
  const order = await db.prepare('SELECT status,total_cents,session_id FROM live_shop_orders WHERE id=?').bind(orderId).first();
  if (!order || order.total_cents !== session.amount_total || (order.session_id && order.session_id !== session.id) || (paid && order.status === 'expired')) {
    throw new ShopError('Order reconciliation is required.', 409);
  }
  await db.prepare("UPDATE live_shop_orders SET status=?,session_id=?,event_id=?,paid_at=? WHERE id=? AND status='reserved' AND (session_id IS NULL OR session_id=?)")
    .bind(paid ? 'paid' : 'expired', session.id, event.id, paid ? now : null, orderId, session.id).run();
  return json({ received: true });
}

async function receipt(request, env) {
  const url = new URL(request.url);
  if (url.origin !== ORIGIN || !env.SHOP_DB?.prepare) throw disabled();
  const id = url.searchParams.get('order');
  if (!id || !UUID.test(id)) throw new ShopError('Order not found.', 404);
  const row = await env.SHOP_DB.prepare('SELECT status,total_cents FROM live_shop_orders WHERE id=?').bind(id).first();
  if (!row) throw new ShopError('Order not found.', 404);
  return json({ status: row.status, totalCents: row.status === 'paid' ? row.total_cents : null });
}

export async function handleShop(request, env, path, opts = {}) {
  const now = opts.now ?? Math.floor(Date.now() / 1000);
  try {
    if (path === 'availability' && request.method === 'GET') return await storefront(request, env);
    if (path === 'session' && request.method === 'POST') return await createSession(request, env, now, opts.fetcher);
    if (path === 'stripe-webhook' && request.method === 'POST') return await webhook(request, env, now);
    if (path === 'receipt' && request.method === 'GET') return await receipt(request, env);
    return json({ error: 'Not found.' }, 404);
  } catch (e) {
    if (e instanceof ShopError) return json({ error: e.message }, e.status);
    console.error('shop operation failed', path, e?.name ?? 'Error');
    return json({ error: 'Shop temporarily unavailable. You can still request a quote.' }, 503);
  }
}
