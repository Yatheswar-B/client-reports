// Cloudflare Worker: live prices for the report demo (the only price source the page uses).
//   GET https://<your-worker>.workers.dev/ltp?s=TRENT,DMART
//   → { "prices": { "TRENT": { "ltp": 3295, "name": "Trent Ltd", "at": "..." } }, "missing": [], "source": "Google Finance (NSE)" }
//
// Asks Yahoo Finance first, 20 stocks per request (<SYMBOL>.NS, one request covers 20, so 50 stocks take 3).
// Whatever Yahoo misses is read from its Google Finance page (google.com/finance/quote/<SYMBOL>:NSE), 5 at a time,
// keeping the whole call under the free plan's 50 outgoing requests. No login anywhere. Answers are cached for 15 s.
// Stocks neither has (e.g. MCX SILVERMIC) come back in "missing"; "via" says where each price came from.
//
//   GET https://<your-worker>.workers.dev/intraday?s=TRENT,DMART
//   → { "series": { "TRENT": { "prev_close": 3225, "points": [[1797220800, 3230.5], ...] } }, "missing": [], "source": "Yahoo Finance (NSE)" }
// Today's prices every 5 minutes (epoch seconds, IST market hours; the last trading day when the market is shut). Cached for 60 s.
//
//   GET https://<your-worker>.workers.dev/history?s=TRENT,DMART&range=5y
//   → { "series": { "TRENT": [[1639626300, 3164.0], ...] }, "missing": [], "source": "Yahoo Finance (NSE)" }
// Daily closes (epoch seconds) for up to 20 stocks per call, range 1y, 2y, 5y or 10y. Cached for 6 hours.
// Deploy: Cloudflare dashboard → Workers & Pages → Create → Worker → paste this file → Deploy.

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
const YUA = 'Mozilla/5.0';   // Yahoo answers 429 to a full browser User-Agent without its cookies, but not to this
// Yahoo JSON from query1, or query2 when query1 turns the request away.
async function yahoo(path) {
  for (const h of ['query1', 'query2']) {
    const r = await fetch(`https://${h}.finance.yahoo.com${path}`, { headers: { 'User-Agent': YUA } });
    if (r.ok) return r.json();
  }
  return null;
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };
const SYM_OK = /^[A-Z0-9&-]{1,20}$/;
const MAX = 50;   // the free plan allows 50 outgoing requests per call

async function fromGoogle(sym) {
  const r = await fetch(`https://www.google.com/finance/quote/${encodeURIComponent(sym)}:NSE`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US' } });
  if (!r.ok) return null;
  const h = await r.text(), i = h.indexOf('<h1');
  if (i < 0) return null;
  const name = /<h1[^>]*>([^<]*)<\/h1>/.exec(h.slice(i))?.[1];
  const price = />₹([\d,]+(?:\.\d+)?)</.exec(h.slice(i, i + 3000))?.[1];
  if (!name || !price || name.includes('Verifying')) return null;
  return { ltp: +price.replace(/,/g, ''), name };
}

// Up to 20 stocks in one Yahoo request: { SYM: { ltp, name } } for the ones it knows.
async function fromYahooMany(syms) {
  const d = await yahoo(`/v7/finance/spark?symbols=${syms.map(s => encodeURIComponent(s + '.NS')).join(',')}&range=1d&interval=1d`);
  const out = {};
  for (const x of d?.spark?.result || []) {
    const m = x?.response?.[0]?.meta, sym = String(x?.symbol || '').replace(/\.NS$/, '');
    if (m && typeof m.regularMarketPrice === 'number') out[sym] = { ltp: m.regularMarketPrice, name: m.longName || m.shortName || sym };
  }
  return out;
}

// Run fn over items, n at a time.
async function inBatches(items, n, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += n) out.push(...await Promise.all(items.slice(i, i + n).map(fn)));
  return out;
}

async function intradayFromYahoo(sym) {
  const res = (await yahoo(`/v8/finance/chart/${encodeURIComponent(sym)}.NS?interval=5m&range=1d`))?.chart?.result?.[0];
  const ts = res?.timestamp || [], close = res?.indicators?.quote?.[0]?.close || [];
  const points = ts.map((t, i) => [t, close[i]]).filter(([, c]) => c !== null && c !== undefined).map(([t, c]) => [t, Math.round(c * 100) / 100]);
  if (!points.length) return null;
  return { prev_close: res.meta?.chartPreviousClose ?? res.meta?.previousClose ?? null, points };
}

