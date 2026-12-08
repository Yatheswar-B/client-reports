# Unsubscribe and Top-up — every scenario in one place

This file covers what each action does, the APIs, the rules, the refusal codes and a scenario table for every case.
Each part links to the deeper docs. Where an older test guide disagrees with this file, this file follows the
current code. The differences are listed in §6.

| Topic | Code | Deeper doc |
|---|---|---|
| Unsubscribe (drain / force exit) | `trading_service/utils.py` (`unsubscribe_subscription`), `operations_service/book_move.py` (`preview_plain_unsubscribe`) | [testing_unsubscribe.md](testing_unsubscribe.md) |
| Unsubscribe → Move | `operations_service/book_move.py` | [book_move.md](book_move.md), [testing_book_move.md](testing_book_move.md) |
| Top-up | `trading_service/top_up.py` | [top_up.md](top_up.md) |
| Reactivate | `trading_service/reactivate.py` | [reactivate.md](reactivate.md) |
| Unsubscribes tab / money received | `client_service/unsubscribes.py` | [view_status_samples.md](view_status_samples.md) |
| FE build guide | — | [unsubscribe_move_and_top_up_frontend.md](unsubscribe_move_and_top_up_frontend.md) |

---

## 1. APIs

| Method | Path | Perm | What |
|---|---|---|---|
| GET | `/v1/trade/subscriptions/unsubscribe/preview?subscription_id=&type=` (+ move params) | `Subscription:Read` | What unsubscribing ONE book would do. Changes nothing |
| POST | `/v1/trade/subscriptions/unsubscribe` | `Subscription:Update` | `{subscription_ids[], type: drain\|force_exit\|move, move_to?, remarks?}` |
| GET | `/v1/clients/user/{user_id}/unsubscribes` | `Client:Read` | Unsubscribes tab: every unsubscribed or moving book, what it waits for, and where the money went |
| GET | `/v1/trade/subscriptions/{id}/money-received` | `Subscription:Read` | Every book that moved money INTO this one |
| GET | `/v1/trade/subscriptions/{id}/top-up/preview` | `Subscription:Read` | What a top-up would do. Changes nothing |
| POST | `/v1/trade/subscriptions/{id}/top-up` | `Subscription:Update` | Carry the top-up out (or schedule it) |
| DELETE | `/v1/trade/subscriptions/{id}/top-up/{top_up_id}` | `Subscription:Update` | Cancel a scheduled top-up |
| GET / POST | `/v1/trade/subscriptions/{id}/reactivate[/preview]` | Read / Update | Switch a paused, unsubscribed or closed book back on |

**The preview and the POST run the same plan.** A change the preview calls fine is one the POST accepts. A block
seen on the preview is refused by the POST with a 409, and nothing is changed.

---

## 2. Unsubscribe

### 2.1 The three types

```
Unsubscribe
 ├─ drain       no new buys; each holding sells at its own exit price;
 │              after the LAST sale the book closes and its free cash is refunded to the client
 ├─ force_exit  no new buys; every holding is sold NOW at the live price (market hours only);
 │              after the last sale fills the book closes and the free cash is refunded
 └─ move        the book goes into ANOTHER book of the same client (one book per call)
     ├─ Into:   an existing book (merge, `target_subscription_id`)
     │          or a new book (switch, `strategy_id` + `level`; next cycle label, e.g. 6% I2)
     └─ How (`move_to.option`):
          keep        "Club holdings"       stocks + cash go across as they are, at once, any time
          one_by_one  "Drain and move"      each stock sells at its exit; its money moves when it sells
          sell_all    "Force exit and move" everything sells now; the cash moves when the last sale fills
```

Plain example: client TEST01, book **3.5% I1**, ₹3,00,000 capital, 3 units of ₹1,00,000, holding HDFC, INFY
and TCS, with ₹5,000 free.

- **Drain:** the book shows *Unsubscribing*. When HDFC hits its exit it sells, and nothing is bought back. Then INFY
  and TCS sell. The book goes *Closed*, and all its free cash becomes ONE **capital refund** on the Payouts worklist.
- **Force exit:** the three exit sells are cancelled and re-placed at the live price now. When all three fill, the
  book is *Closed* and the refund is written the same way.
