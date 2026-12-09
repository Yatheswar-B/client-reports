// Builds json_simple.js: a small, easy-to-follow demo (2 individual + 2 basket subscriptions).
// Same format as json.js. Run: node make_simple.js
const fs = require('fs');
const full = JSON.parse(fs.readFileSync(__dirname + '/json.js', 'utf8'));
const r2 = n => Math.round(n * 100) / 100;
const AS_OF = full.as_of, LTP_T = AS_OF;
const t = (day, hm = '09:20') => `2026-${day}T${hm}:00+05:30`;

// Charges on one leg (buy or sell): brokerage incl. GST + govt & other charges.
const leg = amt => ({ brk: r2(amt * 0.00295), govt: r2(amt * 0.0006), all: r2(amt * 0.00355) });

// ---------------- Individual ----------------
function trade({ name, budget, price, buyOn, sellPrice, sellOn, sellType, ltp, target, replaces, buyType = 'New stock' }) {
  const qty = Math.floor(budget / (price * 1.00355)), buyAmt = r2(qty * price), b = leg(buyAmt);
  const x = {
    stock_name: name, units: 1, is_averaged: false,
    buy_date: buyOn, buy_qty: qty, buy_price: price, buy_amt: buyAmt,
    sell_date: null, sell_qty: null, sell_price: null, sell_amt: null,
    held_qty: qty, net_qty: -qty, exit_above: r2(price * (1 + target)),
    ltp: null, ltp_time: null, pandl: null,
    brokerage_incl_gst: b.brk, govt_and_other_charges: b.govt, total_charges: b.all,
    net_profit: null, residual_cash: r2(budget - buyAmt - b.all), status: 'OPEN',
    buy_type: buyType, sell_type: null, moved_from: null, top_up_id: null,
    buy_fills: null, sell_fills: null, rotation: 'Opening stock',
  };
  if (replaces) x.replaces = replaces;
  if (sellPrice) {
    const sAmt = r2(qty * sellPrice), s = leg(sAmt), pl = r2(sAmt - buyAmt);
    Object.assign(x, {
      sell_date: sellOn, sell_qty: qty, sell_price: sellPrice, sell_amt: sAmt, held_qty: 0, net_qty: 0,
      pandl: pl, brokerage_incl_gst: r2(b.brk + s.brk), govt_and_other_charges: r2(b.govt + s.govt),
      total_charges: r2(b.all + s.all), net_profit: r2(pl - b.all - s.all), status: 'CLOSED', sell_type: sellType,
    });
    x._proceeds = r2(sAmt - s.all);
  } else { x.ltp = ltp; x.ltp_time = LTP_T; }
  return x;
}
function linkReplacement(sold, next, why) {
  sold.replacement = { status: 'bought', label: 'Replaced', reason: why, idle_amount: null, idle_amount_text: null,
    sold_on: sold.sell_date, days_waiting: 0, passed_over: [], note: null };
  sold.replaced_by = { stock_name: next.stock_name, buy_date: next.buy_date, buy_budget: next._budget, buy_spent: next.buy_amt };
  next.replaces = { stock_name: sold.stock_name, sold_on: sold.sell_date, sell_type: sold.sell_type, funding_proceeds: sold._proceeds };
}
function individual({ name, target, capital, units, payout, start, trades }) {
  const open = trades.filter(x => x.status === 'OPEN'), closed = trades.filter(x => x.status === 'CLOSED');
  const realized = r2(closed.reduce((a, x) => a + x.net_profit, 0));
  const deployed = r2(open.reduce((a, x) => a + x.buy_amt, 0));
  const openBuyCharges = r2(open.reduce((a, x) => a + x.total_charges, 0));
  const paid = payout === 'payout' ? realized : 0;
  const free = r2(capital + realized - paid - deployed - openBuyCharges);
  trades.forEach(x => { delete x._proceeds; delete x._budget; });
  const S = {
    strategy: name, type: 'individual', target_pct: target,
    summary: { total_investment: capital, deployed_cash: deployed, free_cash: free, net_profit: realized, profit_paid_out: paid, profit_pending: 0, loss_in_capital: 0 },
    trades, status: 'active', status_label: 'Active', status_reason: null, profit_mode: payout === 'compounding' ? 'compounding' : 'payout',
    unsubscribed: null, closing_payout: null,
    capital_history: [{ date: start, type: 'funding', label: 'First investment', amount: capital, related_strategy: null }],
    top_ups: [], money_received: [],
    units: { total: units, unit_size: capital / units, held: open.length, stocks_held: open.length, empty: units - open.length, waiting: 0, outside_units: 0 },
    payout_type: payout, payout_type_label: payout === 'compounding' ? 'Compounding' : 'Payout',
    payout_frequency: payout === 'compounding' ? null : 'on_close', payout_destination: null,
  };
  return S;
}