async function intraday(url, ctx) {
  const syms = [...new Set((url.searchParams.get('s') || '').toUpperCase().split(','))].filter(s => SYM_OK.test(s)).sort().slice(0, MAX);
  const cacheKey = new Request(`https://intraday.cache/${syms.join(',')}`);
  const hit = await caches.default.match(cacheKey);
  if (hit) return new Response(hit.body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
  const res = await Promise.all(syms.map(async s => { let v = null; try { v = await intradayFromYahoo(s); } catch {} return [s, v]; }));
  const body = JSON.stringify({ series: Object.fromEntries(res.filter(([, v]) => v)), missing: res.filter(([, v]) => !v).map(([s]) => s), source: 'Yahoo Finance (NSE)' });
  ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { 'Cache-Control': 'max-age=60' } })));
  return new Response(body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
}

const RANGES = new Set(['1y', '2y', '5y', '10y']);
async function history(url, ctx) {
  const syms = [...new Set((url.searchParams.get('s') || '').toUpperCase().split(','))].filter(s => SYM_OK.test(s)).sort().slice(0, 20);
  const range = RANGES.has(url.searchParams.get('range')) ? url.searchParams.get('range') : '5y';
  const cacheKey = new Request(`https://history.cache/${range}/${syms.join(',')}`);
  const hit = await caches.default.match(cacheKey);
  if (hit) return new Response(hit.body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
  const series = {};
  if (syms.length) {
    const d = await yahoo(`/v7/finance/spark?symbols=${syms.map(s => encodeURIComponent(s + '.NS')).join(',')}&range=${range}&interval=1d`);
    for (const x of d?.spark?.result || []) {
      const r = x?.response?.[0], sym = String(x?.symbol || '').replace(/\.NS$/, '');
      const ts = r?.timestamp || [], close = r?.indicators?.quote?.[0]?.close || [];
      const pts = ts.map((t, i) => [t, close[i]]).filter(([, c]) => typeof c === 'number').map(([t, c]) => [t, Math.round(c * 100) / 100]);
      if (pts.length) series[sym] = pts;
    }
  }
  const body = JSON.stringify({ series, missing: syms.filter(s => !series[s]), source: 'Yahoo Finance (NSE)' });
  if (Object.keys(series).length) ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { 'Cache-Control': 'max-age=21600' } })));
  return new Response(body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
}

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/intraday') return intraday(url, ctx);
    if (url.pathname === '/history') return history(url, ctx);
    if (url.pathname !== '/ltp') return new Response('Use /ltp?s=TRENT,DMART, /intraday?s=TRENT,DMART or /history?s=TRENT,DMART&range=5y', { status: 404, headers: CORS });

    const syms = [...new Set((url.searchParams.get('s') || '').toUpperCase().split(','))].filter(s => SYM_OK.test(s)).sort().slice(0, MAX);
    const cacheKey = new Request(`https://ltp.cache/${syms.join(',')}`);
    const hit = await caches.default.match(cacheKey);
    if (hit) return new Response(hit.body, { headers: { ...CORS, 'Content-Type': 'application/json' } });

    const at = new Date().toISOString();
    // Yahoo first: 20 stocks per request (each Yahoo call may use 2 requests: query1, then query2).
    const prices = {};
    let used = 0;
    for (let i = 0; i < syms.length; i += 20) {
      used += 2;
      try { for (const [s, v] of Object.entries(await fromYahooMany(syms.slice(i, i + 20)))) prices[s] = { ...v, at, via: 'yahoo' }; } catch {}
    }
    // Whatever Yahoo did not answer: Google Finance, one page per stock, within what is left of the 50.
    const rest = syms.filter(s => !prices[s]).slice(0, Math.max(0, MAX - used));
    (await inBatches(rest, 5, async s => { try { return [s, await fromGoogle(s)]; } catch { return [s, null]; } }))
      .forEach(([s, v]) => { if (v) prices[s] = { ltp: v.ltp, name: v.name, at, via: 'google' }; });
    const vias = new Set(Object.values(prices).map(v => v.via));
    const body = JSON.stringify({
      prices, missing: syms.filter(s => !prices[s]),
      source: vias.size > 1 ? 'Yahoo Finance and Google Finance (NSE)' : vias.has('google') ? 'Google Finance (NSE)' : 'Yahoo Finance (NSE)',
    });
    ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { 'Cache-Control': 'max-age=15' } })));
    return new Response(body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
  },
};
