---
title: "Your SQL query is correct. Your historical data is wrong."
description: "How point-in-time joins, slowly changing dimensions and temporal validation prevent today's customer attributes from silently rewriting historical revenue."
summary: "Learn how changing customer attributes can silently rewrite historical revenue, and how temporal joins, SCD Type 2 and integrity checks preserve the intended reporting semantics."
date: "2026-12-15"
topics: ["sql","engineering"]
levels: ["intermediate","advanced"]
category: "Data Engineering"
difficulty: "Advanced"
draft: false
illustrative: true
cover: "/assets/images/insights/point-in-time-correctness-cover.webp"
cover_alt: "Customer snapshots on a timeline illustrate distinct historical states."
legacy_order: 0
---

<div class="legacy-article">
<p>Imagine opening a revenue report for January and discovering that Enterprise sales have increased. No new January orders were loaded. No refund was corrected. The only change is that a customer was moved from the SME segment to Enterprise in October.</p><p>The SQL query runs successfully. The pipeline is green. The total revenue reconciles to the source. Yet the historical breakdown has changed because the report joins past transactions to today's customer attributes.</p><p>This is a point-in-time correctness problem: a record can be perfectly valid today and still be the wrong record to use for a historical business event.</p>
<h2 id="problem">1. When a customer changes segment</h2><p>Consider a fictional business with one customer, C101, who moved from SME to Enterprise on 1 October 2026. All dates in the example use UTC; the amounts represent net sales in euros, not cash receipts.</p>
<div class="project-table"><table><caption>Source transactions</caption><thead><tr><th>Order</th><th>Customer</th><th>Order date</th><th>Net sales</th></tr></thead><tbody><tr><td>O001</td><td>C101</td><td>2026-01-15</td><td>€1,200</td></tr><tr><td>O002</td><td>C101</td><td>2026-09-20</td><td>€800</td></tr><tr><td>O003</td><td>C101</td><td>2026-10-10</td><td>€3,000</td></tr></tbody></table></div>
<p>A current-state customer table contains a single row for C101 with segment Enterprise. A conventional join looks harmless:</p>
<pre class="project-code"><code>SELECT c.segment, SUM(o.net_sales) AS revenue
FROM orders AS o
JOIN customer_current AS c
  ON o.customer_id = c.customer_id
GROUP BY c.segment;</code></pre>
<p>The result is €5,000 of Enterprise revenue. That is a valid answer to the question, “How much historical revenue came from customers classified as Enterprise today?” It is not a valid answer to, “How much revenue did customers generate while they belonged to each segment?”</p>
<div class="project-table"><table><caption>Same transactions, different reporting semantics</caption><thead><tr><th>Segment</th><th>Current classification</th><th>Classification at order time</th></tr></thead><tbody><tr><td>SME</td><td>€0</td><td>€2,000</td></tr><tr><td>Enterprise</td><td>€5,000</td><td>€3,000</td></tr><tr><td><strong>Total</strong></td><td><strong>€5,000</strong></td><td><strong>€5,000</strong></td></tr></tbody></table></div>
<p>The mistake is difficult to discover through a grand-total reconciliation because the revenue has not disappeared or multiplied. It has been attributed to the wrong segment under the intended definition.</p>
<h2 id="history">2. Preserve the history that matters</h2><p>A Slowly Changing Dimension (SCD) describes how analytical systems handle changes to descriptive attributes, such as a customer's segment, a product category or a salesperson's territory. A Type 1 dimension overwrites the previous value. A Type 2 dimension preserves multiple versions with distinct surrogate keys and effective periods.</p>
<div class="project-table"><table><caption>Illustrative Type 2 customer dimension</caption><thead><tr><th>Version key</th><th>Customer</th><th>Segment</th><th>Valid from (UTC)</th><th>Valid to (UTC)</th></tr></thead><tbody><tr><td>501</td><td>C101</td><td>SME</td><td>2026-01-01</td><td>2026-10-01</td></tr><tr><td>502</td><td>C101</td><td>Enterprise</td><td>2026-10-01</td><td>NULL (open)</td></tr></tbody></table></div>
<p>Use half-open intervals: the start is included and the end is excluded. An order occurring precisely at midnight on 1 October matches the Enterprise version only. Adjacent periods do not overlap, and an open end means there is no known upper boundary.</p>
<figure><div class="editorial-flow" role="img" aria-label="SME version valid January through September, October boundary, Enterprise version valid from October"><span>Version 501<br/>SME · Jan–Sep</span><b>→</b><span>1 October<br/>Change becomes effective</span><b>→</b><span>Version 502<br/>Enterprise · Oct onward</span></div><figcaption>Figure 1. The customer's identity stays the same; the version applicable to an order changes over time.</figcaption></figure>
<p>Not every attribute needs history. Correcting a misspelled display name might be a Type 1 update. A genuine change in sales territory may require Type 2 treatment. Decide which attributes affect historical reporting before implementing the dimension.</p>
<h2 id="join">3. Join facts to the correct version</h2><p>At query time, use the customer identifier and the transaction's effective business timestamp to find the dimension version. The following PostgreSQL-compatible example assumes <code>ordered_at</code>, <code>valid_from</code> and <code>valid_to</code> are timestamps with time zone; <code>customer_key</code> is a non-null primary key.</p>
<pre class="project-code"><code>SELECT
    COALESCE(d.segment, 'Unknown') AS segment,
    SUM(o.net_sales) AS revenue
