'use strict';
// Stable supplemental IDs. Existing question sets, diagnostic and competition
// remain unchanged; ordinary assessments sample a larger course-specific pool.
window.academySessionPools=(()=>{
 const courses=[...window.academyCatalog.courses,...window.academySubjects.courses];
 const extra=window.academyCatalog.extra;
 const lists={};
 const course=id=>courses.find(c=>c.id===id);
 const add=(id,topic,prompt,answer,wrong1,wrong2,explanation,article)=>{
  const c=course(id), list=lists[id]||=[];
  const q={id:'timed-v1-'+id+'-'+(list.length+1),topic,difficulty:c.difficulty==='mixed'?'intermediate':c.difficulty,type:'single',prompt,options:[String(answer),String(wrong1),String(wrong2)],key:[0],explanation,hint:explanation,domain:c.title};
  if(article)q.article=article;
  extra.push(q);list.push(q.id);
 };
 const bank=(id,topic,rows,article)=>rows.forEach(row=>add(id,topic,...row,article));
 bank('basics','sql',[
 ['Which expression returns zero instead of a missing discount?','COALESCE(discount,0)','NULLIF(discount,0)','COUNT(discount)','COALESCE returns the first non-NULL argument.'],
 ['Which predicate finds rows with unknown delivery dates?','delivered_at IS NULL','delivered_at = NULL','delivered_at <> NULL','Use IS NULL to test missing values.'],
 ['An order has amount 50. Which filter excludes it?','amount > 50','amount >= 50','amount = 50','A strict greater-than test excludes the boundary.'],
 ['What does COUNT(*) return for an empty input?','0','NULL','1','COUNT returns zero when no rows qualify.'],
 ['Which clause limits groups after aggregation?','HAVING','WHERE','ORDER BY','HAVING filters aggregate groups.'],
 ['Which expression counts unique non-null customer IDs?','COUNT(DISTINCT customer_id)','COUNT(*)','SUM(customer_id)','DISTINCT removes duplicate values before counting.'],
 ['Which expression sorts the largest amounts first?','ORDER BY amount DESC','ORDER BY amount ASC','GROUP BY amount','DESC orders values from high to low.'],
 ['Which operator combines two predicates when both must be true?','AND','OR','UNION','AND requires both predicates to evaluate true.'],
 ['Which pattern matches names starting with A?',"LIKE 'A%'","LIKE '%A'","LIKE '_A'","% matches any number of characters after A."]
 ]);
 bank('joins','sql',[
 ['Customers 1,2,3; orders for customers 1 and 2. How many customer rows are unmatched in a LEFT JOIN?','1','2','3','Customer 3 has no matching order.'],
 ['Which join can retain customers without purchases?','LEFT JOIN orders','INNER JOIN orders','CROSS JOIN orders','A left join preserves all left-side rows.'],
 ['What happens to an unmatched right-side amount in a LEFT JOIN?','It is NULL','It is zero','The left row is deleted','Missing right-side columns are NULL.'],
 ['A left row matches four right rows. How many joined rows represent that left row?','4','1','0','A join returns each matching pair.'],
 ['Which right-side condition in WHERE would unintentionally exclude unmatched rows?',"orders.status = 'paid'",'orders.id IS NULL','customers.id IS NOT NULL','A comparison to a right-side value is unknown for unmatched rows.'],
 ['How can you find customers with no orders without multiplying rows?','WHERE NOT EXISTS (matching order)','CROSS JOIN orders','WHERE EXISTS (matching order)','NOT EXISTS checks the absence of matches.'],
 ['A product code can repeat in both sources. What should you check before joining?','Expected grain and key uniqueness','Display precision','Column order','Many-to-many matches can inflate row counts.'],
 ['Two tables have two and five rows. A CROSS JOIN produces how many?','10','7','5','The Cartesian product contains every pair.'],
 ['A dimension has two rows with the same key. What happens when one fact matches that key?','Two fact copies appear','The fact is removed','SQL picks one dimension row','Unless uniqueness is enforced, both matches survive.'],
 ['Which key should join an order line to its order header?','order_id','unit_price','quantity','The order ID identifies the owning order.'],
 ['What is the safest way to verify a reporting join?','Compare row counts and reconciled totals','Check only column labels','Sort both tables','Counts and totals expose lost or multiplied facts.'],
 ['Which clause is used before the join to make a one-row-per-product summary?','GROUP BY product_id','ORDER BY product_id','LIMIT 1','Grouping independently prevents many-to-many fan-out.'],
 ['Which expression finds unmatched records after a LEFT JOIN?','WHERE right_table.id IS NULL','WHERE right_table.id = NULL','WHERE right_table.id > 0','Test for a missing non-nullable key on the right.'],
 ['Three left rows match two right rows each. How many rows result?','6','3','2','Count every matching pair.']
 ]);
 bank('windows','sql',[
 ['What distinguishes ROW_NUMBER from RANK on tied values?','ROW_NUMBER gives each row a distinct sequence number','Both always assign equal ranks','ROW_NUMBER collapses rows','ROW_NUMBER assigns unique positions.'],
 ['Which ordering makes latest-event selection deterministic if timestamps tie?','ORDER BY timestamp DESC, event_id DESC','ORDER BY timestamp DESC only','PARTITION BY timestamp','A stable tie-breaker ensures deterministic order.'],
 ['What does DENSE_RANK assign to 10,10,20 in ascending order?','1,1,2','1,1,3','1,2,3','Dense rank leaves no gaps after ties.'],
 ['Which clause defines which rows participate in a running aggregate?','The window frame','SELECT DISTINCT','HAVING alone','The frame defines the range of rows for the current result.'],
 ['What does LAG return for the first row when no default is specified?','NULL','0','The last row','There is no preceding row in that partition.'],
 ['You need each order amount divided by the total for its customer. Which denominator preserves order detail?','SUM(amount) OVER (PARTITION BY customer_id)','COUNT(*) OVER ()','GROUP BY customer_id alone','The partitioned sum repeats the customer total per order.'],
 ['Can a window function normally be filtered directly in WHERE in standard SQL?','No, use a subquery or CTE','Yes, always','Only with DESC','WHERE is evaluated before window expressions.'],
 ['A partition contains 4 rows. ROW_NUMBER ordered uniquely assigns which numbers?','1 to 4','0 to 3','4 to 7','ROW_NUMBER starts at one in each partition.'],
 ['Which window function can identify the last known event in a partition after correct ordering?','ROW_NUMBER with descending order and filter 1','COUNT(*) without ordering','SUM(event_id)','Ordering descending then filtering the first row selects the latest event.']
 ]);
 bank('ctes','sql',[
 ['What does a CTE improve when a query has several logical steps?','Readability by naming intermediate relations','Guaranteed execution speed','Permanent storage','A CTE gives a statement-scoped name to a relation.'],
 ['Which recursive CTE component references the prior result?','Recursive term','Anchor only','ORDER BY','The recursive term consumes previously generated rows.'],
 ['What can prevent unbounded hierarchy recursion?','A cycle check or terminating condition','A column alias','Changing SELECT to DISTINCT blindly','Explicit termination prevents repeatedly visiting the same nodes.'],
 ['Which expression tests whether any matching rejected row exists?','EXISTS (SELECT 1 FROM rejects WHERE ...)','COUNT(*) = NULL','ORDER BY rejects','EXISTS evaluates row presence.'],
 ['Why might NOT IN behave unexpectedly when its subquery includes NULL?','Comparisons can evaluate UNKNOWN','NULL converts to zero','It always returns all rows','Three-valued logic can reject rows that are not positively known to differ.'],
 ['How do you filter a computed window rank without repeating it?','Name it in a CTE and filter in the outer query','Filter alias in the same WHERE','Delete the window clause','The outer query sees the computed rank.'],
 ['A subquery grouped by account returns one row per account. What should its join key be?','account_id','The aggregate total','The row position','The grouping key identifies the summarized account.'],
 ['Does a nonrecursive CTE automatically persist after its statement finishes?','No','Yes, forever','Only when referenced twice','A regular CTE is scoped to one statement.'],
 ['What must you verify before using a scalar subquery as an expression?','It returns at most one row','It returns all columns','It uses ORDER BY','Scalar expressions need zero or one row.']
 ]);
 bank('contracts','engineering',[
 ['A required customer ID becomes nullable. What should a producer do before rollout?','Coordinate a compatible contract change with consumers','Silently deploy','Delete existing keys','Required-field changes can break dependent models.'],
 ['An hourly feed is three hours late. Which contract metric failed?','Freshness','Uniqueness','Precision','Freshness measures time since expected delivery.'],
 ['The source changes amounts from euros to cents without a schema change. Which contract element is missing?','Units and business semantics','File extension','Column order','A type alone cannot distinguish monetary units.'],
 ['A primary business key appears twice. What check fails?','Uniqueness','Freshness','Compression','Duplicate business keys violate the promised grain.'],
 ['A source removes a column used downstream. Which action reduces breakage?','Deprecate with a migration window','Change without warning','Fill all columns with zeros','Communicate migration and allow consumers to adapt.'],
 ['A batch contains malformed dates. What is the safest response?','Quarantine invalid rows and alert owners','Convert each date to today','Silently discard everything','Quarantine preserves evidence and prevents silent corruption.'],
 ['Which signal distinguishes an empty successful delivery from a missing file?','An explicit delivery status or manifest','A blank dashboard','The number zero alone','A successful zero-row batch differs from an absent batch.'],
 ['Which contract check verifies every reference is valid?','Referential integrity','Sorting','Freshness alone','Foreign references should resolve to valid keys.'],
 ['A new optional field is added. What should be verified?','Consumer compatibility and schema handling','The file name only','The dashboard colour','Backward compatibility depends on consumer handling.'],
 ['A report disagrees with source counts. Which control should help?','Reconciliation checks','A longer table name','A larger font','Compare expected and observed records and totals.'],
 ['When should a contract be tested?','Before publishing and during ingestion','Only after a customer complains','Only once at setup','Continuous checks catch producer and consumer drift.'],
 ['Which field makes correction ordering explicit?','A source version or event timestamp','A display label','A row colour','Version metadata helps select the authoritative state.'],
 ['Who should own remediation after a producer contract violation?','A defined producer/consumer owner and escalation path','An unspecified user','Nobody until year-end','Named responsibilities support timely incident handling.'],
 ['A contract states one row per transaction. An aggregate delivers one row per day. What failed?','Grain','File encoding','Freshness alone','The delivery violates the declared row meaning.']
 ],'data-contracts');
 bank('normal','engineering',[
 ['Which design reduces repeated customer addresses on every order?','Store customer facts in a customer table','Duplicate all addresses in order lines','Use address as the order key','Separate facts by their owning entity.'],
 ['A table has (student_id, course_id) key and student_name. Where does student_name belong?','Student table','Course enrollment fact','Course table','The name depends only on student_id.'],
 ['Which normal-form problem occurs when a column depends on a non-key column?','Transitive dependency','Missing sort order','Duplicate index','Non-key facts dependent on other non-key facts create transitive dependency.'],
 ['A single field stores multiple category IDs separated by commas. What is a cleaner relational model?','A separate product-category relationship table','Longer comma-separated text','A category counter','Store one relationship per row.'],
 ['Which anomaly prevents recording a new supplier until it has a product?','Insertion anomaly','Update anomaly','Sorting anomaly','Independent supplier facts need independent storage.'],
 ['What is the purpose of a foreign key in a normalized schema?','Preserve relationships between tables','Guarantee alphabetical ordering','Compute totals','It references the owning entity.'],
 ['When is denormalization often justified?','For measured read performance with an authoritative source','To avoid defining keys','To hide duplicate records','Derived read models can trade storage for simpler reporting.'],
 ['A dimension value changes. What risk arises in an unmanaged duplicate copy?','Different copies disagree','The index sorts descending','All rows automatically update','Replicated values need synchronized refresh.'],
 ['Which relation models many products across many tags?','ProductTag(product_id, tag_id)','Product.tag_id with one value','Tag.product_name','A bridge stores many-to-many relationships.'],
 ['An invoice header and lines share invoice_date. Which table should own that date?','Invoice header','Every line independently','Product dimension','The date depends on invoice_id, not line_id.'],
 ['How should you validate a denormalized reporting model?','Reconcile totals and check refresh consistency','Count columns only','Remove source constraints','Derived models must remain consistent with source facts.'],
 ['What does a candidate key guarantee?','Unique identification of a record','A chronological ordering','A numeric data type','A candidate key uniquely identifies each row.'],
 ['A row stores postal code and city based only on the postal code. What may be worth modeling separately?','Postal-code reference data','The order amount','Every timestamp','Reference facts can depend on a reference key, not the row key.'],
 ['Does normalization eliminate all joins?','No, separate entities often require joins','Yes','Only for text columns','Normalization reduces redundancy by separating relations.']
 ],'normalization-vs-denormalization');
 bank('model','engineering',[
 ['Which fact grain supports order-line profitability?','One row per order line','One row per customer','One row per year','Line grain preserves product cost and revenue detail.'],
 ['Which entity is a dimension of a sales fact?','Product','Net sales amount','Quantity','Product describes the measurable event.'],
 ['A fact has event_id and event_time. What identifies the event?','event_id if declared unique','event_time always','A row number from any query','Use a stable unique event identifier.'],
 ['Which kind of table stores daily balances per account?','Periodic snapshot fact','Product lookup','Many-to-many bridge','A snapshot captures state at regular periods.'],
 ['How do you represent many categories for one product?','A separate mapping table','Overwrite product ID','Store one arbitrary category','A mapping preserves all relationships.'],
 ['Which measure can be added over products and days without special treatment?','Units sold','Margin percentage','Average unit price','Units are additive at sales grain.'],
 ['How should overall margin percentage be calculated?','Total margin divided by total revenue','Average of row percentages always','Sum of row percentages','Ratios generally require recomputing from aggregates.'],
 ['What is a surrogate key?','An assigned identifier independent of business meaning','A mandatory monetary amount','A column alias','A surrogate identifies a record without relying on mutable business fields.'],
 ['Which field supports calendar filtering?','A date key or date column','Product name','Invoice total','Dates connect facts to periods.'],
 ['Why record the source system on a data model?','Trace lineage and reconcile origin','Increase sort order','Hide duplicates','Lineage supports validation and troubleshooting.'],
 ['What can enforce that a product ID exists before a sale is linked?','Referential integrity constraint','A larger VARCHAR','A sorting rule','A foreign key can ensure a referenced record exists.'],
 ['A sales fact stores prices at transaction time. Why not overwrite with current list price?','Historical transactions must retain their observed price','Current price is always identical','Price does not matter','Transaction history should reflect what occurred.'],
 ['Which modeling decision avoids counting orders multiple times when joining lines?','Use order grain or distinct order identifiers for order count','Sum order IDs','Count all line rows','Order and order-line grains differ.'],
 ['What is the first step before joining datasets for reporting?','Define each dataset grain and keys','Select a chart colour','Remove every NULL','Understanding grain prevents ambiguous joins.']
 ],'data-grain-before-joining');
 bank('optimise','sql',[
 ['An index on (tenant_id, event_time) exists. Which filter best uses its leading column?','tenant_id = 42 AND event_time >= cutoff','event_time = cutoff only','CAST(tenant_id AS TEXT) LIKE pattern','B-tree indexes are most useful with leading equality or range conditions.'],
 ['A join reads millions of rows to produce ten. What should you inspect?','Actual plan cardinality and filter pushdown','Column display width','SQL indentation','Plan evidence identifies avoidable reads.'],
 ['Why compare read bytes and execution times across multiple runs?','To distinguish resource savings from cache effects','Because aliases change storage','To avoid checking correctness','Repeat comparable measurements before claiming improvement.'],
 ['Which rewrite limits unnecessary columns before a large sort?','Project only required columns','SELECT * through every step','Add unrelated DISTINCT','Narrower rows reduce sort and memory costs.']
 ]);
 bank('warehouse','engineering',[
 ['An incremental load reads updated_at > last_max. Several rows share last_max. What risk exists?','Rows at the boundary may be missed','Every row becomes unique','The source time zone disappears','Use a tie-breaker or overlap with idempotent merge.'],
 ['A late event changes last month’s totals. What should a warehouse support?','Reprocessing affected partitions with reconciliation','Discard all late events','Update only today','Correct historical aggregates when late data arrives.'],
 ['How do you keep a dimension’s history of changing classifications?','Version rows with validity intervals','Overwrite all past attributes','Remove business keys','Effective dating preserves historical context.'],
 ['A load fails before committing. When should the checkpoint advance?','After durable successful publication','Before loading','At random','Advance only once results are durably committed.']
 ],'replay-safe-data-pipelines');
 // Mixed-role pools reuse explicitly relevant skills without changing the
 // historical course IDs or the fixed weekly competition pool.
 lists['senior']=[...lists.optimise,...lists.warehouse];
 lists['sql-interview']=[...lists.optimise,...lists.windows];
 lists['engineer']=[...lists.warehouse,...lists.contracts];
 lists['applied']=[...lists.windows.slice(0,4),...lists.joins.slice(0,5),...lists.contracts.slice(0,5),...lists.model.slice(0,4)];
 // Original analytics scenarios with distinct metrics, validation and reasoning.
 bank('analytics-profit','analytics',[
 ['Revenue 120 and variable cost 72. Contribution profit?','48','192','72','Subtract variable costs from revenue.'],
 ['Contribution profit 25 on revenue 100. Margin?','25%','75%','400%','Divide contribution profit by revenue.'],
 ['Sales 80, variable costs 45 and fixed costs 20. Operating profit?','15','35','65','Subtract variable and fixed costs.'],
 ['Revenue grows from 100 to 125 while profit drops from 20 to 15. What should be investigated?','Cost and margin drivers','Revenue growth alone','Dashboard colours','Revenue growth does not imply profit growth.'],
 ['What is the contribution per unit at price 30 and variable cost 18?','12','48','18','Unit contribution is price less variable cost.'],
 ['Fixed costs 600 and contribution per unit 15. Break-even units?','40','9,000','615','Divide fixed costs by contribution per unit.'],
 ['Revenue 200, cost 150. Margin relative to revenue?','25%','33.3%','75%','Profit 50 divided by revenue 200 equals 25%.'],
 ['A product has high revenue but below-zero contribution. What is a sensible first check?','Price, discounts and unit costs','Customer count only','Chart labels','Check factors that determine contribution.'],
 ['Price is reduced from 50 to 45 while unit cost stays 30. New unit contribution?','15','20','75','The new price minus cost is 15.'],
 ['What is a direct risk of averaging each product margin without weights?','Small products can distort the company margin','Revenue is always doubled','Every margin becomes zero','Compute margin from aggregate profit and revenue.'],
 ['A refund of 20 is applied to sales of 100. Net revenue before other adjustments?','80','120','20','Subtract the refunded amount.'],
 ['A report includes shipping as variable cost. What should analysts document?','The included cost definition','Only the chart title','The file extension','Document cost treatment to make margins comparable.'],
 ['Two orders have unequal values. Which denominator is appropriate for overall margin?','Total net revenue','Number of orders','Average unit quantity','The overall margin uses aggregated revenue.'],
 ['An advertising campaign increases sales but raises acquisition costs. Which metric helps assess impact?','Contribution after included marketing spend','Visits only','Number of charts','Profitability should reflect relevant costs.'],
 ['A high-profit product has low sales volume. What else matters when considering promotion?','Capacity, demand and incremental contribution','Profit alone guarantees growth','Only its name','Incremental decisions depend on realistic demand and costs.'],
 ['A report shows unusually negative margin on one order. What should be examined?','Returns, discounts and cost records','The font','Only quarterly totals','Investigate the record and reconcile its inputs.'],
 ['Revenue 500, costs 400. If revenue falls 10% and costs stay fixed, profit becomes?','50','90','150','450 minus 400 equals 50.'],
 ['A price change affects volume. Which technique explores the impact of alternative assumptions?','Scenario analysis','Randomly change source data','Ignore demand','Model alternate price and volume assumptions.'],
 ['Two regions use different currencies. What is needed before comparing profit?','Convert using agreed rates and periods','Sum raw values','Round both to integers','Comparable currencies require agreed conversion.'],
 ['A cost is missing. Why not automatically replace it with zero?','It can overstate profitability','It always reduces profit','It changes the order ID','Missing costs and genuine zero costs differ.'],
 ['When should margin calculations be reconciled?','Before publishing and after changes in logic','Only once in a lifetime','Never if charts look right','Reconciliation validates the result against known totals.']
 ],'revenue-is-not-profit');
 bank('analytics-reporting','analytics',[
 ['Actual 110 against a target of 100. Attainment?','110%','10%','90%','Actual divided by target gives attainment.'],
 ['Actual 80 against a target of 100. Variance defined as actual minus target?','-20','20','80','Subtract target from actual.'],
 ['Visitors 1,000 and orders 50. Order conversion?','5%','50%','20%','Orders divided by visitors is 0.05.'],
 ['Sales 600 across 20 orders. Average order value?','30','20','12,000','Divide sales by order count.'],
 ['Which KPI definition is needed for revenue from cancelled orders?','Which order statuses are included','The chart colour','The number of dashboards','Explicit status rules prevent inconsistent totals.'],
 ['A month has 31 days and a partial month only 10. What makes comparison fair?','Compare matching elapsed periods or disclose partial periods','Compare totals without context','Remove day labels','Period completeness affects comparisons.'],
 ['A report totals repeated order IDs. Which check exposes it?','Compare raw rows to distinct order identifiers','Sort IDs descending','Change the chart type','Distinct identifiers reveal repeated events.'],
 ['A dashboard refresh failed this morning. What should users see?','Last successful refresh time and data status','A new timestamp anyway','A zero for every metric','Freshness must be transparent.'],
 ['Region sales are split by store and channel. How should totals be verified?','Reconcile each grouping with the same source total','Sum percentages','Ignore grouping keys','Consistent definitions should reconcile.'],
 ['A ratio’s denominator is zero. What should a business report display?','Not applicable or an explicitly defined fallback','Infinity as a normal KPI','100% automatically','A zero denominator makes the ratio undefined.'],
 ['Retention tracks returning customers. What needs to be defined?','Cohort, return event and observation window','Only the total table size','The logo','Retention is meaningful only with a precise cohort and window.'],
 ['The number of users rose but conversion fell. What does that imply?','Traffic and conversion need separate analysis','Revenue must have risen','Every segment improved','Different KPIs can move in opposite directions.'],
 ['A business asks why sales declined. What should you compare first?','Volume, average value and relevant segments','Only chart decoration','One arbitrary record','Decomposition identifies where the change occurred.'],
 ['A filter excludes online sales. What should be obvious?','The active filter and scope of totals','Only the company name','Nothing','Users need the selected report scope.'],
 ['A table shows revenue by product. The overall total differs from source. What should happen?','Trace grain and reconciliation before publishing','Change colour to green','Remove totals','Resolve unexplained differences first.'],
 ['Two segments have 10% and 50% conversion with different volumes. How is total conversion calculated?','Total converted divided by total eligible','Average 10% and 50% regardless of volume','Add percentages','Compute the weighted overall ratio.'],
 ['A store has no data for a week. What should distinguish it from zero sales?','Completeness or missing-data indicator','A zero for both','Sorting','Missing observations cannot be assumed zero.'],
 ['What is a useful drill-down for a regional sales variance?','Store, product and date breakdown','More decorative icons','Random unrelated metrics','Relevant dimensions explain aggregate differences.'],
 ['A stakeholder changes a KPI definition. What should accompany rollout?','Document the rule and validate historical comparability','Silently update totals','Erase old definitions','Definition changes can change reported trends.'],
 ['The same customer appears in two sales channels. How should company-wide customer count be calculated?','Distinct customer IDs across channels','Sum channel distinct counts','Sum transaction IDs','Cross-channel customers must not be counted twice.'],
 ['A daily metric is calculated by joining orders and advertising rows. What protects the totals?','Aggregate both independently to day grain before joining','Join raw rows on date','Add a final LIMIT','Independent aggregation prevents fan-out.']
 ],'data-grain-before-joining');
 const pool=c=>[...new Set([...c.questions,...(lists[c.id]||[])])];
 for(const c of courses)if(c.kind!=='certification'&&c.id!=='diagnostic'&&pool(c).length<21)throw Error('Insufficient assessment pool: '+c.id);
 return {pool,standard:c=>c&&c.kind!=='certification'&&c.id!=='diagnostic'&&!c.id.startsWith('round-')};
})();
