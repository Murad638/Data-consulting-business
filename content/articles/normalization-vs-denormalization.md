---
title: "Normalization vs Denormalization: Why Did January’s Sales Move to Tartu?"
description: "A customer moves in February. January’s sales report changes overnight. Build a small order database and see how the choice of tables changes the answer."
summary: "Follow one customer from Tallinn to Tartu and learn when to split tables, when to combine them and which facts to keep."
date: "2026-12-19"
topics: ["engineering","sql"]
levels: ["beginner","intermediate"]
category: "Data Engineering"
difficulty: "Intermediate"
draft: false
illustrative: true
cover: "/assets/images/insights/normalization-vs-denormalization-cover.webp"
cover_alt: "Separate connected data tables flowing into a unified table."
---

## One move, two correct answers

In January a shop ships an €80 order to Mari in Tallinn. In February Mari moves to Tartu and updates her profile. A sales analyst reruns the January report. Tallinn has lost €80 and Tartu has gained €80. No one touched the order.

The analyst asks the delivery manager and the marketing manager where that sale belongs. They disagree for a good reason.

| Who is asking? | What do they need to know? | Answer |
| --- | --- | --- |
| Delivery | Where did we ship the order? | Tallinn |
| Marketing | Where does the buyer live today? | Tartu |

A column called `city` hides the difference. Before choosing a database design, give the two facts different names: **shipping city** belongs to an order, and **current city** belongs to a customer.

Normalization helps you decide where to store each fact. Denormalization lets you bring selected facts together for a particular use. Neither technique can recover a shipping address you never recorded.

## Start with the spreadsheet

The shop sells mugs and tea. Each row below describes one line of an order. The customer column contains a stable customer ID. Prices are the amounts charged per unit.

| Order | Line | Customer | Item | Qty | Price |
| ---: | ---: | --- | --- | ---: | ---: |
| 501 | 1 | C7 | Mug | 2 | €30 |
| 501 | 2 | C7 | Tea | 1 | €20 |
| 502 | 1 | C7 | Mug | 1 | €30 |

Order 501 totals **2 × €30 + 1 × €20 = €80**. Order 502 totals €30. Two rows share order 501, and two rows have line number 1. Only the pair `(order_id, line_no)` identifies a single line. This is a *composite key*.

Suppose we add Mari’s current city to every row. Updating just one row after her move leaves two answers for the same customer. This is an *update anomaly*. If the spreadsheet is the only place we keep customer details, deleting Mari’s last order also deletes her profile. That is a *deletion anomaly*.

## What the first three normal forms fix

A useful way to spot a dependency is to ask: **If I give you this ID, which other facts can you determine without looking at anything else?** Use the shop’s rules to answer. Three sample rows alone cannot prove a rule holds for every future order.

### First normal form: one value per field

Imagine storing `Mug × 2, Tea × 1` in a single cell. To count mugs, you would have to parse text and hope everyone used the same spelling and punctuation. For this shop, each item needs its own row with a product ID and a numeric quantity. That gives us the spreadsheet above. Now `SUM(quantity)` can answer how many units sold.

### Second normal form: check the whole key

For this line table, the order ID alone tells us who bought the order. The line number adds nothing to that answer. Customer ID depends on only part of the composite key. That is a *partial dependency*.

Move the customer ID to an **orders** table with one row per order. Keep quantity and price paid on **order lines**. Knowing only “order 501” cannot tell us whether the quantity was two mugs or one pack of tea. We need the line number too.

### Third normal form: follow the dependency one step further

Suppose we put both customer ID and current city in the orders table. Order 501 tells us the customer is C7, and C7 tells us the current city. We have stored a customer fact on every order. That indirect relationship is a *transitive dependency*.

Move current city into **customers**, keyed by customer ID. Keep shipping city on **orders** because this shop ships each order to one address. Even before moving, Mari could have sent a gift to Tartu. If an order can ship to several addresses, store the destination on each shipment instead.

<figure>
<img src="/assets/images/insights/order-relations.webp" alt="Customer C7 now lives in Tartu. Order 501 shipped to Tallinn with two mugs on line 1 and one pack of tea on line 2." width="680" height="427" loading="lazy" decoding="async" style="margin-inline:auto">
</figure>

These are practical tests for this example. In the formal definitions, 2NF rules out partial dependencies of non-key attributes on any candidate key. For 3NF, every non-trivial dependency X → A must have X identify a row or A belong to at least one candidate key. A candidate key is a minimal set of columns that uniquely identifies a row.

## Build the tables and reproduce the change

Run the following blocks in order in a fresh SQLite database. Prices are stored as whole cents. The product codes M and T stand for mug and tea.

~~~sql
PRAGMA foreign_keys = ON;

CREATE TABLE customers (
  customer_id TEXT PRIMARY KEY NOT NULL,
  current_city TEXT NOT NULL
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers,
  ordered_on TEXT NOT NULL,
  shipping_city TEXT NOT NULL
);

