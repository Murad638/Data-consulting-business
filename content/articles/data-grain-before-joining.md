---
title: "Why data grain matters before you join tables"
description: "Learn how mismatched row-level detail can inflate totals and how to prevent it in reporting pipelines."
summary: "See how an ordinary SQL join can multiply advertising costs. Walk through the incorrect result, a corrected query and validation checks you can reuse in your own reporting pipelines."
date: ""
topics: ["sql","engineering","analytics"]
levels: ["beginner","intermediate","advanced"]
category: "Data Engineering"
difficulty: "All levels"
draft: false
illustrative: true
cover: "/assets/images/insights/data-grain-before-joining-cover.webp"
cover_alt: "Tables at different grains merge into a matched dataset with duplicate rows highlighted."
legacy_order: 5
---

<div class="legacy-article">
<h2 id="section-1">What does one row represent?</h2><p>Data grain describes the level of detail represented by a row. A table of order lines can contain several rows per order because each product is recorded separately. An advertising export may have one row per day. Both tables can contain a date, but that does not make their rows directly comparable.</p><p>This is one of the most common causes of inaccurate reporting: a query runs successfully, returns a plausible number and contains no obvious syntax error. The problem is the relationship between the records, not the SQL grammar.</p><h2 id="section-2">A small example you can reproduce</h2><p>Suppose a fictional shop records these order lines on 1 January. The amounts shown are net sales, already adjusted for discounts and refunds.</p><div class="project-table"><table><caption>order_lines</caption><thead><tr><th>order_id</th><th>date</th><th>product</th><th>net_sales</th></tr></thead><tbody><tr><td>101</td><td>2026-01-01</td><td>A</td><td>80</td></tr><tr><td>101</td><td>2026-01-01</td><td>B</td><td>25</td></tr><tr><td>102</td><td>2026-01-01</td><td>A</td><td>40</td></tr></tbody></table></div><div class="project-table"><table><caption>ad_spend</caption><thead><tr><th>date</th><th>ad_spend</th></tr></thead><tbody><tr><td>2026-01-01</td><td>30</td></tr></tbody></table></div><p>There are three order lines, two distinct orders, €145 in net sales and €30 in advertising spend. These are the control totals. Keep them available before performing any transformation.</p><h2 id="section-3">The query that looks right but is wrong</h2><pre class="project-code"><code>SELECT o.date,
       SUM(o.net_sales) AS sales,
       SUM(a.ad_spend) AS advertising
FROM order_lines AS o
JOIN ad_spend AS a ON o.date = a.date
GROUP BY o.date;</code></pre><p>The join matches each of the three order lines with the same daily advertising record. The resulting intermediate table contains the values €30, €30 and €30 in its advertising column. Summing that column returns €90, even though actual recorded spend is only €30.</p><p>Notice that sales remain correct at €145 in this particular example. That makes the error harder to spot. If there were also several advertising records per date, the join could multiply sales as well. A valid query is not necessarily a valid business calculation.</p><h2 id="section-4">Fix the grain before the join</h2><p>If the question is daily sales compared with daily advertising spend, aggregate both sources to one row per day. Then join the aggregated tables. Common table expressions make the stages visible and easier to validate.</p><pre class="project-code"><code>WITH daily_sales AS (
  SELECT date, SUM(net_sales) AS sales
  FROM order_lines
  GROUP BY date
), daily_ads AS (
  SELECT date, SUM(ad_spend) AS advertising
  FROM ad_spend
  GROUP BY date
)
SELECT s.date, s.sales, a.advertising
FROM daily_sales AS s
LEFT JOIN daily_ads AS a ON s.date = a.date;</code></pre><p>The result for 1 January is now €145 sales and €30 advertising. Each side has at most one row per date, so the join cannot multiply either total for that date. This example starts from sales dates. If you also need dates with advertising but no sales, use a calendar table or a union of source dates as the starting point.</p><h2 id="section-5">What if you need product-level advertising costs?</h2><p>Daily spend alone does not tell you how much advertising belongs to each product. You need additional attribution data or an explicit allocation rule. You might allocate spend proportionally to net sales, but this is an assumption and should be labelled as such. It is not evidence that the allocated amount caused the corresponding sales.</p><p>Do not simply attach the daily spend to each product and sum it later. If an allocation is required, define its denominator, document the handling of zero-sales days and reconcile the allocated total back to original spend. Keep an unallocated view available when product attribution is uncertain.</p><h2 id="section-6">Check the relationship before trusting the output</h2><p>Start by testing whether the join key is unique on either side. The following diagnostic identifies dates that contain more than one advertising record. Repeated dates may be perfectly legitimate, for example when campaigns are recorded separately.</p><pre class="project-code"><code>SELECT date, COUNT(*) AS records
FROM ad_spend
GROUP BY date
HAVING COUNT(*) &gt; 1;</code></pre><p>Then inspect row counts, null keys, unmatched dates and total amounts before and after the join. Check that the selected grain matches the intended business question. If your reporting system includes several currencies, time zones or legal entities, date alone may not even be the correct grouping key.</p><h2 id="section-7">A reusable validation checklist</h2><ol><li>Write down what one row in each source represents.</li><li>Identify the desired reporting grain and the keys needed to reach it.</li><li>Check uniqueness and missing values on the join keys.</li><li>Aggregate to compatible grains before combining additive measures.</li><li>Reconcile sales and advertising independently against the source totals.</li><li>Investigate unmatched rows and explain any intentional difference.</li><li>Document assumptions so the transformation can be repeated reliably.</li></ol><h2 id="section-8">Takeaway</h2><p>Always determine the grain before choosing a join. Matching column names do not establish a safe relationship. A small reconciliation check can prevent inaccurate profitability reports and misguided business decisions. The same principle applies whether you are working in SQL, Python or a business intelligence tool.</p><p>Try the Academy SQL workspace to practise these ideas with a separate synthetic retailer dataset. You can run queries, examine actual results and compare your solution without installing software.</p><div class="learn-note"><a class="button secondary" href="../academy/learners.html">Practise with ProDelta Academy ↗</a></div>
</div>
