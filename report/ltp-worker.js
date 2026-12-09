// Cloudflare Worker: live prices for the report demo (the only price source the page uses).
//   GET https://<your-worker>.workers.dev/ltp?s=TRENT,DMART
//   → { "prices": { "TRENT": { "ltp": 3295, "name": "Trent Ltd", "at": "..." } }, "missing": [], "source": "Google Finance (NSE)" }
//
// Reads each stock's Google Finance page (google.com/finance/quote/<SYMBOL>:NSE) and takes the first ₹ price
// after the company name. Answers are cached for 15 s. Stocks Google doesn't have (e.g. MCX SILVERMIC) come back in "missing".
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

export default {
  async fetch(req, env, ctx) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url);
    if (url.pathname !== '/ltp') return new Response('Use /ltp?s=TRENT,DMART', { status: 404, headers: CORS });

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