- **Move, Club holdings → 6% I1:** HDFC, INFY and TCS join 6% I1 at their own buy prices, with new exit prices at
  6%, and the ₹5,000 joins its free cash. 3.5% I1 reads *Moved*.

### 2.2 Rules that apply to all types

| Rule | Detail |
|---|---|
| Capital never changes on drain / force exit | It stays the amount invested. The money that leaves is the **refund** (a `capital_refund` payout accrual). A CapitalMovement is written only when Operations settles it |
| Waiting buys are cancelled FIRST | Drain, force exit and every move except a basket on Drain and move cancel buys on the market (top-up add-ons included) and top-up parts not yet done. A refused broker cancel → 409, nothing changed |
| No refill | A sale on an unsubscribing or moving book never buys a replacement, and raises no "replacement list missing" alert |
| Nothing held | Drain or force exit on a book holding only cash closes it **at once** (`closes_now`), with the refund written immediately. This works at any hour |
| After-hours | **Force exit WITH holdings** and **Sell all** are refused while the market is shut (409 `market_closed` / block `outside_window`). Drain, Club holdings and Drain and move run at any time |
| Bulk | drain / force_exit take many ids. Each book is processed on its own, so one bad id does not undo the others. `move` takes **one** book (422 otherwise) |
| Who | An FM may unsubscribe only their own clients' books (403 per result) |
| Undo | Only **Reactivate**. A subscription PUT cannot clear `is_unsubscribed` or change an unsubscribed book's `status` (400) |
| Notifications | The FM + Admin/Dealer/Operations get *subscription unsubscribed* and, later, *force exit completed*. Clients are never notified |

### 2.3 Status the screens show

| Moment | `status` stored | `status_label` |
|---|---|---|
| Drain / force exit, stocks still held | `paused` | **Unsubscribing** |
| Everything sold, or nothing was held | `inactive` | **Closed** |
| Move started, still selling (one_by_one / sell_all) | `paused` | **Moving** |
| Move finished | `inactive` | **Moved** (the reason names the target) |

Every order and holding row carries `subscription.unsubscribed` `{type, label, at}`, which is null while the book is
live. A moved or moving book reads `type: "move"` + `move_option` + `moved_to`.

### 2.4 Drain / force-exit preview

`GET …/unsubscribe/preview?subscription_id=…&type=drain|force_exit`. The preview returns:

- **Per holding:** LTP, exit price, `sell_at` (force exit = LTP, drain = exit price, basket stock = the basket's
  target), charges on the client's own rates, `you_get` and profit, plus `product` (bought today = intraday,
  otherwise delivery) and `charges_note`.
- **`totals`:** free cash + sales − profit paid out = **`refund`**.
- **`summary`**, **`closes_now`**, **`baskets[]`** (what happens to each running basket), **`waiting`** (the buys
  that will be cancelled) and **`same_either_way`** (when nothing is held, the FE shows one *Close* choice, sent as
  drain).
- **`issues[]`**, each a block, warn or info:

| Code | Severity | When |
|---|---|---|
| `cannot_unsubscribe` | block | not active / already unsubscribed / deleted / unfunded |
| `market_closed` | block | force exit with holdings, market shut |
| `no_exit_price` | warn | drain: a holding with no exit price never sells, so the book never closes |
| `no_price` / `no_live_price` | warn | force exit: the stock can't be priced, or is valued at its last traded price |
| `waiting_cancelled` | info | buys that will be cancelled first |

### 2.5 Move — details

