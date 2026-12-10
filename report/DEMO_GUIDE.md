# Portfolio Report: demo guide

Open: the GitHub Pages link, or this folder with VS Code Live Server.
Prices: live from Google Finance through the Cloudflare Worker (`ltp-worker.js`, its URL is set in `LTP_WORKER` in index.html). If the Worker can't be reached, the pill says "Prices unavailable" and open positions are counted at their buy value.
Where it sits: Client Management → Client Details → **Report** tab (the same place as today)

---

## 1. Words in 1 line each

| Word | Means |
|---|---|
| Subscription | One strategy the client is in (e.g. 10% I2, 3.5% B1) |
| Total capital | Money in the subscription (first investment + top-ups + moved in − moved out) |
| Deployed / Free cash | In stocks now / cash waiting for the next buy |
| Current value | Stocks at today's price + free cash |
| Realized P&L / Net profit | Profit on stocks already sold, after charges |
| Unrealized P&L | Profit on stocks still held, at today's price (it moves) |
| Unit | Equal slice of capital; 1 unit buys 1 stock |
| "5 of 12 held" | 5 units hold a stock, 7 are cash waiting |
| avg | A top-up went into a stock already held, so it now uses more than 1 unit |
| Rotation | One basket bought and then sold at its target. The next basket is Rotation 2 |
| Payout type | Picked when subscribing: where profit goes (Compounding, No payout, Bank, MF, Stock) |
| Replacement | A stock is sold → the next stock on the replacement list is bought with that money. In a basket the unit is filled again in the same rotation, from the FM bucket list or added manually. Not done when the subscription is being stopped or moved, or when the whole basket sells at its target |
| Closing payout | Money left when a subscription closes. It goes where the payout type says (not always the bank) |

## 2. Status: what the colour means

| Badge | Means |
|---|---|
| 🟢 Active | Running normally |
| 🟡 Unsubscribing | Being stopped. No new buys. Sells, then closes |
| ⚪ Closed | All sold. Closing payout to be paid / paid |
| 🟡 Moving | Money is going into another subscription |
| 🟣 Moved | Money went into another subscription. Nothing was paid out |

How it can be stopped:
- **Sell at target, then close** (drain): each stock waits for its own target
- **Sell now, then close** (force exit): sells at today's price
- **Move**: the money goes into another subscription of the same client

## 3. Top-up types

| Type | Example |
|---|---|
| More units | 4 × ₹50k → 6 × ₹50k |
| Bigger units | 4 × ₹50k → 4 × ₹60k (each stock grows when it next sells) |
| Into held stocks | ₹1L into RELIANCE → RELIANCE uses 3 units |
| Scheduled | Set for a later date; nothing changes until that morning |

---

## 3b. Client 2: simple data (easier to learn from)
Click the **Client 2** badge next to the *Report* title (or open `index.html?client=2`). **Client 1** (the default) has every case. Made by `node make_simple.js` → `json_simple.js`.

Total capital **₹30,000**.

| Subscription | What happens |
|---|---|
| **10% I1** · Individual · Compounding · 3 × ₹4,000 | IOC bought 28 at ₹140, sold at ₹154.50 (10% target) → gross +₹406, charges ₹29, **realized +₹377**. The whole amount buys BPCL (replacement). NTPC, COALINDIA, BPCL still held → their profit/loss is **unrealized**. |
| **5% I1** · Individual · Payout · 2 × ₹3,000 | GAIL sold at its 5% target → **realized +₹123**, paid to the bank. The ₹3,000 unit buys SAIL. BANKBARODA still held. |
| **3.5% B1** · Basket · Compounding · 4 × ₹1,500 | **Rotation 1** (3–12 Nov) sold: net +₹167. **Rotation 2** (13–26 Nov) sold: net +₹161, each unit bigger (₹1,542) because profit stays in. **Rotation 3** (27 Nov) running, unit ₹1,582. |
| **5% B1** · Basket · Payout · 4 × ₹1,500 | Rotation 1 bought on 2 Dec, still running. No realized profit yet, only unrealized. |

**Realized** = profit from stocks already sold (after charges), fixed. **Unrealized** = today's price − buy price on stocks still held; it moves with the price. **Total P&L** = both added.

## 3c. Real clients
The badges with a green dot, **Arvind Kale** and **Milind Pendse**, show real client data (`json_arvind.js`, `json_milind.js`; `?client=arvind`, `?client=milind`).
- Prices (LTP) are live from Google Finance (NSE) via the Cloudflare Worker, refreshed every 15 seconds; the pill at the top shows the time of the last update. Google Finance can be up to 15 minutes delayed.
- Basket stocks have only total charges (brokerage and govt together), so basket brokerage shows "not in data".
- Data comes from the client sheets PRB4049 (Arvind) and PRB9529 (Milind). Regenerate from `report/` with `python3 make_real.py PRB4049.xlsx PRB9529.xlsx`: it reads `export_<client>.json` (the backend export) and writes `json_<client>.js` with the same fields.

## 4. Demo click-path (about 5 min)

