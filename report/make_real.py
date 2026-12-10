"""Rebuild the two real-client reports (json_arvind.js, json_milind.js) from the client sheets.

    python3 make_real.py PRB4049.xlsx PRB9529.xlsx        (needs openpyxl)

What it does, per sheet tab:
  * individual (3.50%, 25%)  — keeps the trades already in the JSON (row for row the same as the sheet) and adds what
    the sheet says about each one: switches, corporate actions, bonus/split, buy back, extra buy, excess / quarterly
    payouts, money moved out, rotation numbers ("5/10" = this unit's 5th rotation). Rebuilds the money ledger
    (first investment, top-ups, buy back, moves out), the cash summary and the "highlights" list.
  * basket (PORTFOLIO, LONG TERM, COMPOUNDING) — rebuilds the rotations from the sheet. A rotation is everything bought
    while the previous one is not fully sold; a stock bought after another one in the same rotation sold is its
    replacement. (The backend export split a rotation wherever stocks were bought on different days.)
Then recomputes the subscription rows and the totals. Reads export_<client>.json (the backend export, never edited)
and writes json_<client>.js, so re-running always gives the same result.
Tabs not listed below (Arvind COMPOUNDING, Milind DIWALI MUHURAT) are left out on purpose.
"""
import datetime as dt
import json
import re
import sys
from collections import defaultdict

import openpyxl

CLIENTS = {
    'arvind': {'sheet': 'PRB4049', 'json': 'json_arvind.js', 'export': 'export_arvind.json', 'tabs': [
        ('PORTFOLIO', 'basket', '3.5% B1', 'Portfolio'),
        ('LONG TERM', 'basket', '3.5% B2', 'Long Term'),
    ]},
    'milind': {'sheet': 'PRB9529', 'json': 'json_milind.js', 'export': 'export_milind.json', 'tabs': [
        ('3.50%', 'individual', '3.5% I1', '3.50%'),
        ('25%', 'individual', '25% I1', '25%'),
        ('PORTFOLIO', 'basket', '3.5% B1', 'Portfolio'),
        ('LONG TERM', 'basket', '3.5% B2', 'Long Term'),
        ('COMPOUNDING', 'basket', '3.5% B3', 'Compounding'),
    ]},
}
SHORTFALL_NOTE_PCT = 1.0      # show the "doesn't balance" banner only when the gap is more than 1% of capital


def r2(v):
    return None if v is None else round(v + 0.0, 2)


def iso(d):
    if isinstance(d, dt.datetime):
        return d.strftime('%Y-%m-%d')
    if isinstance(d, str) and re.fullmatch(r'\s*\d{1,2}\.\d{1,2}\.\d{4}\s*', d):   # some dates are typed as text
        return dt.datetime.strptime(d.strip(), '%d.%m.%Y').strftime('%Y-%m-%d')
    return None


def num(v):
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) else None


def inr(v):
    """₹1,23,456.78 — Indian grouping, sign outside."""
    neg = v < 0
    s = f'{abs(v):.2f}'
    whole, frac = s.split('.')
    if len(whole) > 3:
        head, tail = whole[:-3], whole[-3:]
        head = re.sub(r'(\d)(?=(\d{2})+$)', r'\1,', head)
        whole = head + ',' + tail
    return ('−' if neg else '') + '₹' + whole + '.' + frac


def day(d):
    return dt.datetime.strptime(d, '%Y-%m-%d').strftime('%d %b %Y') if d else ''


# ---------------------------------------------------------------- sheet reading
def read_tab(ws):
    rows = []
    for r in range(4, ws.max_row + 1):
        g = lambda c: ws[f'{c}{r}'].value
        name = g('B')
        if not name or not isinstance(name, str) or name.strip() == 'Stock Name':
            continue
        rem = g('V')
        rows.append({
            'row': r, 'stock': re.sub(r'\s+(EQ|BE|BZ|SM|ST)$', '', name.strip()), 'sheet_stock': name.strip(), 'buy_date': iso(g('C')), 'bq': num(g('D')), 'bp': num(g('E')), 'ba': num(g('F')),
            'sell_date': iso(g('H')), 'sq': num(g('I')), 'sp': num(g('J')), 'sa': num(g('K')), 'pandl': num(g('M')),
            'exit': num(g('N')), 'charges': num(g('O')) or 0, 'net': num(g('P')),
            'q1': num(g('Q')), 'q1d': iso(g('R')), 'q2': num(g('S')), 'q2d': iso(g('T')),
            'remark': rem.strip() if isinstance(rem, str) and rem.strip() else None,
            'inv': num(g('W')), 'inv_date': iso(g('X')),
        })
    return rows


def is_shift(remark):
    return bool(remark) and 'SHIFT' in remark.upper() and 'BOOK LOSS' not in remark.upper()


def payouts_of(row):
    """Payout cells of a row. Payout 1 with no date counts as paid on the sell date (confirmed: NETWORK18
    row 258 was paid, only its date is missing). An undated Payout 2 is a note, not money. A capital shift
    written in the payout column is money moving to another subscription, not a payout."""
    out = []
    if row['q1'] and (row['q1d'] or row['sell_date']):
        out.append((row['q1d'] or row['sell_date'], row['q1']))
    if row['q2'] and row['q2d'] and not is_shift(row['remark']):
        out.append((row['q2d'], row['q2']))
    return out


