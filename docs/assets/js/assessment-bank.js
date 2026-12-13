'use strict';
window.prodeltaQuestionBank=[
  {
    "id": "q1",
    "topic": "engineering",
    "type": "single",
    "prompt": "An order CDC feed contains multiple versions per order. A late arrival has an older updated_at than the current version. Which deduplication rule is correct? ",
    "options": [
      "Keep latest ingestion timestamp only",
      "ROW_NUMBER by order_id ordered by updated_at DESC, ingested_at DESC, event_id DESC",
      "Keep MAX(event_id) only",
      "DISTINCT on all fields"
    ],
    "key": [
      1
    ],
    "explanation": "Business version time takes precedence; ingestion time and a stable ID break ties deterministically."
  },
  {
    "id": "q2",
    "topic": "sql",
    "type": "single",
    "prompt": "A monthly dashboard joins order lines to campaign spend by day. Both sources have multiple rows per date. What is the correct approach for total daily contribution after ads?",
    "options": [
      "SUM(DISTINCT ad_spend) after joining",
      "Join directly then group by date",
      "Deduplicate campaign names before joining",
      "Aggregate each source independently by date, join at date grain and reconcile both totals"
    ],
    "key": [
      3
    ],
    "explanation": "Independent aggregation prevents many-to-many fan-out. SUM(DISTINCT) can incorrectly discard equal legitimate amounts."
  },
  {
    "id": "q3",
    "topic": "sql",
    "type": "single",
    "prompt": "A customer dimension uses SCD type 2. A sale occurred exactly at the boundary between two dimension versions. Which join avoids double counting?",
    "options": [
      "fact_time >= valid_from AND (fact_time < valid_to OR valid_to IS NULL)",
      "fact_time BETWEEN valid_from AND valid_to",
      "Join only the current row",
      "Select the minimum valid_from per customer"
    ],
    "key": [
      0
    ],
    "explanation": "Half-open intervals assign the boundary to exactly one version when intervals do not overlap."
  },
  {
    "id": "q4",
    "topic": "sql",
    "type": "single",
    "prompt": "For a rolling seven-calendar-day revenue metric, the sales table omits days without orders. Which implementation is sound?",
    "options": [
      "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW on the sparse sales table",
      "LAG(revenue,6)",
      "Build a daily calendar spine, left join daily sales, fill known zero days, then use a seven-row window",
      "Filter to the last seven rows of every month"
    ],
    "key": [
      2
    ],
    "explanation": "A dense calendar makes seven rows correspond to seven calendar days. Unknown source gaps should not silently become zero."
  },
  {
    "id": "q5",
    "topic": "engineering",
    "type": "single",
    "prompt": "An incremental pipeline uses MAX(event_time) as its sole watermark. Source records can arrive three days late. What design best prevents missing data?",
    "options": [
      "Read only event_time greater than the watermark",
      "Use ingestion/change tracking or an overlapping lookback with idempotent upsert and reconciliation",
      "Reset all destination data daily regardless of volume",
      "Deduplicate on event_date only"
    ],
    "key": [
      1
    ],
    "explanation": "Change tracking or a bounded reprocessing window captures late data. An idempotent key-based write prevents duplicates."
  },
  {
    "id": "q6",
    "topic": "sql",
    "type": "single",
    "prompt": "A monthly cohort table reports month-one retention as 60%. What should its denominator represent?",
    "options": [
      "All customers active in the retention month",
      "All orders in the acquisition month",
      "Only customers who returned at least once",
      "Distinct customers in the original acquisition cohort eligible for the observed month"
    ],
    "key": [
      3
    ],
    "explanation": "Retention is measured against the original cohort, not orders or the returning population. Incomplete observation windows need explicit treatment."
  },
  {
    "id": "q7",
    "topic": "engineering",
    "type": "single",
    "prompt": "In pandas, merging transactions with a supposedly unique product master unexpectedly doubles revenue. Which action is most useful?",
    "options": [
      "Use merge(validate='many_to_one'), investigate duplicate dimension keys, and reconcile before and after",
      "Call drop_duplicates() on the merged frame without a key",
      "Switch the join from left to inner",
      "Set all duplicate product prices to zero"
    ],
    "key": [
      0
    ],
    "explanation": "Cardinality validation makes the contract explicit, and reconciliation detects unintended measure multiplication."
  },
  {
    "id": "q8",
    "topic": "sql",
    "type": "single",
    "prompt": "Three rows have (ts, amount) = (09:00,10), (09:00,20), (10:00,5). In SQLite, SUM(amount) OVER (ORDER BY ts) uses the default RANGE frame. What are the sums in that row order?",
    "options": [
      "10, 30, 35",
      "30, 30, 35",
      "10, 20, 5",
      "35, 35, 35"
    ],
    "key": [
      1
    ],
    "explanation": "The default RANGE frame includes all peers with the same ordering value, so both 09:00 rows see 30. Use a stable tie-breaker and ROWS for a per-row running sum."
  },
  {
    "id": "q9",
    "topic": "sql",
    "type": "single",
    "prompt": "A SQL anti-join uses WHERE customer_id NOT IN (SELECT customer_id FROM blocked). The subquery can return NULL. What is the issue?",
    "options": [
      "NULL is ignored automatically",
      "NOT IN can evaluate to UNKNOWN for otherwise unmatched rows; use correlated NOT EXISTS with explicit null policy",
      "NOT IN performs a cross join",
      "The query becomes equivalent to LEFT JOIN regardless of NULL"
    ],
    "key": [
      1
    ],
    "explanation": "SQL three-valued logic makes NOT IN unsafe when the comparison set contains NULL. NOT EXISTS avoids that trap."
  },
  {
    "id": "q10",
    "topic": "sql",
    "type": "single",
    "prompt": "Two orders for a customer share the same timestamp. You need a reproducible running revenue total per order. What is required?",
    "options": [
      "ORDER BY timestamp alone with a default RANGE frame",
      "SUM(revenue) grouped by customer",
      "ORDER BY revenue DESC",
      "ORDER BY timestamp, order_id with an explicit ROWS frame"
    ],
    "key": [
      3
    ],
    "explanation": "A stable tie-breaker and explicit row frame make per-order accumulation reproducible."
  },
  {
    "id": "q11",
    "topic": "sql",
    "type": "single",
    "prompt": "Product A has revenue 900 and contribution 180; product B has revenue 100 and contribution 60. A manager reports a combined contribution margin of 40%. What is the correct overall margin and why?",
    "options": [
      "40%, because product margins should have equal weight",
      "26.7%, because revenue-weighted averages use a harmonic mean",
      "24%, because total contribution is 240 on total revenue of 1,000",
      "20%, because the higher-revenue product dominates"
    ],
    "key": [
      2
    ],
    "explanation": "The ratio of sums is (180+60)/(900+100)=24%. The unweighted average of 20% and 60% is misleading."
  },
  {
    "id": "q12",
    "topic": "engineering",
    "type": "single",
    "prompt": "A reconciliation compares source and target only by grand total. Both totals match, but two days have offsetting errors. What additional check is appropriate?",
    "options": [
      "Round totals to the nearest thousand",
      "Compare the number of columns",
      "Reconcile by stable keys or business partitions with unmatched-row and variance checks",
      "Compare only the most recent record"
    ],
    "key": [
      2
    ],
    "explanation": "Granular reconciliation catches cancelling errors, missing keys and duplicated records that grand totals conceal."
  },
  {
    "id": "q13",
    "topic": "engineering",
    "type": "single",
    "prompt": "A Python ETL reads an API with cursor pagination. A retry of the same cursor can return overlapping records. How should the destination behave?",
    "options": [
      "Append every returned record to preserve all retries",
      "Use stable business/event keys, idempotent writes, and persist cursor progress only after durable success",
      "Trust the page count as proof of uniqueness",
      "Use the request time as the unique record key"
    ],
    "key": [
      1
    ],
    "explanation": "Checkpointing after durable writes and deduplication by stable keys make retries and overlapping pages safe."
  },
  {
    "id": "q14",
    "topic": "analytics",
    "type": "single",
    "prompt": "A marketing report calculates ROAS as all company revenue divided by paid-search spend. What is the key interpretation problem?",
    "options": [
      "ROAS must always be expressed as a percentage",
      "The denominator must include payroll",
      "Company revenue is never relevant to marketing",
      "The numerator is not necessarily attributable to paid search; label the ratio honestly or use a defined attribution model"
    ],
    "key": [
      3
    ],
    "explanation": "Total revenue/spend is not attributed ROAS. Attribution scope and time windows must match."
  },
  {
    "id": "q15",
    "topic": "engineering",
    "type": "single",
    "prompt": "A pipeline silently replaces missing unit costs with zero. Sales are complete, but some cost records are delayed. What is a defensible reporting approach?",
    "options": [
      "Publish completeness flags, separate provisional margin from confirmed margin, and backfill when costs arrive",
      "Treat all missing costs as free inventory",
      "Exclude affected revenue without disclosing it",
      "Use average margin as the final accounting result"
    ],
    "key": [
      0
    ],
    "explanation": "Missing costs are unknown, not zero. Explicit quality flags and controlled backfill protect decision quality."
  },
  {
    "id": "q16",
    "topic": "sql",
    "type": "single",
    "prompt": "A has keys (1,1,2,NULL) and B has keys (1,1,1,3,NULL). Under ordinary SQL equality, how many rows does A LEFT JOIN B ON A.key=B.key return?",
    "options": [
      "6",
      "7",
      "8",
      "9"
    ],
    "key": [
      2
    ],
    "explanation": "The two key-1 rows each match three B rows (6); key 2 and NULL each contribute one unmatched row. NULL does not equal NULL under ordinary equality."
  },
  {
    "id": "q17",
    "topic": "sql",
    "type": "single",
    "prompt": "Daily balances: account A has 100 on Jan 30 and 110 on Jan 31; B has 200 on Jan 30, with no Jan 31 record. The metric is last known balance as of Jan 31 per account, carried forward where permitted. What is the portfolio balance?",
    "options": [
      "110",
      "310",
      "410",
      "510"
    ],
    "key": [
      1
    ],
    "explanation": "Select each account's latest eligible snapshot: A=110, B=200. Sum across accounts, not across dates. Missing snapshots must follow the agreed carry-forward policy."
  },
  {
    "id": "q18",
    "topic": "engineering",
    "type": "single",
    "prompt": "A report must reproduce the result as originally published, even when source records are corrected later. Which design best supports that requirement?",
    "options": [
      "Overwrite all historical values with the newest version",
      "Cache the latest dashboard screenshot",
      "Use only current dimension values",
      "Preserve versioned inputs or bitemporal/snapshot history and the calculation version"
    ],
    "key": [
      3
    ],
    "explanation": "Reproducibility requires the historical data state and transformation logic used for publication."
  },
  {
    "id": "q19",
    "topic": "engineering",
    "type": "single",
    "prompt": "A dashboard refresh slows from 2 to 25 minutes after a new many-to-many relationship. What should you investigate first?",
    "options": [
      "Inspect query plans, join cardinalities and intermediate row counts before changing indexes or hardware",
      "Increase every database timeout",
      "Add indexes to every column indiscriminately",
      "Remove all validation steps"
    ],
    "key": [
      0
    ],
    "explanation": "Measure the actual bottleneck and detect cardinality explosions before applying a fix."
  },
  {
    "id": "q20",
    "topic": "analytics",
    "type": "single",
    "prompt": "A client asks to forecast next month's profit from only three months of sales and incomplete cost data. What is the strongest professional response?",
    "options": [
      "Fit a complex model and report a precise single value",
      "Refuse all analysis until a full year is available",
      "Provide a transparent scenario range with cost assumptions and data limitations, and explain what evidence is needed for a reliable forecast",
      "Use the average sales growth rate as guaranteed profit growth"
    ],
    "key": [
      2
    ],
    "explanation": "A scenario analysis can be useful while honestly reflecting insufficient data and uncertainty."
  },
  {
    "id": "m1",
    "topic": "engineering",
    "type": "multi",
    "prompt": "A CDC consumer must handle retries, late events and deletes. Which controls are required for an idempotent current-state table? Select all that apply.",
    "options": [
      "Use a stable source business key and deterministic version ordering",
      "Apply delete/tombstone semantics to the winning version",
      "Commit the checkpoint before the destination write",
      "Persist the checkpoint only after the destination write is durable",
      "Use a new random destination key on every retry"
    ],
    "key": [
      0,
      1,
      3
    ],
    "explanation": "Stable keys and version order preserve the winning event, tombstones preserve deletes, and durable writes before checkpoint advancement prevent lost changes. Retrying a durable write must be idempotent."
  },
  {
    "id": "m2",
    "topic": "sql",
    "type": "multi",
    "prompt": "A daily sales report joins transactions to independently recorded advertising spend. Which validations detect unintended fan-out or missing coverage? Select all that apply.",
    "options": [
      "Compare independent source totals with joined totals by date",
      "Check uniqueness at the intended grain on both aggregated inputs",
      "Use SUM(DISTINCT amount) to eliminate all repeated values",
      "Inspect unmatched dates from both sources",
      "Confirm only that the final query compiles"
    ],
    "key": [
      0,
      1,
      3
    ],
    "explanation": "Reconcile both measures, verify grain and inspect unmatched keys. Equal monetary values can be legitimate; DISTINCT is not a general fan-out fix."
  },
  {
    "id": "o1",
    "topic": "engineering",
    "type": "order",
    "prompt": "Arrange the stages of a retry-safe incremental pipeline. Assume an atomic destination transaction and an external checkpoint written only after successful commit.",
    "options": [
      "Read the previous committed checkpoint and fetch the next change batch",
      "Validate schema, keys and version order; quarantine invalid records",
      "Apply deterministic changes in the destination transaction",
      "Commit the destination transaction",
      "Advance the external checkpoint"
    ],
    "key": [
      0,
      1,
      2,
      3,
      4
    ],
    "explanation": "Read from a known durable position, validate input, apply deterministic changes, commit the data, then advance the checkpoint. A retry between commit and checkpoint must safely reapply the batch."
  },
  {
    "id": "o2",
    "topic": "sql",
    "type": "order",
    "prompt": "Arrange the logical CTE stages to calculate customer sessions using a 30-minute inactivity threshold.",
    "options": [
      "Partition events by customer and compute LAG(event_time) with a deterministic tie-breaker",
      "Mark the first event and gaps greater than 30 minutes as session starts",
      "Cumulatively sum start flags within each customer in event order",
      "Group by customer and session number to calculate session metrics"
    ],
    "key": [
      0,
      1,
      2,
      3
    ],
    "explanation": "LAG determines the prior event, flags identify boundaries, a cumulative sum assigns sessions, and grouping produces session-level metrics."
  },
  {
    "id": "d1",
    "topic": "sql",
    "type": "single",
    "prompt": "A report needs the latest version per order, retaining only currently completed orders. What is wrong with this query?",
    "code": "WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (\n    PARTITION BY order_id ORDER BY updated_at DESC, event_id DESC\n  ) AS rn\n  FROM order_events WHERE status = 'completed'\n)\nSELECT * FROM ranked WHERE rn = 1;",
    "options": [
      "The status predicate must be applied after selecting the latest version",
      "ROW_NUMBER cannot partition by a business key",
      "The CTE must be materialized for correctness",
      "The ORDER BY must be ascending"
    ],
    "key": [
      0
    ],
    "explanation": "Filtering completed events before ranking can revive an older completed order whose current version is cancelled. Rank all versions, then apply the status filter."
  },
  {
    "id": "d2",
    "topic": "sql",
    "type": "single",
    "prompt": "A LEFT JOIN is intended to keep customers with no qualifying orders. Which change preserves that behavior?",
    "code": "SELECT c.id, COUNT(o.id)\nFROM customers c LEFT JOIN orders o ON c.id=o.customer_id\nWHERE o.status='completed'\nGROUP BY c.id;",
    "options": [
      "Change COUNT(o.id) to COUNT(*)",
      "Move the status predicate into the JOIN ON condition",
      "Add DISTINCT to the SELECT",
      "Change LEFT JOIN to INNER JOIN"
    ],
    "key": [
      1
    ],
    "explanation": "The WHERE predicate removes null-extended rows. The ON predicate restricts matched orders while keeping customers without a match."
  },
  {
    "id": "c1",
    "topic": "engineering",
    "type": "multi",
    "prompt": "A daily revenue pipeline reports a sudden 30% decline. The source API recently changed pagination. What should the engineer do before reporting a business decline? Select all that apply.",
    "options": [
      "Reconcile source counts and totals by business date and status",
      "Check pagination completion, cursor progress and source freshness",
      "Replace missing dates with zero and publish immediately",
      "Compare current and previous extraction coverage and inspect rejected records",
      "Increase forecasted revenue to match the previous month"
    ],
    "key": [
      0,
      1,
      3
    ],
    "explanation": "Confirm completeness and source behavior before interpreting the drop. Missing extraction coverage is not evidence of lower actual sales."
  }
];
