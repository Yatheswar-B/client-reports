// Cloudflare Worker: live prices for the report demo (the only price source the page uses).
//   GET https://<your-worker>.workers.dev/ltp?s=TRENT,DMART
//   → { "prices": { "TRENT": { "ltp": 3295, "name": "Trent Ltd", "at": "..." } }, "missing": [], "source": "Google Finance (NSE)" }
//
// Reads each stock's Google Finance page (google.com/finance/quote/<SYMBOL>:NSE) and takes the first ₹ price
// after the company name. Answers are cached for 15 s. Stocks Google doesn't have (e.g. MCX SILVERMIC) come back in "missing".
//
//   GET https://<your-worker>.workers.dev/intraday?s=TRENT,DMART
//   → { "series": { "TRENT": { "prev_close": 3225, "points": [[1797220800, 3230.5], ...] } }, "missing": [], "source": "Yahoo Finance (NSE)" }
// Today's prices every 5 minutes (epoch seconds, IST market hours; the last trading day when the market is shut). Cached for 60 s.
// Deploy: Cloudflare dashboard → Workers & Pages → Create → Worker → paste this file → Deploy.

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36';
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

async function intradayFromYahoo(sym) {
  const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}.NS?interval=5m&range=1d`, { headers: { 'User-Agent': UA } });
  if (!r.ok) return null;
  const res = (await r.json())?.chart?.result?.[0];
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

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname === '/intraday') return intraday(url, ctx);
    if (url.pathname !== '/ltp') return new Response('Use /ltp?s=TRENT,DMART or /intraday?s=TRENT,DMART', { status: 404, headers: CORS });

    const syms = [...new Set((url.searchParams.get('s') || '').toUpperCase().split(','))].filter(s => SYM_OK.test(s)).sort().slice(0, MAX);
    const cacheKey = new Request(`https://ltp.cache/${syms.join(',')}`);
    const hit = await caches.default.match(cacheKey);
    if (hit) return new Response(hit.body, { headers: { ...CORS, 'Content-Type': 'application/json' } });

    const at = new Date().toISOString();
    const res = await Promise.all(syms.map(async s => {
      let v = null;
      try { v = await fromGoogle(s); } catch {}
      return [s, v && { ltp: v.ltp, name: v.name, at }];
    }));
    const prices = Object.fromEntries(res.filter(([, v]) => v));
    const body = JSON.stringify({
      prices, missing: res.filter(([, v]) => !v).map(([s]) => s),
      source: 'Google Finance (NSE)',
    });
    ctx.waitUntil(caches.default.put(cacheKey, new Response(body, { headers: { 'Cache-Control': 'max-age=15' } })));
    return new Response(body, { headers: { ...CORS, 'Content-Type': 'application/json' } });
  },
};
