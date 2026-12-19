---
title: "Data Contracts: Building Reliable Data Pipelines"
description: "Learn how schema validation, ownership and versioning reduce unexpected pipeline failures."
summary: "Learn how schema validation, ownership and versioning reduce unexpected pipeline failures."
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

## Why pipelines break

A fictional sales application exports orders with a customer_id column. Renaming it to client_id may leave the application working while breaking downstream transformations. A data contract makes the dependency explicit before a change is released.

## What a contract defines

A data contract is an agreement between producers and consumers covering schema, types, nullability, quality, ownership, freshness and change management. It is not necessarily a particular file format or tool.

## A practical example

The following illustrative YAML is a custom specification, not a standard or executable validator.

```yaml
dataset: orders
version: "1.0.0"
owner: sales_team
schema:
  order_id:
    type: integer
    nullable: false
    unique: true
  customer_id:
    type: integer
    nullable: false
  amount:
    type: decimal
    nullable: false
quality:
  - "amount >= 0"
```

A missing customer_id, duplicate order_id or negative amount violates this example contract. The non-negative rule assumes this dataset excludes refunds; real business rules must reflect the dataset's meaning.

## Enforce the agreement

Validate proposed schema changes in CI and validate incoming batches before publishing them. For example, after checking the schema, use SQL to identify invalid records:

```sql
SELECT *
FROM staging_orders
WHERE order_id IS NULL
   OR customer_id IS NULL
   OR amount IS NULL
   OR amount < 0;
```

Check uniqueness separately by grouping on order_id and testing COUNT(*) > 1. Monitor freshness against the agreed delivery schedule. A validator should alert the owner and reject or quarantine incompatible data according to an explicit policy. A contract file alone provides no enforcement.

## Manage change safely

Adding an optional field is often compatible, provided consumers tolerate extra fields. Renaming a required field is generally breaking. Publish a new version, temporarily support both schemas, migrate consumers and retire the old version only after coordination.

## Test your knowledge

Practice schema evolution, validation and ownership in [ProDelta Academy](/pages/academy/assessment.html).
