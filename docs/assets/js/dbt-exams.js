'use strict';
// Each case supplies context for five independently scored questions.
// Keep forms and items in order. Progress is stored by index starting at 305.
const dbtExams = [
  // Mock 1
  [
    {
      lang: "SQL",
      code: "-- orders: (order_id, total) = (7,80), (8,50)\n-- refunds: (order_id, amount) = (7,5), (7,10)\nselect sum(o.total) as gross, sum(r.amount) as refunds\nfrom {{ ref('orders') }} o\nleft join {{ ref('refunds') }} r using(order_id)",
      items: [
        {"topic":0,"prompt":"What gross amount will this mart report?","choices":["210","130","115","160"],"why":"Order 7 contributes 80 twice. The unmatched order adds 50."},
        {"topic":2,"prompt":"What refund amount survives this join?","choices":["15","30","NULL","5"],"why":"Each refund matches one order. SUM ignores the null from order 8."},
        {"topic":0,"prompt":"Which change fixes gross while retaining both refunds?","choices":["Sum refunds per order before joining","Switch to an inner join","Group only by refund amount","Drop unmatched orders"],"why":"One refund aggregate per order restores a one-to-one join and preserves order 8."},
        {"topic":4,"prompt":"Which checks validate the assumed key of the orders input?","choices":["No null order IDs","No repeated order IDs","One order per customer","Unique totals"],"why":"Matching refunds safely requires an identifiable order. Different orders can have equal totals.","correct":[0,1]},
        {"topic":2,"prompt":"Why is SUM(DISTINCT o.total) unsafe for next month?","choices":["Different orders can share a price","It excludes all repeated orders entirely","It doubles refund amounts","It adds missing orders"],"why":"Distinct compares amounts, not order identities. Two separate 80 orders would contribute just 80."}
      ]
    },
    {
      lang: "Jinja",
      code: "{% set cols = ['price','tax','fee'] %}\nselect\n{% for c in cols %}\n  sum({{ c }}) as total_{{ c }}{% if not loop.last %},{% endif %}\n{% endfor %}\nfrom {{ ref('lines') }}",
      items: [
        {"topic":0,"prompt":"Which alias is emitted on the second iteration?","choices":["total_tax","total_2","tax_total","total_c"],"why":"The second list value is tax. Both substitutions use that same value."},
        {"topic":2,"prompt":"How many commas separate the rendered aggregates?","choices":["2","0","1","3"],"why":"The guard emits a separator after price and tax but skips the last field."},
        {"topic":0,"prompt":"What happens if the list gains a fourth column named discount?","choices":["A fourth aggregate is generated","The loop still stops at fee","The model gains another source","A new dbt model is created"],"why":"The list controls SQL generation within a single model."},
        {"topic":2,"prompt":"Which edit would emit the literal column name c inside every SUM?","choices":["Replace {{ c }} with c","Use loop.index0 for the separator","Rename cols to fields consistently","Remove spaces inside braces"],"why":"Bare SQL text is passed through. Only a Jinja expression substitutes the variable."},
        {"topic":4,"prompt":"What is the best validation before running on a large warehouse table?","choices":["Compile and inspect the generated select list","Run source freshness only","Increase thread count","Regenerate the package lock"],"why":"Compilation shows generated SQL without needing the full aggregation."}
      ]
    },
    {
      lang: "YAML",
      code: "sources:\n  - name: erp\n    schema: inbound\n    tables:\n      - name: invoices\n        identifier: bill_v2\n        config:\n          loaded_at_field: synced_at\n          freshness:\n            warn_after: {count: 1, period: hour}\n            error_after: {count: 4, period: hour}",
      items: [
        {"topic":5,"prompt":"Which reference tracks this invoice feed?","choices":["source('erp','invoices')","source('inbound','bill_v2')","ref('invoices')","source('erp','bill_v2')"],"why":"Use both logical names. The identifier maps the physical table."},
        {"topic":5,"prompt":"Which relation suffix should appear in compiled SQL?","choices":["inbound.bill_v2","erp.invoices","inbound.invoices","erp.bill_v2"],"why":"Physical schema and identifier replace the logical labels."},
        {"topic":5,"prompt":"At noon UTC the maximum synced_at is 09:20 UTC today. What status is expected?","choices":["Warn","Pass","Error","Skipped"],"why":"The lag exceeds one hour but is below four."},
        {"topic":3,"prompt":"Which steps make a six-hour delay block publication?","choices":["Run source freshness first","Require success before building marts","Run dbt parse first only","Set threads to one"],"why":"The error threshold is breached. The job must propagate that failure.","correct":[0,1]},
        {"topic":2,"prompt":"A sync timestamp is overwritten on every read. Which risk follows?","choices":["Old invoices can look fresh","Every invoice becomes unique","All checks fail instantly","The source is renamed"],"why":"The clock measures reads instead of actual ingestion."}
      ]
    },
    {
      lang: "SQL",
      code: "{{ config(materialized='incremental', unique_key='id',\n          incremental_strategy='merge') }}\nselect * from {{ ref('changes') }}\n{% if is_incremental() %}\nwhere updated_at > (select max(updated_at) from {{ this }})\n{% endif %}\n-- Existing IDs 1,2. Maximum time 12:00. New rows 2@12:10, 3@12:00, 4@11:59.",
      items: [
        {"topic":7,"prompt":"Which incoming IDs reach the merge on this incremental run?","choices":["2 only","2 and 3","2, 3 and 4","3 and 4"],"why":"Strict comparison drops both the tied timestamp and earlier arrival."},
        {"topic":7,"prompt":"What is the final row count after this batch with unique inputs?","choices":["2","3","4","5"],"why":"The only qualifying change updates an existing key."},
        {"topic":7,"prompt":"Which edit admits ID 3 but still misses ID 4?","choices":["Use >= instead of >","Add DISTINCT","Remove unique_key","Order by id"],"why":"An inclusive watermark covers ties but no earlier timestamps."},
        {"topic":7,"prompt":"What should accompany a five-minute overlap if the feed has multiple versions per ID?","choices":["Choose one latest version per ID","Keep matching by stable ID","Switch to blind append","Remove all time columns"],"why":"Overlap revisits keys. Rank incoming versions and match existing identities.","correct":[0,1]},
        {"topic":4,"prompt":"How should a unit test for this incremental SELECT represent unchanged ID 1 in expected rows?","choices":["Omit it","Include it twice","Set it to null","Require all target IDs"],"why":"The query emits a change set before merge application."}
      ]
    },
    {
      lang: "CLI",
      code: "# Model DAG\nraw_orders → clean → items → sales\n             clean → returns → net\n# Both items and returns depend on clean. Net depends only on returns.\ndbt run -s clean+ --exclude returns+",
      items: [
        {"topic":3,"prompt":"Which models survive this selection?","choices":["clean, items, sales","items, sales only","clean, returns, net","All six"],"why":"Start at clean and remove the entire returns branch."},
        {"topic":3,"prompt":"Which expression selects the shared upstream path including clean and raw_orders only?","choices":["+sales,+net","sales+ net+","clean+","items+1"],"why":"The intersection of the two ancestor sets keeps only common parents."},
        {"topic":3,"prompt":"Which two direct children can run together once clean succeeds without exclusions?","choices":["items and returns","sales and items","returns and net","clean and items"],"why":"The sibling branches have no dependency on each other."},
        {"topic":2,"prompt":"Clean errors in a full build. Why might yesterday's net table remain readable?","choices":["Its refresh was skipped","dbt always drops descendants","The failure rewrote net","The table became a seed"],"why":"A blocked refresh can leave old physical data available."},
        {"topic":6,"prompt":"If only returns changes, which model pair does state:modified+ select?","choices":["returns and net","clean and returns","sales and net","items and sales"],"why":"The downstream effect stops at net and excludes the independent sales branch."}
      ]
    },
    {
      lang: "YAML",
      code: "models:\n  - name: orders\n    latest_version: 2\n    versions:\n      - v: 1\n        defined_in: orders_legacy\n      - v: 2\n      - v: 3",
      items: [
        {"topic":1,"prompt":"Which version supplies ref('orders') today?","choices":["2","1","3","All versions"],"why":"The explicitly designated latest version wins over the highest number."},
        {"topic":1,"prompt":"Which file supplies the oldest implementation?","choices":["orders_legacy.sql","orders_v1.sql","orders.sql only","legacy_orders.sql"],"why":"The defined_in override supplies a custom filename stem."},
        {"topic":1,"prompt":"How should a pilot consumer opt into the newest implementation?","choices":["ref('orders', v=3)","ref('orders_legacy')","ref('orders')","source('orders','v3')"],"why":"An explicit version targets the pilot without changing other consumers."},
        {"topic":1,"prompt":"Who continues using the same implementation after latest_version changes to 3?","choices":["A consumer pinned to v1","A consumer pinned to v2","An unpinned reference previously using v2","A new unpinned consumer compared with yesterday's default"],"why":"Explicit pins continue resolving to their chosen versions as long as those exist.","correct":[0,1]},
        {"topic":2,"prompt":"A pinned legacy report breaks when v1 is removed from YAML. What should be repaired?","choices":["Migrate its ref to a supported version and verify fields","Recreate the raw source only","Rebuild the catalog","Increase threads"],"why":"The requested graph node no longer exists. Physical data alone cannot resolve its ref."}
      ]
    },
    {
      lang: "YAML",
      code: "data_tests:\n  - unique:\n      config:\n        severity: error\n        warn_if: \">0\"\n        error_if: \">2\"\n# IDs: A,A,A,B,B,C,NULL,NULL",
      items: [
        {"topic":4,"prompt":"How many failures does this default unique query count?","choices":["2","3","5","7"],"why":"It groups repeated non-null values. Only A and B produce failing groups."},
        {"topic":4,"prompt":"What is the status for this exact input with normal warning policy?","choices":["Warn","Pass","Error","Skipped"],"why":"Two exceeds zero but does not exceed two."},
        {"topic":4,"prompt":"Which addition would escalate the result to error?","choices":["Another C","Another A","Another B","One more null"],"why":"A second C creates the third duplicated non-null group."},
        {"topic":4,"prompt":"Which additional test would independently report the two missing IDs?","choices":["not_null","relationships alone","unique again","A tag selector"],"why":"Unique excludes nulls. A null test reports each missing value."},
        {"topic":3,"prompt":"What happens to the warning under global --warn-error?","choices":["It becomes an error","It becomes a pass","Only C is deleted","The test is omitted"],"why":"Warning promotion makes the invocation fail even though error_if was not met."}
      ]
    },
    {
      lang: "CLI",
      code: "# Baseline manifest includes accounts and summary.\n# Today accounts SQL changes. Summary still refs accounts.\n# A new independent model audit is added.\ndbt ls --resource-type model -s state:modified+ --state baseline",
      items: [
        {"topic":6,"prompt":"Which models should appear in the selection?","choices":["accounts, summary, audit","accounts only","summary only","accounts and audit only"],"why":"New nodes count as modified. Descendant expansion adds summary."},
        {"topic":6,"prompt":"Which selector isolates audit from these changes?","choices":["state:new","state:old","result:error","tag:audit"],"why":"Only audit lacks a prior matching node."},
        {"topic":6,"prompt":"What would state:old select among these models?","choices":["accounts and summary","audit only","summary only","All three"],"why":"Old means prior existence, even when the SQL has changed."},
        {"topic":6,"prompt":"Which steps protect a reliable comparison between runs?","choices":["Store the baseline outside target","Use a manifest from the deployed revision","Overwrite baseline during parsing","Copy today's edited manifest over the reference"],"why":"A stable prior graph is required to detect changes and should survive the current invocation.","correct":[0,1]},
        {"topic":3,"prompt":"How can CI execute the selected model branch and associated tests instead of only listing it?","choices":["Use dbt build with the same state selection and no model-only filter","Use dbt docs serve","Use dbt debug","Use dbt clean"],"why":"Build executes eligible resources. Removing the type restriction permits associated tests."}
      ]
    },
    {
      lang: "YAML",
      code: "# dbt_project.yml for shop\nmodels:\n  shop:\n    +materialized: view\n    marts:\n      +materialized: table\n      +schema: reporting\n# Target schema dev_kai. Default schema macro.\n# models/marts/growth.sql sets alias='growth_v2'",
      items: [
        {"topic":0,"prompt":"Which physical name should a ref to growth resolve to under the stated defaults?","choices":["dev_kai_reporting.growth_v2","reporting.growth","dev_kai.growth","dev_kai.growth_v2"],"why":"The custom schema is appended to the target schema and the alias replaces the identifier."},
        {"topic":0,"prompt":"Which materialization does growth inherit?","choices":["table","view","incremental","ephemeral"],"why":"The nested marts setting overrides the broader project default."},
        {"topic":0,"prompt":"How should another model refer to this resource after the alias change?","choices":["ref('growth')","ref('growth_v2')","source('reporting','growth')","ref('dev_kai_reporting')"],"why":"Logical model identity remains the filename stem."},
        {"topic":0,"prompt":"A developer adds config(materialized='view') inside growth.sql. Which setting wins?","choices":["Inline view","Folder table","Warehouse default table","The alias"],"why":"The in-model setting is more specific than the path configuration."},
        {"topic":2,"prompt":"A second developer targets dev_uma. Why does the same model avoid overwriting Kai's table?","choices":["Its schema becomes dev_uma_reporting","The alias is removed","The SQL file changes names","The model is disabled"],"why":"The default custom-schema macro preserves the developer namespace."}
      ]
    },
    {
      lang: "SQL",
      code: "-- Seed regions.csv originally loaded codes as integers.\n-- New file contains 001, 010, 110. Existing table type INTEGER.\nselect r.code, count(o.id)\nfrom {{ ref('regions') }} r\nleft join {{ ref('orders') }} o on r.code = o.region_code\ngroup by r.code",
      items: [
        {"topic":0,"prompt":"Which actions preserve the leading zeros when loading the new CSV?","choices":["Set code to a string in seed column_types","Run dbt seed --full-refresh for regions","Enable quote_columns only","Change the downstream count"],"why":"An explicit type plus recreation prevents reuse of the numeric table definition.","correct":[0,1]},
        {"topic":2,"prompt":"Why might casting the stored integer 1 to text be insufficient?","choices":["It produces 1 without original padding","It always returns 001","It duplicates the order","It drops the relation"],"why":"The original formatting was lost during ingestion and must be restored from a reliable representation."},
        {"topic":4,"prompt":"Which validation checks that each code is exactly three characters?","choices":["Return rows whose non-null code length differs from three","Require unique code only","Check count of orders","Require positive prices"],"why":"A uniqueness test cannot distinguish variable-length codes. Check length explicitly and test nulls separately."},
        {"topic":0,"prompt":"What count does a region without matching orders get with this query?","choices":["0","1","NULL","No output row"],"why":"The left join preserves the region. COUNT of the missing order ID yields zero."},
        {"topic":3,"prompt":"How do you include the seed and its downstream reports in a single build selection?","choices":["dbt build -s regions+","dbt run -s +regions","dbt docs generate","dbt seed -s orders"],"why":"Build processes selected seeds and models while downstream expansion includes report consumers."}
      ]
    },
    {
      lang: "CLI",
      code: "# dbt build log\nPASS unit_test.orders.round_tax\nOK table model orders\nFAIL 4 relationships_orders_customer_id\nSKIP model monthly_orders\nOK model inventory\n# monthly_orders depends on orders. Inventory is independent.",
      items: [
        {"topic":2,"prompt":"Which resource first requires data investigation?","choices":["The relationships test","The rounding unit test","Inventory","The compiler"],"why":"The model built successfully before the referential check found violations."},
        {"topic":4,"prompt":"What does FAIL 4 mean with default failure counting here?","choices":["Four failing rows returned","Four models failed","Four retries remain","Four warehouses are affected"],"why":"The test status reports its failure metric, normally the returned row count."},
        {"topic":3,"prompt":"Why was inventory still built?","choices":["It has no dependency on the failing branch","Every failure is a warning","Inventory always runs before tests","The relationship check passed"],"why":"Ordinary builds can continue independent work after a blocking failure."},
        {"topic":4,"prompt":"What should be compared to explain the failed relationship?","choices":["Non-null customer IDs in orders","Available keys in the customer parent","Warehouse thread count","Inventory owner"],"why":"The discrepancy lies in child keys missing from the parent relation.","correct":[0,1]},
        {"topic":6,"prompt":"Which selection reaches the failed test's direct model parents from stored outcomes?","choices":["1+result:fail","result:error only","result:success","state:new"],"why":"The parent prefix adds resources tested by the failing node."}
      ]
    },
    {
      lang: "YAML",
      code: "# packages.yml\npackages:\n  - package: dbt-labs/dbt_utils\n    version: [\">=1.1.0\", \"<2.0.0\"]\n# A committed lock records 1.1.1. Assume compatible releases.",
      items: [
        {"topic":0,"prompt":"Which release satisfies the declared range but differs from the lock?","choices":["1.2.0","1.0.9","2.0.0","2.1.1"],"why":"The lower bound includes 1.1.0 and the upper bound excludes 2.0.0."},
        {"topic":0,"prompt":"Which version should a normal install use with this unchanged, valid lock?","choices":["1.1.1","Always the newest release","2.0.0","Always 1.1.0"],"why":"The lock records resolved versions for repeatable installs."},
        {"topic":3,"prompt":"What command deliberately seeks a newer compatible resolution?","choices":["dbt deps --upgrade","dbt debug","dbt compile -s dbt_utils","dbt retry"],"why":"Upgrade allows a fresh resolution within the declared constraints."},
        {"topic":0,"prompt":"How should a model explicitly call the package's surrogate-key macro?","choices":["dbt_utils.generate_surrogate_key(['id'])","ref('generate_surrogate_key')","source('dbt_utils','id')","this.generate_surrogate_key"],"why":"The namespace identifies the installed package containing the macro."},
        {"topic":6,"prompt":"Which checks reduce risk before deploying a package update?","choices":["Review the lock diff","Build and test affected callers","Commit target logs only","Remove all constraints"],"why":"Confirm which versions changed and verify the SQL generated for consumers.","correct":[0,1]}
      ]
    },
    {
      lang: "SQL",
      code: "-- Raw sessions have one row per visit.\n-- (user, campaign) = (A,x), (A,x), (A,y), (B,y)\nselect campaign, count(distinct user_id) as reach\nfrom {{ source('ads','sessions') }} group by campaign",
      items: [
        {"topic":0,"prompt":"What reach is reported for x and y respectively?","choices":["1 and 2","2 and 2","1 and 1","2 and 1"],"why":"User A appears twice under x but is counted once there."},
        {"topic":2,"prompt":"Why does summing campaign reach overstate overall reach?","choices":["A appears in both campaigns","The source is a view","The total excludes B","Each campaign is counted twice"],"why":"Distinct counts do not add across overlapping populations."},
        {"topic":0,"prompt":"What is the actual overall reach for this input?","choices":["2","3","4","1"],"why":"The input has exactly two distinct user identities across campaigns."},
        {"topic":4,"prompt":"Which assertion tests the output grain rather than the input grain?","choices":["unique campaign on the mart","unique campaign on sessions","unique reach on the mart","unique user_id on sessions"],"why":"Each grouped campaign should appear once. Equal counts across campaigns are valid."},
        {"topic":5,"prompt":"A dashboard consumes only this mart called campaign_reach. What should its exposure depend on?","choices":["ref('campaign_reach')","source('ads','sessions') only","ref('ads')","A seed named reach"],"why":"Recording the direct mart dependency retains the source path through the model."}
      ]
    }
  ],
  // Mock 2
  [
    {
      lang: "SQL",
      code: "-- users: 1, 2, 3\n-- payments (user_id, state): (1,paid), (1,paid), (2,void)\nselect u.user_id, count(*) as n\nfrom {{ ref('users') }} u\nleft join {{ ref('payments') }} p using(user_id)\nwhere p.state = 'paid'\ngroup by u.user_id",
      items: [
        {"topic":0,"prompt":"Which users appear in the final output?","choices":["1 only","1 and 2","1 and 3","All three"],"why":"The filter excludes both the void payment and the null-extended row."},
        {"topic":2,"prompt":"After moving the state condition into ON, what will COUNT(*) report for user 3?","choices":["1","0","NULL","2"],"why":"A left join emits one unmatched row. COUNT(*) counts that row."},
        {"topic":0,"prompt":"After filtering inside ON, which aggregate counts paid events including zero for unmatched users?","choices":["count(p.state)","count(u.user_id)","count(distinct u.user_id)","count(*)"],"why":"Only matched paid events have a non-null payment state."},
        {"topic":4,"prompt":"Which fixtures would expose the current user-retention bug?","choices":["A user with only void payments","A user without payments","A user with one paid event","A user with two paid events"],"why":"Both missing cases should survive with a zero. Paid events already pass the filter.","correct":[0,1]},
        {"topic":4,"prompt":"How can a data test prove that every source user reaches this mart?","choices":["Check users.user_id against mart.user_id with relationships","Require unique mart.n","Test the reverse relationship only","Test mart.user_id for nulls only"],"why":"Test membership from the expected set into the observed set. Reversing it misses absent users."}
      ]
    },
    {
      lang: "Jinja",
      code: "{% macro bucket(field, limit=100) %}\n  case when {{ field }} >= {{ limit }} then 'high' else 'low' end\n{% endmacro %}\n-- In a model\nselect {{ bucket('spend', 75) }} as tier from {{ ref('buyers') }}",
      items: [
        {"topic":0,"prompt":"What tier is returned for spend equal to 75?","choices":["high","low","NULL","75"],"why":"The caller overrides the default and the comparison includes equality."},
        {"topic":2,"prompt":"What tier does the rendered SQL assign to a null spend?","choices":["low","high","NULL","A compilation error"],"why":"The comparison is unknown, so CASE falls through to ELSE."},
        {"topic":0,"prompt":"Which invocation uses the default cutoff on revenue?","choices":["bucket('revenue')","bucket(100)","bucket('revenue', 0)","bucket('100', 'revenue')"],"why":"Omitting the optional second argument uses 100. The first is a SQL identifier supplied as text."},
        {"topic":2,"prompt":"Why does bucket(spend, 75) risk invalid SQL?","choices":["Jinja looks for a variable named spend","The default overrides 75","SQL cannot compare amounts","The macro becomes a seed"],"why":"Unquoted spend is evaluated in Jinja before SQL sees a column name."},
        {"topic":4,"prompt":"Which spend value best catches changing >= to > for this invocation?","choices":["75","74","76","100"],"why":"Only the exact threshold differs between inclusive and exclusive comparisons."}
      ]
    },
    {
      lang: "YAML",
      code: "sources:\n  - name: web\n    config:\n      loaded_at_field: arrived_at\n      freshness:\n        error_after: {count: 2, period: hour}\n    tables:\n      - name: visits\n      - name: countries\n        config: {freshness: null}",
      items: [
        {"topic":5,"prompt":"Which table inherits the two-hour rule?","choices":["visits only","countries only","Both","Neither"],"why":"The lookup explicitly opts out while visits inherits source configuration."},
        {"topic":5,"prompt":"The latest visit arrived 135 minutes ago. What does its configured check return?","choices":["Error","Warn","Pass","Not configured"],"why":"The only threshold is 120 minutes and 135 exceeds it."},
        {"topic":5,"prompt":"What does disabling countries freshness leave intact?","choices":["Its source dependency edges","A two-hour country warning","Automatic country reloads","A mandatory snapshot"],"why":"The override affects age checks only. The declared table is still usable."},
        {"topic":3,"prompt":"How do you run the freshness check for visits alone?","choices":["dbt source freshness -s source:web.visits","dbt test -s visits","dbt run -s web","dbt docs generate"],"why":"The source selector scopes freshness to a specific declared table."},
        {"topic":4,"prompt":"Which tests catch missing visit IDs and unsupported non-null country keys?","choices":["not_null on visit_id","relationships on country_id to countries","unique on country_id in visits","not_null on arrived_at alone"],"why":"The two checks address identity completeness and lookup membership independently.","correct":[0,1]}
      ]
    },
    {
      lang: "YAML",
      code: "snapshots:\n  - name: plans_history\n    relation: ref('plans')\n    config:\n      unique_key: subscriber_id\n      strategy: check\n      check_cols: [plan, currency]\n      hard_deletes: invalidate\n# Day 1 Basic/EUR. Day 2 email edit. Day 3 Basic/USD. Day 4 removed.",
      items: [
        {"topic":7,"prompt":"How many versions exist for this subscriber after day 3?","choices":["2","1","3","0"],"why":"Currency changed on day 3. Email is outside the tracked columns."},
        {"topic":7,"prompt":"Which day ends the original EUR version?","choices":["Day 3","Day 1","Day 2","Day 4"],"why":"The first detected tracked change closes the previous record."},
        {"topic":7,"prompt":"How many open versions remain after observing the removal on day 4?","choices":["0","1","2","3"],"why":"Invalidate closes the active version without opening another."},
        {"topic":7,"prompt":"Which independent edits would trigger a new version while the subscriber exists?","choices":["A plan upgrade","A currency switch","An email edit alone","A phone edit alone"],"why":"The check strategy compares the two listed attributes only.","correct":[0,1]},
        {"topic":2,"prompt":"What happens if plans is filtered to paid subscribers and someone moves to free?","choices":["They can appear deleted","A free version is always stored","The snapshot reads the unfiltered source","Their email becomes the key"],"why":"The snapshot observes its input relation and cannot distinguish filtering from physical removal."}
      ]
    },
    {
      lang: "CLI",
      code: "# All nodes are models. Tags shown in brackets.\na [daily] → b [finance,daily] → c [finance]\na → d [finance,daily] → e [daily]\ndbt ls -s tag:finance,tag:daily --exclude d",
      items: [
        {"topic":3,"prompt":"Which node remains after applying the selector and exclusion?","choices":["b","b and d","a and e","c"],"why":"Only b and d have both tags. Excluding d leaves b."},
        {"topic":3,"prompt":"What is the size of the union of the two tag sets?","choices":["5","2","3","4"],"why":"Every model carries at least one of the two tags."},
        {"topic":3,"prompt":"Which expression selects d and its immediate parent only?","choices":["1+d","d+1","d+","1+e"],"why":"The prefix walks one edge upstream from d to a."},
        {"topic":3,"prompt":"Which tagged models belong to both the ancestors of e and the finance set?","choices":["d only","a and d","b and c","e only"],"why":"The path to e includes a and d. Only d carries finance there."},
        {"topic":6,"prompt":"If only a changes, how many models can state:modified+ select?","choices":["5","4","3","1"],"why":"The root changed, so both complete descendant branches are included."}
      ]
    },
    {
      lang: "YAML",
      code: "models:\n  - name: payouts\n    config:\n      materialized: table\n      contract: {enforced: true}\n    columns:\n      - {name: id, data_type: integer}\n      - {name: amount, data_type: integer}\n# SQL returns id INTEGER, amount VARCHAR, note VARCHAR.",
      items: [
        {"topic":1,"prompt":"Which mismatches must be resolved to preserve the declared payout interface?","choices":["Extra note column","Amount has a different type","Missing id description","Missing schema override"],"why":"The contract compares output fields and types. Descriptions and custom schemas are optional.","correct":[0,1]},
        {"topic":2,"prompt":"Amounts contain text such as N/A. What should precede an integer cast?","choices":["Define handling for nonnumeric values","Set threads to one","Rename note","Add an exposure"],"why":"An incompatible value can fail conversion or be silently lost. Agree on a data-quality rule."},
        {"topic":4,"prompt":"Which test catches repeated payout IDs after the schema is corrected?","choices":["unique on id","not_null on amount","unique on amount","accepted_values on note"],"why":"A type contract does not establish row grain."},
        {"topic":1,"prompt":"The producer wants to replace amount with amount_cents without breaking active reports. Which rollout fits?","choices":["Publish a parallel version with the new field","Rename immediately in place","Delete all tests","Change the schema name only"],"why":"A compatible migration leaves the current interface available during consumer changes."},
        {"topic":1,"prompt":"What would adding only a column description change here?","choices":["Documentation metadata","Actual column type","Warehouse row values","The declared column count"],"why":"Descriptions clarify meaning but cannot correct a physical mismatch."}
      ]
    },
    {
      lang: "SQL",
      code: "-- tests/check_shipments.sql\nselect order_id from {{ ref('shipments') }}\nwhere shipped_at < ordered_at\n-- Rows (id, ordered, shipped) on one date\n-- (1,09:00,08:00), (2,09:00,NULL), (3,09:00,09:00)",
      items: [
        {"topic":4,"prompt":"Which order does the test return?","choices":["1 only","1 and 2","2 only","1 and 3"],"why":"Only the first timestamp is strictly earlier. Null comparisons are unknown."},
        {"topic":4,"prompt":"If simultaneous shipping must also fail, which operator should replace the comparison?","choices":["<=",">",">=","<>"],"why":"Less-than-or-equal adds the equal timestamp without accepting later shipments as violations."},
        {"topic":4,"prompt":"What change catches both missing shipments and shipments before ordering for this dataset?","choices":["Add OR shipped_at IS NULL","Add AND shipped_at IS NULL","Use DISTINCT only","Order by shipped_at"],"why":"A separate null predicate includes the record missed by ordinary comparison."},
        {"topic":4,"prompt":"Which changes turn this one-off query into a reusable two-column generic test?","choices":["Wrap the logic in a test block with model and field arguments","Replace hardcoded relation and column names with arguments","Store the result as a seed","Use a snapshot timestamp strategy"],"why":"Parameterize the relation and fields so different models can invoke the same assertion.","correct":[0,1]},
        {"topic":3,"prompt":"In a normal build, this error-level test fails. What happens to a selected direct child of shipments?","choices":["It is skipped","It always runs first","It becomes a unit test","It is rebuilt as a view"],"why":"A blocking test on the parent prevents building dependent models."}
      ]
    },
    {
      lang: "CLI",
      code: "# CI selects only mart. Its parents are unselected.\n# customers exists in CI and production. Orders exists only in production.\ndbt run -s mart --defer --state prod",
      items: [
        {"topic":6,"prompt":"Which customers relation is used by default?","choices":["CI","Production","Both unioned","None"],"why":"Ordinary deferral prefers an existing local relation for this unselected parent."},
        {"topic":6,"prompt":"Which orders relation is used if the state relation is accessible?","choices":["Production","An empty CI table","A generated seed","A compiled CTE for every model"],"why":"The unselected local parent is missing, so its reference falls back to state."},
        {"topic":6,"prompt":"How can you favor production for both unselected parents?","choices":["Add --favor-state","Add --empty","Add --full-refresh","Set threads to two"],"why":"Favor-state chooses state relations even when the corresponding local parent exists."},
        {"topic":6,"prompt":"What changes if customers is explicitly selected and built successfully too?","choices":["Mart uses the newly built CI customers","Mart always uses production customers","Customers is skipped by defer","Orders is automatically rebuilt"],"why":"Deferral does not substitute a state relation for a selected parent."},
        {"topic":4,"prompt":"Which issues deserve attention in this mixed-environment join?","choices":["CI role lacks production read access","Customer and order data cover different dates","CI automatically deletes production rows on read","All relationships tests become disabled"],"why":"Check access to remote inputs and compatibility of the datasets used in the join.","correct":[0,1]}
      ]
    },
    {
      lang: "Python",
      code: "def model(dbt, session):\n    dbt.config(materialized=\"table\")\n    events = dbt.source(\"app\", \"events\")\n    bots = dbt.ref(\"bot_ids\")\n    return events.join(bots, \"user_id\", \"left_anti\")\n# Assume Spark DataFrames and non-null user IDs.",
      items: [
        {"topic":0,"prompt":"What rows does the anti join retain?","choices":["Events whose users are absent from bot_ids","Bot events only","All bot records","Every event paired with a bot"],"why":"A left anti join returns left-side rows with no match on the right."},
        {"topic":0,"prompt":"Which dependencies are recorded through the Python dbt API?","choices":["app.events source","bot_ids model or seed","The session object","The join method"],"why":"The two explicit dbt calls register upstream graph resources.","correct":[0,1]},
        {"topic":0,"prompt":"What object must the model function return here?","choices":["A supported DataFrame","A Jinja string","A cursor name","A YAML list"],"why":"The Python materialization consumes a dataframe and persists its result."},
        {"topic":2,"prompt":"Why would replacing dbt.ref with double-brace Jinja inside Python fail?","choices":["Python models use Python APIs for references","Every Python dependency must be a seed","Spark cannot join dataframes","dbt disables lineage for Python"],"why":"SQL-style Jinja rendering is not supported in Python model source."},
        {"topic":4,"prompt":"How can you detect leaked known bots in the persisted result?","choices":["Return matching IDs from an inner join with bot_ids as a singular test","Require user_id to be unique","Count bot_ids only","Declare access private"],"why":"Any match in the cleaned relation violates the exclusion rule."}
      ]
    },
    {
      lang: "SQL",
      code: "-- Current inventory: (sku, units) = (A,10),(B,20),(C,30)\n-- New batch: (B,25),(D,8)\n{{ config(materialized='incremental', incremental_strategy='delete+insert', unique_key='sku') }}\nselect * from {{ ref('inventory_batch') }}",
      items: [
        {"topic":7,"prompt":"Which existing SKU is deleted before reinsertion?","choices":["B","A","C","Every SKU"],"why":"The target key B appears in the incoming batch. D does not yet exist."},
        {"topic":7,"prompt":"What is the final sum of units?","choices":["73","93","33","68"],"why":"The resulting values are 10, 25, 30 and 8. B is replaced rather than added twice."},
        {"topic":7,"prompt":"What happens to SKU A under this strategy?","choices":["It remains unchanged","It is removed automatically","It is reset to zero","It is reinserted twice"],"why":"Delete-and-insert only removes matching keys from the incoming set."},
        {"topic":4,"prompt":"Which batch-level safeguard reduces duplicate SKU insertion?","choices":["Require unique sku per batch","Require unique units","Require units above zero only","Check the database name"],"why":"Repeated incoming keys can produce repeated inserts. Validate the grain before writing."},
        {"topic":7,"prompt":"Why would a full refresh be risky with only this delta available?","choices":["Unchanged SKUs would be lost","Every old row would duplicate","The SQL becomes a snapshot","No rows would be read"],"why":"Recreation uses the supplied query, which contains no historical A or C."}
      ]
    },
    {
      lang: "CLI",
      code: "# CI output\nCompilation Error in model totals\n  depends on a node named 'rates_eu' which was not found\n# files: models/rates.sql (alias='rates_eu'), models/totals.sql\n# totals uses ref('rates_eu')",
      items: [
        {"topic":2,"prompt":"Which replacement repairs the reference without changing warehouse naming?","choices":["ref('rates')","ref('models/rates')","source('models','rates')","this"],"why":"The graph node is named rates. Alias affects only its physical relation."},
        {"topic":2,"prompt":"Why is granting SELECT on rates_eu insufficient?","choices":["Graph resolution fails before SQL authorization","Every grant removes the alias","The grant fixes only seeds","Permissions never affect queries"],"why":"The compiler must first locate the referenced logical resource."},
        {"topic":3,"prompt":"Which command validates the repaired graph without building totals?","choices":["dbt parse","dbt seed","dbt snapshot","dbt run --full-refresh"],"why":"Parse resolves graph references before warehouse execution."},
        {"topic":2,"prompt":"After compilation, which physical identifier should appear for the parent?","choices":["rates_eu","totals","models/rates.sql","ref('rates') as literal text"],"why":"The adapter renders the configured identifier once the logical reference resolves."},
        {"topic":3,"prompt":"Which build includes the recovered parent and totals on an empty schema?","choices":["dbt build -s +totals","dbt run -s totals+","dbt docs serve","dbt seed -s totals"],"why":"Leading plus selects ancestors needed before totals can run."}
      ]
    },
    {
      lang: "YAML",
      code: "# profiles.yml excerpt\nshop:\n  target: dev\n  outputs:\n    dev: {schema: alice, threads: 2}\n    ci: {schema: checks, threads: 4}\n# Other connection settings omitted. Command: dbt build --target ci --threads 3",
      items: [
        {"topic":3,"prompt":"Which schema receives models without custom overrides?","choices":["checks","alice","shop","dev"],"why":"The command explicitly selects the CI output."},
        {"topic":3,"prompt":"What is the effective worker thread setting?","choices":["3","2","4","9"],"why":"The invocation overrides the selected output's default."},
        {"topic":0,"prompt":"Which value does target.name expose for this command?","choices":["ci","checks","shop","alice"],"why":"The target label is distinct from the physical schema and profile."},
        {"topic":2,"prompt":"What does omitting both CLI overrides select in this profile?","choices":["alice with two threads","checks with four threads","checks with three threads","alice with four threads"],"why":"The default target is dev and it defines two workers."},
        {"topic":1,"prompt":"Which steps help isolate CI from production data writes?","choices":["Use a dedicated CI schema","Restrict the CI role's write privileges","Name the profile production","Add a tag named secure"],"why":"Separate namespaces avoid collisions and warehouse grants enforce the boundary.","correct":[0,1]}
      ]
    },
    {
      lang: "SQL",
      code: "-- Model latest_status\nselect * from (\n  select *, row_number() over (\n    partition by account_id order by updated_at desc\n  ) as rn from {{ ref('status_events') }}\n) s where rn = 1\n-- Account 4 has open (id 8) and closed (id 9) at the same timestamp.",
      items: [
        {"topic":2,"prompt":"Which status is guaranteed for account 4 under this ordering?","choices":["Neither is guaranteed","Always open","Always closed","Both are returned"],"why":"The timestamps tie and no secondary sort establishes a deterministic winner."},
        {"topic":0,"prompt":"The larger event ID wins ties. Which expression should follow the timestamp in ORDER BY?","choices":["event_id desc","event_id asc","account_id desc","updated_at asc"],"why":"Descending event ID puts the larger identifier first for equal update times."},
        {"topic":4,"prompt":"Which inputs exercise a tie break and partition isolation together?","choices":["Two conflicting events for one account at the same time","A second account with its own event","A single event only","An empty staging relation only"],"why":"Both cases are needed to verify ordering within a key and separation across keys.","correct":[0,1]},
        {"topic":2,"prompt":"Replacing row_number with rank under the original ordering causes which risk?","choices":["Both tied rows can survive","Both rows always disappear","The input becomes sorted by event ID","A compile error on every platform"],"why":"Tied top records share rank one, violating one-row-per-account grain."},
        {"topic":4,"prompt":"Which test would expose that potential grain violation in production?","choices":["unique on account_id","not_null on status","accepted_values on status","Freshness on updated_at"],"why":"A duplicate account key reveals multiple surviving latest records."}
      ]
    }
  ],
  // Mock 3
  [
    {
      lang: "SQL",
      code: "-- Ledger (id, cents): (1,200), (2,-50), (3,NULL)\nselect count(cents) as n,\n       sum(case when cents > 0 then cents end) as inflow,\n       sum(cents) as net\nfrom {{ ref('ledger') }}",
      items: [
        {"topic":0,"prompt":"What values are returned for n and net?","choices":["2 and 150","3 and 150","2 and 200","3 and NULL"],"why":"Both aggregates ignore null amounts. The negative entry reduces net."},
        {"topic":0,"prompt":"What does inflow report for these rows?","choices":["200","150","250","NULL"],"why":"Only the positive entry satisfies the CASE expression."},
        {"topic":2,"prompt":"What does inflow return for a nonempty day containing only negative entries?","choices":["NULL","0","The smallest debit","The absolute total"],"why":"Without an ELSE branch every expression is null and SUM has no non-null input."},
        {"topic":4,"prompt":"Which inputs distinguish net from positive-only inflow and check missing amounts?","choices":["A debit","A null amount","Another positive amount","An extra identifier column"],"why":"A debit changes net but not inflow. Null probes counting and missing-value handling.","correct":[0,1]},
        {"topic":2,"prompt":"Finance wants to count all ledger entries, including unknown amounts. Which edit fits?","choices":["count(*)","count(distinct cents)","sum(cents)","count(null)"],"why":"COUNT(*) measures rows independently of the values in any column."}
      ]
    },
    {
      lang: "Jinja",
      code: "{% set region = var('market','EE') %}\nselect '{{ region }}' as market, {{ var('rate',2) }} * amount as adjusted\nfrom {{ ref('sales') }}\n-- Invocation supplies --vars '{\"market\":\"LV\",\"rate\":3}'",
      items: [
        {"topic":0,"prompt":"What output corresponds to amount 10 under this invocation?","choices":["LV and 30","EE and 20","LV and 20","EE and 30"],"why":"Both supplied values override their respective defaults."},
        {"topic":0,"prompt":"Without CLI or project variables, what market is rendered?","choices":["EE","LV","market","NULL"],"why":"The second argument provides the fallback for an absent variable."},
        {"topic":2,"prompt":"What change would make the rendered LV look like a column name?","choices":["Remove the SQL quotes surrounding the expression","Use a different ref","Remove the rate default","Set rate to 1"],"why":"Rendering without quotes produces a bare identifier in SQL."},
        {"topic":2,"prompt":"If the rate default is removed and no rate is provided anywhere, when does the problem arise?","choices":["During Jinja rendering","Only during insertion","During source ingestion","At dashboard refresh only"],"why":"A required variable must resolve before the model SQL can execute."},
        {"topic":4,"prompt":"How can a unit test exercise the rate 5 branch without changing the model file?","choices":["Set overrides.vars.rate to 5","Set a fake sales column called rate","Add a tag named rate","Set target.threads to 5"],"why":"The value is read from the dbt variable context, so override that context in the test."}
      ]
    },
    {
      lang: "YAML",
      code: "exposures:\n  - name: margin_board\n    type: dashboard\n    maturity: high\n    owner: {name: Finance, email: finance@example.org}\n    depends_on:\n      - ref('margin')\n      - ref('targets')\n# margin depends on costs. Targets is independent.",
      items: [
        {"topic":5,"prompt":"How many model dependencies are directly declared?","choices":["2","1","3","4"],"why":"Costs is an indirect dependency through margin."},
        {"topic":3,"prompt":"Which model set does dbt run -s +exposure:margin_board select?","choices":["costs, margin, targets","margin, targets only","margin_board only","costs only"],"why":"Upstream expansion includes indirect parents. Run processes models."},
        {"topic":5,"prompt":"Which downstream user should be notified about a costs incident?","choices":["Finance","The package registry","The warehouse adapter","Only the target model author"],"why":"The exposure associates the affected report with Finance through lineage."},
        {"topic":1,"prompt":"What permission does maturity high confer on Finance?","choices":["None","SELECT on both marts","Write access to costs","Public model access"],"why":"Maturity is documentation. Access requires separate controls."},
        {"topic":2,"prompt":"The board starts reading only targets. How should the graph change?","choices":["Remove the margin edge","Delete costs","Set maturity low","Add costs directly"],"why":"Maintain edges for actual reads so impact analysis no longer implicates margin."}
      ]
    },
    {
      lang: "SQL",
      code: "{{ config(materialized='incremental', incremental_strategy='microbatch',\n          event_time='occurred_at', begin='2026-03-01',\n          batch_size='day', lookback=2) }}\nselect occurred_at, session_id from {{ ref('events') }}\n-- Supported adapter. Backfill [March 3, March 8) at midnight UTC.",
      items: [
        {"topic":7,"prompt":"How many complete daily intervals are requested?","choices":["5","4","6","8"],"why":"March 3 through March 7 are included. March 8 is the exclusive end."},
        {"topic":7,"prompt":"Which event belongs in the March 4 batch?","choices":["March 4 at 00:00","March 5 at 00:00","March 3 at 23:59","March 5 at 00:01"],"why":"The lower bound is inclusive and the following midnight is excluded."},
        {"topic":7,"prompt":"Which upstream config enables automatic window filtering of events?","choices":["event_time on events","alias on events","grants on events","unique_key on events only"],"why":"dbt needs a timestamp on the upstream resource to constrain its read."},
        {"topic":7,"prompt":"How much time do two prior batches represent here?","choices":["Two days","Two hours","Two months","Two minutes"],"why":"Lookback counts batches and this model uses calendar days."},
        {"topic":3,"prompt":"Which CLI flags bound the explicit March backfill?","choices":["--event-time-start","--event-time-end","--profiles-dir","--target-path"],"why":"The start and end flags delimit the event-time range for microbatch execution.","correct":[0,1]}
      ]
    },
    {
      lang: "CLI",
      code: "# Models: shops and sales feed daily. Daily feeds weekly.\n# Rates also feeds weekly. No other edges.\ndbt run --select @daily",
      items: [
        {"topic":3,"prompt":"Which input outside daily's own ancestors is also included?","choices":["rates","No extra input","Only weekly's children","A new source"],"why":"The at operator includes dependencies needed by descendants such as weekly."},
        {"topic":3,"prompt":"Which smaller selection builds daily and weekly only?","choices":["daily+","+daily","@weekly","+weekly"],"why":"Following children from daily adds weekly without walking up to rates."},
        {"topic":3,"prompt":"Which selection reaches exactly weekly and its two immediate parents?","choices":["1+weekly","2+weekly","weekly+1","+daily"],"why":"One upstream edge reaches daily and rates but stops before shops and sales."},
        {"topic":3,"prompt":"Which inputs can start immediately in parallel with shops in the full graph?","choices":["sales","rates","daily","weekly"],"why":"The three input nodes have no parents. Both aggregates must wait.","correct":[0,1]},
        {"topic":2,"prompt":"Weekly overstates revenue after rates gains duplicate currencies. What should be checked first?","choices":["Multiplicity of rate matches per sale","Thread scheduling","Docs generation time","Weekly's alias"],"why":"A many-to-many rate join can duplicate sales even when daily is correct."}
      ]
    },
    {
      lang: "YAML",
      code: "models:\n  - name: risk_inputs\n    config: {group: risk, access: private}\n  - name: risk_score\n    config:\n      group: risk\n      access: public\n      grants: {select: [bi_reader]}\n# Both groups and the warehouse role exist.",
      items: [
        {"topic":1,"prompt":"Which dependency can another group in this project declare directly?","choices":["ref('risk_score')","ref('risk_inputs')","Both models","Neither model"],"why":"The private input is restricted to its own group while the score is public."},
        {"topic":1,"prompt":"Can risk_score itself reference risk_inputs under these rules?","choices":["Yes, they share risk","No, private forbids every ref","Only after a grant to public","Only via source"],"why":"A private model permits refs inside its own group."},
        {"topic":1,"prompt":"Which warehouse action is requested on risk_score?","choices":["Allow bi_reader to query it","Give risk ownership","Give every user write access","Grant access to risk_inputs"],"why":"The select mapping applies to the score relation and named grantee only."},
        {"topic":1,"prompt":"Which checks distinguish warehouse authorization from dbt project access?","choices":["Inspect the running warehouse role","Check the consumer's dbt group","Check seed row counts","Compare snapshot hours"],"why":"Warehouse roles govern SQL access. Project groups govern references to private models.","correct":[0,1]},
        {"topic":2,"prompt":"An external dbt project needs the risk data with minimal exposure. What interface should it consume through a configured project dependency?","choices":["The public score model","The private inputs directly","A copy of profiles.yml","A hardcoded development table"],"why":"The published score is the intended stable interface and protects implementation details."}
      ]
    },
    {
      lang: "YAML",
      code: "unit_tests:\n  - name: check_discount\n    model: discounts\n    given:\n      - input: ref('orders')\n        rows: [{id: 1, total: 99}, {id: 2, total: 100}]\n    expect:\n      rows: [{id: 1, tier: regular}, {id: 2, tier: gold}]\n# SQL uses CASE WHEN total > 100 THEN 'gold' ELSE 'regular' END",
      items: [
        {"topic":4,"prompt":"Which fixture exposes the implementation defect?","choices":["ID 2","ID 1","Both","Neither"],"why":"Exactly 100 should qualify according to the expectation but fails the strict inequality."},
        {"topic":2,"prompt":"Which change implements the intended inclusive threshold?","choices":["total >= 100","total > 101","total < 100","total = 99"],"why":"The gold tier starts at 100 and continues above it."},
        {"topic":4,"prompt":"Which extra value detects a mistaken fix that uses total = 100 only?","choices":["101","99","100","0"],"why":"A value above the boundary must also qualify and differentiates equality from a range."},
        {"topic":4,"prompt":"Which command scopes execution to unit tests on discounts?","choices":["dbt test -s discounts,test_type:unit","dbt run -s discounts","dbt seed -s orders","dbt source freshness"],"why":"The intersection restricts the model's selected tests to the unit category."},
        {"topic":3,"prompt":"If this unit test fails during build, when is the defect caught?","choices":["Before materializing discounts","Only after publishing discounts","During source ingestion","Only when docs are served"],"why":"Build evaluates unit tests before writing the model under test."}
      ]
    },
    {
      lang: "CLI",
      code: "# Saved run_results.json\n# stg_a success, stg_b error, fct skipped, independent success\n# Both staging models feed fct.\ndbt build -s result:error+ --state last_run",
      items: [
        {"topic":6,"prompt":"Which models does the recovery selector target?","choices":["stg_b and fct","stg_a and stg_b","fct only","All four"],"why":"It starts at the errored model and expands to descendants."},
        {"topic":6,"prompt":"Which saved selector identifies only fct among these statuses?","choices":["result:skipped","result:fail","result:error","state:new"],"why":"Fct never executed because a dependency failed."},
        {"topic":2,"prompt":"The error says a column was removed from stg_b's source. Which action precedes retry?","choices":["Repair the mapping and validate rendered SQL","Delete fct","Clear all tests","Rename the artifact"],"why":"Retrying an unchanged invalid query repeats the same failure."},
        {"topic":6,"prompt":"What could make dbt retry resume the wrong invocation?","choices":["Running another command that replaces the latest results","Reading the log file","Opening the project in an editor","Viewing warehouse history"],"why":"Retry uses saved execution context. Preserve it until the failed run has been addressed."},
        {"topic":6,"prompt":"Which artifact is missing if last_run contains only a manifest and result selection fails?","choices":["run_results.json","catalog.json","packages.yml","selectors.yml"],"why":"The manifest describes nodes rather than execution outcomes."}
      ]
    },
    {
      lang: "Jinja",
      code: "{% macro cents_to_eur(col, digits=2) %}\n  round({{ col }} / 100.0, {{ digits }})\n{% endmacro %}\n-- In a model\nselect {{ cents_to_eur('paid_cents') }} as paid,\n       {{ cents_to_eur('fee_cents', 1) }} as fee\nfrom {{ ref('payments') }}",
      items: [
        {"topic":0,"prompt":"What paid value is expected from 1234 cents?","choices":["12.34","1234","123.4","12.3"],"why":"The macro divides by 100 and applies two decimal places by default."},
        {"topic":0,"prompt":"What fee comes from 178 cents with ordinary decimal rounding?","choices":["1.8","1.78","17.8","2.0"],"why":"The explicit precision rounds 1.78 to one decimal place."},
        {"topic":2,"prompt":"Which compiled fragment should represent the fee expression?","choices":["round(fee_cents / 100.0, 1)","round('fee_cents', 2)","fee_cents * 100","round(col, digits)"],"why":"The macro substitutes column text and the supplied precision before execution."},
        {"topic":0,"prompt":"How should a second project use the same conversion implementation?","choices":["Publish it in a shared dbt package","Copy the compiled query into each target","Store it in a seed as text","Add a warehouse grant only"],"why":"A versioned package lets projects depend on shared macro code."},
        {"topic":6,"prompt":"Which state criterion can find existing callers after editing this macro only?","choices":["state:modified.macros","result:warn","state:new","source_status:fresher"],"why":"The macro dependency changes while callers can retain identical raw SQL."}
      ]
    },
    {
      lang: "SQL",
      code: "-- A history table uses half-open validity intervals.\n-- customer 8: Silver [Jan 1, Jan 9), Gold [Jan 9, Jan 15), Plus [Jan 15, NULL)\nselect * from {{ ref('orders') }} o\njoin {{ ref('tier_history') }} h on o.customer_id = h.customer_id\nand o.placed_at >= h.dbt_valid_from\nand o.placed_at < h.dbt_valid_to",
      items: [
        {"topic":7,"prompt":"Which tier is matched at exactly Jan 9 midnight?","choices":["Gold","Silver","Both","Neither"],"why":"The Silver interval excludes the boundary while Gold includes its start."},
        {"topic":2,"prompt":"Why does an order placed Jan 16 disappear?","choices":["The comparison to null is unknown","The order precedes Silver","Two tiers match","NULL means Jan 15"],"why":"The open-ended current interval needs an explicit null condition or a sentinel."},
        {"topic":7,"prompt":"Which condition should replace the final comparison?","choices":["AND (o.placed_at < h.dbt_valid_to OR h.dbt_valid_to IS NULL)","AND o.placed_at = h.dbt_valid_to","AND h.dbt_valid_to IS NOT NULL","AND o.placed_at > h.dbt_valid_to"],"why":"Preserve the exclusive upper bound for closed intervals and accept open ones."},
        {"topic":4,"prompt":"Which boundary fixtures expose both double counting and loss of current history?","choices":["Exactly Jan 9 midnight","Jan 16 at noon","Jan 5 at noon","Jan 12 at noon"],"why":"A transition instant detects inclusive ends and a later order exercises the current interval.","correct":[0,1]},
        {"topic":4,"prompt":"Which assertion detects overlapping histories that duplicate matched orders with originally unique IDs?","choices":["unique order_id on the joined result","not_null customer_id only","unique tier name","An age threshold"],"why":"Overlapping validity windows can match one order twice and break the original order grain."}
      ]
    },
    {
      lang: "Jinja",
      code: "{% set lookup = run_query('select max(batch_id) from batches') %}\n{% set latest = lookup.columns[0].values()[0] %}\nselect * from {{ ref('events') }} where batch_id = {{ latest }}\n-- Parse error while accessing columns on None",
      items: [
        {"topic":2,"prompt":"Which statement tries to read an unavailable result?","choices":["The assignment to latest","The ref call","The SQL select star","The batch_id comparison"],"why":"The parse phase cannot supply the live result object for column access."},
        {"topic":2,"prompt":"Which edits permit a safe parse while retaining runtime lookup?","choices":["Guard result access with if execute","Set a fallback value during parsing","Delete the events edge","Change the model to a seed"],"why":"Separate database-dependent work from parse-time rendering and keep the variable defined.","correct":[0,1]},
        {"topic":5,"prompt":"The batches table is externally loaded. What change records its lineage?","choices":["Build the lookup SQL using source('app','batches')","Change MAX to MIN","Move the SQL to a comment","Add an alias only"],"why":"An explicit declared source call exposes the previously hardcoded dependency."},
        {"topic":2,"prompt":"The maximum batch ID is null on an empty input. What should the implementation define?","choices":["A deliberate empty-batch behavior","A new group owner","An automatic grant","A second package lock"],"why":"Even a valid query can return a null aggregate. Rendering it blindly may produce invalid SQL."},
        {"topic":0,"prompt":"Which design avoids a separate metadata round trip in Jinja?","choices":["Use a scalar SQL subquery for max(batch_id)","Call run_query twice","Increase thread count","Cache the value in a docs block"],"why":"The warehouse can evaluate the maximum in the model query itself."}
      ]
    },
    {
      lang: "YAML",
      code: "# selectors.yml\nselectors:\n  - name: critical\n    definition:\n      intersection:\n        - method: tag\n          value: hourly\n        - method: path\n          value: models/core\n# core/a hourly, core/b weekly, staging/c hourly",
      items: [
        {"topic":3,"prompt":"Which model matches the critical definition?","choices":["a only","a and b","a and c","All three"],"why":"Only a is both hourly and under the required path."},
        {"topic":3,"prompt":"What would replacing intersection with union select?","choices":["a, b and c","a only","b only","c only"],"why":"A union includes matches from either component."},
        {"topic":3,"prompt":"How should a job preview this named definition?","choices":["dbt ls --selector critical","dbt run -s tag:critical","dbt seed --target critical","dbt test -s path:critical"],"why":"The named definition is loaded by the selector flag and listed without building."},
        {"topic":3,"prompt":"Which CLI expression mirrors the original definition?","choices":["tag:hourly,path:models/core","tag:hourly path:models/core","tag:hourly+","+path:models/core"],"why":"The comma implements intersection between tag and path sets."},
        {"topic":6,"prompt":"A scheduled run must rebuild only changed hourly core models. Which additional intersection criterion fits with a baseline?","choices":["state:modified","result:success","state:old","source_status:fresher"],"why":"State comparison narrows the existing selection to changed definitions."}
      ]
    },
    {
      lang: "SQL",
      code: "-- Prices (sku, valid_date, price) = (A,1,10),(A,3,14)\n-- Sales (sku, sale_date, qty) = (A,2,2),(A,4,1)\nselect sum(s.qty * p.price) as revenue\nfrom {{ ref('sales') }} s join {{ ref('prices') }} p\non s.sku = p.sku and p.valid_date <= s.sale_date",
      items: [
        {"topic":2,"prompt":"What revenue does the written query compute?","choices":["44","34","30","48"],"why":"Day 2 contributes 20. Day 4 matches both prices and contributes 10 plus 14."},
        {"topic":0,"prompt":"What revenue should the latest effective price rule produce?","choices":["34","44","28","24"],"why":"Two units use 10 and one uses 14. Only one effective price belongs to each sale."},
        {"topic":0,"prompt":"How can you retain the single most recent eligible price for each sale with a unique sale_id?","choices":["Rank eligible matches per sale_id by valid_date descending and take one","Rank all sales together","Sum distinct unit prices","Use the latest price across all time"],"why":"Per-sale ranking respects both identity and the time condition without looking ahead."},
        {"topic":4,"prompt":"Which check prevents ambiguous price matches on the same effective date?","choices":["Unique combination of sku and valid_date","Unique sku alone","Unique price alone","Not-null quantity only"],"why":"The price history permits many dates per SKU but requires one rate per effective date."},
        {"topic":4,"prompt":"Which additional cases expose a gap in price coverage and probe inclusive boundaries?","choices":["A sale before the first price","A sale exactly on the new price date","A sale midway between two prices","A repeat of day 4"],"why":"An early sale has no eligible rate. A boundary sale must take the newly effective rate.","correct":[0,1]}
      ]
    }
  ]
];
