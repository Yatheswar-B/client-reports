# Client report JSON: version 2 changes

The full mock data is in **`json.js`**: 14 subscriptions covering every scenario below. `index.html` shows all of it.
Every existing key stays and keeps its meaning. This version only **adds** keys and fixes a few values (part F).
The page still works on the old JSON. Any new key that is missing is read as "not available".

General rules:
- Send every date with its timezone: `"2026-12-01T11:26:03.929+05:30"`. A date on its own (`"2026-12-03"`) is fine for paid-on and effective dates.
- Send money as a plain number in rupees, with no formatting.
- Send `null` when a value is unknown or doesn't apply. Don't send `0` instead of `null`.

---

## A. Top level

| Key | Type | Meaning |
|---|---|---|
| `schema_version` | number | `2`. Tells the page which shape it is reading |
| `as_of` | datetime | When the figures were taken. Shown as "As of …" |
| `totals.overall.units_total` / `units_held` | number | Units across all live subscriptions / units holding a stock |
| `totals.overall.topped_up` | number | Total top-up money that has been applied (scheduled top-ups not included) |
| `totals.overall.closing_payout_due` / `closing_payout_paid` | number | Money from closed subscriptions still to pay out / already paid out |

---

## B. Units: the same for individual and basket subscriptions

Add this to **each subscription row** (`subscriptions.individual[]`, `subscriptions.basket[]`) and to **each strategy** (`strategies.*[]`):

```json
"units": {
  "total": 10,          // units on the subscription
  "unit_size": 110428.49,
  "held": 5,            // units holding a stock (an add-on stock of 3 units counts 3)
  "stocks_held": 5,     // distinct stocks held  (strategy object only)
  "empty": 5,           // units with no stock and no buy waiting
  "waiting": 0,         // units whose buy is placed but not filled
  "outside_units": 0    // money outside the units = capital − total × unit_size (strategy object only)
}
```
For a **basket** subscription, also send `units_after_basket` and `unit_size_after_basket`. These hold the sizes the next rotation will use. Send `null` when they are the same as now.

The page will show: **Stocks held 5 · Units 5 of 10 held**. This is the same line baskets already show.

### Units on each trade or stock row
| Key | Where | Meaning |
|---|---|---|
| `units` | individual `trades[]`, basket `stocks[]` | how many units this holding uses (`positions.units`): 1 normally, more after an add-on or a move |
| `is_averaged` | individual `trades[]` | true when an add-on or a move averaged into this lot |
| `held_qty` | both | shares still held. **Positive.** Replaces the negative `net_qty` (you can keep sending `net_qty`) |

---

## C. Subscription status: unsubscribe, move and reactivate

Add to **each subscription row and each strategy**:

| Key | Values |
|---|---|
| `status` | `active` / `paused` / `inactive` (the stored value) |
| `status_label` | `Active` / `Paused` / `Unsubscribing` / `Closed` / `Moving` / `Moved` |
| `status_reason` | short text, or null, e.g. "Moved into 6% I2 (Club holdings)" |

Add to **each strategy** (send `null` while the subscription is live):

```json
"unsubscribed": {
  "type": "drain",                 // drain | force_exit | move
  "label": "Drain",                // Drain | Force exit | Move
  "at": "2026-11-28T10:00:00+05:30",
  "move_option": null,             // keep | one_by_one | sell_all   (move only)
  "move_option_label": null,       // Club holdings | Drain and move | Force exit and move
  "moved_to": null,                // target strategy name, e.g. "6% I2" (move only)
  "sold": 2, "to_sell": 0,         // progress, e.g. "2/2 sold"
  "completed_at": "2026-12-01T13:40:00+05:30"   // null while still running
},
"closing_payout": {                // the capital_refund payable; null if none
  "kind": "capital_refund",
  "mode": "bank",                  // bank | mutual_fund | other_stock  (follows the payout type)
  "mode_label": "Bank",
  "destination": "HDFC Bank ••4521", // bank account / fund name
  "amount": 197507.47, "paid": 0, "outstanding": 197507.47,
  "state": "to_pay",               // to_pay | part_paid | paid
  "status_label": "To be paid",
  "paid_on": null
}
```

Why the page needs these:
- On drain or force exit, **capital does not change**. Without `closing_payout`, a closed subscription shows capital that the client no longer has, and nothing explains where the money went.
- After a move, the old subscription has **₹0 capital** and keeps any loss. The page has to show "Moved → 6% I2" rather than a subscription that looks empty. Nothing is paid out on a move.
- `returned_to_bank` can stay. It should equal `closing_payout.paid`. (The UI labels it "Closing payout", because the money does not always go to a bank.)

Rows that **show on the page**:
| `status_label` | Badge | Cards |
|---|---|---|
| Unsubscribing | amber | "Selling 1 of 3 stocks left · no new buys" |
| Closed | grey | "Closing payout ₹X → Bank (HDFC ••4521) · paid on …" or "· to be paid" |
| Moving | amber | "Moving to 6% I2 · Drain and move" |
| Moved | grey | "Moved to 6% I2 on …" |

