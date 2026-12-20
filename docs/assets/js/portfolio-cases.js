'use strict';
const portfolioCases = {
  margin:{
    title:'Should we renew the partner discount?',
    owner:'Finance director',
    brief:'We have 48 hours before renewal. The partner wants another quarter at the autumn rate. Compare Q3 and Q4 of 2025, explain the margin change and propose a renewal condition.',
    stages:[
      ['Audit the sales feed','Return quarter (Q3, Q4), order status, unique orders and total line sales in cents. Include cancellations here only. Sort by quarter then status.',
       'One cancelled order can contain several lines. Count distinct orders.',
       `SELECT CASE WHEN ordered_on<'2025-10-01' THEN 'Q3' ELSE 'Q4' END AS q,
       status, count(DISTINCT o.order_id), sum(sales_cents)
FROM orders o JOIN order_lines l USING(order_id)
WHERE ordered_on>='2025-07-01'
GROUP BY q,status ORDER BY q,status`],
      ['Reconcile refunds','For shipped orders from July onward return channel, distinct refunded lines, refund records and refunded cents. Sort by channel.',
       'A single line can receive an adjustment after the initial refund.',
       `SELECT channel,count(DISTINCT line_id),count(refund_id),sum(amount_cents)
FROM orders JOIN order_lines USING(order_id) JOIN refunds USING(line_id)
WHERE ordered_on>='2025-07-01' AND status='shipped'
GROUP BY channel ORDER BY channel`],
      ['Build the margin bridge','For shipped orders return quarter (Q3, Q4), channel, gross sales, net sales and contribution in cents. Sort by quarter then channel. Explain which components changed.',
       'Net sales = gross less refunds. Subtract unit costs × units and one freight charge per order for contribution. Pre-aggregate twice.',
       `WITH r AS (SELECT line_id,sum(amount_cents) refund FROM refunds GROUP BY line_id),
basket AS (
 SELECT order_id,sum(sales_cents) gross,
 sum(sales_cents-coalesce(refund,0)) net,sum(units*cost_cents) cost
 FROM order_lines JOIN products USING(product_id) LEFT JOIN r USING(line_id)
 GROUP BY order_id)
SELECT CASE WHEN ordered_on<'2025-10-01' THEN 'Q3' ELSE 'Q4' END AS q,
 channel,sum(gross),sum(net),sum(net-cost-freight_cents)
FROM orders JOIN basket USING(order_id) JOIN shipments USING(order_id)
WHERE ordered_on>='2025-07-01' AND status='shipped'
GROUP BY q,channel ORDER BY q,channel`]
    ],
    decision:'The partner will accept a 5% increase on Q4 gross sales. At fixed volume, costs and refund euros, quantify the contribution uplift. What volume risk would change your decision?',
    review:'Compare contribution as a share of net sales as well as total euros. Multiply Q4 Partner gross by 0.05 and divide cents by 100. Discuss why fixed demand is an assumption and propose a stop condition.'
  },
  delivery:{
    title:'Should we switch couriers before peak season?',
    owner:'Operations director',
    brief:'Wave offers to take over Pine deliveries for €2.20 extra per parcel. Use Q4 2025 orders to find where delays and refunds overlap. Recommend a market for a controlled trial.',
    stages:[
      ['Map service failures','Return market, carrier, shipment count and late shipment count for Q4. Sort by market then carrier.',
       'Late means actual days exceed promised days. Use shipments as the grain.',
       `SELECT market,carrier,count(*),sum(actual_days>promised_days)
FROM shipments JOIN orders USING(order_id) JOIN customers USING(customer_id)
WHERE ordered_on>='2025-10-01'
GROUP BY market,carrier ORDER BY market,carrier`],
      ['Measure exposure','Return carrier, late flag (0 or 1), number of shipments and total refund cents for Q4. Include shipments with no refunds. Sort by carrier then flag.',
       'Aggregate every refund reason to order level before joining to shipments.',
       `WITH r AS (SELECT order_id,sum(amount_cents) amount FROM refunds
 JOIN order_lines USING(line_id) GROUP BY order_id)
SELECT carrier,actual_days>promised_days AS late,count(*),sum(coalesce(amount,0))
FROM orders JOIN shipments USING(order_id) LEFT JOIN r USING(order_id)
WHERE ordered_on>='2025-10-01'
GROUP BY carrier,late ORDER BY carrier,late`],
      ['Price the pilot','For Q4 Pine shipments return market, shipment count, delivery refund cents (reason delivery only) and additional cost in cents of moving every parcel to Wave. Sort by market.',
       'Include all Pine parcels in the cost. Exclude adjustments from delivery refunds. The premium is 220 cents per shipment.',
       `WITH r AS (SELECT order_id,sum(amount_cents) amount FROM refunds
 JOIN order_lines USING(line_id) WHERE reason='delivery' GROUP BY order_id)
SELECT market,count(*),sum(coalesce(amount,0)),count(*)*220
FROM orders JOIN shipments USING(order_id) JOIN customers USING(customer_id)
LEFT JOIN r USING(order_id)
WHERE carrier='Pine' AND ordered_on>='2025-10-01'
GROUP BY market ORDER BY market`]
    ],
    decision:'Finance will approve only one market. Estimate the percentage of delivery refunds the trial must prevent to break even. Specify how to measure success without assuming the courier caused every refund.',
    review:'Divide incremental freight by eligible refunds for each market. Compare the break-even percentage with a plausible reduction. Randomly allocate comparable orders and track net savings per parcel alongside delivery times.'
  }
};
if(typeof module!=='undefined')module.exports=portfolioCases;