def split_charges(row):
    """The sheet charges both legs at one flat rate: (buy + sell) × rate. Split it back per leg."""
    ch = row['charges'] or 0
    if not row['sell_date']:
        return r2(ch), 0
    tot = (row['ba'] or 0) + (row['sa'] or 0)
    rate = ch / tot if tot else 0
    return r2((row['ba'] or 0) * rate), r2((row['sa'] or 0) * rate)


# ---------------------------------------------------------------- scenario reading (remark column)
ROT_RE = re.compile(r'^\s*(\d+)\s*/\s*(\d+)')
FILTER_RE = re.compile(r'FILTER\s*([\d.]+)\s*%', re.I)


def ev(kind, label, text, date=None, stock=None):
    return {'kind': kind, 'label': label, 'text': text, 'date': date, 'stock': stock}


# ---------------------------------------------------------------- individual
def build_individual(strat, rows, sub_names, basket_tabs):
    trades = strat['trades']
    # Match each sheet row to its trade (stock + buy date + qty), in order.
    pool = defaultdict(list)
    for t in trades:
        pool[(t['stock_name'], (t['buy_date'] or '')[:10], t.get('sheet_qty', t['buy_qty']))].append(t)
    by_row = {}
    for row in rows:
        lst = pool.get((row['stock'], row['buy_date'], row['bq']))
        if not lst:
            raise SystemExit(f"{strat['strategy']}: sheet row {row['row']} {row['stock']} has no trade in the JSON")
        by_row[row['row']] = lst.pop(0)
    left = sum(len(v) for v in pool.values())
    if left:
        raise SystemExit(f"{strat['strategy']}: {left} JSON trade(s) not on the sheet")

    events = []
    target = strat.get('target_pct') or 0
    buy_back = -sum(r['inv'] for r in rows if r['inv'] and r['inv'] < 0 and 'BUY BACK' in (r['remark'] or '').upper())
    for row in rows:
        t = by_row[row['row']]
        t.pop('event', None)
        t['remark'] = None if row['inv'] else row['remark']     # a remark beside an Invested Amount is about the money
        # Plain words for how it was bought / sold (the export said "Imported" for everything).
        if t.get('buy_type') in (None, 'Imported', 'New stock', 'Replacement'):
            t['buy_type'] = 'Replacement' if t.get('replaces') else 'New stock'
        if row['sell_date'] and t.get('sell_type') in (None, 'Imported', 'Exit price hit', 'Sold below exit price'):
            hit = row['exit'] is not None and row['sp'] is not None and row['sp'] >= row['exit'] - 0.06
            t['sell_type'] = 'Exit price hit' if hit else 'Sold below exit price'

    def put(row, e, **extra):
        t = by_row[row['row']]
        t['event'] = {k: v for k, v in e.items() if k in ('kind', 'label', 'text')}
        t.update(extra)
        events.append({**e, 'date': e.get('date') or row['sell_date'] or row['buy_date'], 'stock': row['stock']})

    def next_buy(after_row, date, stock=None):
        for r in rows:
            if r['row'] != after_row['row'] and r['buy_date'] == date and (stock is None or r['stock'] == stock):
                return r
        return None

    for row in rows:
        rem = '' if row['inv'] else (row['remark'] or '').upper()
        t = by_row[row['row']]
        net = row['net'] or 0
        paid = sum(a for _, a in payouts_of(row))
        if 'BOOK LOSS' in rem:                                    # switch: sold at a loss, money bought another stock
            m = re.search(r'(?:TO\s+)?(MCX|GODREJIND|GOREJIND)', rem)
            tgt = 'GODREJIND' if m and m.group(1).startswith('GO') else (m.group(1) if m else None)
            nb = next_buy(row, row['sell_date'], tgt) if tgt else None
            if nb:
                nt = by_row[nb['row']]
                pct = (nb['exit'] / nb['bp'] - 1) * 100 if nb['exit'] and nb['bp'] else None
                t['sell_type'] = 'Switch (loss carried)'
                t['replaced_by'] = {'stock_name': nb['stock'], 'buy_date': nb['buy_date'], 'buy_spent': r2(nb['ba'])}
                t['replacement'] = {'status': 'bought', 'label': 'Switched',
                                    'reason': f"Sold at a loss of {inr(-net)}. The money bought {nb['stock']} the same day, with a higher target to win the loss back."}
                put(row, ev('switch', 'Switch · loss carried', f"Sold at a {inr(-net)} loss; the {inr(row['sa'] or 0)} bought {nb['stock']} with a target of {pct:.2f}% (normal {target * 100:g}%) to win the loss back."))
                nt['buy_type'] = 'Switch'
                nt['replaces'] = {'stock_name': row['stock'], 'sold_on': row['sell_date'], 'sell_type': 'Switch (loss carried)', 'funding_proceeds': r2(row['sa'])}
                gain = (nb['exit'] - nb['bp']) * nb['bq'] if nb['exit'] else 0
                if nb['sell_date']:
                    txt = (f"Bought with {row['stock']}'s money. Target {pct:.2f}% (exit above {inr(nb['exit'])}) to win back its {inr(-net)} loss. "
                           f"Sold {day(nb['sell_date'])}: net {inr(nb['net'] or 0)}, so {'the loss was won back' if (nb['net'] or 0) + net >= 0 else f'{inr(-((nb['net'] or 0) + net))} of the loss is still not won back'}.")
                else:
                    txt = (f"Bought with {row['stock']}'s money. Target {pct:.2f}% (exit above {inr(nb['exit'])}): at that price it makes about "
                           f"{inr(gain)} before charges, against the {inr(-net)} loss to win back.")
                put(nb, ev('switch_in', f'Switch · target {pct:.2f}%', txt, date=nb['buy_date']))
        elif 'CORPORATE ACTION' in rem:
            nb = next((r for r in rows if r['remark'] and 'CAPITAL RESTORED' in r['remark'].upper()), None)
            t['sell_type'] = 'Corporate action'
            if nb:
                nn = nb['net'] or 0
                t['replaced_by'] = {'stock_name': nb['stock'], 'buy_date': nb['buy_date'], 'buy_spent': r2(nb['ba'])}
                t['replacement'] = {'status': 'bought', 'label': 'Corporate action',
                                    'reason': f"Written out at {inr(row['sp'])} a share after the corporate action. The value came back as {nb['stock']}."}
                put(row, ev('corporate_action', 'Corporate action', f"Written out at {inr(row['sp'])} a share ({inr(net)}). The value came back through {nb['stock']} — together {inr(net + nn)}."))
                by_row[nb['row']]['buy_type'] = 'Corporate action'
                by_row[nb['row']]['replaces'] = {'stock_name': row['stock'], 'sold_on': row['sell_date'], 'sell_type': 'Corporate action', 'funding_proceeds': r2(row['sa'])}
                put(nb, ev('capital_restored', 'Capital restored', f"Shares received from the {row['stock']} corporate action, sold {day(nb['sell_date'])} for {inr(nn)}. With {row['stock']}'s {inr(net)} the two come to {inr(net + nn)}."))
        elif 'NO PAYOUT BUY BACK' in rem:
            t['sell_type'] = 'Buy back'
            put(row, ev('buy_back', 'Buy back', f"Shares tendered in the company's buy back. Profit {inr(net)} not paid out; {inr(buy_back)} was taken out of capital the same day."))
        elif 'BONUS' in rem:
            m = re.search(r'BONUS\s*(\d+)\s*:\s*(\d+)\s*([\d.]+)?', rem)
            a, b = int(m.group(1)), int(m.group(2))
            f = (a + b) / b
            q = round(row['bq'] * f)
            on = dt.datetime.strptime(m.group(3), '%d.%m.%Y').strftime('%Y-%m-%d') if m.group(3) else None
            t.update({'sheet_qty': row['bq'], 'sheet_buy_price': row['bp'], 'buy_qty': q, 'held_qty': q, 'net_qty': -q, 'buy_price': r2(row['bp'] / f),
                      'exit_above': r2(row['exit'] / f) if row['exit'] else None})
            put(row, ev('bonus', f'Bonus {a}:{b}', f"{a}:{b} bonus{' on ' + day(on) if on else ''}: {row['bq']:,} shares became {q:,}, buy price {inr(row['bp'])} → {inr(row['bp'] / f)}. "
                                                    f"Same cost; the sheet still shows {row['bq']:,} @ {inr(row['bp'])}, which against today's price would read as a {100 - 100 / f:.0f}% loss.", date=on or row['buy_date']))
        elif 'EXCESS PAYOUT' in rem:
            put(row, ev('excess_payout', 'Excess payout', f"Paid {inr(paid)} against this trade's {inr(net)} profit — {inr(paid - net)} more than it made.", date=row['q1d']))
        elif 'QUARTER' in rem and 'SETTL' in rem:
            put(row, ev('quarterly_settlement', 'Quarterly settlement', f"Paid through Motilal's quarterly settlement: {inr(paid)} (this trade made {inr(net)}).", date=(row['q2d'] or row['q1d'])))
        elif 'EXTRA BUY' in rem:
            put(row, ev('extra_buy', 'Extra buy', f"An extra stock bought outside the usual unit ({inr(row['ba'])} against about {inr(strat['units']['unit_size_nominal'])} a unit).", date=row['buy_date']))
        elif is_shift(row['remark']) and row['sell_date'] and not row['inv']:
            dest = 'Portfolio' if 'PORTFOLIO' in rem else 'Long Term' if 'LONG' in rem else 'Compounding' if 'COMPOUND' in rem else None
            to = basket_tabs.get(dest)
            moved = row['q2'] if row['q2'] and row['q2'] >= 100000 else None
            t['replacement'] = {'status': 'not_applicable', 'label': 'Moved out',
                                'reason': f"This unit was not replaced: {inr(moved) + ' of ' if moved else ''}the money moved to {to} ({dest})."}
            t['event'] = {'kind': 'move_out', 'label': f'Moved to {to}', 'text': f"After this sale {inr(moved) + ' ' if moved else ''}moved to {to} ({dest} basket). The unit was not replaced here."}
        # rotation number written by the desk on a held stock: "5/10" = this unit's 5th rotation
        m = ROT_RE.match(row['remark'] or '')
        if m:
            t['rotation'] = f'Rotation {m.group(1)}'
            if not t.get('event'):
                t['event'] = {'kind': 'rotation', 'label': f'Rotation {m.group(1)}', 'text': f"This unit has turned over {m.group(1)} times (the desk's '{m.group(1)}/{m.group(2)}')."}
        fm = FILTER_RE.search(row['remark'] or '')
        if fm and not t.get('event'):
            t['event'] = {'kind': 'target', 'label': f'Target {fm.group(1)}%', 'text': f"Target raised to {fm.group(1)}%."}
        if 'SPLIT' in rem:
            put(row, ev('split', 'Stock split', f"{row['remark'].title()}. Quantity and prices are shown before the split (same value)."))
        if row['sell_date'] and row['buy_date'] and row['sell_date'] < row['buy_date']:
            put(row, ev('data_check', 'Check the dates', f"The sheet shows it sold on {day(row['sell_date'])}, before it was bought on {day(row['buy_date'])}."))
        if row['q1'] and not row['q1d'] and row['sell_date']:
            put(row, ev('data_check', 'Payout date missing', f"₹{row['q1']:,.2f} paid out with no date in the sheet — counted as paid on the sell date, {day(row['sell_date'])}."))

    # ---- money ledger
    hist, tops, ups = [], [], []
    unit = strat['units']['unit_size_nominal']
    cap = 0
    inv_rows = [r for r in rows if r['inv']]
    inv_rows.sort(key=lambda r: (r['inv_date'] or '', r['row']))
    for i, r in enumerate(inv_rows):
        amt, rem = r['inv'], (r['remark'] or '').upper()
        if amt > 0:
            typ = 'funding' if not hist else 'top_up'
            label = 'First investment' if typ == 'funding' else 'Top-up · More units'
            if typ == 'top_up':
                before = {'capital': r2(cap), 'units': round(cap / unit), 'unit_size': unit}
                after = {'capital': r2(cap + amt), 'units': round((cap + amt) / unit), 'unit_size': unit}
                tops.append({'id': f"tu-{strat['strategy'].split('%')[0]}-{len(tops) + 1}", 'requested_at': r['inv_date'], 'effective_from': r['inv_date'],
                             'amount': amt, 'mode': 'add_units', 'mode_label': 'More units', 'state': 'applied',
                             'line': f"{inr(amt)} on {day(r['inv_date'])} — more units", 'before': before, 'after': after})
                ups.append(amt)
            hist.append({'date': r['inv_date'], 'type': typ, 'label': label, 'amount': amt, 'related_strategy': None})
        else:
            dest = 'Portfolio' if 'PORTFOLIO' in rem else 'Long Term' if 'LONG' in rem else 'Compounding' if 'COMPOUND' in rem else None
            if dest is None:                       # an unlabelled shift: the basket tab funded that same day
                dest = next((n for n, (d, _) in basket_tabs['_funded'].items() if r['inv_date'] in d), None) if 'BUY BACK' not in rem else None
            if dest:
                to = basket_tabs[dest]
                hist.append({'date': r['inv_date'], 'type': 'move_out', 'label': f'Moved to {to} ({dest} basket)', 'amount': amt, 'related_strategy': to})
                events.append(ev('move_out', f'{inr(-amt)} moved to {to}', f"{inr(-amt)} of capital moved to {to} ({dest} basket). This subscription keeps running with the rest.", date=r['inv_date']))
            else:
                hist.append({'date': r['inv_date'], 'type': 'withdrawal', 'label': 'Buy back money paid back to the client' if 'BUY BACK' in rem else 'Money taken out',
                             'amount': amt, 'related_strategy': None})
                events.append(ev('withdrawal', 'Buy back', f"{inr(-amt)} taken out of capital (buy back money paid back to the client).", date=r['inv_date']))
        cap += amt
    if tops:
        events.append(ev('top_up', f'{len(tops)} top-ups', f"{len(tops)} top-ups added {inr(sum(ups))} between {day(tops[0]['effective_from'])} and {day(tops[-1]['effective_from'])} (unit size {inr(unit)}).", date=tops[-1]['effective_from']))
    strat['capital_history'] = hist
    strat['top_ups'] = tops
    strat['events'] = sorted(events, key=lambda e: e['date'] or '', reverse=True)
    return trades