CREATE TABLE order_lines (
  order_id INTEGER NOT NULL REFERENCES orders,
  line_no INTEGER NOT NULL,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_cents INTEGER NOT NULL,
  PRIMARY KEY (order_id, line_no)
);

INSERT INTO customers VALUES ('C7', 'Tallinn');
INSERT INTO orders VALUES
  (501, 'C7', '2026-01-12', 'Tallinn'),
  (502, 'C7', '2026-02-14', 'Tartu');
INSERT INTO order_lines VALUES
  (501, 1, 'M', 2, 3000),
  (501, 2, 'T', 1, 2000),
  (502, 1, 'M', 1, 3000);
~~~

A foreign key requires each line to refer to an existing order. It does **not** prevent two lines from belonging to the same order. The primary key prevents us from inserting line 1 of order 501 twice.

Here is a reusable report. A regular SQL view stores a query. Each time you read it, the database evaluates that query against the underlying tables.

~~~sql
CREATE VIEW sales_by_order AS
SELECT o.order_id, o.ordered_on,
       o.shipping_city, c.current_city,
       SUM(l.quantity * l.unit_cents) AS cents
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id
JOIN order_lines AS l ON l.order_id = o.order_id
GROUP BY o.order_id, o.ordered_on,
         o.shipping_city, c.current_city;

SELECT * FROM sales_by_order WHERE order_id = 501;
~~~

The join produces two rows for order 501, one per line. The grouping puts those lines back together and sums 6000 and 2000 cents. Both city columns currently say Tallinn.

Now apply Mari’s profile change and run the same report.

~~~sql
UPDATE customers
SET current_city = 'Tartu'
WHERE customer_id = 'C7';

SELECT * FROM sales_by_order WHERE order_id = 501;
~~~

| Order 501 | Shipping city | Current city | Cents |
| --- | --- | --- | ---: |
| Before update | Tallinn | Tallinn | 8000 |
| After update | Tallinn | Tartu | 8000 |

That is how €80 moved between cities. A report grouped by `current_city` reassigns past orders when a customer moves. Grouping by `shipping_city` keeps deliveries in their original destination. If you need the customer’s registered city on the purchase date, that is a third question. You need [a dated history of customer changes](point-in-time-correctness.html) or a value captured at checkout.

## When is copying data worth it?

Suppose the operations team opens the same shipping report hundreds of times each day. Measure the query first. If joining millions of lines is the expensive step and yesterday’s data is sufficient, you could build one reporting row per order overnight.

~~~sql
CREATE TABLE shipping_report AS
SELECT order_id, ordered_on, shipping_city, cents
FROM sales_by_order;

SELECT COUNT(*) AS order_count,
       SUM(cents) AS total_cents
FROM shipping_report;
~~~

**Expected result: 2 orders and 11000 cents.** This reporting table copies the order details and stores a total that can be derived from its lines. That is deliberate denormalization. It also aggregates the lines, changing what a row represents.

The dashboard can now read the total directly. The cost is another copy to maintain. If someone corrects a quantity, the view changes immediately, but the reporting table keeps yesterday’s value until its next refresh. The table also cannot answer which products sold. We discarded that detail.

## Try to break the report

A colleague wants to show products next to each order and joins the reporting table back to its lines. Predict the result before you run this query.

~~~sql
SELECT SUM(r.cents) AS total_cents
FROM shipping_report AS r
JOIN order_lines AS l ON l.order_id = r.order_id;
~~~

It returns **19000 cents**. The €80 order appears once beside the mug and again beside the tea. The €30 order appears once. The result is €80 + €80 + €30.

<figure>
<img src="/assets/images/insights/double-count.webp" alt="Orders 501 and 502 total €110. Joining to lines repeats the €80 for order 501, giving €80 plus €80 plus €30, or €190." width="680" height="430" loading="lazy" decoding="async" style="margin-inline:auto">
</figure>

For sales by product, sum the line amounts. For total order sales, read the reporting table directly. If you only need orders containing a mug, use `EXISTS` to check for a matching line without multiplying order rows. The [guide to data grain and joins](data-grain-before-joining.html) explores this mistake in more detail.

## Choose a design for your workload

- **Staff edit customer and order details throughout the day.** Keep separate source tables so a correction has one home.
- **Analysts need the latest figures.** Start with a view. Check its speed with realistic data before making another copy.
- **A repeated query is slow and a delay is acceptable.** Store the result, assign someone to refresh it and compare its order count and total with the source after every refresh.

Before approving the report, ask two people to finish the sentence **“One row represents…”** If they give different answers, settle that first. It decides which amounts you can safely add.

- [Build an order summary without multiplying sales in SQL Lab](../academy/sql-lab.html?task=sql-026)
- [Practise with five database design questions](../academy/assessment.html?practice=normalization)
