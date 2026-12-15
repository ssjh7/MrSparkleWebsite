import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { handleShop } from '../server/checkout-core.mjs';

const site = 'https://mrsparklepools.com.au';
const now = 1_796_000_000;
const attempt = '51ed8e24-f2ab-4b77-ba7e-ce592c89b1a8';
const session = 'cs_live_unitTestSession123456789';
const key = 'whsec_LOCAL_TEST_DO_NOT_USE'.replaceAll('_','').replace(/^whsec/,'whsec_');
const sql = readFileSync(new URL('../db/001-shop-checkout.sql', import.meta.url),'utf8');
const sample = { fulfilment:'pickup', attempt, items:[{id:'sku-test-one',quantity:2,price:1}], totalCents:1 };
const fetchForbidden = async () => assert.fail('Live network must not be used in tests');

function fixture() {
  const database = new DatabaseSync(':memory:');
  database.exec(sql);
  database.exec("INSERT INTO live_shop_products VALUES ('sku-test-one','A1','Test item','price_demonstration123',1200,3,1), ('sku-quote-only','A2','Quote only','price_demonstration345',1800,1,0)");
  const env = { SHOP_ENABLED:'true', STRIPE_LIVE_KEY:'rk_live_demoMockNeverValid', SHOP_STRIPE_ACCOUNT:'acct_DemoUnitTest',
    STRIPE_SHOP_WEBHOOK_SECRET:key, SHOP_RATE_SECRET:'local test signature only; not a production secret',
    SHOP_DB:{ prepare(statement) { return { bind(...args) { return {
      async first() { return database.prepare(statement).get(...args); },
      async all() { return { results:database.prepare(statement).all(...args) }; },
      async run() { return { meta:{ changes:database.prepare(statement).run(...args).changes } }; },
    }; }, async all() { return { results:database.prepare(statement).all() }; } }; } } };
  const get = (query) => database.prepare(query).get();
  return { env, get, database };
}

function request(env, path, { data, body, headers = {}, origin = site, hostname = site, when = now, mock = fetchForbidden } = {}) {
  const payload = body ?? (data === undefined ? undefined : JSON.stringify(data));
  const req = new Request(`${hostname}/api/shop/${path}`, { method:payload === undefined ? 'GET' : 'POST', body:payload,
    headers:{ origin, 'content-type':'application/json','cf-connecting-ip':'192.0.2.1', ...headers } });
  return handleShop(req,env,path.split('?')[0],{ now:when, fetcher:mock });
}

function mockStripe({ amount = 2400, live = true, url = `https://checkout.stripe.com/c/pay/${session}`, account = 'acct_DemoUnitTest', priceAmount = 1200 } = {}) {
  const calls = [];
  const fetcher = async (uri, opts) => {
    calls.push({ uri, opts });
    if (uri.endsWith('/account')) return Response.json({id:account,country:'AU',charges_enabled:true});
    if (uri.includes('/prices/')) return Response.json({ id:uri.split('/').at(-1), livemode:true, active:true, currency:'aud', type:'one_time', unit_amount:priceAmount, tax_behavior:'inclusive' });
    assert.match(uri,/\/checkout\/sessions$/);
    return Response.json({ id:session, url, livemode:live, status:'open', currency:'aud', client_reference_id:attempt,
      amount_total:amount, amount_subtotal:amount });
  };
  return { calls, fetcher };
}

function event(overrides = {}, sessionOverrides = {}) {
  return { id:'evt_demoUnitTest123', livemode:true, type:'checkout.session.completed', ...overrides,
    data:{ object:{ id:session, livemode:true, mode:'payment', currency:'aud', status:'complete', payment_status:'paid',
      amount_total:2400, client_reference_id:attempt, metadata:{order_id:attempt,source:'mrsparkle-shop',fulfilment:'pickup'}, ...sessionOverrides } } };
}

function hook(env, e, { signature, signedAt=now } = {}) {
  const body = JSON.stringify(e);
  const mac = createHmac('sha256',key).update(`${signedAt}.${body}`).digest('hex');
  return request(env,'stripe-webhook',{ body, headers:{'stripe-signature':signature ?? `t=${signedAt},v1=${mac}`} });
}

test('the API is off by default and rejects preview origins, sandbox and full-access keys', async () => {
  const { env } = fixture();
  for (const options of [{SHOP_ENABLED:'false'},{STRIPE_LIVE_KEY:'rk_test_mock'},{STRIPE_LIVE_KEY:'sk_live_mock'},{STRIPE_SHOP_WEBHOOK_SECRET:''},{SHOP_DB:null}]) {
    const config = {...env,...options};
    assert.deepEqual(await (await request(config,'availability')).json(),{enabled:false,products:[]});
    assert.equal((await request(config,'session',{data:sample})).status,503);
  }
  assert.equal((await request(env,'session',{data:sample,hostname:'https://preview.pages.dev'})).status,503);
});