# ---------------------------------------------------------------- basket
def build_baskets(rows, old_baskets, units_total, target):
    """Group sheet rows into rotations and say which stocks are replacements."""
    old_id = {}
    for b in old_baskets:
        for st in b['stocks']:
            old_id[(st['stock_name'], st['buy_date'][:10])] = b['basket_id']
    order = sorted(rows, key=lambda r: (r['buy_date'], r['row']))
    rots = []
    for r in order:
        cur = rots[-1] if rots else None
        all_sold = cur and all(x['sell_date'] and x['sell_date'] <= r['buy_date'] for x in cur)
        if cur is None or all_sold:
            rots.append([r])
        else:
            cur.append(r)
    out, events = [], []
    for n, grp in enumerate(rots, 1):
        first_buy = min(x['buy_date'] for x in grp)
        first_sale = min((x['sell_date'] for x in grp if x['sell_date']), default=None)
        stocks, sales_free = [], []
        for x in sorted(grp, key=lambda x: (x['buy_date'], x['row'])):
            repl = first_sale is not None and x['buy_date'] >= first_sale and x['buy_date'] > first_buy
            bch, sch = split_charges(x)
            sold = bool(x['sell_date'])
            st = {
                'stock_name': x['stock'], 'buy_qty': x['bq'], 'budget': None, 'buy_date': x['buy_date'], 'buy_price': x['bp'],
                'buy_amt': r2(x['ba']), 'buy_charges': bch, 'residual_cash': None, 'sell_date': x['sell_date'], 'sell_price': x['sp'],
                'sell_amt': r2(x['sa']) if sold else None, 'sell_charges': sch if sold else None,
                'pandl': r2(x['pandl']) if sold else None, 'net_profit': r2(x['net']) if sold else None,
                'status': ('INTRADAY' if x['buy_date'] == x['sell_date'] else 'CLOSED') if sold else 'OPEN',
                'role': 'Replacement' if repl else 'Original', 'status_label': 'Sold' if sold else 'Held',
                'units': 1, 'held_qty': 0 if sold else x['bq'], 'moved_from': None,
                'buy_brokerage': None, 'buy_govt_charges': None, 'sell_brokerage': None, 'sell_govt_charges': None,
                'ltp': None, 'buy_type': 'Replacement' if repl else 'New stock', 'remark': x['remark'], '_row': x,
            }
            stocks.append(st)
        # pair each replacement with the oldest sale in the rotation not yet replaced (bigger sale → bigger buy on one day)
        sold_mid = [s for s in stocks if s['sell_date'] and any(o['role'] == 'Replacement' and o['buy_date'] >= s['sell_date'] for o in stocks)]
        free = sorted(sold_mid, key=lambda s: (s['sell_date'], -(s['sell_amt'] or 0)))
        for rp in sorted([s for s in stocks if s['role'] == 'Replacement'], key=lambda s: (s['buy_date'], -(s['buy_amt'] or 0))):
            src = next((s for s in free if s['sell_date'] <= rp['buy_date']), None)
            if not src:
                continue
            free.remove(src)
            rp['replaces'] = {'stock_name': src['stock_name'], 'sold_on': src['sell_date'], 'sell_type': 'Sold inside the rotation',
                              'funding_proceeds': r2(src['sell_amt'] - (src['sell_charges'] or 0))}
            src['replaced_by'] = {'stock_name': rp['stock_name'], 'buy_date': rp['buy_date'], 'buy_spent': rp['buy_amt']}
            src['replacement'] = {'status': 'bought', 'label': 'Replaced',
                                  'reason': f"Sold on {day(src['sell_date'])} while the rest of the basket was still held. Its money bought {rp['stock_name']} in the same rotation."}
            src['sell_type'] = 'Sold inside the rotation'
        last_sell = max((s['sell_date'] for s in stocks if s['sell_date']), default=None)
        done = all(s['sell_date'] for s in stocks)
        for s in stocks:
            if s['sell_date'] and 'replacement' not in s:
                s['replacement'] = {'status': 'not_applicable', 'label': 'No replacement', 'reason': 'Sold with the basket. The next rotation buys a new basket.'} if done or s['sell_date'] == last_sell else \
                    {'status': 'not_applicable', 'label': 'Not replaced', 'reason': 'Sold inside the running rotation; its unit was not filled again.'}
                s['sell_type'] = s.get('sell_type') or ('Sold with the basket' if done or s['sell_date'] == last_sell else 'Sold inside the rotation')
            if 'SPLIT' in (s['remark'] or '').upper():
                s['event'] = {'kind': 'split', 'label': 'Stock split', 'text': f"{s['remark'].title()}. Quantity and prices are shown before the split (same value)."}
                events.append(ev('split', 'Stock split', f"{s['stock_name']}: {s['remark'].title()} — shown before the split.", date=s['sell_date'], stock=s['stock_name']))
        originals = [s for s in stocks if s['role'] == 'Original']
        late = [s for s in originals if s['buy_date'] > first_buy]
        for s in late:
            gap = (dt.date.fromisoformat(s['buy_date']) - dt.date.fromisoformat(first_buy)).days
            s['event'] = {'kind': 'late_buy', 'label': f'Bought {gap} day{"s" if gap > 1 else ""} later',
                          'text': f"Part of this rotation, bought on {day(s['buy_date'])} — {gap} day{'s' if gap > 1 else ''} after the rest."}
        tot = lambda k, lst=stocks: r2(sum(s[k] or 0 for s in lst))
        invested = tot('buy_amt', originals)
        sold_rows = [s for s in stocks if s['sell_date']]
        net = tot('net_profit', sold_rows) if sold_rows else None
        pays = sorted((d, a, s['stock_name']) for s in stocks for d, a in payouts_of(s['_row']))
        paid = r2(sum(a for _, a, _ in pays))
        if pays:
            note = ' · '.join(f"{inr(a)} paid on {dt.date.fromisoformat(d).strftime('%d.%m.%Y')}" for d, a, _ in pays)
            payout = {'amount': r2(max(net or 0, 0)), 'paid': paid, 'state': 'paid' if done else 'part_paid', 'paid_on': pays[-1][0],
                      'outstanding': r2(max((net or 0) - paid, 0)) if done else 0,
                      'note': f"{inr(max(net or 0, 0))} profit to pay out — {note}" if done else f"{note} (profit on the stocks sold so far)"}
        else:
            payout = {'amount': r2(max(net or 0, 0)) if done else 0, 'paid': 0, 'state': 'nothing' if done and (net or 0) <= 0 else ('to_pay' if done else 'running'),
                      'paid_on': None, 'outstanding': r2(max(net or 0, 0)) if done else 0, 'note': None}
        status = 'CLOSED' if done else 'OPEN'
        label = 'Sold' if done else ('Partially sold' if sold_rows else ('Bought' if len(originals) >= units_total else 'Partially bought'))
        bid = old_id.get((stocks[0]['stock_name'], stocks[0]['buy_date'])) or f'R{n}'
        reps = [s for s in stocks if s.get('replaces')]
        ov = {
            'buy_date': first_buy, 'sell_date': last_sell if done else None, 'stocks': len(originals), 'units': units_total,
            'invested': invested, 'budget': None, 'buy_amt': tot('buy_amt'), 'buy_charges': tot('buy_charges'), 'residual_cash': None,
            'sell_amt': tot('sell_amt', sold_rows) if done else None, 'sell_charges': tot('sell_charges', sold_rows),
            'pandl': tot('pandl', sold_rows) if done else None, 'net_profit': net if done else None,
            'return_pct': r2(net / invested * 100) if done and invested else None, 'target': target * 100,
            'buy_brokerage': None, 'buy_govt_charges': None, 'sell_brokerage': None, 'sell_govt_charges': None,
            'target_value': r2(invested * (1 + target)),
        }
        notes = []
        if reps:
            notes.append(f"{len(reps)} stock{'s' if len(reps) > 1 else ''} replaced inside the rotation: " + ', '.join(f"{s['replaces']['stock_name']} → {s['stock_name']}" for s in reps))
            events.append(ev('basket_replacement', f'Rotation {n} · {len(reps)} replaced', notes[-1] + '.', date=reps[0]['buy_date']))
        if late:
            notes.append(f"{', '.join(s['stock_name'] for s in late)} bought later ({day(late[0]['buy_date'])}) — the rotation was partly bought first")
            events.append(ev('late_buy', f'Rotation {n} · partly bought first', notes[-1] + '.', date=late[0]['buy_date']))
        if len(pays) > 1:
            notes.append('Profit paid in ' + str(len(pays)) + ' parts: ' + ', '.join(f"{inr(a)} on {day(d)}" for d, a, _ in pays))
            events.append(ev('payout', f'Rotation {n} · paid in {len(pays)} parts', notes[-1] + '.', date=pays[-1][0]))
        for s in stocks:
            s.pop('_row')
        out.append({
            'basket': f'Basket {n}', 'basket_id': bid, 'status': status, 'rotation': n,
            'excel_label': f"Rotation {n} · {bid} · {label}", 'overview': ov,
            'stock_totals': {'budget': None, 'buy_amt': ov['buy_amt'], 'buy_charges': ov['buy_charges'], 'residual_cash': None,
                             'sell_amt': tot('sell_amt', sold_rows), 'sell_charges': ov['sell_charges'], 'pandl': tot('pandl', sold_rows), 'net_profit': tot('net_profit', sold_rows)},
            'status_label': label, 'units': units_total, 'unit_size': r2(invested / units_total) if units_total else None,
            'payout': payout, 'note': '; '.join(notes) or None, 'stocks': stocks,
        })
    return out, events