// Client 2 has ₹30,000 in total: 10% I1 ₹12,000 · 5% I1 ₹6,000 · 3.5% B1 ₹6,000 · 5% B1 ₹6,000.
// 10% I1: compounding, 3 units of ₹4,000. IOC hits its 10% target and is sold; the whole amount buys BPCL.
const tgtA = 0.10;
const rel = trade({ name: 'IOC', budget: 4000, price: 140, buyOn: t('11-24', '09:18'), sellPrice: 154.5, sellOn: t('12-02', '11:05'), sellType: 'Exit price hit', target: tgtA });
const infBudget = rel._proceeds;
const inf = trade({ name: 'BPCL', budget: infBudget, price: 310, buyOn: t('12-02', '11:06'), ltp: 318.4, target: tgtA, buyType: 'Replacement' });
inf._budget = infBudget;
linkReplacement(rel, inf, 'Sold at its 10% target. The next stock on the replacement list (BPCL) was bought with the whole amount (compounding).');
const I1 = individual({ name: '10% I1', target: tgtA, capital: 12000, units: 3, payout: 'compounding', start: t('11-24', '09:15'), trades: [
  rel, inf,
  trade({ name: 'NTPC', budget: 4000, price: 355, buyOn: t('11-24', '09:18'), ltp: 344.8, target: tgtA }),
  trade({ name: 'COALINDIA', budget: 4000, price: 395, buyOn: t('11-24', '09:19'), ltp: 405.3, target: tgtA }),
] });

// 5% I1: payout, 2 units of ₹3,000. GAIL hits 5% and is sold; profit goes to the bank, the unit (₹3,000) buys SAIL.
const tgtB = 0.05;
const itc = trade({ name: 'GAIL', budget: 3000, price: 190, buyOn: t('11-25', '09:21'), sellPrice: 199.6, sellOn: t('12-03', '10:40'), sellType: 'Exit price hit', target: tgtB });
const sbi = trade({ name: 'SAIL', budget: 3000, price: 120, buyOn: t('12-03', '10:41'), ltp: 118.4, target: tgtB, buyType: 'Replacement' });
sbi._budget = 3000;
linkReplacement(itc, sbi, 'Sold at its 5% target. The profit was paid to the bank; the unit amount (₹3,000) bought the next stock on the list (SAIL).');
const I2 = individual({ name: '5% I1', target: tgtB, capital: 6000, units: 2, payout: 'payout', start: t('11-25', '09:15'), trades: [
  itc, sbi,
  trade({ name: 'BANKBARODA', budget: 3000, price: 245, buyOn: t('11-25', '09:22'), ltp: 251.3, target: tgtB }),
] });

