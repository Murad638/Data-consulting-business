-- Import CSVs into order_lines and ad_spend using your database's import utility.
SELECT COUNT(DISTINCT order_id) AS orders, SUM(quantity*unit_price-discount-refund) AS net_sales, SUM(quantity*(unit_price-unit_cost)-discount-refund) AS contribution FROM order_lines;
SELECT product,SUM(quantity*(unit_price-unit_cost)-discount-refund) AS contribution FROM order_lines GROUP BY product;
WITH sales AS (SELECT date,SUM(quantity*(unit_price-unit_cost)-discount-refund) AS contribution FROM order_lines GROUP BY date), ads AS (SELECT date,SUM(ad_spend) AS spend FROM ad_spend GROUP BY date) SELECT sales.date, contribution, spend, contribution-spend AS after_ads FROM sales LEFT JOIN ads ON sales.date=ads.date ORDER BY sales.date;