FROM orders AS o
LEFT JOIN customer_history AS d
    ON o.customer_id = d.customer_id
   AND o.ordered_at &gt;= d.valid_from
   AND (
       o.ordered_at &lt; d.valid_to
       OR d.valid_to IS NULL
   )
GROUP BY COALESCE(d.segment, 'Unknown');</code></pre>
<p>The expected output is SME €2,000 and Enterprise €3,000. The left join preserves orders without a matching historical version; these are deliberately visible in an Unknown group, not silently discarded. Assume genuine segment names cannot use this reserved label, or use a separate unknown key in production.</p><p>In a dimensional warehouse, another approach is to resolve the correct surrogate key when loading the fact and store it on that fact. Subsequent reports can join directly to the version key instead of repeating a range join. This is efficient and explicit, but late corrections to historical validity may require affected fact keys to be recalculated.</p>
<h2 id="integrity">4. Make temporal integrity enforceable</h2><p>A temporal join is safe only when each fact matches at most one applicable version. Two overlapping dimension rows may multiply revenue. Missing periods may leave facts unclassified. Selecting the first matching row with <code>ROW_NUMBER()</code> can hide both problems rather than fix the dimension.</p><p>Where PostgreSQL is the storage engine, a range exclusion constraint can enforce non-overlap directly. This example requires permission to install or use the <code>btree_gist</code> extension; the migration must first resolve any existing conflicting periods.</p>
<pre class="project-code"><code>CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE customer_history (
    customer_key bigint PRIMARY KEY,
    customer_id text NOT NULL,
    segment text NOT NULL,
    valid_from timestamptz NOT NULL,
    valid_to timestamptz,

    CHECK (
        valid_to IS NULL
        OR valid_from &lt; valid_to
    ),

    EXCLUDE USING gist (
        customer_id WITH =,
        tstzrange(valid_from, valid_to, '[)') WITH &amp;&amp;
    )
);</code></pre>
<p>The range expression treats a null upper bound as unbounded. The exclusion constraint rejects overlapping ranges for the same customer, including multiple open-ended versions, while allowing adjacent intervals. It does not enforce continuous coverage; gaps still require an explicit policy and validation.</p><p>Close the previous version and create the new version within a single transaction. Coordinate concurrent changes for the same business key and retry or investigate conflicts. Do not rely on an application-side existence check alone to enforce integrity under concurrent writes.</p>
<h2 id="corrections">5. Separate business time from knowledge time</h2><p>Now imagine the business discovers in November that the customer's segment actually changed on 15 September rather than 1 October. A simple Type 2 history can be corrected to reflect that effective date. But doing so changes the answer to a report that was published in October.</p><p>There are two legitimate questions:</p><ul><li>What was the correct segment at the time of the order, using everything we know now?</li><li>What segment did we believe applied when we published the original report?</li></ul><p>They are not equivalent. The first uses business-valid time. The second requires knowledge of when a version was recorded or superseded by the system. If both answers matter, use a bitemporal design with distinct validity and recorded-time periods, or retain appropriately governed report snapshots and transformation versions. A single corrected effective-date history cannot reconstruct information that has been overwritten.</p><p>Late-arriving transactions introduce a related problem: an order received in November may have occurred in September. Resolve its dimension version using its business event time, not the date when the load runs. If the matching dimension has not arrived, preserve the unresolved record and define a repair process when the missing history becomes available.</p>
<div class="editorial-callout"><strong>Design rule:</strong> event time, business validity and recorded time represent different questions. Do not collapse them into one timestamp simply because it is convenient.</div>
<h2 id="tests">6. Test the invariants, not just totals</h2><p>Before aggregating revenue, verify the number of matching dimension versions per transaction. This query assumes one row per order and reports facts with missing or ambiguous historical assignments.</p>
<pre class="project-code"><code>SELECT
    o.order_id,
    COUNT(d.customer_key) AS matched_versions