test('stocked opt-in pickup prices are public; cross-origin, invalid and oversized requests fail early', async () => {
  const { env } = fixture();
  const status = await request(env,'availability');
  assert.deepEqual(await status.json(),{enabled:true,products:[{id:'sku-test-one',cents:1200}]});
  assert.equal((await request(env,'session',{data:sample,origin:'https://other.invalid'})).status,403);
  assert.equal((await request(env,'session',{data:{...sample,fulfilment:'delivery'}})).status,400);
  assert.equal((await request(env,'session',{data:{...sample,items:[...sample.items,...sample.items]}})).status,400);
  assert.equal((await request(env,'session',{body:' '.repeat(8193)})).status,413);
  assert.equal((await request(env,'session',{data:{...sample,expectedCents:50},mock:mockStripe().fetcher})).status,409);
});

test('checkout uses actual Stripe prices, ignores browser totals, and holds stock once on a retry', async () => {
  const { env, get } = fixture();
  const { calls, fetcher } = mockStripe();
  const first = await request(env,'session',{data:sample,mock:fetcher});
  assert.equal(first.status,200);
  assert.match((await first.json()).url,/^https:\/\/checkout\.stripe\.com\//);
  const { body,headers } = calls.at(-1).opts;
  assert.equal(body.get('line_items[0][price]'),'price_demonstration123');
  assert.equal(body.get('line_items[0][quantity]'),'2');
  assert.equal(body.get('allowed_payment_method_types[0]'),'card');
  assert.equal(body.get('shipping_address_collection[allowed_countries][0]'),null);
  assert.equal(headers['Idempotency-Key'],`mr-sparkle-order-${attempt}`);
  assert.equal(get("SELECT stock FROM live_shop_products WHERE sku_id='sku-test-one'").stock,1);
  assert.equal((await request(env,'session',{data:sample,mock:fetcher})).status,200);
  assert.equal(get("SELECT stock FROM live_shop_products WHERE sku_id='sku-test-one'").stock,1);
  assert.equal((await request(env,'session',{data:{...sample,items:[{id:'sku-test-one',quantity:1}]},mock:fetcher})).status,409);
});

test('quote-only, mismatched Stripe account, price, sandbox and untrusted redirects are never offered', async () => {
  const quote = fixture();
  assert.equal((await request(quote.env,'session',{data:{...sample,items:[{id:'sku-quote-only',quantity:1}]},mock:mockStripe().fetcher})).status,409);
  for (const config of [{amount:1},{live:false},{url:'https://untrusted.invalid/checkout'},{account:'acct_WrongAccount'}]) {
    assert.equal((await request(fixture().env,'session',{data:sample,mock:mockStripe(config).fetcher})).status,503);
  }
  const wrongPrice = fixture();
  const wrongPriceStripe = mockStripe({priceAmount:1});
  assert.equal((await request(wrongPrice.env,'session',{data:sample,mock:wrongPriceStripe.fetcher})).status,409);
  assert.equal(wrongPrice.get("SELECT stock FROM live_shop_products WHERE sku_id='sku-test-one'").stock,3);
  assert.ok(wrongPriceStripe.calls.every(({uri})=>!uri.endsWith('/checkout/sessions')));
});

test('paid confirmation verifies signature, totals, event mode, and persists once with checkout paused', async () => {
  const { env, get } = fixture();
  assert.equal((await request(env,'session',{data:sample,mock:mockStripe().fetcher})).status,200);
  assert.equal((await hook(env,event(),{signature:`t=${now},v1=${'0'.repeat(64)}`})).status,400);
  assert.equal((await hook(env,event(),{signedAt:now-301})).status,400);
  assert.equal((await hook(env,event({},{amount_total:200}))).status,409);
  await hook(env,event({livemode:false}));
  assert.equal(get('SELECT status FROM live_shop_orders').status,'reserved');
  assert.equal((await hook({...env,SHOP_ENABLED:'false'},event())).status,200);
  assert.equal((await hook(env,event())).status,200);
  assert.equal(get('SELECT status FROM live_shop_orders').status,'paid');
  assert.deepEqual(await (await request(env,`receipt?order=${attempt}`)).json(),{status:'paid',totalCents:2400});
});

test('signed Stripe expiry returns stock once; expired orders are not marked paid', async () => {
  const { env, get } = fixture();
  await request(env,'session',{data:sample,mock:mockStripe().fetcher});
  const expired = event({type:'checkout.session.expired'},{status:'expired',payment_status:'unpaid'});
  assert.equal((await hook(env,expired)).status,200);
  assert.equal((await hook(env,expired)).status,200);
  assert.equal(get("SELECT stock FROM live_shop_products WHERE sku_id='sku-test-one'").stock,3);
  assert.equal((await hook(env,event())).status,409);
});

test('repeat session attempts hit the rate limit', async () => {
  const { env } = fixture();
  const mock = mockStripe().fetcher;
  for (let i=0;i<8;i+=1) assert.equal((await request(env,'session',{data:sample,mock})).status,200);
  assert.equal((await request(env,'session',{data:sample,mock})).status,429);
});
