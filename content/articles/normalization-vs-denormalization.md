---
title: "Normalization vs Denormalization: Designing Databases for Different Workloads"
description: "Understand normal forms, update anomalies and deliberate redundancy in analytical models."
summary: "Understand normal forms, update anomalies and deliberate redundancy in analytical models."
date: "2026-12-19"
topics: ["engineering"]
levels: ["beginner","intermediate"]
category: "Data Engineering"
difficulty: "Intermediate"
draft: false
illustrative: true
cover: ""
cover_alt: ""
---

## Why database design matters

Imagine a fictional shop storing customer names and cities on every order. If a customer moves, updating only one order leaves conflicting addresses. Normalization reduces this kind of inconsistency by separating facts according to their dependencies.

## The first three normal forms

First normal form (1NF) requires single values in each attribute rather than repeating groups. Second normal form (2NF) requires 1NF and no partial dependency of a non-prime attribute on a candidate key. Third normal form (3NF) requires that for each nontrivial functional dependency X → A, X is a superkey or A is a prime attribute. In simple designs this removes transitive dependencies between non-key attributes.

## A normalized design

```sql
CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  city VARCHAR(100)
);

CREATE TABLE orders (
  order_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
  amount DECIMAL(12,2) NOT NULL
);
```

Each customer has one master record. Orders reference it through a foreign key. Reporting can join the two tables:

```sql
SELECT c.city, SUM(o.amount) AS revenue
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
GROUP BY c.city;
```

This reports by current customer city, not necessarily city at purchase time.

## Deliberate denormalization

A reporting table can store order_id, customer_id, customer_name, city and amount together. This avoids the explicit join for that report but repeats customer attributes.

```sql
CREATE TABLE reporting_orders AS
SELECT o.order_id, o.customer_id,
       c.customer_name, c.city, o.amount
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id;
```

This is a snapshot, not an automatically refreshed table. A pipeline must maintain it and define whether attributes reflect current or historical values.

## Choosing the right approach

Normalized models often suit transactional workloads because they reduce redundant updates. Denormalized models can simplify analytical queries and sometimes improve read performance, at the cost of storage and refresh complexity. Columnar compression, indexes, query optimizers and workload patterns affect actual performance; benchmark rather than assuming fewer joins always means faster queries.

Keep the row grain explicit and reconcile totals when building reporting tables. A star schema is another common analytical design, with fact tables and descriptive dimensions.

## Test your knowledge

Practice normal forms, dependencies and analytical design in [ProDelta Academy](/pages/academy/assessment.html).