def basket_money(strat, rows, src_name, basket_name):
    hist, received, events = [], [], []
    for r in sorted([r for r in rows if r['inv']], key=lambda r: (r['inv_date'], r['row'])):
        rem = (r['remark'] or '').upper()
        if rem.startswith('3.50%') or 'TO ' + basket_name.upper() in rem or 'COMPOUNDING SHEET' in rem:
            hist.append({'date': r['inv_date'], 'type': 'move_in', 'label': f'Moved in from {src_name}', 'amount': r['inv'], 'related_strategy': src_name})
            received.append({'from_strategy': src_name, 'date': r['inv_date'], 'amount': r['inv'], 'option_label': 'Amount shift'})
            events.append(ev('move_in', f'{inr(r["inv"])} moved in from {src_name}', f"{inr(r['inv'])} moved in from {src_name} on {day(r['inv_date'])}.", date=r['inv_date']))
        else:
            hist.append({'date': r['inv_date'], 'type': 'funding' if not hist else 'top_up', 'label': 'First investment' if not hist else 'Top-up', 'amount': r['inv'], 'related_strategy': None})
    strat['capital_history'] = hist
    strat['money_received'] = received
    return events


# ---------------------------------------------------------------- summaries
def cash_summary(strat, rows, payout_type):
    capital = r2(sum(r['inv'] or 0 for r in rows))
    open_rows = [r for r in rows if not r['sell_date']]
    deployed = r2(sum((r['ba'] or 0) + (r['charges'] or 0) for r in open_rows))
    net = r2(sum(r['net'] or 0 for r in rows if r['sell_date']))
    paid = r2(sum(a for r in rows for _, a in payouts_of(r)))
    keep = net if payout_type == 'compounding' else net - paid
    free = r2(capital + keep - deployed)
    sm = {'total_investment': capital, 'deployed_cash': deployed, 'free_cash': max(free, 0), 'net_profit': net,
          'profit_paid_out': paid, 'profit_pending': r2(max(net - paid, 0)) if payout_type != 'compounding' else 0,
          'loss_in_capital': 0, 'overpaid': None, 'shortfall': None, 'note': None}
    if free < -0.5:
        sm['shortfall'] = r2(-free)
        overpaid = r2(paid - net) if payout_type != 'compounding' and paid > net else 0
        sm['overpaid'] = overpaid or None
        if -free > capital * SHORTFALL_NOTE_PCT / 100:
            if overpaid:
                closed = [r for r in rows if r['sell_date']]
                win = r2(sum(r['net'] for r in closed if (r['net'] or 0) > 0))
                lost = [r['net'] for r in closed if (r['net'] or 0) < 0]
                cols = r2(sum((r['q1'] or 0) + (r['q2'] or 0) for r in rows))
                shifted = [r['q2'] for r in rows if r['q2'] and is_shift(r['remark'])]
                sm['note'] = (f"Excel mismatch: paid out more than the profit earned. Profit from winning trades {inr(win)}, "
                              f"losses on {len(lost)} losing trades −{inr(-sum(lost))}, net profit {inr(net)}. "
                              f"Actually paid out {inr(paid)}: the two payout columns total {inr(cols)}, less {inr(sum(shifted))} "
                              f"({len(shifted)} × {inr(shifted[0]) if shifted else ''} of capital moved to the baskets, wrongly entered in the payout column — "
                              f"the same money already leaves in the capital column). Paid more than net profit by {inr(overpaid)}, so it came out of capital; "
                              f"free cash is ₹0.")
            else:
                sm['note'] = (f"The stocks held cost {inr(deployed)}: {inr(-free)} more than capital {inr(capital)} + profit kept {inr(keep)}. "
                              f"The sheet does not balance by that amount (it includes {inr(sum(r['charges'] or 0 for r in open_rows))} of buy charges on the stocks held); free cash is ₹0.")
    return sm, len(open_rows), len(rows) - len(open_rows)


