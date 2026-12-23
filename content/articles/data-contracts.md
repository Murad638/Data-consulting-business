---
title: "Data Contracts: How to Catch a Broken Sales Report Before Breakfast"
description: "A shop took €150 in orders. Its dashboard says €230. Trace the extra €80, write a data contract and test the next delivery with SQL."
summary: "Find the extra €80 in a sales report and turn the investigation into checks that run before publication."
date: "2026-12-19"
topics: ["engineering"]
levels: ["beginner","intermediate"]
category: "Data Engineering"
difficulty: "Intermediate"
draft: false
illustrative: true
cover: "/assets/images/insights/data-contracts-cover.webp"
cover_alt: "A magnifying lens reveals duplicate rows in a data table beside a validation check."
---

## Where did the extra €80 come from?

At 08:00, the owner of a small online shop opens yesterday’s sales report. The checkout system shows three paid orders worth €150. The dashboard shows €230. Both systems say the overnight update succeeded.

Here is the entire file the reporting team received. The last column is the amount the customer paid, in euros.

| Order | Customer | Paid |
| --- | --- | ---: |
| 501 | 17 | €80 |
| 502 | 21 | €45 |
| 503 | 17 | €25 |
| 501 | 17 | €80 |

The dashboard added the four values correctly. The export job retried a delivery and wrote order 501 twice. **The two teams had different assumptions about what one row represented.** The checkout team expected retries. The reporting team expected exactly one row per paid order.

Before deleting anything, ask what the file represents. In a file of individual items, two rows for order 501 could be two different products. In a log of payment attempts, they could be a declined attempt followed by a successful one. A rule that fixes this report could destroy useful records in either of those files.

## What does a data contract actually do?

A data contract is an agreement between the team supplying data (the producer) and the people relying on it (the consumers). It spells out what the data means, when it will arrive, how to check it and who acts when a check fails.

For this shop, the most useful first sentence is **“Each row represents one paid order for the previous Tallinn calendar day.”** That definition of a row is called its *grain*. Now the reporting team has a reason to require a unique order ID. It also knows why customer 17 is allowed to appear twice.

Here is a contract the checkout and reporting teams could review together.

| Decision | Agreement for this report |
| --- | --- |
| Scope | Orders paid yesterday, using Europe/Tallinn time. Exclude unpaid orders. |
| Identity | One row per order. A retry replaces the same delivery. |
| Required fields | Order ID, customer ID and amount in cents. All three are integers and must be present. |
| Money | EUR after discounts, including tax. Refunds appear in a separate feed. |
| Delivery | A complete daily file and a checkout control total by 07:30 local time. |
| Failure | The reporting team holds publication and alerts the checkout owner. The dashboard shows the last verified date. |

Notice the word “paid”. A customer can order at 23:58 and pay at 00:03. Under this agreement, the sale belongs to the second day. A rule based on the time the shopping basket was created would put it on the first day.

## Turn the agreement into a test

Suppose the checkout team already checks column names and types before sending the file. The duplicate would still pass because all four rows contain valid integers. We also need to check relationships **between** rows.

Run the following examples in order in a fresh SQLite database. The temporary table is a staging area where we can inspect a delivery before exposing it to the report. It deliberately accepts duplicates so we can diagnose them.

~~~sql
CREATE TEMP TABLE incoming_orders (
  order_id INTEGER,
  customer_id INTEGER,
  amount_cents INTEGER
);

INSERT INTO incoming_orders VALUES
  (501, 17, 8000),
  (502, 21, 4500),
  (503, 17, 2500),
  (501, 17, 8000);
~~~

First, check individual rows. Each result is a record the team needs to investigate. This shop reports refunds separately, so a negative paid amount is unexpected.

~~~sql
SELECT *
FROM incoming_orders
WHERE order_id IS NULL
   OR customer_id IS NULL
   OR amount_cents IS NULL
   OR amount_cents < 0;
~~~