---

## D. Top-ups

Add to **each strategy**:

```json
"top_ups": [
  {
    "id": "tu-101",
    "requested_at": "2026-12-02T10:05:00+05:30",
    "effective_from": "2026-12-02",
    "amount": 100000,
    "mode": "add_units",             // add_units | raise_unit_size | add_on
    "mode_label": "More units",      // More units | Bigger units | Into held stocks
    "state": "applied",              // applied | scheduled | cancelled | failed | funds_received
    "line": "₹1,00,000.00 on 02 Dec 2026 — more units",   // the scheduled_top_ups[].line text
    "before": { "capital": 1004284.9, "units": 9,  "unit_size": 111587.21 },
    "after":  { "capital": 1104284.9, "units": 10, "unit_size": 110428.49 }
  }
]
```
- A **scheduled** top-up has `before`/`after` = `null`. It is not counted in capital until it applies.
- Subscription rows get `topped_up` (applied total) and `scheduled_top_ups` (count).
- A trade bought by a top-up has `buy_type: "Top-up"` or `"Add-on"`, plus `top_up_id`. This lets the page tag it.

---

## E. Capital history: replaces `investments[]`

`investments[]` has only the first deposit. Replace it with every money movement on the subscription:

```json
"capital_history": [
  { "date": "…", "type": "funding",  "label": "First investment",  "amount": 1004284.9, "related_strategy": null },
  { "date": "…", "type": "top_up",   "label": "Top-up · More units", "amount": 100000,  "related_strategy": null },
  { "date": "…", "type": "move_in",  "label": "Moved in from 3.5% I1", "amount": 305000, "related_strategy": "3.5% I1" },
  { "date": "…", "type": "move_out", "label": "Moved to 6% I1",   "amount": -305000,  "related_strategy": "6% I1" },
  { "date": "…", "type": "closing_payout", "label": "Closing payout to bank", "amount": -197507.47, "related_strategy": null }
]
```
Money going out is a negative amount. Adding up all the `amount` values gives today's capital, before profit and loss.
`money_received[]` (from `GET …/money-received`) can be sent as-is: `[{ "from_strategy", "date", "amount", "option_label" }]`.

---

## F. Fixes to existing keys

| # | Now | Change to |
|---|---|---|
| 1 | Basket `"basket": "Basket 1"`, and `rotation` missing or 0-based | Each basket has `"rotation": 1, 2, 3…` (1-based). The page shows "Rotation N" |
| 2 | Basket stock has only `buy_charges` / `sell_charges` | Also send `buy_brokerage`, `buy_govt_charges`, `sell_brokerage`, `sell_govt_charges`. The same goes for basket `overview` |
| 3 | `profit_paid_out` 1647.55 on 2% B1, but `profit_note` says "not paid yet" | Send `profit_paid_out`, `profit_pending` and a per-basket `payout: {amount, state: none\|owed\|paid, paid_on}` |
| 4 | Payout type only inside the `description` text | `payout_type` (`compounding` / `no_payout` / `payout` / `payout_mutual_fund` / `payout_other_stock`), `payout_type_label`, `payout_frequency` (`on_close` / `monthly`), `payout_destination`. Also on each subscription row |
| 5 | Status values: `OPEN/CLOSED/PARTIAL/INTRADAY` for trades, `Held/Sold` for baskets | Use `OPEN/CLOSED/PARTIAL/INTRADAY` everywhere, plus `status_label` for display |
| 6 | Dates without a timezone | Add `+05:30` |
| 7 | 3% B1 is `type: basket` but has `trades` | Basket subscriptions always send `baskets: []`, even when empty |
| 8 | No price on held rows | `ltp` + `ltp_time` on each held row. This is the fallback until the WebSocket connects |
| 9 | Basket has no target value | `overview.target_value` (sell when the basket value reaches this) |
| 10 | `sell_type` | Add `"Unsubscribed"` (force exit), `"Book move"` and `"Target hit"`. Moved-in rows get `moved_from: "3.5% I1"` |

---

## G. Not needed in the client JSON

These are operations screens, not the client report, so leave them out: preview `issues[]`, refusal codes, `choices[]`, `unit_working`, Pending-units rows, activity log and notifications.

---

## H. Replacement (individual trades)

When a stock in an individual subscription is sold (target hit, or a single-stock force exit), the next stock on the replacement list is bought with that money. The client needs to see that link. These are the same blocks the Orders API already sends (`replacement`, `replaces`, `replaced_by`).