0. The page opens on the client's **Activity** tab. Click **Report**: the client card and tabs slide away so the report gets the whole screen. The **←** button (or Esc) brings them back.
1. **Top line**: Total capital · Current value (live) · Total P&L (realized + unrealized) · Profit paid out · Brokerage. Hover any **?**, a column name, a status badge or a filter to see what it means (no separate glossary).
2. **One table, one screen**: every subscription with its status, capital, current value, P&L ₹ and %, units held, and **What's next**.
   - Filter: **All / Individual / Basket / ⚑ Needs attention** (shows only rows where something is happening).
   - Click a column name to sort. Type in search, e.g. "10%".
   - Switch to **Open positions** to see every stock held, live.
3. **Date filter** (top right): All time / This month / Last 3 months / This FY / Last FY / Custom range. It changes **Realized P&L, trades, rotations, top-ups and money in & out** to that period. Current value, holdings and units always show **today**. Example: Custom 1–7 Dec gives Realized −₹448; ✕ clears it.
4. **Click any row**: its details open as a full page inside the report (the breadcrumb shows Report › 10% I2). Use **‹ Prev / Next ›** to go through subscriptions; **←** or Esc goes back to the list.
5. In the panel, open **10% I2**: shows a top-up scheduled for 10 Dec. Units 5 of 12. Open the **Money in & out** tab: money moved in from 10% I1 and 6% I1, plus a ₹1L top-up.
6. Click **10% I1** (Moved): the banner says it was moved to 10% I2 and nothing was paid out. The trades stay as history.
6b. Still in **10% I2**, Trades tab: **BAJFINANCE** was force-exited → "● Replaced → KOTAKBANK" (click it to jump to KOTAKBANK, which says "↺ Replaces BAJFINANCE"). **ICICIBANK** hit target but is "▲ Not replaced yet · ₹1.09L waiting" — the yellow box says why (every stock on the list was skipped). The Units card shows "+1 unit from top-up on 2 Dec (11 → 12)".
6c. Still in **10% I2**: **HINDUNILVR** shows "20/46 · Partially bought": only 20 shares could be bought, so the rest of that unit stays as residual cash. **BHARTIARTL** is yellow "Partially sold": "20/47 · 27 left"; the profit on the 20 sold is already counted, and the unit is replaced only after the last share sells.
6d. Click **3.5% B3**: RAMRAT "5/9 · Partially bought" in a basket. Click **3.5% B2**: the rotation is "Partially sold" — 2 of 4 units sold (ARE&M, TCI, profit +₹237 so far), SHYAMCENT "426/1,065 · 639 left", NIFTYBEES still on sale.
7. Click **5% I1**: RELIANCE has 3 units ("avg"). The **Top-ups** tab shows all 3 types: Into held stocks, Bigger units and a scheduled one. One unit's shares (79/236) were sold → "Partially sold", Units "2 of 3 left", "1 of 3 units sold".
8. Click **3.5% I1** (Unsubscribing): 1 of 3 sold, 2 still to sell, then the money goes to the bank.
9. Click **8% I1** (Closed): closing payout ₹1,97,507 → Bank, to be paid.
10. Click **3.5% B1**: the rotations list, one row each (newest first): bought, sold, held for, stocks, invested, net profit, return with a small bar. Click a column name to sort (e.g. best Return). Click a row → that rotation opens as its own page with all its stocks; **‹ Rotation 1 / Rotation 2 ›** steps between them, **← All rotations** goes back. Tick 2–6 rotations → **Compare** shows them side by side (best net profit ★, stocks common to all in bold). **All / Running / Sold** and *Find a stock* help with 100+ rotations.
11. Click **6% B1** (Moving): the basket keeps running and moves to 10% B2 when it sells.
12. Click **10% B1**: the next rotation will be bigger (top-up kept as free cash). **TITAN** was force-exited inside the running rotation → "● Replaced → DABUR" (picked from the FM bucket list). DABUR says "↺ Replaces TITAN". The Rotations card says "1 replaced".
13. Click **10% B2**: **BRITANNIA** was force-exited and its unit is still empty → the yellow box says ₹93.9k is waiting for the fund manager to pick a stock (from the bucket list or manually). Units 4 of 5 held; the row shows under **⚑ Needs attention**.

14. **Send report** (top right, purple): pick **Date From** and **Date To** (same calendar as the rest of RBH; it opens on this month, or on the dates set in the report's date filter) and the subscriptions (leave empty = all), check the email, edit the message → **Preview PDF**. The preview is a formal A4 portrait statement on RBH letterhead: client and statement details, 1. Portfolio summary (capital and P&L), 2. Subscription summary, then one numbered section per subscription (key figures, transactions, holdings as on date, or for a basket the rotation summary and each rotation's stocks, then money in & out) and Notes. Names and "↑ Contents" are clickable links inside the PDF. **Download PDF** saves it; **Send to client** shows the sent confirmation (demo: nothing is emailed).

## 5. Say this first
- Prices are **live from Google Finance** (up to 15 min delayed). The real RBH app uses its own WebSocket feed.
- The numbers are **mock data**, built to show every case.

---

## 6. Ideas taken from other apps
- **Zerodha Console / Capitalmind PMS**: numbers in one flat line, one table, click to drill into a strategy without leaving the page.
- **smallcase**: Current value vs money put in; total returns = realized + unrealized. This gave us the **Current value** card.
- **Zerodha Console**: realized and unrealized P&L kept separate and shown after charges.
- **PMS statements**: a capital inflow/outflow table from day one. This gave us the **Money in & out** tab.
