'use strict';
// Stable question IDs keep the notebook and saved attempts valid across releases.
// Each tuple contains prompt, correct option, two distractors worked reasoning and a hint.
window.academyCatalog = (() => {
  const extra = [];
  const courses = [];
  const range = (prefix,a,b) => Array.from({length:b-a+1},(_,i)=>prefix+'-v2-'+String(i+a).padStart(3,'0'));
  function add(id,title,topic,difficulty,minutes,pro,description,ids,items=[]) {
    const questions = [...ids];
    items.forEach(([prompt,answer,b,c,explanation,hint],i)=>{
      const key = id+'-item-'+i;
      questions.push(key);
      extra.push({id:key,topic,difficulty,type:'single',prompt,options:[answer,b,c],key:[0],
        hint,explanation});
    });
    courses.push({id,title,topic,difficulty,minutes,pro,description,questions});
  }
  add('basics','SQL Fundamentals','sql','beginner',20,false,'Filter rows, group orders and handle missing values.',
    ['sql-b001','sql-b002',...range('sql',1,8)],[
    ['Which clause names the source table?','FROM','ORDER BY','HAVING','FROM supplies rows before filters and grouping.',"Think of the clause that comes just after the selected columns."],
    ['Prices are 3, 5 and NULL. What does SUM(price) return?','8','NULL','3','SUM skips NULL and adds 3 and 5.',"Ignore unknown prices when adding the known ones."],
    ['How do you remove duplicate city names from the result?','SELECT DISTINCT city','SELECT ALL city','ORDER BY city','DISTINCT returns each selected combination once. Sorting preserves duplicates.',"Sorting identical values does not remove copies."],
    ['Which condition includes both 10 and 20 and all values between?','x BETWEEN 10 AND 20','x > 10 AND x < 20','x IN (10,20)','BETWEEN includes both endpoints. IN lists individual values.',"Check whether each endpoint and the midpoint qualify."],
    ['Which expression labels a result column sales?','SUM(amount) AS sales','SUM(amount) FROM sales','SUM(amount) WHERE sales','AS gives the expression a readable column alias.',"Look for an alias rather than a filter."]
  ]);
  add('joins','SQL Joins','sql','beginner',15,false,'Predict which rows survive and spot duplicate matches.',
    ['sql-b002','sql-v2-010','sql-v2-012','sql-v2-013','d2'],[
    ['Two customers each have three orders. How many rows follow an inner join on customer ID?','6','2','3','Each order matches one customer, so 2 × 3 rows survive.',"Count each matched customer and order pair."],
    ['Which join returns only matching pairs?','INNER JOIN','FULL OUTER JOIN','CROSS JOIN','An inner join returns pairs satisfying the join condition.',"Unmatched rows on either side must disappear."],
    ['A CROSS JOIN combines 4 colours and 3 sizes. How many combinations?','12','7','4','Every colour pairs with every size, giving 4 × 3.',"Every colour is available in every size."],
    ['Under ordinary SQL equality, does a NULL ID match another NULL ID?','No','Yes','Only for integers','NULL = NULL is unknown, so the pair fails an equality join.',"A comparison involving an unknown value is usually unknown."],
    ['Which clause defines how order rows match customer rows in an explicit inner join?','ON','GROUP BY','LIMIT','Use ON orders.customer_id = customers.id to specify the matching condition.',"Look for the condition after JOIN customers."]
  ]);
  add('windows','Window Functions','sql','intermediate',25,false,'Rank rows and calculate running metrics without collapsing groups.',
    ['q4','q8','q10','d1','sql-v2-011','sql-v2-016','sql-v2-020','sql-v2-023'],[
    ['Which clause restarts numbering for every account?','PARTITION BY account_id','ORDER BY account_id','ROWS CURRENT ROW','Each partition starts an independent window calculation.',"You want separate groups without reducing the row count."],
    ['Daily sales are 10, 25, 30. What does LAG(sales) return on day three in date order?','25','30','10','LAG defaults to one preceding row.',"Move one position back from the third row."],
    ['Which function reads the next event in time order?','LEAD','LAG','NTILE','LEAD looks ahead in the specified ordering.',"Order the timestamps and look one row forward."],
    ['An ordered partition has 8 rows. How many rows does AVG(x) OVER () produce without any filters?','8','1','7','A window expression preserves input rows and repeats the overall average.',"Count the rows before applying the window."],
    ['With ascending values 2, 2, 9 what is RANK for 9?','3','2','1','The two ties occupy positions one and two. RANK leaves a gap.',"The first two values share the first rank but occupy two positions."],
    ['Which frame gives the running sum through this row in a unique ordering?','ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW','ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING','ROWS CURRENT ROW','The lower bound starts at the first row and the upper bound advances with each row.',"Start at the very first row and stop at this row."],
    ['Which expression splits 12 ordered rows into four equal groups?','NTILE(4) OVER (ORDER BY id)','ROW_NUMBER() OVER (ORDER BY id)','RANK() OVER (ORDER BY id)','NTILE assigns bucket numbers, here three rows per bucket.',"Think of splitting the ordered list into buckets."]
  ]);
  add('ctes','CTEs & Subqueries','sql','intermediate',25,false,'Trace nested queries, recursion and correlated filters.',
    ['o2','q9','sql-v2-013','sql-v2-022'],[
    ['Which keyword introduces a common table expression?','WITH','INTO','WINDOW','WITH names an intermediate result before the consuming query.',"Look for the keyword before the first named query."],
    ['How long is a regular CTE name available?','One statement','The entire connection','Until dropped','A CTE is scoped to its enclosing statement.',"Consider whether a second statement can see the same name."],
    ['Which predicate tests whether a subquery produces any rows?','EXISTS','ALL','DISTINCT','EXISTS is true even if the only returned value is NULL.',"Only the presence of a row matters, even when its value is missing."],
    ['What makes a subquery correlated?','It references an outer row','It has a GROUP BY','It returns two columns','An outer reference binds the inner predicate to the current outer row.',"Can the inner expression run independently of the outer query?"],
    ['What does a scalar subquery returning no rows yield?','NULL','Zero','An empty string','No matching row gives a missing scalar value. Use COALESCE for a fallback.',"A missing value differs from a numeric zero."],
    ['In PostgreSQL a scalar subquery returns two rows. What happens?','An error','The first row wins','The rows are summed','A scalar expression accepts at most one row. Enforce uniqueness or aggregate intentionally.',"A single expression has room for only one value."],
    ['Which step seeds a recursive CTE?','The anchor query','The final sort','The recursive reference','The nonrecursive term supplies the first rows for the recursion.',"What rows exist before the first recursive step?"],
    ['How can two CTEs be defined in one WITH clause?','Separate definitions with a comma','Separate definitions with a semicolon','Join the definitions with AND','A comma continues the same WITH list. A semicolon ends the statement.',"Keep both named results in the same statement."],
    ['A CTE sums sales per customer. What does AVG(total) over its rows measure?','Mean customer total','Mean order amount','Number of customers','The CTE has one row per customer so each customer contributes equally.',"Identify what one row in the intermediate table represents."],
    ['Which condition finds orders larger than the overall mean?','amount > (SELECT AVG(amount) FROM orders)','amount > (SELECT MAX(amount) FROM orders)','amount IN (SELECT amount FROM orders)','A single aggregate supplies the same overall average for each comparison.',"Calculate one benchmark for the whole table."],
    ['A parent row has three matching children. How many copies of that parent pass WHERE EXISTS?','One','Three','Zero','EXISTS evaluates one Boolean per parent. It does not expand the parent into child rows.',"Count outer rows, not matches within the subquery."]
  ]);
  add('contracts','Data Contracts','engineering','intermediate',15,false,'Check delivery promises, schema changes and row uniqueness.',
    ['contracts-1','contracts-2','contracts-3','contracts-4','contracts-5','eng-v2-011','eng-v2-012','eng-v2-013','q15','c1']);
  add('normal','Normalisation','engineering','intermediate',15,false,'Identify dependencies and decide what belongs in separate tables.',
    ['normalization-1','normalization-2','normalization-3','normalization-4','normalization-5'],[
    ['Which table represents membership when people can join many teams and teams have many people?','Membership(person_id, team_id)','One team_id per person','A list of names on Team','A junction table records one relationship per pair without limiting either side.',"Allow each person and team to appear in more than one pair."],
    ['A supplier phone number is copied onto every product. Only half the rows change when it is corrected. Which anomaly occurred?','Update','Insertion','Deletion','Multiple copies of one current fact allow conflicting values after an incomplete update.',"A correction has left multiple versions of the same fact."],
    ['Deleting the last enrolment loses the only course description. Which fact needs its own table?','Course details','Enrolment timestamp','Student grade','Course details exist independently of any one enrolment.',"A course can exist even without students."],
    ['A repeated dashboard join is expensive. Which approach preserves a normalised source?','Refresh a reporting projection','Edit repeated values manually','Drop source keys','A derived projection can be rebuilt from the authoritative tables.',"Keep one authoritative source and derive the faster view."],
    ['In a line table keyed by (order_id, product_id), order_date depends only on order_id. Where should it live?','Order header','Product table','Every line as an independent fact','A partial dependency on the composite key belongs with the order.',"Ask which part of the composite key determines the date."]
  ]);
  add('model','Basic Data Modelling','engineering','beginner',15,false,'Choose keys and describe the relationships between records.',
    ['eng-v2-006','normalization-1','sql-v2-006','eng-b002','sql-v2-014'],[
    ['What does table grain describe?','What one row represents','The file size','The refresh interval','Define whether a row represents an order or an item before adding amounts.',"Think about the difference between an order and an order line."],
    ['Which key links an order to its customer?','Foreign key','Sort key alone','Column alias','The order stores a reference to a customer key.',"Look for the key that points to another table."],
    ['One account owns multiple invoices. What is the relationship from account to invoice?','One to many','One to one','Many to one','One account ID may appear in many invoice rows.',"The same account can appear on many invoices."],
    ['Which field is a measure in a sales fact?','Units sold','Product name','Store city','Units can be added across sales, while names and cities describe dimensions.',"Which field can you add across sale lines?"],
    ['Which type best represents an order day for calendar arithmetic?','DATE','Free text','Boolean','A date type supports valid calendar comparisons and intervals.',"A calendar value should support date arithmetic."]
  ]);
  add('kpi','Business KPIs','analytics','beginner',20,false,'Calculate growth, conversion, margins and customer costs.',
    ['ana-b001','ana-b002',...range('ana',1,8)],[
    ['Out of 80 paid orders, 4 are refunded. What is the order refund rate?','5%','4%','20%','Divide 4 by 80 and multiply by 100.',"The denominator includes every paid order."],
    ['Sales target is €2,000 and actual sales are €1,800. What share of target was reached?','90%','10%','111%','Actual sales divided by target gives 1,800 / 2,000.',"Divide actual sales by the goal."],
    ['100 customers start the month and 7 leave. What is monthly customer churn on the opening base?','7%','93%','7.53%','Use the starting count of 100 as the denominator.',"Use the customer count before anyone left."],
    ['Conversion rises from 3% to 5%. What is the change in percentage points?','2','5','66.7','Subtract the rates. Relative growth would use the original rate as a denominator.',"Subtract the earlier percentage from the later one."],
    ['A store sells 90 of 120 available units. What is sell-through?','75%','30%','133%','Divide sold units by available units, 90 / 120.',"Compare units sold with units originally available."]
  ]);
  add('optimise','Query Optimisation','sql','advanced',30,true,'Read execution plans and reduce work without changing results.',
    ['sql-v2-019','q19','eng-v2-017','q2','m2'],[
    ['A plan estimates 10 rows but returns two million after a filter. What should you investigate first?','Statistics and column correlation','The output aliases','The client font','Cardinality errors can lead to poor join choices. Check whether distributions or correlations are missing.',"Check what the planner knew about the distribution before execution."],
    ['A timestamp index exists. Which condition can use it directly for an entire UTC day on a UTC timestamp column?','ts >= start AND ts < next_day','CAST(ts AS DATE) = day','EXTRACT(DAY FROM ts) = 1','A half-open range compares the indexed value directly and includes fractional seconds.',"Keep the indexed column unmodified and exclude the following midnight."],
    ['A sort spills to disk after a join expands rows 100 times. What should you verify before raising memory?','Join cardinality and key uniqueness','Table comments','Client time zone','Unintended fan-out increases both sort cost and the risk of wrong totals.',"Look for unexpected duplicate matches before increasing resources."],
    ['A job scans 365 day partitions for a seven-day report. Which plan evidence confirms pruning?','Only the required partitions are read','The output has seven rows','A final LIMIT 7','Pruning removes partitions from the scan. A small output alone does not demonstrate it.',"Inspect the scan nodes rather than the result size."],
    ['An equality lookup returns 95% of a table. Why might a sequential scan win?','It avoids many scattered row fetches','Indexes cannot store duplicates','Equality requires sorting','Low selectivity makes most pages necessary anyway. Sequential reads may cost less.',"Estimate how many table pages the lookup would touch."],
    ['A dashboard requests four columns from a wide columnar table. Which change can cut bytes scanned?','Project only those columns','Add DISTINCT to SELECT *','Sort all columns first','Columnar storage can skip unused columns when projection is explicit.',"Only read the fields needed by the dashboard."],
    ['Two branches have disjoint IDs and duplicates within branches must remain. Which operator avoids duplicate elimination?','UNION ALL','UNION','INTERSECT','UNION ALL concatenates rows without a global deduplication step.',"Which operation preserves all input rows?"],
    ['A join repeatedly processes a large fact table to test whether a match exists. Which rewrite expresses that requirement without duplicating outer rows?','A correlated EXISTS','A Cartesian product','A full outer join','A semi-join can stop searching once it finds a match.',"The inner query needs to answer a yes-or-no question."],
    ['A plan shows a nested loop with a 10 ms inner scan executed 50,000 times. Approximate cumulative inner time?','500 seconds','50 seconds','0.5 seconds','Multiply average time by loops, giving 500,000 ms.',"Multiply by loop count before converting milliseconds to seconds."],
    ['A tenant feed requests newest events first with a fixed tenant and LIMIT 20. Which B-tree order best supports this?','tenant_id, event_time DESC','event_type, tenant_id','payload, event_time','The leading equality key narrows the range and the next key supplies the ordering.',"Place the equality column before the sorting column."],
    ['A hash join spills while building a hash table from wide rows. Which safe change can reduce memory?','Keep only required build columns','Drop unmatched business keys arbitrarily','Replace all missing keys with one constant','Narrower tuples shrink the build side without altering the intended join.',"Reduce bytes per row without changing the set of keys."],
    ['Which comparison best isolates a rewrite on a cache-sensitive workload?','Repeated runs under matched cache conditions and inputs','One cold baseline and one warm rewrite','Different date ranges on every run','Comparable inputs and cache states reduce noise. Check result equality too.',"Control both the input data and warm-up conditions."],
    ['A materialised summary reduces reads but updates nightly. What must be checked before using it for an hourly alert?','Whether its freshness meets the alert requirement','Whether it has fewer columns','Whether the chart uses bars','A faster answer can still be too stale to support the decision.',"Compare the maximum acceptable delay with the refresh interval."],
    ['A query is fast for small tenants and slow for one huge tenant. What should be compared?','Actual plans and row counts for both tenant sizes','Only average duration across tenants','Names of the tenant accounts','Uneven distributions can make one cached plan inappropriate for another parameter.',"The useful plan can depend on parameter selectivity."],
    ['Which test catches duplicate-count changes between two SQL rewrites?','Compare grouped rows with occurrence counts in both directions','Compare only distinct keys','Compare only the first ten rows','Equal sets can have different multiplicities. Counts expose those differences.',"Two results can have the same distinct rows but different row counts."]
  ]);
  add('warehouse','Data Warehousing','engineering','advanced',30,true,'Preserve historical facts and reconcile incremental warehouse loads.',
    ['q3','q17','q18','q1','q5','q12','m1','o1','sql-v2-015','sql-v2-021','sql-v2-024',...range('eng',16,21),'normalization-4','normalization-5','q2']);
  const group = id => courses.find(c=>c.id===id).questions;
  add('sql-interview','Advanced SQL Interview','sql','advanced',30,true,'Reason about joins, windows, transactions and execution plans.',
    ['q2','q3','q4','q6','q8','q9','q10','q16','q17','m2','o2','d1','d2',...range('sql',15,24)]);
  add('engineer','Data Engineer Technical Interview','engineering','advanced',35,true,'Diagnose broken deliveries, data drift and retry behaviour.',
    ['q1','q5','q7','q12','q13','q15','q18','q19','m1','o1','c1',...range('eng',10,21),'contracts-3','contracts-5']);
  add('senior','Senior Data Analyst Mock Exam','analytics','advanced',35,true,'Evaluate experiments, attribution and difficult reporting decisions.',
    ['q14','q20','q11','q2','q6','q17',...range('ana',9,22)]);
  add('case','Real-world Business Case Assessment','analytics','advanced',20,true,'Decide which products to promote and how to interpret campaign results.',
    ['q11','q14',...range('ana',10,17),'ana-v2-021','ana-v2-022']);
  add('analyst','Data Analyst Mock Exam','analytics','advanced',60,true,'Combine SQL, business analysis and data quality in a full-length exam.',
    [...group('senior'),...range('sql',9,24),...group('contracts'),...group('normal').slice(0,4)]);
  // Typed questions use one canonical answer and retain the learner's input for review.
  const inputs=[
    ['sql','blank','Complete the clause that filters grouped totals.','GROUP BY client_id ____ SUM(amount) > 500','HAVING','WHERE runs before aggregation. HAVING filters the groups after summation.'],
    ['sql','number','How many rows does this join return?','A has keys 1, 1, 2. B has keys 1, 1, 1, 3. INNER JOIN on key.','6','Each of the two left rows with key 1 matches three rows.'],
    ['sql','blank','Fill the blank with the function that returns the previous row’s amount.','____(amount) OVER (ORDER BY day)','LAG','LAG moves backwards in the ordered window. LEAD moves forwards.'],
    ['engineering','blank','Complete the incident note with the term for the unit represented by one row.','The ____ of this fact table is one order line.','grain','Grain defines the event or entity each row represents.'],
    ['engineering','number','How many unique events should be processed after removing retries?','Event IDs in order: A, B, B, A, C, D, D','4','A, B, C and D each count once.'],
    ['analytics','number','Read the trend. What is the percentage decline from May to June? Enter a positive number.','April  ████████    €800\nMay    ██████████  €1,000\nJune   ███████     €700','30','The €300 decrease divided by the May baseline of €1,000 is 30%.'],
    ['analytics','number','Enter the gross margin percentage.','Revenue €8,000 · Cost of goods sold €5,200','35','Gross profit is €2,800. Dividing by revenue gives 35%.'],
    ['analytics','number','What is the blended conversion rate in percent?','Organic  20 orders / 200 visits\nPaid     20 orders / 800 visits','4','Use 40 orders divided by 1,000 visits. The two rates have different denominators.']
  ];
  for(const [i,[topic,type,prompt,code,value,explanation]] of inputs.entries()){
    extra.push({id:'applied-'+i,topic,type,prompt,code,difficulty:'intermediate',options:[value],key:[0],explanation,
      hint:['Think about filtering after GROUP BY.','Multiply the matching row counts for each shared key.','Look one position backwards.','This term describes the level of detail.','Count each identifier only once.','Use May as the denominator.','Subtract costs before dividing by sales.','Add the orders and visits separately.'][i]});
  }
  extra.push({id:'applied-match',type:'match',topic:'engineering',difficulty:'intermediate',
    prompt:'Match each quality check to its purpose.',pairs:['No repeated order IDs','No missing order IDs','File arrived by 08:00'],
    options:['Completeness','Freshness','Uniqueness'],key:[2,0,1],hint:'Consider missing values, repeated values and delivery time separately.',
    explanation:'Uniqueness catches repeats, completeness checks for absent values and freshness checks delivery time.'});
  const applied=extra.filter(q=>q.id.startsWith('applied-')).map(q=>q.id);
  add('diagnostic','Data skills diagnostic','mixed','mixed',20,false,'Find your strongest subject and build a seven-day study plan.',
    [...applied,'sql-b002','sql-v2-014','contracts-1','normalization-1','ana-v2-002','ana-v2-009']);
  add('applied','Applied data interview','mixed','intermediate',15,false,'Practise numerical answers, SQL blanks, matching and chart reading.',applied);
  function roundAt(time=Date.now()){
    const date=new Date(time);
    const start=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()-(date.getUTCDay()+1)%7,10);
    const recent=time<start?start-604800000:start;
    const open=time<recent+86400000;
    const next=open?recent:recent+604800000;
    const id=new Date(next).toISOString().slice(0,10);
    const pool=[...new Set([...group('engineer'),...group('sql-interview'),...group('senior')])];
    const offset=Math.floor(next/604800000)*7;
    const questions=Array.from({length:10},(_,i)=>pool[(offset+i)%pool.length]);
    return {open,start:next,end:next+86400000,id,course:{id:'round-'+id,title:'Weekly technical interview',questions,minutes:15}};
  }
  return {courses,extra,roundAt};
})();