def update_sub(sub, strat, n_open, n_closed):
    sm = strat['summary']
    sub.update({'capital': sm['total_investment'], 'deployed_cash': sm['deployed_cash'], 'free_cash': sm['free_cash'],
                'returned_to_bank': 0, 'realized_pandl': sm['net_profit'], 'profit_paid_out': sm['profit_paid_out'],
                'open_positions': n_open, 'closed': n_closed, 'topped_up': r2(sum(t['amount'] for t in strat.get('top_ups', []))),
                'basket_rotations': len(strat['baskets']) if strat.get('baskets') is not None else None,
                'units': {k: strat['units'][k] for k in ('total', 'unit_size', 'held', 'empty', 'waiting')},
                'nickname': strat.get('nickname'), 'highlights': len(strat.get('events', []))})


def totals(subs):
    keys = ['capital', 'deployed_cash', 'free_cash', 'returned_to_bank', 'realized_pandl', 'profit_paid_out', 'open_positions', 'closed', 'topped_up']
    t = {k: r2(sum(s.get(k) or 0 for s in subs)) for k in keys}
    t.update({'subscription_count': len(subs), 'units_total': sum(s['units']['total'] for s in subs), 'units_held': sum(s['units']['held'] for s in subs),
              'closing_payout_due': 0, 'closing_payout_paid': 0, 'pending_replacements': 0})
    for k in ('open_positions', 'closed'):
        t[k] = int(t[k])
    return t


