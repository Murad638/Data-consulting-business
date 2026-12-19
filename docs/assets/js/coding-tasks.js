'use strict';
// Add future language-specific catalogs without changing existing task IDs.
window.prodeltaCodingTasks=[
  {
    "id": "sql-001",
    "language": "sql",
    "level": "advanced",
    "title": "Deduplicate change events",
    "prompt": "Return order_id, customer_id and ordered_at for the latest completed version of every order. A newer ingestion time must not override an older business version. Resolve ties by updated_at, ingested_at, then event_id, all descending. Filter status only after ranking.",
    "hint": "Consider which event should win if the arrival order differs from the business version order. What happens when the most recent version is cancelled?",
    "reference": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id\n    ORDER BY updated_at DESC, ingested_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events\n), completed AS (\n  SELECT * FROM ranked WHERE rn=1 AND status='completed'\n)\nSELECT order_id,customer_id,ordered_at FROM completed;"
  },
  {
    "id": "sql-002",
    "language": "sql",
    "level": "advanced",
    "title": "Monthly cohort retention",
    "prompt": "Using latest completed orders, define acquisition by each customer's first order month. For each acquisition cohort, return cohort_month (YYYY-MM-01), months_since (0,1,2), cohort_size and active_customers. Include zero-activity months, but exclude months beyond March 2026. Count distinct customers, not orders.",
    "hint": "Distinguish the customers who belong to a cohort from those active in each later period. How will you represent a month with no activity?",
    "reference": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id\n    ORDER BY updated_at DESC, ingested_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events\n), completed AS (\n  SELECT * FROM ranked WHERE rn=1 AND status='completed'\n),\nactivity AS (\n SELECT DISTINCT customer_id,date(ordered_at,'start of month') AS month FROM completed\n), first_month AS (\n SELECT customer_id,MIN(month) AS cohort_month FROM activity GROUP BY customer_id\n), sizes AS (\n SELECT cohort_month,COUNT(*) AS cohort_size FROM first_month GROUP BY cohort_month\n), offsets(n) AS (VALUES(0),(1),(2))\nSELECT s.cohort_month,o.n AS months_since,s.cohort_size,\n COUNT(DISTINCT a.customer_id) AS active_customers\nFROM sizes s CROSS JOIN offsets o\nLEFT JOIN first_month f ON f.cohort_month=s.cohort_month\nLEFT JOIN activity a ON a.customer_id=f.customer_id\n AND a.month=date(s.cohort_month,'+'||o.n||' months')\nWHERE date(s.cohort_month,'+'||o.n||' months')<='2026-03-01'\nGROUP BY s.cohort_month,o.n,s.cohort_size;"
  },
  {
    "id": "sql-003",
    "language": "sql",
    "level": "advanced",
    "title": "Seven-day rolling revenue",
    "prompt": "Return date, daily_net_sales and rolling_7d_net_sales for every day in calendar. Include only latest completed orders; calculate net sales from line quantity, price, discounts and refunds. Dates with no completed sales must be zero. The first six days use available history within the calendar.",
    "hint": "Would seven consecutive records always represent seven consecutive days? Inspect the gaps in the source.",
    "reference": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id\n    ORDER BY updated_at DESC, ingested_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events\n), completed AS (\n  SELECT * FROM ranked WHERE rn=1 AND status='completed'\n),\ndaily AS (\n SELECT date(c.ordered_at) AS date,\n SUM(l.quantity*l.unit_price-l.discount-l.refund) AS net_sales\n FROM completed c JOIN order_lines l ON l.order_id=c.order_id\n GROUP BY date(c.ordered_at)\n), dense AS (\n SELECT cal.date,COALESCE(d.net_sales,0) AS daily_net_sales\n FROM calendar cal LEFT JOIN daily d ON d.date=cal.date\n)\nSELECT date,daily_net_sales,\n SUM(daily_net_sales) OVER(ORDER BY date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_7d_net_sales\nFROM dense;"
  },
  {
    "id": "sql-004",
    "language": "sql",
    "level": "advanced",
    "title": "Point-in-time pricing",
    "prompt": "Return line_id and list_price for each line belonging to a latest completed order. Match price_history by product_id and the order date using valid_from inclusive and valid_to exclusive; NULL valid_to means open-ended. Keep lines without a valid historical price as NULL.",
    "hint": "Inspect a product whose price changed on the order date, and one with no earlier price. Which records should remain?",
    "reference": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id\n    ORDER BY updated_at DESC, ingested_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events\n), completed AS (\n  SELECT * FROM ranked WHERE rn=1 AND status='completed'\n)\nSELECT l.line_id,p.list_price\nFROM completed c JOIN order_lines l ON l.order_id=c.order_id\nLEFT JOIN price_history p ON p.product_id=l.product_id\n AND date(c.ordered_at)>=p.valid_from\n AND (date(c.ordered_at)<p.valid_to OR p.valid_to IS NULL);"
  },
  {
    "id": "sql-005",
    "language": "sql",
    "level": "advanced",
    "title": "Daily contribution reconciliation",
    "prompt": "Return date, net_sales, contribution, ad_spend and after_ads for every calendar date. Use only latest completed orders, subtract line product costs, aggregate spend across all channels independently, and include ad-only and sales-only dates. Use zero for known absent records in this complete synthetic dataset.",
    "hint": "Compare the grain of both fact tables. What happens on a date with advertising but no orders?",
    "reference": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id\n    ORDER BY updated_at DESC, ingested_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events\n), completed AS (\n  SELECT * FROM ranked WHERE rn=1 AND status='completed'\n),\nsales AS (\n SELECT date(c.ordered_at) AS date,\n SUM(l.quantity*l.unit_price-l.discount-l.refund) AS net_sales,\n SUM(l.quantity*(l.unit_price-l.unit_cost)-l.discount-l.refund) AS contribution\n FROM completed c JOIN order_lines l ON l.order_id=c.order_id GROUP BY date(c.ordered_at)\n), ads AS (\n SELECT date,SUM(ad_spend) AS spend FROM ad_spend GROUP BY date\n)\nSELECT cal.date,COALESCE(s.net_sales,0),COALESCE(s.contribution,0),\n COALESCE(a.spend,0),COALESCE(s.contribution,0)-COALESCE(a.spend,0)\nFROM calendar cal LEFT JOIN sales s ON s.date=cal.date\nLEFT JOIN ads a ON a.date=cal.date;"
  },
  {
    "id": "sql-006",
    "language": "sql",
    "level": "advanced",
    "title": "Sessionise customer activity",
    "prompt": "Return customer_id, session_number (starting at 1 per customer), session_start, session_end and event_count. Sort events by occurred_at then event_id. A new session begins only when the gap exceeds 30 minutes; exactly 30 minutes stays in the same session.",
    "hint": "Inspect consecutive timestamps for one customer, especially gaps of exactly 30 minutes and equal timestamps.",
    "reference": "WITH ordered AS (\n SELECT *,LAG(occurred_at) OVER(PARTITION BY customer_id ORDER BY occurred_at,event_id) AS previous_at\n FROM web_events\n), flagged AS (\n SELECT *,CASE WHEN previous_at IS NULL OR unixepoch(occurred_at)-unixepoch(previous_at)>1800 THEN 1 ELSE 0 END AS new_session\n FROM ordered\n), numbered AS (\n SELECT *,SUM(new_session) OVER(PARTITION BY customer_id ORDER BY occurred_at,event_id ROWS UNBOUNDED PRECEDING) AS session_number\n FROM flagged\n)\nSELECT customer_id,session_number,MIN(occurred_at),MAX(occurred_at),COUNT(*)\nFROM numbered GROUP BY customer_id,session_number;"
  },
  {
    "id": "sql-007",
    "language": "sql",
    "level": "beginner",
    "title": "Inspect completed events",
    "prompt": "Return event_id and order_id for every event with status completed. Treat these as historical events, not current order state.",
    "hint": "Which field records the status of an event?",
    "reference": "SELECT event_id,order_id FROM order_events WHERE status='completed';"
  },
  {
    "id": "sql-008",
    "language": "sql",
    "level": "beginner",
    "title": "Count distinct orders",
    "prompt": "Return one value: the number of unique order IDs recorded in order_events, regardless of status.",
    "hint": "Could several events refer to the same order?",
    "reference": "SELECT COUNT(DISTINCT order_id) FROM order_events;"
  },
  {
    "id": "sql-009",
    "language": "sql",
    "level": "beginner",
    "title": "Product quantities",
    "prompt": "Return product_id and total quantity from all order_lines, including lines of cancelled orders.",
    "hint": "Think about the level at which the totals should be calculated.",
    "reference": "SELECT product_id,SUM(quantity) FROM order_lines GROUP BY product_id;"
  },
  {
    "id": "sql-010",
    "language": "sql",
    "level": "beginner",
    "title": "Calculate line net sales",
    "prompt": "Return line_id and net sales for every line, regardless of order status. Discounts and refunds are line totals.",
    "hint": "Distinguish a unit price from a line-level amount.",
    "reference": "SELECT line_id,quantity*unit_price-discount-refund FROM order_lines;"
  },
  {
    "id": "sql-011",
    "language": "sql",
    "level": "beginner",
    "title": "Open price versions",
    "prompt": "Return product_id and list_price for every price_history row with no end date.",
    "hint": "How does SQL represent a missing end date?",
    "reference": "SELECT product_id,list_price FROM price_history WHERE valid_to IS NULL;"
  },
  {
    "id": "sql-012",
    "language": "sql",
    "level": "beginner",
    "title": "Advertising by channel",
    "prompt": "Return channel and total ad_spend across the entire ad_spend table.",
    "hint": "What should one row in the output represent?",
    "reference": "SELECT channel,SUM(ad_spend) FROM ad_spend GROUP BY channel;"
  },
  {
    "id": "sql-013",
    "language": "sql",
    "level": "beginner",
    "title": "Find refunded lines",
    "prompt": "Return line_id, order_id and refund for lines with a positive refund.",
    "hint": "Which records represent a refund rather than zero?",
    "reference": "SELECT line_id,order_id,refund FROM order_lines WHERE refund>0;"
  },
  {
    "id": "sql-014",
    "language": "sql",
    "level": "beginner",
    "title": "Active web customers",
    "prompt": "Return one value: the number of distinct customers appearing in web_events.",
    "hint": "A customer may appear more than once in the activity log.",
    "reference": "SELECT COUNT(DISTINCT customer_id) FROM web_events;"
  },
  {
    "id": "sql-015",
    "language": "sql",
    "level": "intermediate",
    "title": "Multi-line orders",
    "prompt": "Return order_id and line_count for every order with more than one line, independent of status.",
    "hint": "At what stage can you evaluate a count per order?",
    "reference": "SELECT order_id,COUNT(*) FROM order_lines GROUP BY order_id HAVING COUNT(*)>1;"
  },
  {
    "id": "sql-016",
    "language": "sql",
    "level": "intermediate",
    "title": "Customers without web activity",
    "prompt": "Return each distinct customer_id found in order_events but not in web_events.",
    "hint": "Consider how to preserve customers for whom no event matches.",
    "reference": "SELECT DISTINCT o.customer_id FROM order_events o WHERE NOT EXISTS(SELECT 1 FROM web_events w WHERE w.customer_id=o.customer_id);"
  },
  {
    "id": "sql-017",
    "language": "sql",
    "level": "intermediate",
    "title": "Missing advertising dates",
    "prompt": "Return date for calendar days with no ad_spend records.",
    "hint": "Which table guarantees a record for every date?",
    "reference": "SELECT c.date FROM calendar c WHERE NOT EXISTS(SELECT 1 FROM ad_spend a WHERE a.date=c.date);"
  },
  {
    "id": "sql-018",
    "language": "sql",
    "level": "intermediate",
    "title": "Daily advertising totals",
    "prompt": "Return date and total spend for every calendar date, with zero on dates without advertising.",
    "hint": "Several channels may share a date, and some dates have no records.",
    "reference": "SELECT c.date,COALESCE(SUM(a.ad_spend),0) FROM calendar c LEFT JOIN ad_spend a ON a.date=c.date GROUP BY c.date;"
  },
  {
    "id": "sql-019",
    "language": "sql",
    "level": "intermediate",
    "title": "Current price change",
    "prompt": "Return product_id, previous list_price and current list_price for products that have both a price ending on 2026-02-15 and an open version beginning on that date.",
    "hint": "Which two price versions meet at the boundary?",
    "reference": "SELECT p.product_id,p.list_price,n.list_price FROM price_history p JOIN price_history n ON n.product_id=p.product_id WHERE p.valid_to='2026-02-15' AND n.valid_from='2026-02-15' AND n.valid_to IS NULL;"
  },
  {
    "id": "sql-020",
    "language": "sql",
    "level": "intermediate",
    "title": "Repeat event timestamps",
    "prompt": "Return customer_id, occurred_at and event_count for timestamps with more than one web event for the same customer.",
    "hint": "What combination of fields defines a duplicate timestamp within a customer?",
    "reference": "SELECT customer_id,occurred_at,COUNT(*) FROM web_events GROUP BY customer_id,occurred_at HAVING COUNT(*)>1;"
  },
  {
    "id": "sql-021",
    "language": "sql",
    "level": "intermediate",
    "title": "Product contribution",
    "prompt": "Return product_id and total contribution across all order lines, ignoring status. Contribution equals net sales minus quantity times unit cost.",
    "hint": "Which costs scale with the line quantity?",
    "reference": "SELECT product_id,SUM(quantity*(unit_price-unit_cost)-discount-refund) FROM order_lines GROUP BY product_id;"
  },
  {
    "id": "sql-022",
    "language": "sql",
    "level": "intermediate",
    "title": "First customer activity",
    "prompt": "Return customer_id and first observed web timestamp for each customer in web_events.",
    "hint": "What aggregate identifies the earliest observation?",
    "reference": "SELECT customer_id,MIN(occurred_at) FROM web_events GROUP BY customer_id;"
  },
  {
    "id": "sql-023",
    "language": "sql",
    "level": "advanced",
    "title": "Top products by month",
    "prompt": "Using latest completed orders, return month (YYYY-MM-01), product_id, net_sales and dense_rank for the top two distinct monthly net sales ranks. Include ties. Resolve order versions using updated_at, ingested_at and event_id descending.",
    "hint": "Separate order-state resolution from monthly product totals. Consider what happens when two products tie.",
    "reference": "WITH ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY updated_at DESC,ingested_at DESC,event_id DESC) AS rn FROM order_events), completed AS (SELECT * FROM ranked WHERE rn=1 AND status='completed'), totals AS (SELECT date(c.ordered_at,'start of month') AS month,l.product_id,SUM(l.quantity*l.unit_price-l.discount-l.refund) AS net_sales FROM completed c JOIN order_lines l ON l.order_id=c.order_id GROUP BY 1,2), ranks AS (SELECT *,DENSE_RANK() OVER(PARTITION BY month ORDER BY net_sales DESC) AS r FROM totals) SELECT month,product_id,net_sales,r FROM ranks WHERE r<=2;"
  },
  {
    "id": "sql-024",
    "language": "sql",
    "level": "advanced",
    "title": "Repeat customer revenue",
    "prompt": "Using latest completed orders, return month (YYYY-MM-01), new_customer_sales and repeat_customer_sales. A customer's first completed order month is new; later months are repeat. Resolve versions using updated_at, ingested_at and event_id descending. Include sales months only; use zero for an absent category.",
    "hint": "Find the first eligible month before classifying each sale. A customer can buy several times in their first month.",
    "reference": "WITH ranked AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY order_id ORDER BY updated_at DESC,ingested_at DESC,event_id DESC) AS rn FROM order_events), completed AS (SELECT * FROM ranked WHERE rn=1 AND status='completed'), firsts AS (SELECT customer_id,MIN(date(ordered_at,'start of month')) AS first_month FROM completed GROUP BY customer_id) SELECT date(c.ordered_at,'start of month') AS month,SUM(CASE WHEN date(c.ordered_at,'start of month')=f.first_month THEN l.quantity*l.unit_price-l.discount-l.refund ELSE 0 END),SUM(CASE WHEN date(c.ordered_at,'start of month')>f.first_month THEN l.quantity*l.unit_price-l.discount-l.refund ELSE 0 END) FROM completed c JOIN firsts f ON f.customer_id=c.customer_id JOIN order_lines l ON l.order_id=c.order_id GROUP BY 1;"
  },
  {
    "id": "sql-025",
    "language": "sql",
    "level": "intermediate",
    "title": "Audit conflicting order statuses",
    "prompt": "The order_events contract allows retries but only one distinct status per (order_id, updated_at). Return order_id, updated_at and status_count for each pair with conflicting statuses. Count distinct statuses. Ignore ingestion time and event ID.",
    "hint": "Group by the business key and business timestamp. Would two identical retries represent two different states?",
    "reference": "SELECT order_id, updated_at,\n       COUNT(DISTINCT status) AS status_count\nFROM order_events\nGROUP BY order_id, updated_at\nHAVING COUNT(DISTINCT status) > 1;"
  },
  {
    "id": "sql-026",
    "language": "sql",
    "level": "intermediate",
    "title": "Build one row per order",
    "prompt": "Build a reporting view as a SELECT. For every order with lines, return order_id, customer_id, event_count, line_count and net_sales. The customer is fixed for an order. Include all statuses and all event rows, even retries. Each line contributes quantity * unit_price - discount - refund exactly once. Every order has events.",
    "hint": "An order with three events and two lines produces six joined rows. Reduce each source to one row per order before joining.",
    "reference": "WITH events AS (\n  SELECT order_id, customer_id, COUNT(*) AS event_count\n  FROM order_events\n  GROUP BY order_id, customer_id\n), amounts AS (\n  SELECT order_id, COUNT(*) AS line_count,\n         SUM(quantity * unit_price - discount - refund) AS net_sales\n  FROM order_lines\n  GROUP BY order_id\n)\nSELECT e.order_id, e.customer_id, e.event_count,\n       a.line_count, a.net_sales\nFROM events AS e\nJOIN amounts AS a ON a.order_id = e.order_id;"
  }
];