**Preview:** `type=move&option=…&target_subscription_id=…` (merge) or `&strategy_id=&level=` (switch). Optional
params: `no_of_units`, `unit_size`, `payout_*` and `fund_manager_id` (switch; defaults to the old book's FM).
Sending just `option` already returns **`outgoing`**, which shows the money leaving before a target is picked.

| Rule | Detail |
|---|---|
| Options follow the book | Holdings → all three. Only free cash → just Club (labelled Move). Nothing → none. A basket book's `one_by_one` reads "Moves when the basket completes" |
| Same company in the target | Averaged into that lot (`combine`). If it is held in ANOTHER cycle of the strategy → `needs_choice`, answered with `choices: {position_id: "put_in_existing"\|"sell"}` (`sell` is not possible on keep) |
| Units on the target | The target keeps its unit size. A moved stock counts as the target's whole units its money fills (`units_worth`, floor, min 1) and is stored on `positions.units`. The person may type `no_of_units`, in which case unit size = money ÷ units (never fewer units than the stocks held). A running basket target stores the typed number as `units_after_basket`, applied when that basket sells |
| Capital on the target | Grows by the money that ACTUALLY arrives (free cash + stocks at cost, or real sale proceeds). The old book ends at ₹0 capital. A loss stays on the old book |
| Exit prices | Moved into an individual book: re-priced to the target's strategy %. A hand-set price and a carried switch goal are cleared. Moved into a basket: no per-stock sell |
| Club holdings and waiting sells | Each stock's waiting sell is the SAME order, re-pointed to the target and re-priced. It is cancelled only when the stock is averaged into a lot or goes into a basket |
| Drain and move, individual | Free cash goes at the START. Each sale moves ALL its money at once, and both books' units are recounted |
| Drain and move, basket | The basket stays ACTIVE (Add Stocks and approvals still work). Everything moves when the whole basket has sold |
| Drain and move needs exit prices | Block `no_exit_price` (the dialog lets the person set the price on the spot) |
| Sell all | Uses the force-exit engine on the subscription scope. The cash moves when the last sell is final. No live price → 503, and the book goes back to active with nothing sold |
| Continue move | On a Moving book: `{"type":"move","move_to":{"option":"sell_all"}}` with no target sells what is left |
| Profit rules | Profit made on the OLD book's sales follows the old book's payout rule. A moved stock that sells later follows the TARGET's rule. `payout_notes` warns e.g. "₹X earned under the payout rule will be reinvested, not paid" |
| Paper trail | Linked refund + funding/top_up capital movements (`related_movement_id`), activity rows `book_move_started` / `book_moved_out` / `book_moved_in`, and Order Book type **Book move** on its sells |

**Move refusal codes** (preview `issues[]`; POST → 409 `blocked` with the preview attached):

| Code | When |
|---|---|
| `target_missing` / `strategy_missing` | no target picked (hidden on the outgoing-only preview) |
| `target_same_book` / `target_other_client` / `target_closed` / `target_triggered` | bad merge target, or its basket is selling |
| `strategy_level` / `bad_level` / `bad_unit_size` / `bad_units` / `payout_schedule` / `bad_fund_manager` | bad switch settings |
| `book_closed` / `operation_running` / `already_moving` / `option_not_available` | the old book can't move like this |
| `outside_window` | Sell all outside market hours |
| `no_exit_price` | Drain and move with a holding that has no exit price |
| warn `fund_manager_differs` / `market_cap_differs` / `stocks_need_choice` | allowed, but shown |
| info `left_over` / `units_need_more` / `units_after_basket` / `waiting_cancelled` | explanation only |
| 409 `needs_choice` / `sell_not_possible` / `order_not_cancelled` | POST only |

### 2.6 Unsubscribe scenarios

**Refusals — after each one, nothing must change**

| ID | Scenario | Expected |
|---|---|---|
| U-R1 | `type: "pause"` / empty list / non-UUID id | 422 |
| U-R2 | Unknown id | result `success:false, code 404` |
| U-R3 | Already unsubscribed / paused / unfunded / deleted book | result 409 (deleted: 404 or 409) |
| U-R4 | FM unsubscribes another FM's client | result 403 |
| U-R5 | `move_to` sent with drain / force_exit | 422 "use type 'move'" |
| U-R6 | `type: move` with 2 ids, or with no `move_to` | 422 |
| U-R7 | Same id twice in the list | processed once |
| U-R8 | Force exit with holdings at 17:00 | 409 `market_closed` |
| U-R9 | Two tabs unsubscribe the same book at once | one succeeds, the other gets 409; only one force exit runs |

**Drain**

| ID | Scenario | Expected |
|---|---|---|
| U-D1 | Book holding stocks | *Unsubscribing*. Exit sells untouched. Waiting buys cancelled. FM + oversight notified |
| U-D2 | New list approved / 09:16 run | nothing bought for this book |
| U-D3 | One stock sells | profit routed per payout type, no replacement, book still Unsubscribing |
| U-D4 | Exit expires at 15:30 | re-armed at 09:05 the next day |
| U-D5 | Last stock sells | *Closed*. Free cash → 0, ONE `capital_refund` payable, capital unchanged, deployed 0 |
| U-D6 | Book holding nothing | *Closed* in the same call, refund written at once |
| U-D7 | Empty unit on the book | not bought, not on Pending units (`idle 0`) |
| U-D8 | Payout book sells at a profit | a profit payout for the trade + the refund for the rest. Nothing is counted twice |
| U-D9 | Sale at a loss | no profit payout; refund = what is left |
| U-D10 | Partly sold holding | the book must NOT close while a `partial` holding still has shares |
| U-D11 | Edit exit price / sell hold while draining | allowed; still drains |
| U-D12 | Holding with no exit price | preview warns `no_exit_price`: the book will never close |

**Force exit** (09:15–15:30, worker running)

| ID | Scenario | Expected |
|---|---|---|
| U-F1 | Book holding stocks | exits Cancelled + one sell per stock at the live price (Order Book type **Unsubscribed**), one force-exit history row `in_progress` |
| U-F2 | All sells fill | no replacement buys. Force-exit row `completed`. Book *Closed*, refund written |
| U-F3 | One sell expires at 15:30 | book stays Unsubscribing; the force-exit row stays open |
| U-F4 | Book holding nothing | *Closed* at once, no force-exit row |
| U-F5 | No live price for a stock | that stock's exit sell is KEPT (priced first, cancelled second); the worker retries |
| U-F6 | Exit already part-filled | only the unfilled part is cancelled; the new sell covers the remaining shares |
| U-F7 | Any time during it | never two live sells on one holding |
| U-F8 | Worker down | book Unsubscribing, no sells until the worker starts |
| U-F9 | Breakdown of a force-exit sell | "Stays as free cash" — no next-buy budget |

**Baskets**

| ID | Scenario | Expected |
|---|---|---|
| U-B1 | Drain a basket book | no per-stock exits; the basket sells as a whole at its target (or by hand on the Heat Map) |
| U-B2 | Basket target hits | ONE *Whole basket* profit payout (payout book) + the refund; book Closed |
| U-B3 | Force exit a basket book | every basket stock sold now; no new basket bought |
| U-B4 | Pending units | the book is not a `basket_to_buy` row; Add stocks / Approve are refused |

**Move** (full matrix with figures: [testing_book_move.md](testing_book_move.md) §4–§8)

| ID | Scenario | Expected |
|---|---|---|
| U-M1 | Individual → individual, merge, Club | stocks move, exits re-priced at the target %, a same-company stock is averaged (2 units, `is_averaged`), unit size = the target's |
| U-M2 | Individual → individual, switch | new book named with the next label (e.g. 6% I2). Settings copied from the old book, editable |
| U-M3 | Individual → basket, merge | stocks join the target's running basket, no per-stock sells, basket target re-sized |
| U-M4 | Individual → basket, switch | new basket book with a new basket code. Empty units wait on Pending as `basket_to_buy` |
| U-M5 | Basket → individual | old basket closes (Whole basket payout if profit is owed); stocks get their own exits. A stock already above its new exit sells at 09:05 |
| U-M6 | Basket → basket | same-company stock combined; the rest join the target basket |
| U-M7 | Stock already in another cycle | `needs_choice` → `put_in_existing` sends it to that book |
| U-M8 | Drain and move, individual | free cash moves now; each sale moves its whole money; old book Moved after the last one |
| U-M9 | Drain and move, basket | basket keeps running; everything moves when it completes |
| U-M10 | Force exit and move | old book Moving → Moved when every sell fills; profit follows the old book's rule |
| U-M11 | Force exit and move, no price | 503; old book active again; a just-created switch book is removed |
| U-M12 | Continue move | sells the rest into the same target |
| U-M13 | Typed `no_of_units` | unit size = money ÷ units. Running basket target → `units_after_basket`, applied when it sells |
| U-M14 | After any move | old book ₹0 capital. Linked refund + top-up pair. Client total across books unchanged. Old history stays on the old book |
| U-M15 | Top-up / reactivate a Moving book | blocked `book_moving` / refused `moved` |

### 2.7 Afterwards — where it shows

| Screen | What |
|---|---|
| Unsubscribes tab | `status` in_progress/completed, `waiting[]`, `moved[]`, `target` or `refund` (owed / paid), `summary` (held now, `4/8 sold`, profit kept / paid out, loss, net P&L) |
| Payouts | the `capital_refund` payable (To pay → Paid on settle) |
| Pending units | `book_moving` row (button `continue_move`) |
| Action needed badge | a moving book counts |
| Activity log | Unsubscribed (who + capital / free cash / units / holdings at that moment), Book closed (refund), Subscription move rows |
| Subscription list filter | `status=unsubscribing\|closed\|moving\|moved` (and `unsubscribed` = unsubscribing + closed) |

---

## 3. Top-up

### 3.1 The three modes

Example book: 4 units of ₹50,000, all held (A, B, C, D).

| `mode` | Label | What it does | Available when | Example |
|---|---|---|---|---|
| `add_units` | More units | more units at the same size, bought off today's list (basket: wait for approval). Outside hours: at the next open | amount ≥ one unit | +₹1,00,000 → 6 units of ₹50,000 |
| `raise_unit_size` | Bigger units | same units, each bigger. Asks WHEN with `grow` (§3.3) | the book has units | +₹40,000 → 4 units of ₹60,000 |
| `add_on` | Into held stocks | averaged into the picked stocks, in whole units each, split evenly; one stock picked = everything into it (`all_in_one` alias) | the book holds a stock and amount ≥ one unit | +₹1,00,000 into A → A holds 3 units |

If `mode` is left out of the preview, the server picks More units (amount ≥ one unit) or else Bigger units.
`choices[]` lists all three with `available` / `why_not`.

### 3.2 The options around it

| Field | Values | Rule |
|---|---|---|
| `leftover` | `free_cash` (default) / `raise_unit_size` / `add_on` | Money that isn't a whole unit never blocks. On a running basket, `raise_unit_size` is not offered (`leftover_not_available`) |
| `spread_idle` | true / false | Money already OUTSIDE the units (capital − units × unit size): keep it, or put it into the units (unit size = capital ÷ units). It also takes the left-over. A buy not yet filled counts as `waiting`, never as "outside" |
| `effective_from` | date | Default today. A later date → scheduled (§3.5). A past date → `date_in_past` |
| `grow` | `now` / `next` | Bigger units only (§3.3) |
| `confirm_large` | bool | Needed above `TOP_UP_CONFIRM_ABOVE` (₹25 lakh) or 3× capital. Above `TOP_UP_MAX_AMOUNT` (₹10 crore) the top-up is refused |

### 3.3 Bigger units — `grow`

Example: 3 units of ₹1,00,000, top-up ₹60,000.

| `grow` | Individual book | Running basket |
|---|---|---|
| `now` | unit size → ₹1,20,000 at once; each held stock gets ₹20,000 more (one buy each, no units added); an empty unit's share waits in free cash | the same, and the target re-sizes when the buys fill. Refused (`basket_selling`) once the target has hit |
| `next` (default) | unit size rises; each stock moves up to it when it sells | money waits as free cash; the next basket is bought at ₹1,20,000 a unit (`units_after_basket`) |

A running basket's unit size is never changed by a top-up in any other way. "Bigger units" there keeps the money
as free cash (`kept_for_next_basket`), and the next basket's preview offers to put it into the units.

### 3.4 What the POST does

The top-up is split into **parts, one `subscription_top_ups` row each**. Each part brings its own money in:
capital and free cash go up, and one dated `top_up` capital movement is written.

| Part | Applied as |
|---|---|
| `add_units` | units + k; the book's buy run is queued (first N buys tagged *Top-up* in the Order Book) |
| `raise_unit_size` | unit size + amount ÷ units |
| `grow_held` | (Bigger units now) one buy per held stock, 0 units added |
| `add_on` | one buy linked to the holding, priced off a fresh price one tick over, count cut to the money; the part stays `funds_received` until it fills |
| `next_basket` | free cash now + `units_after_basket` |
| `free_cash` | money only |

- **One press = one top-up.** The same parts on the same book within 60 seconds → 409 `duplicate_top_up`.
- **Add-on fills:** the average is re-blended, the exit is re-priced, `positions.units` + k and book units + k.
  This is counted once, when the order has FULLY filled.
- **Add-on ends short:** only whole units the filled money covers are counted.
- **Add-on filled nothing:** it is re-placed at 09:16.
- **Add-on, stock sold before it applies:** the part is `failed` and its money stays as free cash.
- **A holding of N units sells as N:** its money splits into N refills.
- **Activity log:** one row per top-up (*Top-up* / *Top-up bought* / *Top-up scheduled*), with before→after sizing.

### 3.5 Scheduled top-up

A later `effective_from` changes nothing until that morning: no money, no capital movement, no units.

- Every subscription row carries `scheduled_top_ups[]` with a `line` (`₹1,30,000.00 on 23 Nov 2026 — more units,
  kept as free cash`).
- Pending shows a `top_up_scheduled` row, and the book counts toward *Action needed*.
- `apply_due_top_ups` applies it first thing in the 09:16 `place_deferred_buys` run.
- `DELETE …/top-up/{top_up_id}` cancels it. This is refused with 409 once the top-up has been applied.

### 3.6 Preview output

The preview returns:

- **The book and the result:** `book` (free cash = the deployable figure the subscription row shows, with
  `residual_cash` beside it), `mode`, `after` (incl. `money` and `per_unit`), `held_stocks[]` (the picker) and
  `stocks[]` (each add-on's buy, the new average and the exit).
- **The choices:** `choices[]`, `leftover_choices[]`, `grow_choices[]` and `unit_working` (`now` / `after`:
  capital · units · unit size · inside · waiting · OUTSIDE).
- **The text and the verdict:** `summary`, `when`, `story` `{now, steps, after}`, `issues[]` and `can_top_up`.

**A loss still counted in capital is shown.** `book.loss` = capital − (free + deployed) − broker-returned. The story
adds *Loss so far (still in capital)* and *Each unit can buy* (= min(unit size, money ÷ units)).

**Top-up codes:**

| Code | Severity | When |
|---|---|---|
| `mode_not_available` | block | the chosen mode can't work (`why_not` says why) |
| `choose_stock` / `fewer_units_than_stocks` / `not_held` | block | add-on stock picking |
| `book_closed` / `book_moving` / `no_unit_size` | block | the book can't take money |
| `date_in_past` / `amount_too_large` / `leftover_not_available` / `basket_selling` | block | bad input |
| `book_paused` | warn | allowed; nothing is bought while paused |
| `idle_units` | warn | More units while the book already has empty units |
| `large_amount` | warn | `needs_confirm: true` |
| POST 409 `blocked` / `duplicate_top_up` / `confirm_large_amount` | — | nothing changed |

### 3.7 Top-up scenarios

Book: 4 units of ₹50,000, A–D held, unless the row says otherwise.

**Preview**

| ID | Scenario | Expected |
|---|---|---|
| T-P1 | ₹1,00,000, no mode | `add_units` picked, units 4 → 6 |
| T-P2 | ₹40,000, no mode | `raise_unit_size` picked; the other two disabled with "Needs at least ₹50,000.00 — one unit." |
| T-P3 | Book holds nothing | Into held stocks disabled: "This subscription holds no stock." |
| T-P4 | ₹40,000 + `mode=add_units` | block `mode_not_available`, `summary: null` |
| T-P5 | add_on with no stock / 3 stocks for 2 units | `choose_stock` / `fewer_units_than_stocks` |
| T-P6 | ₹1,00,000 into A | A: 1 → 3 units, quantity to buy, new average, new exit |
| T-P7 | ₹1,30,000 More units | 2 units + ₹30,000 left over; choices Keep / Spread (₹55,000) |
| T-P8 | `leftover=add_on` without add_on mode | 400 |
| T-P9 | amount 0 / bad mode / past date | 400 / 400 / `date_in_past` |
| T-P10 | Future date | `when` = "On DD Mon YYYY, at the morning run." |
| T-P11 | 11:00 vs 17:00 | "Now — the buy goes out straight away." vs "At the next market open…" |
| T-P12 | Paused / closed / moving book | warn `book_paused` / block `book_closed` / block `book_moving` |
| T-P13 | Money outside the units | `unit_working` shows Outside; the radios Keep / Put it into the units (capital ÷ units) |
| T-P14 | Nothing outside | "All the money is inside the units"; no radios |
| T-P15 | Running basket | no spread radios; Bigger units = kept for the next basket |
| T-P16 | Book with a loss | *Loss so far* + *Each unit can buy* rows |
| T-P17 | ₹30 lakh | warn `large_amount`, `needs_confirm` |
| T-P18 | Preview called 5 times | nothing changes |

**Apply**

| ID | Scenario | Expected |
|---|---|---|
| T-A1 | More units, market open | capital +₹1L, units 4 → 6; buys go out off today's list, tagged *Top-up* |
| T-A2 | More units, market closed | applied now; buys at the next open (untagged) |
| T-A3 | More units on a basket | units up; the empty units wait on Pending for approval |
| T-A4 | Bigger units `next` | unit size ₹50k → ₹60k; no buy; replacements sized ₹60k |
| T-A5 | Bigger units `now` | one buy per held stock; unit size up at once |
| T-A6 | Left-over kept / spread | units +2 and free cash +₹30k / unit size ₹55k |
| T-A7 | `spread_idle` | ONE capital movement (only the new money). Activity: "money outside the units put into them" |
| T-A8 | Into A | one buy on A (`position_id`), `parts[].buy = placed`; units NOT up yet |
| T-A9 | That buy fills | A qty up, average re-blended, exit re-priced; A = 3 units; book units 6 |
| T-A10 | Part-fill then cancel / fills nothing | whole units only / re-placed at 09:16 |
| T-A11 | Add-on out of hours | `buy = waiting`; placed at 09:16 |
| T-A12 | A sold between preview and POST | 409 `blocked` (`not_held`), fresh preview in `data` |
| T-A13 | Scheduled | `state: scheduled`, nothing moves; applied at 09:16 on the date; Cancel works before then |
| T-A14 | Scheduled add-on, stock sold first | part `failed`, money stays as free cash |
| T-A15 | Press twice within 60s | second → 409 `duplicate_top_up` |
| T-A16 | ₹30 lakh without `confirm_large` | 409 `confirm_large_amount` |
| T-A17 | 3-unit holding later sells | its money splits into 3 refills |

---

## 4. Move and top-up together

| ID | Scenario | Expected |
|---|---|---|
| C-1 | Top-up (filled), then move with Club holdings | all money including the top-up moves; the money check balances |
| C-2 | A 3-unit add-on holding moved into a book holding the same stock | the combined lot holds both books' units |
| C-3 | Top-up the target after a merge | works normally |
| C-4 | Top-up the old book after it Moved / while Moving | `book_closed` / `book_moving` |
| C-5 | Unsubscribe a book with an unfilled add-on buy | the buy and any pending top-up parts are cancelled first |

---

## 5. Reactivate (undo an unsubscribe)

| Case | Book is | Reactivate does |
|---|---|---|
| `paused` / `inactive` | not unsubscribed | sets the book active |
| `unsubscribing` | draining | stops the wind-down; held stocks keep their sells |
| `force_exit` | force-exit sells on the market | cancels them; stocks stay held, exit re-armed |
| `closed` | everything sold | an unpaid refund comes back into free cash; a part-paid one shrinks to what was paid; a fully paid one stays paid (book restarts on what is left, maybe ₹0 → top it up) |

`buy_now` (default) buys the empty units through `release_pending_units`. If that is refused (no list, market shut),
the book is still reactivated and the units wait on Pending.

Refused (409): `deleted`, `moved` (moved or moving), `not_funded`, `already_active`, `refund_in_progress`.

---

## 6. Where older test guides are out of date

| Older guide says | Code now |
|---|---|
| Force exit at 17:00 "the call succeeds" | refused 409 `market_closed` when the book holds stocks |
| Move `keep` blocked during the day / `buys_live` block on Sell all | Club holdings and Drain and move run at any time; open orders are settled by the move; Sell all cancels waiting buys first |
| Option names "As they are / Sell all now / Move on exit" | **Club holdings / Force exit and move / Drain and move** (`MOVE_OPTION_NAMES`) |
| Top-up pressed twice = two top-ups | 409 `duplicate_top_up` within 60s |
| Move cuts the target's unit size to fit | no automatic cut; choose `no_of_units` instead (`units_need_more` info) |

## 7. Before every test

- Mock mode with the scheduler on: `POST /v1/broker/mode {"mode":"mock","scheduler":true}`.
- Run the web API, the worker (`python -m app.kafka`) and the scheduler (`python -m app.tasks.scheduler`).
- Fill orders with `POST /v1/broker/test-fill-orders`.
- Note each book's status, capital, free cash, deployed cash, units, unit size and each holding's exit price before
  and after.
- In a bug report, include: client code, book name(s), the time sent (IST), the request body and the full
  response.