def cross_checks(strats):
    """Two date checks the client should see: a move dated differently on the two tabs, and a basket that bought
    more stock than the money that had reached it by then."""
    by = {s['strategy']: s for s in strats}
    for s in strats:
        for h in s.get('capital_history', []):
            if h['type'] != 'move_out' or h['related_strategy'] not in by:
                continue
            tgt = by[h['related_strategy']]
            ins = [x['date'] for x in tgt['capital_history'] if x['type'] == 'move_in']
            if h['date'] not in ins:
                txt = (f"{s['strategy']} records {inr(-h['amount'])} moving to {tgt['strategy']} on {day(h['date'])}; "
                       f"{tgt['strategy']} records money arriving on {', '.join(day(d) for d in ins)}. Each side is shown on its own sheet's date.")
                h['note'] = 'Dates differ in the sheet'
                for x in (s, tgt):
                    if not any(e['kind'] == 'data_check' and e['text'] == txt for e in x['events']):
                        x['events'].insert(0, ev('data_check', 'Move dates differ', txt, date=h['date']))
        if s.get('baskets'):
            ins = sorted((x['date'], x['amount']) for x in s['capital_history'] if x['amount'] > 0)
            for b in s['baskets']:
                last_buy = max(st['buy_date'] for st in b['stocks'] if st['role'] == 'Original')
                have = sum(a for d, a in ins if d <= last_buy)
                if b['overview']['invested'] > have * 1.02:
                    later = [(d, a) for d, a in ins if d > last_buy]
                    txt = (f"Rotation {b['rotation']} bought {inr(b['overview']['invested'])} of stocks by {day(last_buy)}, but only {inr(have)} had moved in by then"
                           + (f"; the next {inr(later[0][1])} is dated {day(later[0][0])}." if later else '.'))
                    s['events'].insert(0, ev('data_check', 'Bought before the money arrived', txt, date=last_buy))
        s['events'].sort(key=lambda e: e['date'] or '', reverse=True)