**Result: zero rows.** That tells us these four checks passed. It says nothing about whether an order appears twice. For that, put rows with the same order ID into groups and count the rows in each group.

~~~sql
SELECT order_id, COUNT(*) AS copies,
       SUM(amount_cents) AS reported_cents
FROM incoming_orders
GROUP BY order_id
HAVING COUNT(*) > 1;
~~~

| order_id | copies | reported_cents |
| ---: | ---: | ---: |
| 501 | 2 | 16000 |

`GROUP BY` creates one group per order. `HAVING` keeps groups with more than one row. The two rows for order 501 contribute €160. Checkout confirms one €80 payment, which explains the full discrepancy.

<figure>
<img src="/assets/images/insights/order-retry.webp" alt="Paid orders 501, 502 and 503 total €150. The €80 retry of order 501 raises the reported amount to €230." width="680" height="334" loading="lazy" decoding="async" style="margin-inline:auto">
</figure>

Why not use `SUM(DISTINCT amount_cents)`? Imagine two customers each paid €45 for the same product. That expression would count only one payment. We need to distinguish orders, even when their amounts match.

## What if an order disappears?

The producer fixes the retry and sends a replacement. Run this query on the original delivery first, then compare the results below.

~~~sql
SELECT COUNT(*) AS rows_received,
       COUNT(DISTINCT order_id) AS orders,
       COALESCE(SUM(amount_cents), 0) AS cents
FROM incoming_orders;
~~~

| Delivery | Rows | Orders | Cents |
| --- | ---: | ---: | ---: |
| Original | 4 | 3 | 23000 |
| Replacement missing 503 | 2 | 2 | 12500 |
| Corrected | 3 | 3 | 15000 |

The second delivery passes the duplicate check. How could the reporting team know that order 503 is missing? It needs evidence from outside the file. The checkout system independently recorded **3 paid orders and 15000 cents** for the same day. Compare both numbers before publishing.

Even matching counts and totals can hide a substituted order of equal value. If every order must be accounted for, compare the actual order IDs against a separately obtained list of paid orders. An empty file is acceptable only when checkout also confirms a day with no sales.

## Decide what happens at 07:30

<figure>
<img src="/assets/images/insights/publication-clock.webp" alt="07:25 hold the duplicate file. At the 07:30 deadline show a delay notice. At 07:42 publish the verified €150." width="680" height="351" loading="lazy" decoding="async" style="margin-inline:auto">
</figure>

When the duplicate appears, keep the rejected file separate. Send the checkout owner the delivery date, order ID and both rows. Leave the published report alone.

If the deadline passes, show **“Yesterday’s sales delayed”** beside the last verified date. Late delivery and incorrect data are separate failures. Monitor both.

Once the replacement passes, replace that day’s records in one transaction. If the write fails halfway through, roll it back. Running the corrected file again should still leave €150 in the report. Appending it instead would turn €150 into €300.

## A change that keeps the same column type

Next month, checkout wants to send euros instead of cents. A value of `80` is a perfectly valid integer. The old report divides it by 100 and displays **€0.80** for an €80 order. Even a strict type check would accept the value.

Keep the existing `amount_cents` field while introducing a separate decimal field, `amount_eur`. Test that the two fields agree on the same orders, including an amount like €12.35. Give each consumer time to switch and agree on a retirement date. Check first whether any importer rejects extra columns. If it does, publish the new format separately until that importer is ready.

For your own report, start with the number someone would question first. Ask the person who supplies it to finish this sentence: **“If this total is correct, we should be able to confirm it by checking ___.”** That answer gives you your first independent check.

## Try it yourself

The SQL Lab contains an order history. Multiple updates per order are valid, but the same order should never have two different statuses at the same business timestamp. What should you group by to find the conflicts?

- [Find conflicting order updates in SQL Lab](../academy/sql-lab.html?task=sql-025)
- [Practise with five data contract questions](../academy/assessment.html?practice=contracts)
- [See why a join can inflate a correct delivery](data-grain-before-joining.html)