// ---------------- Basket ----------------
function bStock({ name, budget, price, buyOn, sellPrice, sellOn, ltp }) {
  const qty = Math.floor(budget / (price * 1.00355)), buyAmt = r2(qty * price), b = leg(buyAmt);
  const x = {
    stock_name: name, buy_qty: qty, budget: r2(budget), buy_date: buyOn, buy_price: price, buy_amt: buyAmt,
    buy_charges: b.all, residual_cash: r2(budget - buyAmt - b.all),
    sell_date: null, sell_price: null, sell_amt: null, sell_charges: null, pandl: null, net_profit: null,
    status: 'OPEN', role: 'Original', status_label: 'Held', units: 1, held_qty: qty, moved_from: null,
    buy_brokerage: b.brk, buy_govt_charges: b.govt, sell_brokerage: 0, sell_govt_charges: 0, ltp: ltp ?? null,
  };
  if (sellPrice) {
    const sAmt = r2(qty * sellPrice), s = leg(sAmt), pl = r2(sAmt - buyAmt);
    Object.assign(x, { sell_date: sellOn, sell_price: sellPrice, sell_amt: sAmt, sell_charges: s.all, pandl: pl,
      net_profit: r2(pl - b.all - s.all), status: 'CLOSED', status_label: 'Sold', held_qty: 0, ltp: null,
      sell_brokerage: s.brk, sell_govt_charges: s.govt,
      replacement: { status: 'not_applicable', label: 'No replacement', reason: 'Sold with the whole basket at the rotation target. The next rotation buys a new basket.' } });
  }
  return x;
}
function rotation(n, unitSize, target, buyOn, sellOn, picks) {
  const stocks = picks.map(p => bStock({ ...p, budget: unitSize, buyOn, sellOn }));
  const sum = k => r2(stocks.reduce((a, x) => a + (x[k] || 0), 0));
  const sold = !!sellOn, budget = r2(unitSize * stocks.length);
  const buyAmt = sum('buy_amt'), net = sold ? sum('net_profit') : null;
  if (sold) {
    const pct = sum('pandl') / buyAmt;
    if (pct < target) throw new Error(`Rotation ${n}: basket only up ${(pct * 100).toFixed(2)}%, below the ${target * 100}% target`);
  }
  return {
    basket: `Basket ${n}`, basket_id: `BSK-S${n}`, status: sold ? 'CLOSED' : 'OPEN', rotation: n,
    overview: {
      buy_date: buyOn, sell_date: sellOn, stocks: stocks.length, units: stocks.length, invested: buyAmt, budget,
      buy_amt: buyAmt, buy_charges: sum('buy_charges'), residual_cash: sum('residual_cash'),
      sell_amt: sold ? sum('sell_amt') : null, sell_charges: sold ? sum('sell_charges') : 0,
      pandl: sold ? sum('pandl') : null, net_profit: net, return_pct: sold ? r2(net / buyAmt * 100) : null, target: target * 100,
      buy_brokerage: sum('buy_brokerage'), buy_govt_charges: sum('buy_govt_charges'),
      sell_brokerage: sum('sell_brokerage'), sell_govt_charges: sum('sell_govt_charges'), target_value: r2(buyAmt * (1 + target)),
    },
    stocks,
    stock_totals: { budget, buy_amt: buyAmt, buy_charges: sum('buy_charges'), residual_cash: sum('residual_cash'),
      sell_amt: sum('sell_amt'), sell_charges: sum('sell_charges'), pandl: sum('pandl'), net_profit: sum('net_profit') },
    status_label: sold ? 'Sold' : 'Bought', units: stocks.length, unit_size: r2(unitSize),
    payout: { amount: 0, state: 'none', paid_on: null },
  };
}
function basket({ name, target, capital, units, payout, start, baskets }) {
  const closed = baskets.filter(b => b.status === 'CLOSED'), open = baskets.find(b => b.status === 'OPEN');
  const realized = r2(closed.reduce((a, b) => a + b.overview.net_profit, 0));
  const paid = payout === 'payout' ? realized : 0;
  if (payout === 'payout') closed.forEach(b => { b.payout = { amount: b.overview.net_profit, state: 'paid', paid_on: b.overview.sell_date }; });
  const deployed = open ? open.overview.buy_amt : 0, openCharges = open ? open.overview.buy_charges : 0;
  const free = r2(capital + realized - paid - deployed - openCharges);
  const unitNow = open ? open.unit_size : r2((capital + realized - paid) / units);
  const held = open ? open.stocks.length : 0;
  return {
    strategy: name, type: 'basket',
    summary: { total_investment: capital, free_cash: free, net_profit: realized, profit_paid_out: paid, deployed_cash: deployed, profit_pending: 0, loss_in_capital: 0 },
    description: `${baskets.length} basket(s) bought · ${closed.length} sold · ${closed.length} rotation(s)`,
    baskets, profit_mode: payout === 'compounding' ? 'compounding' : 'payout', target_pct: target,
    status: 'active', status_label: 'Active', status_reason: null, unsubscribed: null, closing_payout: null,
    capital_history: [{ date: start, type: 'funding', label: 'First investment', amount: capital, related_strategy: null }],
    top_ups: [], money_received: [],
    units: { total: units, unit_size: unitNow, held, stocks_held: held, empty: units - held, waiting: 0, outside_units: 0, units_after_basket: null, unit_size_after_basket: null },
    payout_type: payout, payout_type_label: payout === 'compounding' ? 'Compounding' : 'Payout',
    payout_frequency: payout === 'compounding' ? null : 'on_close', payout_destination: null,
  };
}

// 3.5% B1: compounding basket, 4 units of ₹1,500. Rotation 1 and 2 sold at the 3.5% target, Rotation 3 running.
const tB = 0.035, capB = 6000;
const R1 = rotation(1, 1500, tB, t('11-03', '09:20'), t('11-12', '13:40'), [
  { name: 'IDFCFIRSTB', price: 70, sellPrice: 72.6 }, { name: 'PNB', price: 105, sellPrice: 108.9 },
  { name: 'TATASTEEL', price: 150, sellPrice: 155.5 }, { name: 'NHPC', price: 85, sellPrice: 87.9 }]);
const u2 = (capB + R1.overview.net_profit) / 4;
const R2 = rotation(2, u2, tB, t('11-13', '09:20'), t('11-26', '14:10'), [
  { name: 'WIPRO', price: 245, sellPrice: 242.5 }, { name: 'IRFC', price: 140, sellPrice: 148 },
  { name: 'ZOMATO', price: 230, sellPrice: 241.5 }, { name: 'YESBANK', price: 20, sellPrice: 20.9 }]);
