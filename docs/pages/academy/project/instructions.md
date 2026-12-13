# E-commerce analytics lab

This small synthetic starter dataset is fictional. It is an educational exercise, not client work or a hiring assessment.

1. Inspect both CSVs and identify their grain. `discount` and `refund` are total amounts per line, not per unit. Assume recorded product costs are not recovered after refunds.
2. Calculate net sales as quantity × unit_price − discount − refund. Calculate variable product cost as quantity × unit_cost and contribution as net sales minus that cost.
3. Count distinct orders, report contribution by product, and calculate daily contribution after advertising by aggregating each table to date before joining.
4. Check totals against source data. Explain why revenue divided by ad spend is not necessarily attributed ROAS.
5. Create a one-page dashboard and two evidence-based recommendations. State limitations: no overhead, tax, shipping, attribution or actual client results.

Try independently before opening the reference SQL. No submission is collected yet.