**On a sold trade row:**
```json
"replacement": {
  "status": "bought",            // bought | in_flight | pending | failed | not_due | not_applicable
  "label": "Replaced",           // backend wording, shown as-is ("Not replaced yet", "No replacement", …)
  "reason": "Sold at target. The next stock on the replacement list (LT) was bought with the money.",
  "idle_amount": null, "idle_amount_text": null,   // money waiting, e.g. 108807.7 / "₹1.09L" (pending only)
  "sold_on": "2026-11-28T11:42:05+05:30",
  "days_waiting": 0,
  "passed_over": [ { "priority": 1, "symbol": "HCLTECH", "exchange": "NSE", "reason": "Price is above its buy limit" } ],
  "note": null
},
"replaced_by": { "stock_name": "LT", "buy_date": "…", "buy_budget": 103777.33, "buy_spent": 98930.7 }
```

**On the buy row that replaced it:** `buy_type: "Replacement"` plus
```json
"replaces": { "stock_name": "TATASTEEL", "sold_on": "…", "sell_type": "Exit price hit", "funding_proceeds": 103777.33 }
```

Rules:
- Sales from **drain, force exit (unsubscribe) or move** are never replaced. Send `status: "not_applicable"` with a reason.
- `pending` / `failed` = money is waiting. The page shows a yellow box with `passed_over` (why each stock on the list was skipped) and marks the subscription **Needs attention**.
- Subscription row: `pending_replacements` (count). Totals: `pending_replacements`.
- New `sell_type` value: `"Force exit"` (one stock exited by the fund manager while the subscription stays active).

### H2. Replacement in a basket

A basket rotation can also lose a stock before the rotation sells, for example when the fund manager force-exits one stock. That unit is then filled again **inside the same rotation**, with the money from the sale. The stock comes from the **FM bucket list**, or the fund manager adds one **manually**.

Use the same keys as individual trades, on basket `stocks[]` rows:
- Sold row: `status: "CLOSED"`, `sell_type: "Force exit"`, `replacement` (same block as above), plus `replaced_by` once bought.
- `replacement.source`: `bucket_list` | `manual` (null while pending). `replacement.source_label`: "FM bucket list" / "Added manually".
- Replacement row: `role: "Replacement"`, `buy_type: "Replacement"`, `replaces: { stock_name, sold_on, sell_type, funding_proceeds }`, `budget` = the money from the sale.
- While the unit is empty: `replacement.status: "pending"`, `idle_amount`, `days_waiting`, `passed_over` (bucket-list stocks that were skipped, with why).
- Stocks sold with the whole basket at the rotation target are **not** replaced (the next rotation buys a new basket). Send `status: "not_applicable"`.
- The P&L of a force-exited stock is booked when it is sold: count it in `summary.net_profit` and `realized_pandl` straight away.
- Basket `overview`: `stocks` = stocks held now; the sold stock's sell charges go into `sell_charges`. Subscription `units.held` / `empty` and `pending_replacements` change with it.

## I. Units after a top-up

No new key. The page reads `top_ups[].before` / `after` (state `applied`) and shows on the Units card, e.g. **"+1 unit from top-up on 2 Dec (11 → 12)"** or **"Unit size ₹1L → ₹1.1L from top-up on 3 Dec"**. Make sure `before.units`, `after.units` and `unit_size` are filled on every applied top-up.

## J. Partially boughts and partial sales

A buy or sell order does not always fill in full. Example: a unit of ₹5,000 and a stock at ₹100 → order for 50 shares.

**Partially bought** (only 20 of 50 bought; the order expired):
```json
"buy_qty": 20,
"buy_fill": { "state": "part_filled", "ordered_qty": 50, "filled_qty": 20, "unfilled_qty": 30,
              "note": "Only 20 of 50 shares were available at the buy limit…" },
"residual_cash": 3000          // the money for the 30 not bought stays here
```
- Same keys on individual `trades[]` and basket `stocks[]`. `buy_amt` and charges are for the filled shares only.
- The unit counts as held. The unbought money is residual cash (free cash on the subscription).

**Partially sold** (all 50 bought, only 20 sold so far):
```json
"status": "PARTIAL", "status_label": "Partially sold",
"sell_qty": 20, "held_qty": 30,
"sell_fill": { "state": "part_sold", "ordered_qty": 50, "filled_qty": 20, "left_qty": 30,
               "note": "Only 20 of 50 shares found buyers; the sell order for the rest stays open." }
```
- **Individual:** `pandl` and `net_profit` are for the shares sold (with their share of the buy charges). They count in realized P&L now. The unit is replaced only after the last share sells: `replacement.status = "not_due"`.
- **Basket:** while a rotation is being sold, its `status` is `"PARTIAL"` with `status_label: "Partially sold"`. Stocks sold in full are `CLOSED` and their profit counts now; a stock still on sale is `PARTIAL` and is counted when its last share sells. `overview.units_sold` = units sold so far.
- **Part of a multi-unit stock** (e.g. RELIANCE uses 3 units after a top-up, 1 unit's shares sold): same `PARTIAL` + `sell_fill`, plus `units_sold` and `units_total` in `sell_fill`. The freed unit counts as empty in `units`.
- `sell_fills[]` / `buy_fills[]` can list each fill: `{ qty, price, at }`.