const u3 = (capB + R1.overview.net_profit + R2.overview.net_profit) / 4;
const R3 = rotation(3, u3, tB, t('11-27', '09:20'), null, [
  { name: 'BEL', price: 300, ltp: 309.4 }, { name: 'ONGC', price: 245, ltp: 241.1 },
  { name: 'RECLTD', price: 480, ltp: 488.2 }, { name: 'GMRAIRPORT', price: 85, ltp: 83.9 }]);
const B1 = basket({ name: '3.5% B1', target: tB, capital: capB, units: 4, payout: 'compounding', start: t('11-03', '09:15'), baskets: [R1, R2, R3] });

// 5% B1: payout basket, 4 units of ₹1,500. Rotation 1 bought on 2 Dec, still running.
const B2 = basket({ name: '5% B1', target: 0.05, capital: 6000, units: 4, payout: 'payout', start: t('12-02', '09:15'), baskets: [
  rotation(1, 1500, 0.05, t('12-02', '09:20'), null, [
    { name: 'POWERGRID', price: 310, ltp: 316.4 }, { name: 'HINDALCO', price: 690, ltp: 701.3 },
    { name: 'ASHOKLEY', price: 220, ltp: 216.8 }, { name: 'NMDC', price: 70, ltp: 71.6 }]),
] });

// ---------------- Summary rows + totals ----------------
function subRow(S) {
  const isB = S.type === 'basket';
  const open = isB ? (S.baskets.find(b => b.status === 'OPEN')?.stocks.length || 0) : S.trades.filter(x => x.status === 'OPEN').length;
  const closed = isB ? S.baskets.filter(b => b.status === 'CLOSED').reduce((a, b) => a + b.stocks.length, 0) : S.trades.filter(x => x.status === 'CLOSED').length;
  return {
    strategy: S.strategy, type: S.type, capital: S.summary.total_investment, deployed_cash: S.summary.deployed_cash,
    free_cash: S.summary.free_cash, returned_to_bank: 0, realized_pandl: S.summary.net_profit, profit_paid_out: S.summary.profit_paid_out,
    open_positions: open, closed, status: S.status, status_label: S.status_label,
    units: { total: S.units.total, unit_size: S.units.unit_size, held: S.units.held, empty: S.units.empty, waiting: 0 },
    topped_up: 0, scheduled_top_ups: 0, closing_payout_due: 0, payout_type: S.payout_type, payout_type_label: S.payout_type_label,
    moved_to: null, basket_rotations: isB ? S.baskets.length : null, pending_replacements: 0,
  };
}
const subs = { individual: [I1, I2].map(subRow), basket: [B1, B2].map(subRow) };
const tot = rows => {
  const s = k => r2(rows.reduce((a, x) => a + (x[k] || 0), 0));
  return { capital: s('capital'), deployed_cash: s('deployed_cash'), free_cash: s('free_cash'), returned_to_bank: 0,
    realized_pandl: s('realized_pandl'), profit_paid_out: s('profit_paid_out'), open_positions: s('open_positions'), closed: s('closed'),
    subscription_count: rows.length, units_total: rows.reduce((a, x) => a + x.units.total, 0), units_held: rows.reduce((a, x) => a + x.units.held, 0),
    topped_up: 0, closing_payout_due: 0, closing_payout_paid: 0, pending_replacements: 0 };
};
const out = {
  schema_version: full.schema_version, report: full.report, as_of: AS_OF,
  client: { client_code: 'DMO0002', name: 'Demo Client Two', mobile: '9000000002', email: 'client2@example.com', account_status: 'active', address: null }, subscriptions: subs,
  totals: { overall: tot([...subs.individual, ...subs.basket]), individual: tot(subs.individual), basket: tot(subs.basket) },
  strategies: { individual: [I1, I2], basket: [B1, B2] }, legend: full.legend,
};
fs.writeFileSync(__dirname + '/json_simple.js', JSON.stringify(out, null, 2) + '\n');
console.log('json_simple.js written');
for (const S of [I1, I2, B1, B2]) console.log(S.strategy.padEnd(8), 'capital', S.summary.total_investment, '| realized', S.summary.net_profit, '| paid out', S.summary.profit_paid_out, '| deployed', S.summary.deployed_cash, '| free', S.summary.free_cash);
for (const R of [R1, R2, R3]) console.log('  Rotation', R.rotation, 'unit', R.unit_size, 'invested', R.overview.invested, 'gross', R.overview.pandl, 'net', R.overview.net_profit, 'return', R.overview.return_pct + '%');
