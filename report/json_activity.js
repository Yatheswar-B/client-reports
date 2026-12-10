{
  "schema": "activity.v2",
  "generated_at": "2026-12-09T17:36:20.738186",
  "client": {
    "user_id": "1425bfa7-e113-4db7-b0d1-c7353a08eb6c",
    "view": "client"
  },
  "range": {
    "from": "2026-12-09T15:39:12.350334",
    "to": "2026-12-09T17:36:20.738186"
  },
  "pagination": {
    "page": 1,
    "limit": 50,
    "loaded": 50,
    "total": 87,
    "has_more": true
  },
  "notice": "Field-level edit history starts from when this log was switched on; changes made before that were not recorded anywhere and cannot be recovered.",
  "overview": {
    "events": 50,
    "by_person": 28,
    "automatic": 22,
    "subscriptions_touched": 8,
    "busiest_subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
    "money": {
      "added_by_client": {
        "amount": 226010,
        "text": "₹2,26,010.00",
        "count": 5
      },
      "returned_to_client": {
        "amount": 648782.55,
        "text": "₹6,48,782.55",
        "count": 2
      },
      "moved_between_subscriptions": {
        "amount": 5939.78,
        "text": "₹5,939.78",
        "count": 1
      }
    }
  },
  "categories": [
    {
      "key": "subscription",
      "label": "Subscriptions",
      "icon": "layers",
      "color": "#7c5cf0",
      "meaning": "A subscription was started, changed, merged or closed.",
      "count_total": 62,
      "count_loaded": 35
    },
    {
      "key": "trading",
      "label": "Trading",
      "icon": "candlestick-chart",
      "color": "#2f80ed",
      "meaning": "Stocks were bought or sold: baskets, switches, force exits.",
      "count_total": 21,
      "count_loaded": 12
    },
    {
      "key": "money",
      "label": "Money",
      "icon": "wallet",
      "color": "#16a34a",
      "meaning": "Money came in or went out: top-ups and moves between subscriptions.",
      "count_total": 3,
      "count_loaded": 3
    },
    {
      "key": "payout",
      "label": "Payouts",
      "icon": "banknote",
      "color": "#0d9488",
      "meaning": "Profit paid out to the client.",
      "count_total": 0,
      "count_loaded": 0
    },
    {
      "key": "profile",
      "label": "Profile",
      "icon": "user-round",
      "color": "#64748b",
      "meaning": "The client’s details changed (name, contact, bank).",
      "count_total": 1,
      "count_loaded": 0
    },
    {
      "key": "control",
      "label": "Controls",
      "icon": "shield",
      "color": "#d97706",
      "meaning": "Restrictions or controls on the account changed.",
      "count_total": 0,
      "count_loaded": 0
    }
  ],
  "actions": {
    "subscription_created": {
      "label": "Subscription started",
      "icon": "circle-plus",
      "tone": "good",
      "importance": "high",
      "meaning": "The client joined a strategy and put money in. That money is the subscription’s capital, split into equal units (one unit = the money for one stock)."
    },
    "top_up": {
      "label": "Top-up",
      "icon": "circle-arrow-up",
      "tone": "good",
      "importance": "high",
      "meaning": "The client added more money to a subscription. “More units” means the extra money is used to hold more stocks at the same unit size."
    },
    "movement_top_up": {
      "label": "Money moved in",
      "icon": "log-in",
      "tone": "info",
      "importance": "high",
      "meaning": "Money came in from another of the client’s own subscriptions. It is not new money from the bank."
    },
    "movement_refund": {
      "label": "Money moved out",
      "icon": "log-out",
      "tone": "info",
      "importance": "high",
      "meaning": "Money left this subscription and went into another of the client’s own subscriptions."
    },
    "book_moved_in": {
      "label": "Merged in",
      "icon": "git-merge",
      "tone": "info",
      "importance": "high",
      "meaning": "Another subscription was merged into this one. Its stocks and cash came over, so capital and units went up."
    },
    "book_moved_out": {
      "label": "Merged away",
      "icon": "git-branch",
      "tone": "info",
      "importance": "high",
      "meaning": "This subscription was merged into another one. Its stocks and cash moved over and it is now marked “Moved”."
    },
    "basket_approved": {
      "label": "Basket bought",
      "icon": "shopping-cart",
      "tone": "info",
      "importance": "normal",
      "meaning": "A team member approved the basket, so buy orders for its stocks were sent to the broker."
    },
    "basket_target_set": {
      "label": "Target changed",
      "icon": "target",
      "tone": "warn",
      "importance": "normal",
      "meaning": "A team member changed the basket’s profit target by hand. When the basket reaches its target, it is sold."
    },
    "switch": {
      "label": "Stock switched",
      "icon": "repeat",
      "tone": "info",
      "importance": "normal",
      "meaning": "One stock was sold and another bought in its place with the same money."
    },
    "force_exit": {
      "label": "Force exit",
      "icon": "zap",
      "tone": "warn",
      "importance": "high",
      "meaning": "Stocks were sold straight away at the market price, without waiting for the target. The money stays as cash; nothing new is bought with it."
    },
    "unsubscribed": {
      "label": "Unsubscribed",
      "icon": "circle-stop",
      "tone": "bad",
      "importance": "high",
      "meaning": "The client left this strategy. What happens to the stocks depends on the choice made (here: sell everything now)."
    },
    "book_closed": {
      "label": "Subscription closed",
      "icon": "archive",
      "tone": "bad",
      "importance": "high",
      "meaning": "Everything in the subscription has been sold and the money is returned to the client. Nothing more happens in it."
    },
    "units_after_basket": {
      "label": "Units change planned",
      "icon": "calendar-clock",
      "tone": "info",
      "importance": "normal",
      "meaning": "A change to the number of units that waits: it starts with the next basket, after the running basket is sold."
    },
    "sizing_changed": {
      "label": "Unit size updated",
      "icon": "ruler",
      "tone": "muted",
      "importance": "low",
      "meaning": "The money per unit was worked out again. Unit size = capital ÷ number of units, so it moves after a profit, a loss or a change in capital. The system does this by itself."
    },
    "basket_target_resized": {
      "label": "Target recalculated",
      "icon": "crosshair",
      "tone": "muted",
      "importance": "low",
      "meaning": "The system worked out the basket’s target % again (for example after the stocks were bought at slightly different prices) so it still aims for the same profit in rupees."
    }
  },
  "people": [
    {
      "id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "name": "Maazid",
      "initials": "M",
      "role": "Team member",
      "count": 28
    }
  ],
  "subscriptions": [
    {
      "id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "name": "2.5% B2",
      "full_name": "Strategy 2.5% B2",
      "level": "basket",
      "count": 4,
      "state": "Active"
    },
    {
      "id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "name": "4% B2",
      "full_name": "Strategy 4% B2",
      "level": "basket",
      "count": 4,
      "state": "Active"
    },
    {
      "id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "name": "10% B1",
      "full_name": "Strategy 10% B1",
      "level": "basket",
      "count": 3,
      "state": "Active"
    },
    {
      "id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "name": "10% B2",
      "full_name": "Strategy 10% B2",
      "level": "basket",
      "count": 7,
      "state": "Closed"
    },
    {
      "id": "a2529241-956c-4570-8de7-3818602e4b74",
      "name": "10% B3",
      "full_name": "Strategy 10% B3",
      "level": "basket",
      "count": 10,
      "state": "Active"
    },
    {
      "id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "name": "10% B4",
      "full_name": "Strategy 10% B4",
      "level": "basket",
      "count": 8,
      "state": "Moved"
    },
    {
      "id": "88b01f2a-a9e7-4847-b06b-b8739f93aa8e",
      "name": "10% B5",
      "full_name": "Strategy 10% B5",
      "level": "basket",
      "count": 1,
      "state": "Active"
    },
    {
      "id": "04725363-5fb5-4718-ad9e-af272011f273",
      "name": "10% B6",
      "full_name": "Strategy 10% B6",
      "level": "basket",
      "count": 9,
      "state": "Closed"
    }
  ],
  "moments": [
    {
      "event_ids": [
        "ev-004",
        "ev-003",
        "ev-002",
        "ev-001"
      ],
      "id": "m-001",
      "at": "2026-12-09T17:36:20.738186",
      "date": "2026-12-09",
      "time_text": "5:36 pm",
      "title": "10% B6 closed — money returned",
      "lead_event_id": "ev-001",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-007",
        "ev-006",
        "ev-005"
      ],
      "id": "m-002",
      "at": "2026-12-09T17:35:40.179771",
      "date": "2026-12-09",
      "time_text": "5:35 pm",
      "title": "New basket bought in 10% B6",
      "lead_event_id": "ev-006",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-008"
      ],
      "id": "m-003",
      "at": "2026-12-09T17:25:46.256171",
      "date": "2026-12-09",
      "time_text": "5:25 pm",
      "title": "10% B6 unit size updated",
      "lead_event_id": "ev-008",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-009"
      ],
      "id": "m-004",
      "at": "2026-12-09T17:25:16.005549",
      "date": "2026-12-09",
      "time_text": "5:25 pm",
      "title": "New basket bought in 10% B6",
      "lead_event_id": "ev-009",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-010"
      ],
      "id": "m-005",
      "at": "2026-12-09T17:22:59.695445",
      "date": "2026-12-09",
      "time_text": "5:22 pm",
      "title": "10% B6 started",
      "lead_event_id": "ev-010",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-011"
      ],
      "id": "m-006",
      "at": "2026-12-09T17:20:02.927308",
      "date": "2026-12-09",
      "time_text": "5:20 pm",
      "title": "Units change planned in 2.5% B2",
      "lead_event_id": "ev-011",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-014",
        "ev-013",
        "ev-012"
      ],
      "id": "m-007",
      "at": "2026-12-09T17:18:26.266815",
      "date": "2026-12-09",
      "time_text": "5:18 pm",
      "title": "A stock was switched",
      "lead_event_id": "ev-014",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-015"
      ],
      "id": "m-008",
      "at": "2026-12-09T17:14:02.642998",
      "date": "2026-12-09",
      "time_text": "5:14 pm",
      "title": "10% B5 started",
      "lead_event_id": "ev-015",
      "subscription_id": "88b01f2a-a9e7-4847-b06b-b8739f93aa8e",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-021",
        "ev-020",
        "ev-019",
        "ev-018",
        "ev-017",
        "ev-016"
      ],
      "id": "m-009",
      "at": "2026-12-09T17:12:49.724417",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "title": "10% B4 merged into 10% B3",
      "lead_event_id": "ev-017",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-024",
        "ev-023",
        "ev-022"
      ],
      "id": "m-010",
      "at": "2026-12-09T17:10:51.693103",
      "date": "2026-12-09",
      "time_text": "5:10 pm",
      "title": "New basket bought in 10% B4",
      "lead_event_id": "ev-023",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-025"
      ],
      "id": "m-011",
      "at": "2026-12-09T17:09:35.299582",
      "date": "2026-12-09",
      "time_text": "5:09 pm",
      "title": "10% B4 unit size updated",
      "lead_event_id": "ev-025",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-026"
      ],
      "id": "m-012",
      "at": "2026-12-09T17:08:11.215303",
      "date": "2026-12-09",
      "time_text": "5:08 pm",
      "title": "New basket bought in 10% B4",
      "lead_event_id": "ev-026",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-027"
      ],
      "id": "m-013",
      "at": "2026-12-09T17:06:44.965614",
      "date": "2026-12-09",
      "time_text": "5:06 pm",
      "title": "10% B4 started",
      "lead_event_id": "ev-027",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-028"
      ],
      "id": "m-014",
      "at": "2026-12-09T17:04:46.189002",
      "date": "2026-12-09",
      "time_text": "5:04 pm",
      "title": "10% B2 closed — money returned",
      "lead_event_id": "ev-028",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-030",
        "ev-029"
      ],
      "id": "m-015",
      "at": "2026-12-09T17:03:48.021575",
      "date": "2026-12-09",
      "time_text": "5:03 pm",
      "title": "10% B2 stopped",
      "lead_event_id": "ev-030",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-033",
        "ev-032",
        "ev-031"
      ],
      "id": "m-016",
      "at": "2026-12-09T16:59:16.666708",
      "date": "2026-12-09",
      "time_text": "4:59 pm",
      "title": "Stocks sold at once (force exit)",
      "lead_event_id": "ev-033",
      "subscription_id": null,
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-034"
      ],
      "id": "m-017",
      "at": "2026-12-09T16:55:45.081852",
      "date": "2026-12-09",
      "time_text": "4:55 pm",
      "title": "New basket bought in 10% B2",
      "lead_event_id": "ev-034",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-035"
      ],
      "id": "m-018",
      "at": "2026-12-09T16:53:41.773583",
      "date": "2026-12-09",
      "time_text": "4:53 pm",
      "title": "Target changed by hand in 10% B1",
      "lead_event_id": "ev-035",
      "subscription_id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-036"
      ],
      "id": "m-019",
      "at": "2026-12-09T16:53:09.141318",
      "date": "2026-12-09",
      "time_text": "4:53 pm",
      "title": "New basket bought in 10% B1",
      "lead_event_id": "ev-036",
      "subscription_id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-039",
        "ev-038",
        "ev-037"
      ],
      "id": "m-020",
      "at": "2026-12-09T16:51:47.999536",
      "date": "2026-12-09",
      "time_text": "4:51 pm",
      "title": "New basket bought in 4% B2",
      "lead_event_id": "ev-038",
      "subscription_id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-040"
      ],
      "id": "m-021",
      "at": "2026-12-09T15:59:43.473449",
      "date": "2026-12-09",
      "time_text": "3:59 pm",
      "title": "10% B3 unit size updated",
      "lead_event_id": "ev-040",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-042",
        "ev-041"
      ],
      "id": "m-022",
      "at": "2026-12-09T15:58:17.191272",
      "date": "2026-12-09",
      "time_text": "3:57 pm",
      "title": "New basket bought in 10% B3",
      "lead_event_id": "ev-042",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-043"
      ],
      "id": "m-023",
      "at": "2026-12-09T15:57:05.259784",
      "date": "2026-12-09",
      "time_text": "3:57 pm",
      "title": "10% B3 started",
      "lead_event_id": "ev-043",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-044"
      ],
      "id": "m-024",
      "at": "2026-12-09T15:51:42.328849",
      "date": "2026-12-09",
      "time_text": "3:51 pm",
      "title": "Top-up on 10% B2",
      "lead_event_id": "ev-044",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "high"
    },
    {
      "event_ids": [
        "ev-045"
      ],
      "id": "m-025",
      "at": "2026-12-09T15:50:43.517046",
      "date": "2026-12-09",
      "time_text": "3:50 pm",
      "title": "2.5% B2 target recalculated",
      "lead_event_id": "ev-045",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-046"
      ],
      "id": "m-026",
      "at": "2026-12-09T15:48:08.759571",
      "date": "2026-12-09",
      "time_text": "3:48 pm",
      "title": "10% B2 unit size updated",
      "lead_event_id": "ev-046",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-048",
        "ev-047"
      ],
      "id": "m-027",
      "at": "2026-12-09T15:43:43.919666",
      "date": "2026-12-09",
      "time_text": "3:43 pm",
      "title": "Target changed by hand in 10% B2",
      "lead_event_id": "ev-048",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "importance": "normal"
    },
    {
      "event_ids": [
        "ev-049"
      ],
      "id": "m-028",
      "at": "2026-12-09T15:41:38.582695",
      "date": "2026-12-09",
      "time_text": "3:41 pm",
      "title": "2.5% B2 target recalculated",
      "lead_event_id": "ev-049",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "importance": "low"
    },
    {
      "event_ids": [
        "ev-050"
      ],
      "id": "m-029",
      "at": "2026-12-09T15:39:12.350334",
      "date": "2026-12-09",
      "time_text": "3:39 pm",
      "title": "Target changed by hand in 2.5% B2",
      "lead_event_id": "ev-050",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "importance": "normal"
    }
  ],
  "events": [
    {
      "id": "ev-001",
      "at": "2026-12-09T17:36:20.738186",
      "date": "2026-12-09",
      "time_text": "5:36 pm",
      "category": "subscription",
      "action": "book_closed",
      "title": "Subscription closed",
      "headline": "Every stock was sold and ₹19,947.96 went back to the client — a loss of ₹52.04 on the ₹20,000.00 put in.",
      "importance": "high",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "system",
      "actor_id": null,
      "amount": {
        "value": 19947.96,
        "text": "₹19,947.96",
        "flow": "out",
        "label": "Returned to client"
      },
      "facts": [
        {
          "label": "Capital",
          "value": 20000,
          "text": "₹20,000.00"
        },
        {
          "label": "Returned to client",
          "value": 19947.96,
          "text": "₹19,947.96",
          "tone": "out"
        },
        {
          "label": "Result on capital",
          "value": -52.04,
          "text": "−₹52.04",
          "tone": "bad"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Strategy 10% B6 closed — every holding has sold. Capital ₹20,000.00; ₹19,947.96 is refunded to the client. Result against capital: −₹52.04 (profit paid out earlier is not in this figure).",
      "moment_id": "m-001"
    },
    {
      "id": "ev-002",
      "at": "2026-12-09T17:36:20.738176",
      "date": "2026-12-09",
      "time_text": "5:36 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹9,973.98 (it was ₹9,986.98).",
      "importance": "low",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 9986.98,
          "after": 9973.98,
          "before_text": "₹9,986.98",
          "after_text": "₹9,973.98",
          "trend": "down",
          "difference_text": "−₹13.00"
        }
      ],
      "reason": "BSK-74 sold at a loss of ₹26.00 — ₹19,947.96 left ÷ 2 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹9,986.98 → ₹9,973.98 on Strategy 10% B6.",
      "moment_id": "m-001"
    },
    {
      "id": "ev-003",
      "at": "2026-12-09T17:36:16.897788",
      "date": "2026-12-09",
      "time_text": "5:36 pm",
      "category": "trading",
      "action": "force_exit",
      "title": "Force exit",
      "headline": "1 stock was sold at once at the market price. ₹9,904.81 is now cash; the sale lost ₹26.00.",
      "importance": "high",
      "subscription_id": null,
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 9904.81,
        "text": "₹9,904.81",
        "flow": "snapshot",
        "label": "Cash freed by the sale"
      },
      "facts": [
        {
          "label": "Sell orders",
          "value": 1,
          "text": "1 of 1 filled"
        },
        {
          "label": "Profit / loss booked",
          "value": -26,
          "text": "−₹26.00",
          "tone": "bad"
        },
        {
          "label": "Cash freed",
          "value": 9904.81,
          "text": "₹9,904.81"
        },
        {
          "label": "Applied to",
          "value": "subscription",
          "text": "The whole subscription"
        }
      ],
      "changes": [],
      "reason": "Unsubscribe (force_exit): exit all open positions at LTP",
      "note": null,
      "record": {
        "type": "force_exit",
        "label": "Force exit",
        "id": "80797777-d6e2-4bef-aab7-8a7f8d7da2a9"
      },
      "system_text": "Holdings were force-exited (subscription scope) — 1 sell order(s) placed, 1 filled; booking −₹26.00; ₹9,904.81 freed (it stays as cash — a force exit never buys a replacement).",
      "moment_id": "m-001",
      "subscription_hint": "04725363-5fb5-4718-ad9e-af272011f273"
    },
    {
      "id": "ev-004",
      "at": "2026-12-09T17:36:16.882407",
      "date": "2026-12-09",
      "time_text": "5:36 pm",
      "category": "subscription",
      "action": "unsubscribed",
      "title": "Unsubscribed",
      "headline": "The client left 10% B6 and chose to sell every stock now.",
      "importance": "high",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 20000,
        "text": "₹20,000.00",
        "flow": "snapshot",
        "label": "Capital at that moment"
      },
      "facts": [
        {
          "label": "Capital",
          "value": 20000,
          "text": "₹20,000.00"
        },
        {
          "label": "Free cash",
          "value": 10043.15,
          "text": "₹10,043.15"
        },
        {
          "label": "Stocks held",
          "value": 9930.81,
          "text": "1 · ₹9,930.81 at cost"
        },
        {
          "label": "Units",
          "value": 2,
          "text": "2 × ₹9,986.98"
        },
        {
          "label": "How",
          "value": "force exit",
          "text": "Force exit"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Strategy 10% B6 unsubscribed (force exit — every holding sold now). At that moment: capital ₹20,000.00 · free cash ₹10,043.15 · 1 holding(s) worth ₹9,930.81 at cost · 2 unit(s) of ₹9,986.98.",
      "moment_id": "m-001"
    },
    {
      "id": "ev-005",
      "at": "2026-12-09T17:35:40.179771",
      "date": "2026-12-09",
      "time_text": "5:35 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 10.07% to 10.06% so the basket still aims for ₹998.70 profit.",
      "importance": "low",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 998.7,
          "text": "₹998.70"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 9930.81,
          "text": "₹9,930.81"
        },
        {
          "label": "Still to make",
          "value": 998.7,
          "text": "₹998.70"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10.07,
          "after": 10.06,
          "before_text": "10.07%",
          "after_text": "10.06%",
          "trend": "down",
          "difference_text": "-0.01 pts"
        }
      ],
      "reason": "the new stocks were bought (actual price) — ₹0.00 made so far, so ₹998.70 is still to make for the ₹998.70 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 10.07% → 10.06% · Working — → {'goal': 998.7, 'made': 0, 'held_cost': 9930.81, 'still_to_make': 998.7} on Strategy 10% B6.",
      "moment_id": "m-002"
    },
    {
      "id": "ev-006",
      "at": "2026-12-09T17:35:39.789453",
      "date": "2026-12-09",
      "time_text": "5:35 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for BHEL (basket BSK-74).",
      "importance": "normal",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "BHEL",
          "text": "BHEL"
        },
        {
          "label": "Basket",
          "value": "BSK-74",
          "text": "BSK-74"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered BHEL EQ for BSK-74 on Strategy 10% B6.",
      "moment_id": "m-002"
    },
    {
      "id": "ev-007",
      "at": "2026-12-09T17:35:39.789440",
      "date": "2026-12-09",
      "time_text": "5:35 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 10% to 10.07% so the basket still aims for ₹998.70 profit.",
      "importance": "low",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 998.7,
          "text": "₹998.70"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 9916.45,
          "text": "₹9,916.45"
        },
        {
          "label": "Still to make",
          "value": 998.7,
          "text": "₹998.70"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10,
          "after": 10.07,
          "before_text": "10%",
          "after_text": "10.07%",
          "trend": "up",
          "difference_text": "+0.07 pts"
        }
      ],
      "reason": "stocks were added (order price) — ₹0.00 made so far, so ₹998.70 is still to make for the ₹998.70 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 10% → 10.07% · Working — → {'goal': 998.7, 'made': 0, 'held_cost': 9916.45, 'still_to_make': 998.7} on Strategy 10% B6.",
      "moment_id": "m-002"
    },
    {
      "id": "ev-008",
      "at": "2026-12-09T17:25:46.256171",
      "date": "2026-12-09",
      "time_text": "5:25 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹9,986.98 (it was ₹10,000.00).",
      "importance": "low",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 10000,
          "after": 9986.98,
          "before_text": "₹10,000.00",
          "after_text": "₹9,986.98",
          "trend": "down",
          "difference_text": "−₹13.02"
        }
      ],
      "reason": "BSK-73 sold at a loss of ₹26.04 — ₹19,973.96 left ÷ 2 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹10,000.00 → ₹9,986.98 on Strategy 10% B6.",
      "moment_id": "m-003"
    },
    {
      "id": "ev-009",
      "at": "2026-12-09T17:25:16.005549",
      "date": "2026-12-09",
      "time_text": "5:25 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for NHPC (basket BSK-73).",
      "importance": "normal",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "NHPC",
          "text": "NHPC"
        },
        {
          "label": "Basket",
          "value": "BSK-73",
          "text": "BSK-73"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered NHPC EQ for BSK-73 on Strategy 10% B6.",
      "moment_id": "m-004"
    },
    {
      "id": "ev-010",
      "at": "2026-12-09T17:22:59.695445",
      "date": "2026-12-09",
      "time_text": "5:22 pm",
      "category": "subscription",
      "action": "subscription_created",
      "title": "Subscription created and funded",
      "headline": "The client joined 10% B6 with ₹20,000.00, split into 2 units of ₹10,000.00.",
      "importance": "high",
      "subscription_id": "04725363-5fb5-4718-ad9e-af272011f273",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 20000,
        "text": "₹20,000.00",
        "flow": "in",
        "label": "Added by the client"
      },
      "facts": [
        {
          "label": "Money put in",
          "value": 20000,
          "text": "₹20,000.00",
          "tone": "in"
        },
        {
          "label": "Units",
          "value": 2,
          "text": "2 × ₹10,000.00"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": {
        "type": "capital_movement",
        "label": "Capital movement",
        "id": "b971d60b-cd04-41af-ab92-d2eff61fbf0a"
      },
      "system_text": "The client was subscribed to Strategy 10% B6 and funded with ₹20,000.00 across 2 unit(s).",
      "moment_id": "m-005"
    },
    {
      "id": "ev-011",
      "at": "2026-12-09T17:20:02.927308",
      "date": "2026-12-09",
      "time_text": "5:20 pm",
      "category": "subscription",
      "action": "units_after_basket",
      "title": "Units set for after the basket sells",
      "headline": "From the next basket, 2.5% B2 will use 4 units. The basket running now keeps its units until it sells.",
      "importance": "normal",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "units_after_basket",
          "label": "Units after the basket sells",
          "kind": "count",
          "before": null,
          "after": 4,
          "before_text": "—",
          "after_text": "4"
        }
      ],
      "reason": "4 units (about ₹1,25,000.00 each) from the next basket buy — BSK-62 keeps 5 units of ₹1,00,000.00 until it sells",
      "note": null,
      "record": null,
      "system_text": "Units will change to 4 when the running basket sells on Strategy 2.5% B2.",
      "moment_id": "m-006"
    },
    {
      "id": "ev-012",
      "at": "2026-12-09T17:18:26.266815",
      "date": "2026-12-09",
      "time_text": "5:18 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 10.18% to 12.53% so the basket still aims for ₹296.99 profit.",
      "importance": "low",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 296.99,
          "text": "₹296.99"
        },
        {
          "label": "Made so far",
          "value": -60.22,
          "text": "−₹60.22",
          "tone": "bad"
        },
        {
          "label": "Stocks held (cost)",
          "value": 2850.12,
          "text": "₹2,850.12"
        },
        {
          "label": "Still to make",
          "value": 357.21,
          "text": "₹357.21"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10.18,
          "after": 12.53,
          "before_text": "10.18%",
          "after_text": "12.53%",
          "trend": "up",
          "difference_text": "+2.35 pts"
        }
      ],
      "reason": "a stock was switched — −₹60.22 made so far, so ₹357.21 is still to make for the ₹296.99 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 10.18% → 12.53% · Working — → {'goal': 296.99, 'made': -60.22, 'held_cost': 2850.12, 'still_to_make': 357.21} on Strategy 10% B3.",
      "moment_id": "m-007"
    },
    {
      "id": "ev-013",
      "at": "2026-12-09T17:18:25.260678",
      "date": "2026-12-09",
      "time_text": "5:18 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹52,805.06 (it was ₹52,835.17).",
      "importance": "low",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 52835.17,
          "after": 52805.06,
          "before_text": "₹52,835.17",
          "after_text": "₹52,805.06",
          "trend": "down",
          "difference_text": "−₹30.11"
        }
      ],
      "reason": "SAIL was switched at a loss of ₹60.22 — ₹1,05,610.12 left ÷ 2 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹52,835.17 → ₹52,805.06 on Strategy 10% B3.",
      "moment_id": "m-007"
    },
    {
      "id": "ev-014",
      "at": "2026-12-09T17:18:11.913777",
      "date": "2026-12-09",
      "time_text": "5:18 pm",
      "category": "trading",
      "action": "switch",
      "title": "Switch",
      "headline": "STEEL AUTHORITY OF INDIA LTD. was sold and AMARA RAJA ENERGY MOB LTD bought in its place.",
      "importance": "normal",
      "subscription_id": null,
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Sold",
          "value": "STEEL AUTHORITY OF INDIA LTD.",
          "text": "STEEL AUTHORITY OF INDIA LTD.",
          "tone": "out"
        },
        {
          "label": "Bought",
          "value": "AMARA RAJA ENERGY MOB LTD",
          "text": "AMARA RAJA ENERGY MOB LTD",
          "tone": "in"
        },
        {
          "label": "Status",
          "value": "completed",
          "text": "Completed",
          "tone": "good"
        }
      ],
      "changes": [],
      "reason": "QA test: basket switch trade — SAIL sold for ₹2,858.48 (a loss of ₹60.22), AMARA RAJA bought for ₹2,850.12",
      "note": null,
      "record": {
        "type": "switch",
        "label": "Switch",
        "id": "fd2d0612-c073-4428-a6a3-9a03eda74882"
      },
      "system_text": "STEEL AUTHORITY OF INDIA LTD. was switched into AMARA RAJA ENERGY MOB LTD (position scope) — status completed.",
      "moment_id": "m-007",
      "subscription_hint": "a2529241-956c-4570-8de7-3818602e4b74"
    },
    {
      "id": "ev-015",
      "at": "2026-12-09T17:14:02.642998",
      "date": "2026-12-09",
      "time_text": "5:14 pm",
      "category": "subscription",
      "action": "subscription_created",
      "title": "Subscription created",
      "headline": "The client joined 10% B5 with ₹10.00, split into 3 units of ₹3.33.",
      "importance": "high",
      "subscription_id": "88b01f2a-a9e7-4847-b06b-b8739f93aa8e",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 10,
        "text": "₹10.00",
        "flow": "in",
        "label": "Added by the client"
      },
      "facts": [
        {
          "label": "Money put in",
          "value": 10,
          "text": "₹10.00",
          "tone": "in"
        },
        {
          "label": "Units",
          "value": 3,
          "text": "3 × ₹3.33"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "The client was subscribed to Strategy 10% B5 and funded with ₹10.00 across 3 unit(s).",
      "moment_id": "m-008"
    },
    {
      "id": "ev-016",
      "at": "2026-12-09T17:12:49.724417",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "category": "subscription",
      "action": "book_moved_in",
      "title": "Subscription moved in",
      "headline": "10% B4 was merged into 10% B3. Its stocks and cash came over: capital is now ₹1,05,939.78 (was ₹1,00,000.00).",
      "importance": "high",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "capital",
          "label": "Capital",
          "kind": "money",
          "before": 100000,
          "after": 105939.78,
          "before_text": "₹1,00,000.00",
          "after_text": "₹1,05,939.78",
          "trend": "up",
          "difference_text": "+₹5,939.78"
        },
        {
          "field": "no_of_units",
          "label": "Number of units",
          "kind": "count",
          "before": 1,
          "after": 2,
          "before_text": "1",
          "after_text": "2",
          "trend": "up",
          "difference_text": "+1"
        },
        {
          "field": "free_cash",
          "label": "Free cash",
          "kind": "money",
          "before": 99730.56,
          "after": 102751.64,
          "before_text": "₹99,730.56",
          "after_text": "₹1,02,751.64",
          "trend": "up",
          "difference_text": "+₹3,021.08"
        },
        {
          "field": "deployed_cash",
          "label": "Deployed",
          "kind": "money",
          "before": 0,
          "after": 2918.7,
          "before_text": "₹0.00",
          "after_text": "₹2,918.70",
          "trend": "up",
          "difference_text": "+₹2,918.70"
        }
      ],
      "reason": "Moved in from 10% B4 (Club holdings)",
      "note": null,
      "record": null,
      "system_text": "Moved in from 10% B4 (Club holdings).",
      "moment_id": "m-009"
    },
    {
      "id": "ev-017",
      "at": "2026-12-09T17:12:49.724404",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "category": "subscription",
      "action": "book_moved_out",
      "title": "Subscription moved out",
      "headline": "10% B4 was merged into 10% B3. Everything in it moved over, so it is now empty and marked Moved.",
      "importance": "high",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "capital",
          "label": "Capital",
          "kind": "money",
          "before": 6000,
          "after": 0,
          "before_text": "₹6,000.00",
          "after_text": "₹0.00",
          "trend": "down",
          "difference_text": "−₹6,000.00"
        },
        {
          "field": "free_cash",
          "label": "Free cash",
          "kind": "money",
          "before": 3021.08,
          "after": 0,
          "before_text": "₹3,021.08",
          "after_text": "₹0.00",
          "trend": "down",
          "difference_text": "−₹3,021.08"
        },
        {
          "field": "deployed_cash",
          "label": "Deployed",
          "kind": "money",
          "before": 2918.7,
          "after": 0,
          "before_text": "₹2,918.70",
          "after_text": "₹0.00",
          "trend": "down",
          "difference_text": "−₹2,918.70"
        },
        {
          "field": "status",
          "label": "Status",
          "kind": "text",
          "before": "Active",
          "after": "Moved",
          "before_text": "Active",
          "after_text": "Moved"
        }
      ],
      "reason": "10% B4 merged into 10% B3 (Club holdings)",
      "note": null,
      "record": null,
      "system_text": "10% B4 merged into 10% B3 (Club holdings).",
      "moment_id": "m-009"
    },
    {
      "id": "ev-018",
      "at": "2026-12-09T17:12:49.724400",
      "date": "2026-12-09",
      "time_text": "5:18 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹52,835.17 (it was ₹99,730.56).",
      "importance": "low",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 99730.56,
          "after": 52835.17,
          "before_text": "₹99,730.56",
          "after_text": "₹52,835.17",
          "trend": "down",
          "difference_text": "−₹46,895.39"
        }
      ],
      "reason": "10% B4 merged in — ₹1,05,670.34 now ÷ 2 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹99,730.56 → ₹52,835.17 on Strategy 10% B3.",
      "moment_id": "m-009"
    },
    {
      "id": "ev-019",
      "at": "2026-12-09T17:12:49.717403",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 0.02% to 10.18% so the basket still aims for ₹296.99 profit.",
      "importance": "low",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 296.99,
          "text": "₹296.99"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 2918.7,
          "text": "₹2,918.70"
        },
        {
          "label": "Still to make",
          "value": 296.99,
          "text": "₹296.99"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 0.02,
          "after": 10.18,
          "before_text": "0.02%",
          "after_text": "10.18%",
          "trend": "up",
          "difference_text": "+10.16 pts"
        }
      ],
      "reason": "a subscription was moved in with its basket (its own 10% goal, so the hand-set 0.02% no longer applies) — ₹0.00 made so far, so ₹296.99 is still to make for the ₹296.99 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 0.02% → 10.18% · Working — → {'goal': 296.99, 'made': 0, 'held_cost': 2918.7, 'still_to_make': 296.99} on Strategy 10% B3.",
      "moment_id": "m-009"
    },
    {
      "id": "ev-020",
      "at": "2026-12-09T17:12:49.668933",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "category": "money",
      "action": "movement_top_up",
      "title": "Moved in from another subscription",
      "headline": "₹5,939.78 came in from 10% B4. It is the client’s own money moving between subscriptions.",
      "importance": "high",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 5939.78,
        "text": "₹5,939.78",
        "flow": "internal_in",
        "label": "Moved in from 10% B4"
      },
      "facts": [],
      "changes": [],
      "reason": "Moved from 10% B4",
      "note": null,
      "record": {
        "type": "capital_movement",
        "label": "Capital movement",
        "id": "765a9098-ef6c-4764-a7fb-c2896986e29f"
      },
      "system_text": "Moved in from another subscription of ₹5,939.78 on Strategy 10% B3.",
      "moment_id": "m-009"
    },
    {
      "id": "ev-021",
      "at": "2026-12-09T17:12:49.668933",
      "date": "2026-12-09",
      "time_text": "5:12 pm",
      "category": "money",
      "action": "movement_refund",
      "title": "Moved to another subscription",
      "headline": "₹5,939.78 went out to 10% B3. It is the client’s own money moving between subscriptions.",
      "importance": "high",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 5939.78,
        "text": "₹5,939.78",
        "flow": "internal_out",
        "label": "Moved out to 10% B3"
      },
      "facts": [],
      "changes": [],
      "reason": "Subscription merged into 10% B3",
      "note": null,
      "record": {
        "type": "capital_movement",
        "label": "Capital movement",
        "id": "01725704-2f30-480b-ad9c-f4ac76114239"
      },
      "system_text": "Moved to another subscription of ₹5,939.78 on Strategy 10% B4.",
      "moment_id": "m-009"
    },
    {
      "id": "ev-022",
      "at": "2026-12-09T17:10:51.693103",
      "date": "2026-12-09",
      "time_text": "5:10 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 10.07% to 10.18% so the basket still aims for ₹296.99 profit.",
      "importance": "low",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 296.99,
          "text": "₹296.99"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 2918.7,
          "text": "₹2,918.70"
        },
        {
          "label": "Still to make",
          "value": 296.99,
          "text": "₹296.99"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10.07,
          "after": 10.18,
          "before_text": "10.07%",
          "after_text": "10.18%",
          "trend": "up",
          "difference_text": "+0.11 pts"
        }
      ],
      "reason": "the new stocks were bought (actual price) — ₹0.00 made so far, so ₹296.99 is still to make for the ₹296.99 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 10.07% → 10.18% · Working — → {'goal': 296.99, 'made': 0, 'held_cost': 2918.7, 'still_to_make': 296.99} on Strategy 10% B4.",
      "moment_id": "m-010"
    },
    {
      "id": "ev-023",
      "at": "2026-12-09T17:10:48.884034",
      "date": "2026-12-09",
      "time_text": "5:10 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for SAIL (basket BSK-71), on BSE.",
      "importance": "normal",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "SAIL",
          "text": "SAIL"
        },
        {
          "label": "Basket",
          "value": "BSK-71",
          "text": "BSK-71"
        },
        {
          "label": "Exchange",
          "value": "on BSE, other exchange",
          "text": "On BSE, other exchange"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered SAIL (on BSE, other exchange) for BSK-71 on Strategy 10% B4.",
      "moment_id": "m-010"
    },
    {
      "id": "ev-024",
      "at": "2026-12-09T17:10:48.884026",
      "date": "2026-12-09",
      "time_text": "5:10 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 10% to 10.07% so the basket still aims for ₹296.99 profit.",
      "importance": "low",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 296.99,
          "text": "₹296.99"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 2948.4,
          "text": "₹2,948.40"
        },
        {
          "label": "Still to make",
          "value": 296.99,
          "text": "₹296.99"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10,
          "after": 10.07,
          "before_text": "10%",
          "after_text": "10.07%",
          "trend": "up",
          "difference_text": "+0.07 pts"
        }
      ],
      "reason": "stocks were added (order price) — ₹0.00 made so far, so ₹296.99 is still to make for the ₹296.99 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 10% → 10.07% · Working — → {'goal': 296.99, 'made': 0, 'held_cost': 2948.4, 'still_to_make': 296.99} on Strategy 10% B4.",
      "moment_id": "m-010"
    },
    {
      "id": "ev-025",
      "at": "2026-12-09T17:09:35.299582",
      "date": "2026-12-09",
      "time_text": "5:09 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹2,969.89 (it was ₹3,000.00).",
      "importance": "low",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 3000,
          "after": 2969.89,
          "before_text": "₹3,000.00",
          "after_text": "₹2,969.89",
          "trend": "down",
          "difference_text": "−₹30.11"
        }
      ],
      "reason": "BSK-70 sold at a loss of ₹60.22 — ₹5,939.78 left ÷ 2 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹3,000.00 → ₹2,969.89 on Strategy 10% B4.",
      "moment_id": "m-011"
    },
    {
      "id": "ev-026",
      "at": "2026-12-09T17:08:11.215303",
      "date": "2026-12-09",
      "time_text": "5:08 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for SAIL (basket BSK-70).",
      "importance": "normal",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "SAIL",
          "text": "SAIL"
        },
        {
          "label": "Basket",
          "value": "BSK-70",
          "text": "BSK-70"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered SAIL EQ for BSK-70 on Strategy 10% B4.",
      "moment_id": "m-012"
    },
    {
      "id": "ev-027",
      "at": "2026-12-09T17:06:44.965614",
      "date": "2026-12-09",
      "time_text": "5:06 pm",
      "category": "subscription",
      "action": "subscription_created",
      "title": "Subscription created and funded",
      "headline": "The client joined 10% B4 with ₹6,000.00, split into 2 units of ₹3,000.00.",
      "importance": "high",
      "subscription_id": "70039e5c-6b95-49f5-b85e-ed8939163620",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 6000,
        "text": "₹6,000.00",
        "flow": "in",
        "label": "Added by the client"
      },
      "facts": [
        {
          "label": "Money put in",
          "value": 6000,
          "text": "₹6,000.00",
          "tone": "in"
        },
        {
          "label": "Units",
          "value": 2,
          "text": "2 × ₹3,000.00"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": {
        "type": "capital_movement",
        "label": "Capital movement",
        "id": "62425d3c-2884-4c6f-988b-1ab30ea21674"
      },
      "system_text": "The client was subscribed to Strategy 10% B4 and funded with ₹6,000.00 across 2 unit(s).",
      "moment_id": "m-013"
    },
    {
      "id": "ev-028",
      "at": "2026-12-09T17:04:46.189002",
      "date": "2026-12-09",
      "time_text": "5:04 pm",
      "category": "subscription",
      "action": "book_closed",
      "title": "Subscription closed",
      "headline": "Every stock was sold and ₹6,28,834.59 went back to the client — a gain of ₹28,834.59 on the ₹6,00,000.00 put in.",
      "importance": "high",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "system",
      "actor_id": null,
      "amount": {
        "value": 628834.59,
        "text": "₹6,28,834.59",
        "flow": "out",
        "label": "Returned to client"
      },
      "facts": [
        {
          "label": "Capital",
          "value": 600000,
          "text": "₹6,00,000.00"
        },
        {
          "label": "Returned to client",
          "value": 628834.59,
          "text": "₹6,28,834.59",
          "tone": "out"
        },
        {
          "label": "Result on capital",
          "value": 28834.59,
          "text": "+₹28,834.59",
          "tone": "good"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Strategy 10% B2 closed — every holding has sold. Capital ₹6,00,000.00; ₹6,28,834.59 is refunded to the client. Result against capital: +₹28,834.59 (profit paid out earlier is not in this figure).",
      "moment_id": "m-014"
    },
    {
      "id": "ev-029",
      "at": "2026-12-09T17:03:48.021575",
      "date": "2026-12-09",
      "time_text": "5:03 pm",
      "category": "trading",
      "action": "force_exit",
      "title": "Force exit",
      "headline": "1 stock was sold at once at the market price. ₹99,334.85 is now cash; the sale lost ₹281.92.",
      "importance": "high",
      "subscription_id": null,
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 99334.85,
        "text": "₹99,334.85",
        "flow": "snapshot",
        "label": "Cash freed by the sale"
      },
      "facts": [
        {
          "label": "Sell orders",
          "value": 1,
          "text": "1 of 1 filled"
        },
        {
          "label": "Profit / loss booked",
          "value": -281.92,
          "text": "−₹281.92",
          "tone": "bad"
        },
        {
          "label": "Cash freed",
          "value": 99334.85,
          "text": "₹99,334.85"
        },
        {
          "label": "Applied to",
          "value": "subscription",
          "text": "The whole subscription"
        }
      ],
      "changes": [],
      "reason": "Unsubscribe (force_exit): exit all open positions at LTP",
      "note": null,
      "record": {
        "type": "force_exit",
        "label": "Force exit",
        "id": "bb4614f1-eae1-4429-af8e-8814f7c798c5"
      },
      "system_text": "Holdings were force-exited (subscription scope) — 1 sell order(s) placed, 1 filled; booking −₹281.92; ₹99,334.85 freed (it stays as cash — a force exit never buys a replacement).",
      "moment_id": "m-015",
      "subscription_hint": "407122ea-7a23-4f01-999c-3a9d12149187"
    },
    {
      "id": "ev-030",
      "at": "2026-12-09T17:03:47.415798",
      "date": "2026-12-09",
      "time_text": "5:03 pm",
      "category": "subscription",
      "action": "unsubscribed",
      "title": "Unsubscribed",
      "headline": "The client left 10% B2 and chose to sell every stock now.",
      "importance": "high",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 600000,
        "text": "₹6,00,000.00",
        "flow": "snapshot",
        "label": "Capital at that moment"
      },
      "facts": [
        {
          "label": "Capital",
          "value": 600000,
          "text": "₹6,00,000.00"
        },
        {
          "label": "Free cash",
          "value": 529499.74,
          "text": "₹5,29,499.74"
        },
        {
          "label": "Stocks held",
          "value": 99616.77,
          "text": "1 · ₹99,616.77 at cost"
        },
        {
          "label": "Units",
          "value": 6,
          "text": "6 × ₹1,00,000.00"
        },
        {
          "label": "How",
          "value": "force exit",
          "text": "Force exit"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Strategy 10% B2 unsubscribed (force exit — every holding sold now). At that moment: capital ₹6,00,000.00 · free cash ₹5,29,499.74 · 1 holding(s) worth ₹99,616.77 at cost · 6 unit(s) of ₹1,00,000.00.",
      "moment_id": "m-015"
    },
    {
      "id": "ev-031",
      "at": "2026-12-09T16:59:16.666708",
      "date": "2026-12-09",
      "time_text": "4:59 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹99,946.65 (it was ₹1,00,000.00).",
      "importance": "low",
      "subscription_id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 100000,
          "after": 99946.65,
          "before_text": "₹1,00,000.00",
          "after_text": "₹99,946.65",
          "trend": "down",
          "difference_text": "−₹53.35"
        }
      ],
      "reason": "BSK-68 sold at a loss of ₹266.75 — ₹4,99,733.25 left ÷ 5 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹1,00,000.00 → ₹99,946.65 on Strategy 10% B1.",
      "moment_id": "m-016"
    },
    {
      "id": "ev-032",
      "at": "2026-12-09T16:59:16.589746",
      "date": "2026-12-09",
      "time_text": "4:59 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹99,692.30 (it was ₹99,745.64).",
      "importance": "low",
      "subscription_id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 99745.64,
          "after": 99692.3,
          "before_text": "₹99,745.64",
          "after_text": "₹99,692.30",
          "trend": "down",
          "difference_text": "−₹53.34"
        }
      ],
      "reason": "BSK-67 sold at a loss of ₹266.70 — ₹4,98,461.50 left ÷ 5 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹99,745.64 → ₹99,692.30 on Strategy 4% B2.",
      "moment_id": "m-016"
    },
    {
      "id": "ev-033",
      "at": "2026-12-09T16:59:13.241350",
      "date": "2026-12-09",
      "time_text": "4:59 pm",
      "category": "trading",
      "action": "force_exit",
      "title": "Force exit",
      "headline": "2 stocks were sold at once at the market price. ₹1,95,796.47 is now cash; the sale lost ₹533.45.",
      "importance": "high",
      "subscription_id": null,
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 195796.47,
        "text": "₹1,95,796.47",
        "flow": "snapshot",
        "label": "Cash freed by the sale"
      },
      "facts": [
        {
          "label": "Sell orders",
          "value": 2,
          "text": "2 of 2 filled"
        },
        {
          "label": "Profit / loss booked",
          "value": -533.45,
          "text": "−₹533.45",
          "tone": "bad"
        },
        {
          "label": "Cash freed",
          "value": 195796.47,
          "text": "₹1,95,796.47"
        },
        {
          "label": "Applied to",
          "value": "position",
          "text": "Selected stocks only"
        }
      ],
      "changes": [],
      "reason": "QA test: basket force exit loss case",
      "note": null,
      "record": {
        "type": "force_exit",
        "label": "Force exit",
        "id": "bf412ab3-272c-44ad-bdbb-c8fc5856e22b"
      },
      "system_text": "Holdings were force-exited (position scope) — 2 sell order(s) placed, 2 filled; booking −₹533.45; ₹1,95,796.47 freed (it stays as cash — a force exit never buys a replacement).",
      "moment_id": "m-016"
    },
    {
      "id": "ev-034",
      "at": "2026-12-09T16:55:45.081852",
      "date": "2026-12-09",
      "time_text": "4:55 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for LUPIN (basket BSK-69), on BSE.",
      "importance": "normal",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "LUPIN",
          "text": "LUPIN"
        },
        {
          "label": "Basket",
          "value": "BSK-69",
          "text": "BSK-69"
        },
        {
          "label": "Exchange",
          "value": "on BSE, other exchange",
          "text": "On BSE, other exchange"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered LUPIN (on BSE, other exchange) for BSK-69 on Strategy 10% B2.",
      "moment_id": "m-017"
    },
    {
      "id": "ev-035",
      "at": "2026-12-09T16:53:41.773583",
      "date": "2026-12-09",
      "time_text": "4:53 pm",
      "category": "subscription",
      "action": "basket_target_set",
      "title": "Basket target set",
      "headline": "Maazid set the basket’s profit target to 0.02% (it was 10%).",
      "importance": "normal",
      "subscription_id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10,
          "after": 0.02,
          "before_text": "10%",
          "after_text": "0.02%",
          "trend": "down",
          "difference_text": "-9.98 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "Target updated to 0.02%",
      "note": null,
      "record": null,
      "system_text": "Basket target 10% → 0.02% · Set by a user No → Yes on Strategy 10% B1.",
      "moment_id": "m-018"
    },
    {
      "id": "ev-036",
      "at": "2026-12-09T16:53:09.141318",
      "date": "2026-12-09",
      "time_text": "4:53 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for RELIANCE (basket BSK-68).",
      "importance": "normal",
      "subscription_id": "069c81bb-993c-4e95-9e73-4f12a56fc49b",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "RELIANCE",
          "text": "RELIANCE"
        },
        {
          "label": "Basket",
          "value": "BSK-68",
          "text": "BSK-68"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered RELIANCE EQ for BSK-68 on Strategy 10% B1.",
      "moment_id": "m-019"
    },
    {
      "id": "ev-037",
      "at": "2026-12-09T16:51:47.999536",
      "date": "2026-12-09",
      "time_text": "4:51 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 4.03% to 4.07% so the basket still aims for ₹3,989.83 profit.",
      "importance": "low",
      "subscription_id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 3989.83,
          "text": "₹3,989.83"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 98042.6,
          "text": "₹98,042.60"
        },
        {
          "label": "Still to make",
          "value": 3989.83,
          "text": "₹3,989.83"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 4.03,
          "after": 4.07,
          "before_text": "4.03%",
          "after_text": "4.07%",
          "trend": "up",
          "difference_text": "+0.04 pts"
        }
      ],
      "reason": "the new stocks were bought (actual price) — ₹0.00 made so far, so ₹3,989.83 is still to make for the ₹3,989.83 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 4.03% → 4.07% · Working — → {'goal': 3989.83, 'made': 0, 'held_cost': 98042.6, 'still_to_make': 3989.83} on Strategy 4% B2.",
      "moment_id": "m-020"
    },
    {
      "id": "ev-038",
      "at": "2026-12-09T16:51:45.588883",
      "date": "2026-12-09",
      "time_text": "4:51 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for RELIANCE (basket BSK-67).",
      "importance": "normal",
      "subscription_id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "RELIANCE",
          "text": "RELIANCE"
        },
        {
          "label": "Basket",
          "value": "BSK-67",
          "text": "BSK-67"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered RELIANCE EQ for BSK-67 on Strategy 4% B2.",
      "moment_id": "m-020"
    },
    {
      "id": "ev-039",
      "at": "2026-12-09T16:51:45.588861",
      "date": "2026-12-09",
      "time_text": "4:51 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 4% to 4.03% so the basket still aims for ₹3,989.83 profit.",
      "importance": "low",
      "subscription_id": "b86eaa5d-207e-4e0f-9699-f5c7ca20862d",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 3989.83,
          "text": "₹3,989.83"
        },
        {
          "label": "Made so far",
          "value": 0,
          "text": "₹0.00"
        },
        {
          "label": "Stocks held (cost)",
          "value": 99041.6,
          "text": "₹99,041.60"
        },
        {
          "label": "Still to make",
          "value": 3989.83,
          "text": "₹3,989.83"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 4,
          "after": 4.03,
          "before_text": "4%",
          "after_text": "4.03%",
          "trend": "up",
          "difference_text": "+0.03 pts"
        }
      ],
      "reason": "stocks were added (order price) — ₹0.00 made so far, so ₹3,989.83 is still to make for the ₹3,989.83 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 4% → 4.03% · Working — → {'goal': 3989.83, 'made': 0, 'held_cost': 99041.6, 'still_to_make': 3989.83} on Strategy 4% B2.",
      "moment_id": "m-020"
    },
    {
      "id": "ev-040",
      "at": "2026-12-09T15:59:43.473449",
      "date": "2026-12-09",
      "time_text": "3:59 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹99,730.56 (it was ₹1,00,000.00).",
      "importance": "low",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 100000,
          "after": 99730.56,
          "before_text": "₹1,00,000.00",
          "after_text": "₹99,730.56",
          "trend": "down",
          "difference_text": "−₹269.44"
        }
      ],
      "reason": "BSK-66 sold at a loss — ₹99,730.56 left ÷ 1 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹1,00,000.00 → ₹99,730.56 on Strategy 10% B3.",
      "moment_id": "m-021"
    },
    {
      "id": "ev-041",
      "at": "2026-12-09T15:58:17.191272",
      "date": "2026-12-09",
      "time_text": "3:58 pm",
      "category": "subscription",
      "action": "basket_target_set",
      "title": "Basket target set",
      "headline": "Maazid set the basket’s profit target to 0.02% (it was 10%).",
      "importance": "normal",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10,
          "after": 0.02,
          "before_text": "10%",
          "after_text": "0.02%",
          "trend": "down",
          "difference_text": "-9.98 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "Target updated to 0.02%",
      "note": null,
      "record": null,
      "system_text": "Basket target 10% → 0.02% · Set by a user No → Yes on Strategy 10% B3.",
      "moment_id": "m-022"
    },
    {
      "id": "ev-042",
      "at": "2026-12-09T15:57:47.437204",
      "date": "2026-12-09",
      "time_text": "3:57 pm",
      "category": "trading",
      "action": "basket_approved",
      "title": "Basket approved",
      "headline": "Buy order sent for SYNGENE (basket BSK-66).",
      "importance": "normal",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [
        {
          "label": "Stock",
          "value": "SYNGENE",
          "text": "SYNGENE"
        },
        {
          "label": "Basket",
          "value": "BSK-66",
          "text": "BSK-66"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Ordered SYNGENE EQ for BSK-66 on Strategy 10% B3.",
      "moment_id": "m-022"
    },
    {
      "id": "ev-043",
      "at": "2026-12-09T15:57:05.259784",
      "date": "2026-12-09",
      "time_text": "3:57 pm",
      "category": "subscription",
      "action": "subscription_created",
      "title": "Subscription created and funded",
      "headline": "The client joined 10% B3 with ₹1,00,000.00, split into 1 unit of ₹1,00,000.00.",
      "importance": "high",
      "subscription_id": "a2529241-956c-4570-8de7-3818602e4b74",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 100000,
        "text": "₹1,00,000.00",
        "flow": "in",
        "label": "Added by the client"
      },
      "facts": [
        {
          "label": "Money put in",
          "value": 100000,
          "text": "₹1,00,000.00",
          "tone": "in"
        },
        {
          "label": "Units",
          "value": 1,
          "text": "1 × ₹1,00,000.00"
        }
      ],
      "changes": [],
      "reason": null,
      "note": null,
      "record": {
        "type": "capital_movement",
        "label": "Capital movement",
        "id": "c9c5f341-b96e-4ba8-9f10-a8bf332075df"
      },
      "system_text": "The client was subscribed to Strategy 10% B3 and funded with ₹1,00,000.00 across 1 unit(s).",
      "moment_id": "m-023"
    },
    {
      "id": "ev-044",
      "at": "2026-12-09T15:51:42.328849",
      "date": "2026-12-09",
      "time_text": "3:51 pm",
      "category": "money",
      "action": "top_up",
      "title": "Top-up",
      "headline": "The client added ₹1,00,000.00 to 10% B2, so it now holds 6 units instead of 5.",
      "importance": "high",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": {
        "value": 100000,
        "text": "₹1,00,000.00",
        "flow": "in",
        "label": "Added by the client"
      },
      "facts": [
        {
          "label": "Added",
          "value": 100000,
          "text": "₹1,00,000.00",
          "tone": "in"
        }
      ],
      "changes": [
        {
          "field": "capital",
          "label": "Capital",
          "kind": "money",
          "before": 500000,
          "after": 600000,
          "before_text": "₹5,00,000.00",
          "after_text": "₹6,00,000.00",
          "trend": "up",
          "difference_text": "+₹1,00,000.00"
        },
        {
          "field": "no_of_units",
          "label": "Number of units",
          "kind": "count",
          "before": 5,
          "after": 6,
          "before_text": "5",
          "after_text": "6",
          "trend": "up",
          "difference_text": "+1"
        }
      ],
      "reason": null,
      "note": null,
      "record": null,
      "system_text": "Top-up ₹1,00,000.00 — more units on Strategy 10% B2. Capital ₹5,00,000.00 → ₹6,00,000.00 · Number of units 5 → 6.",
      "moment_id": "m-024"
    },
    {
      "id": "ev-045",
      "at": "2026-12-09T15:50:43.517046",
      "date": "2026-12-09",
      "time_text": "3:50 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from -0.06% to 0.06% so the basket still aims for ₹99.13 profit.",
      "importance": "low",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 99.13,
          "text": "₹99.13"
        },
        {
          "label": "Made so far",
          "value": -64.92,
          "text": "−₹64.92",
          "tone": "bad"
        },
        {
          "label": "Stocks held (cost)",
          "value": 297676.98,
          "text": "₹2,97,676.98"
        },
        {
          "label": "Still to make",
          "value": 164.05,
          "text": "₹164.05"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": -0.06,
          "after": 0.06,
          "before_text": "-0.06%",
          "after_text": "0.06%",
          "trend": "up",
          "difference_text": "+0.12 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "a stock was sold — −₹64.92 made so far, so ₹164.05 is still to make for the ₹99.13 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target -0.06% → 0.06% · Set by a user No → Yes · Working — → {'goal': 99.13, 'made': -64.92, 'held_cost': 297676.98, 'still_to_make': 164.05} on Strategy 2.5% B2.",
      "moment_id": "m-025"
    },
    {
      "id": "ev-046",
      "at": "2026-12-09T15:48:08.759571",
      "date": "2026-12-09",
      "time_text": "3:48 pm",
      "category": "subscription",
      "action": "sizing_changed",
      "title": "Unit size changed",
      "headline": "Each unit is now ₹1,00,000.00 (it was ₹99,666.65).",
      "importance": "low",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "unit_size",
          "label": "Unit size",
          "kind": "money",
          "before": 99666.65,
          "after": 100000,
          "before_text": "₹99,666.65",
          "after_text": "₹1,00,000.00",
          "trend": "up",
          "difference_text": "+₹333.35"
        }
      ],
      "reason": "BSK-65 sold at a profit of ₹1,666.75 and won back the previous basket's loss — ₹5,00,000.00 now ÷ 5 units",
      "note": null,
      "record": null,
      "system_text": "Unit size ₹99,666.65 → ₹1,00,000.00 on Strategy 10% B2.",
      "moment_id": "m-026"
    },
    {
      "id": "ev-047",
      "at": "2026-12-09T15:43:43.919666",
      "date": "2026-12-09",
      "time_text": "3:43 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 0.35% to 0.26% so the basket still aims for ₹1,744.17 profit.",
      "importance": "low",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 1744.17,
          "text": "₹1,744.17"
        },
        {
          "label": "Made so far",
          "value": 443.23,
          "text": "₹443.23"
        },
        {
          "label": "Stocks held (cost)",
          "value": 492563.45,
          "text": "₹4,92,563.45"
        },
        {
          "label": "Still to make",
          "value": 1300.94,
          "text": "₹1,300.94"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 0.35,
          "after": 0.26,
          "before_text": "0.35%",
          "after_text": "0.26%",
          "trend": "down",
          "difference_text": "-0.09 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "the target was set to 0.35% of the ₹4,98,333.25 basket — ₹443.23 made so far, so ₹1,300.94 is still to make for the ₹1,744.17 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 0.35% → 0.26% · Working — → {'goal': 1744.17, 'made': 443.23, 'held_cost': 492563.45, 'still_to_make': 1300.94} on Strategy 10% B2.",
      "moment_id": "m-027"
    },
    {
      "id": "ev-048",
      "at": "2026-12-09T15:43:43.919659",
      "date": "2026-12-09",
      "time_text": "3:43 pm",
      "category": "subscription",
      "action": "basket_target_set",
      "title": "Basket target set",
      "headline": "Maazid set the basket’s profit target to 0.35% (it was 10.27%).",
      "importance": "normal",
      "subscription_id": "407122ea-7a23-4f01-999c-3a9d12149187",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 10.27,
          "after": 0.35,
          "before_text": "10.27%",
          "after_text": "0.35%",
          "trend": "down",
          "difference_text": "-9.92 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "Target set to 0.35% (QA: close on target after replacement)",
      "note": null,
      "record": null,
      "system_text": "Basket target 10.27% → 0.35% · Set by a user No → Yes on Strategy 10% B2.",
      "moment_id": "m-027"
    },
    {
      "id": "ev-049",
      "at": "2026-12-09T15:41:38.582695",
      "date": "2026-12-09",
      "time_text": "3:41 pm",
      "category": "subscription",
      "action": "basket_target_resized",
      "title": "Basket target re-sized",
      "headline": "The target moved from 0.02% to -0.06% so the basket still aims for ₹99.13 profit.",
      "importance": "low",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "by": "system",
      "actor_id": null,
      "amount": null,
      "facts": [
        {
          "label": "Profit goal",
          "value": 99.13,
          "text": "₹99.13"
        },
        {
          "label": "Made so far",
          "value": 326.58,
          "text": "₹326.58"
        },
        {
          "label": "Stocks held (cost)",
          "value": 396429.48,
          "text": "₹3,96,429.48"
        },
        {
          "label": "Still to make",
          "value": -227.45,
          "text": "−₹227.45"
        }
      ],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 0.02,
          "after": -0.06,
          "before_text": "0.02%",
          "after_text": "-0.06%",
          "trend": "down",
          "difference_text": "-0.08 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "a stock was sold — ₹326.58 made so far, so −₹227.45 is still to make for the ₹99.13 goal",
      "note": null,
      "record": null,
      "system_text": "Basket target 0.02% → -0.06% · Set by a user No → Yes · Working — → {'goal': 99.13, 'made': 326.58, 'held_cost': 396429.48, 'still_to_make': -227.45} on Strategy 2.5% B2.",
      "moment_id": "m-028"
    },
    {
      "id": "ev-050",
      "at": "2026-12-09T15:39:12.350334",
      "date": "2026-12-09",
      "time_text": "3:39 pm",
      "category": "subscription",
      "action": "basket_target_set",
      "title": "Basket target set",
      "headline": "Maazid set the basket’s profit target to 0.02% (it was 2.5%).",
      "importance": "normal",
      "subscription_id": "868695b0-9c5e-49a0-a4b9-ae0535e9964a",
      "by": "person",
      "actor_id": "76966100-749f-4e8b-93cd-60b733f6162b",
      "amount": null,
      "facts": [],
      "changes": [
        {
          "field": "basket_target_pct",
          "label": "Basket target",
          "kind": "percent",
          "before": 2.5,
          "after": 0.02,
          "before_text": "2.5%",
          "after_text": "0.02%",
          "trend": "down",
          "difference_text": "-2.48 pts"
        },
        {
          "field": "basket_target_by_user",
          "label": "Set by a user",
          "kind": "flag",
          "before": false,
          "after": true,
          "before_text": "No",
          "after_text": "Yes"
        }
      ],
      "reason": "QA hold plus target",
      "note": null,
      "record": null,
      "system_text": "Basket target 2.5% → 0.02% · Set by a user No → Yes on Strategy 2.5% B2.",
      "moment_id": "m-029"
    }
  ]
}