FROM orders AS o
LEFT JOIN customer_history AS d
    ON o.customer_id = d.customer_id
   AND o.ordered_at &gt;= d.valid_from
   AND (
       o.ordered_at &lt; d.valid_to
       OR d.valid_to IS NULL
   )
GROUP BY o.order_id
HAVING COUNT(d.customer_key) &lt;&gt; 1;</code></pre>
<p>Zero matches indicate missing history or a key problem; multiple matches indicate ambiguity. Quarantine or repair these cases according to an agreed policy. A query returning no rows establishes the one-match condition for the inspected data, but it does not prove that the matched attributes are factually correct.</p>
<div class="project-table"><table><caption>Minimum temporal acceptance checks</caption><thead><tr><th>Test case</th><th>Expected result</th></tr></thead><tbody><tr><td>Order before segment change</td><td>Previous version</td></tr><tr><td>Order exactly at change boundary</td><td>New version only</td></tr><tr><td>Late arrival for an earlier order date</td><td>Historical version, not current version</td></tr><tr><td>Overlapping versions</td><td>Reject or report ambiguity</td></tr><tr><td>Missing historical period</td><td>Visible unresolved classification</td></tr><tr><td>Retroactive correction</td><td>Restate affected results according to agreed policy</td></tr></tbody></table></div>
<p>Reconcile amounts both globally and by meaningful historical slices, and verify representative assignments against source history. Keep a test fixture containing an attribute change so a future refactor cannot accidentally replace the temporal join with a current-state join.</p>
<h2 id="tradeoffs">7. Choose a model that fits the business</h2><p>For a small business interested only in current customer portfolios, a current-state model may be sufficient. For historical sales by customer segment, product pricing, territory or contract terms, preserving effective history can be essential. For regulated or reproducible reporting, recorded-time history may also matter.</p><p>There is a cost: versioned dimensions require storage, reliable source changes, validation and a correction process. Do not invent historical values when the source has never captured them. Mark the earliest trustworthy date and make unknown periods explicit.</p><p>The important step is not implementing the most complex model. It is agreeing what a historical report means, then selecting a model that preserves that meaning when the source changes.</p>
<div class="editorial-callout"><strong>Takeaway:</strong> a successful query and a reconciled total are necessary checks, not sufficient proof of analytical correctness. Before joining historical facts to descriptive data, ask which version of reality the report is supposed to represent.</div>
<h2 id="reading">Further reading</h2><ul class="editorial-sources"><li><a href="https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/">Kimball Group — Type 2 dimension changes</a></li><li><a href="https://www.postgresql.org/docs/18/rangetypes.html">PostgreSQL 18 — range types and exclusion constraints</a></li><li><a href="data-grain-before-joining.html">ProDelta — Why data grain matters before you join tables</a></li></ul><div class="learn-note"><div><h3>Practise historical joins</h3><p>Try the point-in-time pricing challenge in ProDelta's browser-based SQL Lab using synthetic data.</p></div><a class="button secondary" href="../academy/sql-lab.html">Open SQL Lab ↗</a></div>
</div>