# ---------------------------------------------------------------- main
def _paths(o, p='', acc=None):
    acc = set() if acc is None else acc
    if isinstance(o, dict):
        for k, v in o.items():
            acc.add(p + '.' + k); _paths(v, p + '.' + k, acc)
    elif isinstance(o, list):
        for v in o: _paths(v, p + '[]', acc)
    return acc


def _prune(o, allowed, p=''):
    if isinstance(o, dict):
        for k in list(o):
            if p + '.' + k not in allowed: del o[k]
            else: _prune(o[k], allowed, p + '.' + k)
    elif isinstance(o, list):
        for v in o: _prune(v, allowed, p + '[]')


def keep_original_fields(data, export):
    """The report UI is unchanged, so write only fields the existing data already has (the backend export
    and the sample client json.js). Scenario notes the UI can't show are dropped; status_reason keeps
    the one-line money note."""
    allowed = _paths(json.load(open(export))) | _paths(json.load(open('json.js')))
    _prune(data, allowed)


def run(key, xlsx):
    cfg = CLIENTS[key]
    data = json.load(open(cfg['export']))      # the backend export, never edited: every run starts from it
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    strats = {s['strategy']: s for s in data['strategies']['individual'] + data['strategies']['basket']}
    subs = {s['strategy']: s for s in data['subscriptions']['individual'] + data['subscriptions']['basket']}
    basket_tabs = {nick: name for tab, kind, name, nick in cfg['tabs'] if kind == 'basket'}
    basket_tabs['_funded'] = {}
    sheets = {tab: read_tab(wb[tab]) for tab, *_ in cfg['tabs']}
    for tab, kind, name, nick in cfg['tabs']:
        if kind == 'basket':
            basket_tabs['_funded'][nick] = ([r['inv_date'] for r in sheets[tab] if r['inv']], name)
    ind_name = next((name for tab, kind, name, nick in cfg['tabs'] if kind == 'individual' and tab == '3.50%'), None)

    for tab, kind, name, nick in cfg['tabs']:
        s, rows = strats[name], sheets[tab]
        s['nickname'] = nick
        s['sheet_tab'] = tab
        if kind == 'individual':
            s['units']['unit_size_nominal'] = 250000 if tab == '3.50%' else 100000
            build_individual(s, rows, set(strats), basket_tabs)
            s['units'].pop('unit_size_nominal')
        else:
            u = s['units']['total']
            s['baskets'], events = build_baskets(rows, s['baskets'], u, s['target_pct'])
            events += basket_money(s, rows, ind_name, nick) if ind_name else []
            if not ind_name:
                s['capital_history'] = [{'date': r['inv_date'], 'type': 'funding', 'label': 'First investment', 'amount': r['inv'], 'related_strategy': None} for r in rows if r['inv']]
            s['events'] = sorted(events, key=lambda e: e['date'] or '', reverse=True)
            last = s['baskets'][-1]
            held = sum(1 for st in last['stocks'] if not st['sell_date']) if last['status'] == 'OPEN' else 0
            s['units'].update({'held': held, 'stocks_held': held, 'empty': u - held})
            n = len(s['baskets'])
            s['description'] = f"{nick} basket · {n} rotation{'s' if n > 1 else ''} · {sum(1 for b in s['baskets'] if b['status'] == 'CLOSED')} sold"
        s['summary'], n_open, n_closed = cash_summary(s, rows, s.get('payout_type'))
        s['status_reason'] = s['summary']['note']
        update_sub(subs[name], s, n_open, n_closed)

    cross_checks([strats[name] for _, _, name, _ in cfg['tabs']])
    data['totals']['overall'] = totals(list(subs.values()))
    data['totals']['individual'] = totals(data['subscriptions']['individual'])
    data['totals']['basket'] = totals(data['subscriptions']['basket'])
    keep_original_fields(data, cfg['export'])
    data['client']['client_code'] = cfg['sheet']      # the client code is the sheet name (PRB4049, PRB9529)
    json.dump(data, open(cfg['json'], 'w'), indent=1, ensure_ascii=False)
    print(f"{cfg['json']}: " + ', '.join(f"{n} {len(strats[n].get('events', []))} highlights" for _, _, n, _ in cfg['tabs']))


if __name__ == '__main__':
    paths = sys.argv[1:] or ['PRB4049.xlsx', 'PRB9529.xlsx']
    for p in paths:
        key = next(k for k, c in CLIENTS.items() if c['sheet'] in p)
        run(key, p)
