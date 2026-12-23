const dbtTopics = [
  [
    "Building models",
    "https://docs.getdbt.com/docs/build/models"
  ],
  [
    "Governance",
    "https://docs.getdbt.com/docs/mesh/govern/model-contracts"
  ],
  [
    "Debugging",
    "https://docs.getdbt.com/guides/debug-errors"
  ],
  [
    "Pipelines",
    "https://docs.getdbt.com/reference/commands/build"
  ],
  [
    "Testing",
    "https://docs.getdbt.com/docs/build/data-tests"
  ],
  [
    "External dependencies",
    "https://docs.getdbt.com/docs/build/sources"
  ],
  [
    "State and recovery",
    "https://docs.getdbt.com/reference/node-selection/methods"
  ]
];
const dbtBank = [
  {
    "topic": 0,
    "prompt": "The payments table is loaded by a vendor. Which expression records a dependency on its declared raw table?",
    "choices": [
      "{{ source('billing', 'payments') }}",
      "{{ ref('billing.payments') }}",
      "{{ this }}",
      "{{ var('payments') }}"
    ],
    "why": "source resolves a declared external relation. ref resolves a dbt resource and this names the current relation."
  },
  {
    "topic": 0,
    "prompt": "A mart reads a staging model. Which line keeps the dependency intact when the staging model changes its warehouse alias?",
    "choices": [
      "from {{ ref('stg_orders') }}",
      "from analytics.stg_orders",
      "from {{ source('analytics','stg_orders') }}",
      "from {{ this }}"
    ],
    "why": "ref uses the logical model name and resolves the configured relation for the active target."
  },
  {
    "topic": 0,
    "prompt": "A tiny transformation has one consumer and should leave no standalone database object. Which materialization fits?",
    "choices": [
      "ephemeral",
      "view",
      "table",
      "incremental"
    ],
    "why": "dbt inserts ephemeral SQL as a CTE into the consuming model. A view still creates a relation."
  },
  {
    "topic": 0,
    "prompt": "An expensive aggregation feeds 20 dashboards. A nightly refresh is sufficient and a full rebuild is cheap. What avoids recomputing it on every dashboard query?",
    "choices": [
      "A table rebuilt each night",
      "An ephemeral model",
      "A standard view",
      "A macro called in each dashboard"
    ],
    "why": "A table persists computed results. A view or inlined query evaluates underlying SQL when read."
  },
  {
    "topic": 0,
    "prompt": "An incremental target exists as a table. The model is incremental and a normal run is requested. What changes if you add --full-refresh with default settings?",
    "choices": [
      "is_incremental() becomes false",
      "Only new records are read",
      "The model is skipped",
      "The unique key becomes mandatory"
    ],
    "why": "The incremental predicate is false during a full rebuild. Both branches of templated SQL must compile."
  },
  {
    "topic": 0,
    "prompt": "An order can change status days later. The warehouse supports merge. Which design updates the right target row?",
    "choices": [
      "Use a stable order_id unique_key and filter on updated_at with a lookback",
      "Append by created_at only",
      "Use status as the unique_key",
      "Use a new random key each run"
    ],
    "why": "A stable key identifies the row. A lookback catches late changes within that window. Deduplicate incoming rows before merging."
  },
  {
    "topic": 0,
    "prompt": "In an incremental model, which expression refers to the current target relation for a watermark query?",
    "choices": [
      "{{ this }}",
      "{{ target.name }}",
      "{{ ref('this') }}",
      "{{ model.name }}"
    ],
    "why": "this represents the current relation. Use it inside an incremental guard so the first build works."
  },
  {
    "topic": 0,
    "prompt": "A teammate added a macro package to packages.yml. Which command installs it?",
    "choices": [
      "dbt deps",
      "dbt seed",
      "dbt parse",
      "dbt debug"
    ],
    "why": "deps resolves and installs packages. Parsing alone cannot supply missing code."
  },
  {
    "topic": 0,
    "prompt": "You want to inspect a few result rows for a model without materializing it. Which command previews its query?",
    "choices": [
      "dbt show --select orders",
      "dbt run --select orders",
      "dbt ls --select orders",
      "dbt docs generate"
    ],
    "why": "show executes a preview query against available dependencies. ls lists resources."
  },
  {
    "topic": 0,
    "prompt": "Which command loads a small version-controlled CSV lookup into the warehouse?",
    "choices": [
      "dbt seed",
      "dbt snapshot",
      "dbt run-operation",
      "dbt source freshness"
    ],
    "why": "Seeds load static CSV files. Use an ingestion process for large changing feeds."
  },
  {
    "topic": 0,
    "prompt": "Several models repeat the same SQL expression for converting cents to euros. What allows an argument and emits reusable SQL?",
    "choices": [
      "A Jinja macro",
      "An exposure",
      "A selector",
      "A source definition"
    ],
    "why": "A macro can take a column expression and render SQL in many models. A model is preferable for a shared dataset."
  },
  {
    "topic": 0,
    "prompt": "A reliable updated_at field changes on every edit. Which snapshot strategy uses it to detect changes?",
    "choices": [
      "timestamp",
      "check with no check_cols",
      "append",
      "merge"
    ],
    "why": "The timestamp strategy uses updated_at and a stable unique_key to create historical versions."
  },
  {
    "topic": 0,
    "prompt": "What must a dbt Python model return on a supported adapter?",
    "choices": [
      "A supported dataframe",
      "A SQL string",
      "A YAML dictionary",
      "A list of model names"
    ],
    "why": "The model function receives dbt and a session and returns a dataframe for materialization."
  },
  {
    "topic": 0,
    "prompt": "You need a schema-only dry run of a model using ref and source inputs. Which flag limits those inputs to zero rows?",
    "choices": [
      "--empty",
      "--defer",
      "--fail-fast",
      "--full-refresh"
    ],
    "why": "--empty still executes model SQL against the warehouse. It cannot prove the correctness of data values."
  },
  {
    "topic": 0,
    "prompt": "A large event model needs independently processed time windows. Which strategy is designed around batches defined by event time?",
    "choices": [
      "microbatch",
      "append without a filter",
      "ephemeral",
      "snapshot check"
    ],
    "why": "Microbatch splits work into time windows using event_time and batch_size on supported adapters."
  },
  {
    "topic": 0,
    "prompt": "What selects a model and all upstream ancestors in a build?",
    "choices": [
      "dbt build --select +orders",
      "dbt build --select orders+",
      "dbt build --select orders",
      "dbt build --exclude +orders"
    ],
    "why": "A leading plus traverses upstream. A trailing plus traverses downstream."
  },
  {
    "topic": 1,
    "prompt": "A published orders model must fail when an expected amount column disappears. What checks the declared column shape at build time?",
    "choices": [
      "An enforced model contract with declared columns and types",
      "A source freshness check",
      "A description on the model",
      "An exposure"
    ],
    "why": "An enforced contract verifies returned names and data types. Documentation alone does not enforce them."
  },
  {
    "topic": 1,
    "prompt": "A downstream team needs time to adopt a breaking column rename. How can both interfaces coexist?",
    "choices": [
      "Publish version 2 and retain version 1 during migration",
      "Change the alias of version 1 immediately",
      "Make the model ephemeral",
      "Remove all model tests"
    ],
    "why": "Versioned models let consumers migrate explicitly while the old interface still exists."
  },
  {
    "topic": 1,
    "prompt": "Which call pins a consumer to version 1 of a versioned customers model?",
    "choices": [
      "{{ ref('customers', v=1) }}",
      "{{ source('customers', 'v1') }}",
      "{{ ref('customers', latest=true) }}",
      "{{ this.version(1) }}"
    ],
    "why": "A version argument pins the dependency. An unversioned ref resolves to the configured latest version."
  },
  {
    "topic": 1,
    "prompt": "A model must only be referenced by other models in the same dbt group. What access setting expresses that rule?",
    "choices": [
      "private",
      "protected",
      "public",
      "read_only"
    ],
    "why": "Private limits references to the same group. Protected allows references within the project."
  },
  {
    "topic": 1,
    "prompt": "A BI role needs SELECT on a table after materialization. Which configuration addresses warehouse privileges?",
    "choices": [
      "grants",
      "access",
      "group",
      "latest_version"
    ],
    "why": "grants manages warehouse permissions on supported adapters. Model access governs dbt references."
  },
  {
    "topic": 1,
    "prompt": "A model has a declared primary key on a platform that does not enforce it. How should the team continuously detect duplicates and nulls?",
    "choices": [
      "Add unique and not_null data tests",
      "Rely solely on the declared key",
      "Add an exposure",
      "Rename the key to id"
    ],
    "why": "Constraint enforcement varies by platform. Separate tests check the actual data."
  },
  {
    "topic": 1,
    "prompt": "A model has materialization settings in dbt_project.yml and its SQL config block. Which normally wins for this scalar setting?",
    "choices": [
      "The in-model config block",
      "The project root setting",
      "The first setting alphabetically",
      "The schema name"
    ],
    "why": "More specific in-model configuration overrides a broader project default for materialized."
  },
  {
    "topic": 2,
    "prompt": "A run reports that a referenced node named stg_oders was not found. What should you check first?",
    "choices": [
      "The logical model name and whether it is enabled",
      "Warehouse compute size",
      "The snapshot timestamp",
      "Test severity"
    ],
    "why": "The graph cannot resolve the reference. Confirm spelling and enabled status before debugging database SQL."
  },
  {
    "topic": 2,
    "prompt": "A Jinja loop emits an extra comma. Where can you inspect the rendered model query after compilation?",
    "choices": [
      "target/compiled",
      "packages.yml",
      "profiles.yml",
      "logs/schema.yml"
    ],
    "why": "The compiled directory contains rendered SQL. Compare the generated select list with the template."
  },
  {
    "topic": 2,
    "prompt": "The warehouse reports an unknown column even though dbt parsed successfully. What is the next useful check?",
    "choices": [
      "Compare rendered SQL with the upstream relation schema",
      "Change the project name",
      "Delete all tests",
      "Replace ref with a fixed schema everywhere"
    ],
    "why": "Parsing validates project structure. The warehouse resolves actual columns when processing SQL."
  },
  {
    "topic": 2,
    "prompt": "A properties file fails to parse after a nested tests list was edited. What is the first low-cost check?",
    "choices": [
      "Check YAML indentation and list markers, then run dbt parse",
      "Increase threads",
      "Rebuild the largest table",
      "Change the incremental strategy"
    ],
    "why": "A malformed YAML document can block graph construction before any model runs."
  },
  {
    "topic": 2,
    "prompt": "A new laptop cannot reach the configured warehouse. Which command checks the profile and connection?",
    "choices": [
      "dbt debug",
      "dbt docs serve",
      "dbt seed",
      "dbt retry"
    ],
    "why": "debug checks project and connection settings. A successful connection alone does not validate model logic."
  },
  {
    "topic": 2,
    "prompt": "Which command renders a selected SQL model without materializing its target?",
    "choices": [
      "dbt compile --select fct_sales",
      "dbt run --select fct_sales",
      "dbt build --select fct_sales",
      "dbt snapshot"
    ],
    "why": "compile renders SQL. Some macros can still issue metadata queries, so compilation may need a connection."
  },
  {
    "topic": 2,
    "prompt": "A macro uses run_query and reads the returned rows while dbt is parsing. What should guard result access?",
    "choices": [
      "{% if execute %}",
      "{% if target %}",
      "{% if this %}",
      "{% if flags.FULL_REFRESH %}"
    ],
    "why": "During parsing execute is false. Guard database-dependent result handling while keeping dependencies discoverable."
  },
  {
    "topic": 2,
    "prompt": "A model references itself by ref to read the last load timestamp. Why does compilation fail?",
    "choices": [
      "It creates a dependency cycle. Read this inside an incremental guard.",
      "ref cannot be used in SQL",
      "Timestamp columns cannot be referenced",
      "The model must be a seed"
    ],
    "why": "A graph node cannot depend on itself. this can name the existing target without creating a ref edge."
  },
  {
    "topic": 3,
    "prompt": "You need seeds, models, snapshots and their selected tests in dependency order. Which single command is designed for this?",
    "choices": [
      "dbt build",
      "dbt run",
      "dbt test",
      "dbt compile"
    ],
    "why": "build coordinates multiple resource types. run materializes models without running their data tests."
  },
  {
    "topic": 3,
    "prompt": "A blocking not_null test on staging orders fails in dbt build. What happens to a directly downstream selected mart that requires it?",
    "choices": [
      "It is skipped",
      "It always builds",
      "It becomes a view",
      "Its old table is deleted automatically"
    ],
    "why": "A failing upstream error-level test blocks dependent resources in the build. Inspect the first failure."
  },
  {
    "topic": 3,
    "prompt": "Only the orders model and its immediate children should be listed. Which selector works?",
    "choices": [
      "dbt ls --select orders+1",
      "dbt ls --select 1+orders",
      "dbt ls --select orders+",
      "dbt ls --select +orders+"
    ],
    "why": "The number after the trailing plus limits downstream traversal to one edge."
  },
  {
    "topic": 3,
    "prompt": "You want nodes that are both tagged hourly and inside models/marts. Which selector is an intersection?",
    "choices": [
      "tag:hourly,path:models/marts",
      "tag:hourly path:models/marts",
      "tag:hourly+",
      "+path:models/marts"
    ],
    "why": "A comma intersects selector sets. A space between criteria forms a union."
  },
  {
    "topic": 3,
    "prompt": "You want to stop a large build as soon as an error is detected. Which flag is designed for this?",
    "choices": [
      "--fail-fast",
      "--full-refresh",
      "--defer",
      "--empty"
    ],
    "why": "Fail fast stops after an error instead of continuing independent work where possible."
  },
  {
    "topic": 3,
    "prompt": "An incremental model needs a production-like starting table in an isolated CI schema. Which command can use a prior manifest and warehouse cloning when supported?",
    "choices": [
      "dbt clone",
      "dbt seed",
      "dbt ls",
      "dbt parse"
    ],
    "why": "clone creates relations in the target environment from state. Adapter support determines whether zero-copy cloning is possible."
  },
  {
    "topic": 3,
    "prompt": "Which command materializes selected SQL models without intentionally running attached data tests?",
    "choices": [
      "dbt run",
      "dbt test",
      "dbt parse",
      "dbt docs serve"
    ],
    "why": "run is model-oriented. Choose build when tests should gate downstream execution."
  },
  {
    "topic": 3,
    "prompt": "A nightly build is slow. Which artifact gives per-node execution times for that invocation?",
    "choices": [
      "run_results.json",
      "packages.yml",
      "catalog.json",
      "selectors.yml"
    ],
    "why": "Run results record execution outcomes and timings. Use these to identify costly nodes before changing concurrency."
  },
  {
    "topic": 4,
    "prompt": "A column must be a primary key in practice. Which pair of generic tests checks the two core properties?",
    "choices": [
      "unique and not_null",
      "accepted_values and relationships",
      "unique and relationships",
      "not_null and freshness"
    ],
    "why": "Uniqueness alone can miss nulls. A key must be both present and distinct."
  },
  {
    "topic": 4,
    "prompt": "Orders sometimes have a customer_id absent from customers. Which test checks this link?",
    "choices": [
      "relationships",
      "accepted_values",
      "unique",
      "not_null"
    ],
    "why": "A relationships test detects non-null child keys absent from the parent relation. Add not_null if missing keys are also invalid."
  },
  {
    "topic": 4,
    "prompt": "A singular test selects orders where paid_amount is negative. It returns two rows. What happens with default thresholds?",
    "choices": [
      "The test fails",
      "The test passes because it returned data",
      "dbt deletes two orders",
      "dbt rewrites the model"
    ],
    "why": "Data tests query for violations. Returning rows signals failures under default settings."
  },
  {
    "topic": 4,
    "prompt": "Before deploying a CASE expression, you want to check boundary inputs with fixed expected rows. Which approach fits?",
    "choices": [
      "A unit test with given inputs and expected output",
      "A source freshness check",
      "A schema description",
      "An exposure"
    ],
    "why": "Unit tests exercise transformation logic with fixtures. Data tests check existing records."
  },
  {
    "topic": 4,
    "prompt": "A status must be one of open, paid or cancelled. Which generic test checks the allowed set?",
    "choices": [
      "accepted_values",
      "relationships",
      "unique",
      "not_null"
    ],
    "why": "accepted_values checks membership. Add not_null separately if a null status is invalid."
  },
  {
    "topic": 4,
    "prompt": "You want failed records persisted for investigation. Which test option does that?",
    "choices": [
      "store_failures",
      "severity",
      "enabled",
      "tags"
    ],
    "why": "store_failures persists failing rows in the configured audit location. Ensure appropriate access controls."
  },
  {
    "topic": 4,
    "prompt": "A noncritical check should normally warn without blocking the pipeline. Which test configuration fits?",
    "choices": [
      "severity set to warn",
      "severity set to error",
      "enabled set to false",
      "materialized set to view"
    ],
    "why": "Warning severity reports violations without an error under normal settings. Warning escalation flags can change this."
  },
  {
    "topic": 4,
    "prompt": "A reusable business rule should accept a model and a column name across many projects. What do you write?",
    "choices": [
      "A generic test block with arguments",
      "A singular test hard-coded to one model",
      "An exposure",
      "A seed"
    ],
    "why": "Generic tests are parameterized. Their SQL returns records that violate the rule."
  },
  {
    "topic": 4,
    "prompt": "A team wants to test only records from the last week without changing the model. What test configuration filters the input rows?",
    "choices": [
      "where",
      "limit",
      "warn_if",
      "store_failures"
    ],
    "why": "where restricts the rows examined. limit caps the returned failures and can change the failure count."
  },
  {
    "topic": 4,
    "prompt": "A unit test for an incremental model must exercise the update branch. Which macro should be overridden to return true?",
    "choices": [
      "is_incremental",
      "ref",
      "source",
      "config"
    ],
    "why": "Override is_incremental in the unit test and provide a this fixture if the model reads the previous target."
  },
  {
    "topic": 4,
    "prompt": "Which command runs existing data tests on the selected orders model without rebuilding it?",
    "choices": [
      "dbt test --select orders",
      "dbt run --select orders",
      "dbt seed --select orders",
      "dbt show --select orders"
    ],
    "why": "test evaluates checks against existing relations. Make sure required upstream objects are available."
  },
  {
    "topic": 5,
    "prompt": "A dashboard depends on two marts. How can it appear as a downstream business asset in lineage?",
    "choices": [
      "Define an exposure with depends_on and owner",
      "Create a duplicate model",
      "Add a column test",
      "Set the target schema"
    ],
    "why": "Exposures describe downstream uses and their owners. They do not execute the dashboard."
  },
  {
    "topic": 5,
    "prompt": "Which command measures the age of declared sources with freshness configured?",
    "choices": [
      "dbt source freshness",
      "dbt test",
      "dbt run",
      "dbt seed"
    ],
    "why": "Source freshness is a separate operation. Schedule it explicitly if stale inputs must block a later job."
  },
  {
    "topic": 5,
    "prompt": "A source was last loaded 14 hours ago. warn_after is 8 hours and error_after is 12 hours. What status should you expect?",
    "choices": [
      "Error",
      "Warning only",
      "Pass",
      "Skipped"
    ],
    "why": "The age exceeds the error threshold. Between the thresholds the result would be a warning."
  },
  {
    "topic": 5,
    "prompt": "A table is named purchase_events_v2 in the warehouse but should appear as orders in source calls. What maps the logical table name to the physical one?",
    "choices": [
      "identifier",
      "description",
      "tags",
      "tests"
    ],
    "why": "Set the table name to orders and identifier to purchase_events_v2. Consumers can continue using the logical name."
  },
  {
    "topic": 5,
    "prompt": "You need a measure of ingestion delay. Which timestamp is normally the best loaded_at_field?",
    "choices": [
      "The time the pipeline loaded each row",
      "The customer birth date",
      "An arbitrary order date from 2019",
      "The next expected delivery date"
    ],
    "why": "A load timestamp tracks arrival. Business timestamps can be old even when a batch arrived on time."
  },
  {
    "topic": 5,
    "prompt": "Which artifact records the results of a dbt source freshness invocation?",
    "choices": [
      "sources.json",
      "manifest.yml",
      "catalog.yml",
      "profiles.json"
    ],
    "why": "sources.json contains source freshness results. Preserve it when comparing freshness across invocations."
  },
  {
    "topic": 6,
    "prompt": "What prior artifact does state:modified use to compare project definitions?",
    "choices": [
      "manifest.json",
      "catalog.json",
      "profiles.yml",
      "logs/dbt.log"
    ],
    "why": "The manifest describes parsed resources and dependencies. Keep a separate baseline from the current target directory."
  },
  {
    "topic": 6,
    "prompt": "CI should build modified models and everything downstream. Which command matches this goal?",
    "choices": [
      "dbt build --select state:modified+ --state prod",
      "dbt build --select +state:modified --state prod",
      "dbt build --select state:new --state prod",
      "dbt build --select state:unmodified --state prod"
    ],
    "why": "A trailing plus selects descendants. The prod folder must contain the comparison manifest."
  },
  {
    "topic": 6,
    "prompt": "A CI schema lacks unselected parents. How can dbt resolve eligible refs against a production manifest?",
    "choices": [
      "Add --defer --state prod",
      "Add --fail-fast",
      "Run dbt clean only",
      "Use --empty"
    ],
    "why": "Deferral can resolve unselected missing relations from state. Selection determines which nodes run."
  },
  {
    "topic": 6,
    "prompt": "Why should the prior manifest live outside the current target directory?",
    "choices": [
      "Parsing can overwrite the baseline before comparison",
      "A manifest must be public",
      "dbt never reads local files",
      "State comparison requires a seed"
    ],
    "why": "Using a separate immutable baseline keeps the previous state available while dbt writes new artifacts."
  },
  {
    "topic": 6,
    "prompt": "A build failed halfway through and the transient connection issue is fixed. Which command resumes eligible failed and skipped work from the previous invocation?",
    "choices": [
      "dbt retry",
      "dbt clean",
      "dbt deps",
      "dbt docs serve"
    ],
    "why": "retry uses the previous run results. Preserve the artifacts and avoid an intervening invocation that replaces them."
  },
  {
    "topic": 6,
    "prompt": "Which selector identifies resources absent from the previous manifest?",
    "choices": [
      "state:new",
      "state:old",
      "result:error",
      "source:active"
    ],
    "why": "state:new compares resource identity against the previous manifest. It does not detect newly inserted business rows."
  },
  {
    "topic": 6,
    "prompt": "A selected incremental model is unchanged in Git but the warehouse received 500 new rows. Will state:modified alone detect the new data?",
    "choices": [
      "No, it compares project definitions",
      "Yes, it counts warehouse rows",
      "Yes, it inspects each primary key",
      "Only when threads equals one"
    ],
    "why": "Project state describes code and configuration. Use scheduling or freshness-aware selection for changed inputs."
  },
  {
    "topic": 6,
    "prompt": "A development parent exists locally but you want eligible unselected refs to prefer the state version when deferring. Which option helps?",
    "choices": [
      "--favor-state",
      "--full-refresh",
      "--warn-error",
      "--no-partial-parse"
    ],
    "why": "With deferral enabled, favor-state prefers state relations for unselected resources even when a local relation exists."
  },
  {
    "topic": 6,
    "prompt": "A prior run recorded model errors. Which selector can identify those errored nodes using saved run results?",
    "choices": [
      "result:error",
      "state:new",
      "tag:failed",
      "source:fresher"
    ],
    "why": "result selectors read outcomes from saved run_results.json. A modified definition is a different criterion."
  }
];

// Append only. Existing progress uses the question index as its stable ID.
// Choices are shuffled per session. A missing correct array means index 0.
dbtTopics.push(["Incremental models and snapshots","https://docs.getdbt.com/docs/build/incremental-models"]);
dbtBank.push(
  {"topic":0,"prompt":"A sales view joins 2 billion rows for every dashboard refresh. Which changes could move work out of dashboard queries?","choices":["Build a scheduled table","Persist an incremental aggregate","Wrap the join in a macro","Inline the join as an ephemeral model"],"correct":[0,1],"why":"Both persisted options compute results during builds. A macro or CTE still leaves the join in the dashboard query."},
  {"topic":0,"prompt":"A customer has three orders and two support tickets. Joining both directly to customers by customer_id produces how many rows for that customer?","choices":["6","5","3","2"],"why":"Each order matches both tickets. Aggregate each input to customer grain before joining to avoid multiplying revenue."},
  {"topic":0,"prompt":"Which layer is the natural home for casting raw text amounts and renaming vendor columns once?","choices":["Source-specific staging model","Dashboard exposure","Each reporting mart separately","Snapshot metadata"],"why":"Staging standardizes raw fields so downstream models share the same types and names."},
  {"topic":0,"prompt":"Finance and growth need identical complex refund joins at order grain. Where should they live?","choices":["A shared intermediate model","Separate copies in both marts","Two generic tests","A source definition"],"why":"An intermediate relation centralizes the join and makes its grain and consumers visible in lineage."},
  {"topic":0,"prompt":"Which model should hold the business definition of monthly recognized revenue for analysts?","choices":["A finance mart","A raw source declaration","A seed of order events","A freshness check"],"why":"Marts expose business-ready measures. Source declarations and freshness checks describe inputs."},
  {"topic":0,"prompt":"Two SQL models repeatedly use the same tax expression with different column names. Which abstraction avoids creating another relation?","choices":["Parameterized macro","Shared table","Snapshot","Seed"],"why":"A macro generates an expression for each supplied column. A shared table would require row keys and joins."},
  {"topic":0,"prompt":"What can happen when a large ephemeral model feeds eight marts?","choices":["Its SQL appears in multiple compiled queries","Consumers may repeat expensive work","dbt schedules a standalone table refresh","Analysts can query the ephemeral relation directly"],"correct":[0,1],"why":"Ephemeral logic is inlined into consumers. Persistence can reduce repeated computation if the work is expensive."},
  {"topic":0,"prompt":"A view must expose newly inserted source rows without rebuilding the dbt model. What makes this possible?","choices":["The warehouse evaluates the view when queried","dbt runs a job on each insert","A view caches all input rows permanently","The catalog refreshes on every read"],"why":"An ordinary view stores a query definition. Reading it evaluates the current underlying data."},
  {"topic":0,"prompt":"A table model uses select * from a source. The vendor adds a column after the last build. When can the table first expose it through dbt?","choices":["After rebuilding the table","Immediately on source change","After dbt parse","After regenerating docs"],"why":"A table stores the result of its last build. Regenerating metadata does not change its physical schema."},
  {"topic":0,"prompt":"An analyst runs dbt run on a new project with no materialization overrides. What is the default SQL model materialization?","choices":["view","table","incremental","ephemeral"],"why":"SQL models default to views unless configuration selects a different materialization."},
  {"topic":0,"prompt":"Which project key changes where dbt looks for model files?","choices":["model-paths","models-path","target-path","schema"],"why":"model-paths lists source directories. The schema config controls warehouse placement."},
  {"topic":0,"prompt":"In dbt_project.yml, what does +materialized under a folder configure?","choices":["The default materialization for resources in that scope","A folder literally named materialized","Selection of all descendants","A source freshness threshold"],"why":"The plus prefix distinguishes a config key from a path component. More specific settings can override it."},
  {"topic":0,"prompt":"Which two identifiers normally change the physical location of a model without renaming its SQL file?","choices":["schema","alias","description","tags"],"correct":[0,1],"why":"Schema controls the namespace and alias controls the relation identifier. Tags and descriptions are metadata."},
  {"topic":0,"prompt":"With default schema generation, target schema dev_lee and custom schema finance, what schema is used?","choices":["dev_lee_finance","finance","dev_lee","finance_dev_lee"],"why":"The default macro appends the custom schema to the target schema to isolate developers."},
  {"topic":0,"prompt":"A tiny currency mapping is reviewed in Git and changes quarterly. How should a model consume the CSV after dbt seed?","choices":["ref('currency_map')","source('seeds','currency_map')","var('currency_map')","this.currency_map"],"why":"A seed is a graph resource referenced by file stem through ref. It is not an external source."},
  {"topic":0,"prompt":"A ZIP code seed loses leading zeros. What should you configure before reloading it?","choices":["column_types with a string type","quote_columns only","An accepted_values test","A numeric unique_key"],"why":"Inference can turn 00123 into 123. A string column preserves the original representation on reload."},
  {"topic":0,"prompt":"Which operation ensures an existing seed table is recreated after a column type change?","choices":["dbt seed --full-refresh","dbt run --full-refresh","dbt deps","dbt snapshot"],"why":"A normal seed reload can reuse the existing schema. Full refresh recreates the seed relation."},
  {"topic":0,"prompt":"Which files normally belong in Git for reproducible registry package installs?","choices":["packages.yml","package-lock.yml","The entire dbt_packages directory","target/run_results.json"],"correct":[0,1],"why":"The dependency declaration and resolved lock file describe the install. Downloaded packages and execution results are generated."},
  {"topic":0,"prompt":"How do you intentionally refresh locked package resolutions within allowed ranges?","choices":["dbt deps --upgrade","dbt clean alone","dbt compile --full-refresh","dbt seed --refresh"],"why":"The upgrade flag requests fresh compatible resolutions. Cleaning installed files alone can reinstall the same locked versions."},
  {"topic":0,"prompt":"Which call loads an upstream dbt model inside a Python model?","choices":["dbt.ref(\"orders\")","session.source(\"orders\")","{{ ref(\"orders\") }}","dbt.this(\"orders\")"],"why":"Python uses the dbt object to declare dependencies. SQL Jinja syntax is not rendered inside Python models."},
  {"topic":0,"prompt":"Which materializations are available for Python models on supporting adapters?","choices":["table","incremental","view","ephemeral"],"correct":[0,1],"why":"Python models persist dataframe results. Ordinary views and ephemeral SQL expansion are unsupported."},
  {"topic":0,"prompt":"A Python model defines def model(dbt, session). What is session for?","choices":["Interacting with the execution platform","Reading the CLI password","Declaring model versions","Storing test results"],"why":"The adapter provides a platform session for dataframe and warehouse operations."},
  {"topic":0,"prompt":"A Python model needs an external table defined in YAML. Which expression establishes the edge?","choices":["dbt.source(\"app\", \"users\")","dbt.ref(\"app.users\")","dbt.config(\"users\")","session.table(\"app.users\") only"],"why":"dbt.source resolves the declared source and records lineage. A raw session call bypasses dbt dependency tracking."},
  {"topic":0,"prompt":"A SQL model must use a CLI variable region with fallback EU. Which expression supplies the fallback?","choices":["var('region','EU')","var('EU','region')","target.region","ref('region','EU')"],"why":"The second argument is used when the variable is missing. The first is the lookup key."},
  {"topic":0,"prompt":"What does {{ target.name }} normally identify?","choices":["Active output target such as dev","Current model name","Schema of the first source","Package namespace"],"why":"The target context exposes connection settings. The target label and schema can differ."},
  {"topic":0,"prompt":"A macro should produce a native list for another macro to iterate over. What preserves its type?","choices":["return(my_list)","log(my_list)","ref(my_list)","print(my_list)"],"why":"dbt return preserves native values. Logging displays information without supplying the list to the caller."},
  {"topic":0,"prompt":"Which two Jinja constructs can generate a comma-separated select list with no trailing comma?","choices":["A for loop over column names","A condition using loop.last","A source freshness block","A snapshot check strategy"],"correct":[0,1],"why":"Loop iteration generates fields and loop.last suppresses the final separator. Both operate at render time."},
  {"topic":0,"prompt":"You need a macro that selects warehouse-specific implementations. Which mechanism is designed for this?","choices":["adapter.dispatch","target.threads","ref versioning","persist_docs"],"why":"Dispatch searches for an adapter-specific macro implementation and can fall back to a default."},
  {"topic":0,"prompt":"Which command invokes a named maintenance macro from the CLI?","choices":["dbt run-operation vacuum_tables","dbt run --select vacuum_tables","dbt build --macro vacuum_tables","dbt parse vacuum_tables"],"why":"run-operation invokes a macro directly. Model selection expects graph resources."},
  {"topic":0,"prompt":"A hook must run once after the whole invocation instead of once per model. Which configuration fits?","choices":["on-run-end","post-hook on every model","pre-hook","on-schema-change"],"why":"Project run hooks run at the invocation boundary. Model hooks repeat per resource."},
  {"topic":1,"prompt":"A model without access configuration has which default access level?","choices":["protected","private","public","unrestricted"],"why":"Protected models are available to other groups in the same project. Cross-project consumers need public interfaces."},
  {"topic":1,"prompt":"Which models may another group in the same project reference under ordinary access rules?","choices":["A protected model","A public model","Another group's private model","A disabled model"],"correct":[0,1],"why":"Protected access crosses group boundaries within the project. Private access stays inside the group and disabled nodes cannot resolve."},
  {"topic":1,"prompt":"A private model and its consumer belong to different groups. Both run as the same warehouse user. Why does compilation fail?","choices":["dbt checks group access during dependency resolution","Warehouse grants must be refreshed","The consumer lacks a unique key","The model needs an index"],"why":"dbt ref access is enforced separately from warehouse privileges. Sharing a connection does not bypass it."},
  {"topic":1,"prompt":"Which property binds a model to a named ownership boundary?","choices":["group","owner_email on the SQL file","database","alias"],"why":"A model's group config points to a group defined in YAML. Its owner is maintained centrally."},
  {"topic":1,"prompt":"Which group property identifies the accountable person or team?","choices":["owner","access","contract","identifier"],"why":"The group owner records responsibility. Access controls which resources can reference a model."},
  {"topic":1,"prompt":"A public model returns permission denied in a BI tool. What should you inspect?","choices":["Warehouse role privileges","Model version number","Project tags","DAG selection depth"],"why":"Public access permits dbt references. BI queries still need warehouse privileges on the relation and its namespace."},
  {"topic":1,"prompt":"Which changes could break downstream queries that select customer_id as an integer?","choices":["Rename customer_id","Change customer_id to a nonnumeric string","Edit the description","Add a documentation link"],"correct":[0,1],"why":"Consumers depend on both column names and compatible types. Documentation edits leave the query interface intact."},
  {"topic":1,"prompt":"A contract declares id and amount. The SQL returns id, amount and debug. What happens when enforced on a supported table?","choices":["The contract fails","dbt silently discards debug","dbt adds debug to YAML","The model always passes"],"why":"An enforced contract requires the returned column set to match the declared interface, including unexpected columns."},
  {"topic":1,"prompt":"A contracted model returns the right columns in a different order. Types and names match. What does dbt use for table column order?","choices":["The contract declaration","Alphabetical order","The source table order","The order of tests"],"why":"Contract checks match by name and type. Generated DDL uses the declared column order."},
  {"topic":1,"prompt":"What must a contracted SQL table describe for every output field?","choices":["Column name","Data type","A uniqueness test","A business owner per column"],"correct":[0,1],"why":"The preflight check compares names and types. Tests and ownership are separate concerns."},
  {"topic":1,"prompt":"An enforced contract passes but duplicate payments still appear. Why?","choices":["Matching names and types does not ensure unique values","Contracts disable all tests","Contracts deduplicate only nulls","dbt automatically groups duplicates"],"why":"A schema can match while data violates business rules. Add a uniqueness check for the payment grain."},
  {"topic":1,"prompt":"A warehouse accepts primary key declarations without enforcing them. How can CI detect duplicates?","choices":["Run a unique data test","Add a second informational key","Set access to public","Change column order"],"why":"A data test queries stored rows. Informational constraints alone do not reject invalid inserts."},
  {"topic":1,"prompt":"Which model materialization has no standalone relation for an enforced SQL contract?","choices":["ephemeral","table","incremental with fail on schema change","view on a supported adapter"],"why":"An ephemeral model becomes a CTE inside a consumer, so dbt cannot enforce a standalone relation contract."},
  {"topic":1,"prompt":"How should you handle an incompatible type after a contract failure?","choices":["Cast explicitly to the declared type if semantically valid","Disable source freshness","Change the group owner","Rebuild the documentation site"],"why":"An explicit cast aligns the SQL output with the interface. Check that the conversion preserves meaning."},
  {"topic":1,"prompt":"What does latest_version: 2 mean for an unpinned ref to a versioned model?","choices":["Resolve to version 2","Use the oldest version","Union all versions","Prefer version 1 until removed"],"why":"The latest version is the default target of unpinned references, even while older versions remain available."},
  {"topic":1,"prompt":"A team publishes v3 for testing but wants unpinned consumers to stay on v2. How?","choices":["Keep latest_version at 2","Set latest_version to 3","Remove v2","Set v3 alias to v2"],"why":"Explicitly naming the current default lets early adopters pin v3 without moving the other consumers."},
  {"topic":1,"prompt":"Before retiring a model version, which actions reduce migration risk?","choices":["Find pinned downstream refs","Notify owners of the deprecation date","Drop the old table immediately","Rename both versions to the same alias"],"correct":[0,1],"why":"Pinned consumers can remain on the old interface. A migration window gives their owners time to update and verify results."},
  {"topic":1,"prompt":"Which property communicates when an old version should stop being used?","choices":["deprecation_date","valid_to","loaded_at_field","updated_at"],"why":"A version's deprecation date signals retirement. Snapshot timestamps describe row history instead."},
  {"topic":1,"prompt":"A version lives in custom file orders_legacy.sql. Which version property links it to that file stem?","choices":["defined_in","identifier","access","attach"],"why":"defined_in overrides the conventional versioned filename. A warehouse alias would only change the built relation name."},
  {"topic":1,"prompt":"Two model versions must coexist in one schema. Why should their physical identifiers differ?","choices":["They must build distinct relations","They need different source names","They cannot share column names","They require separate projects"],"why":"Identical database, schema and identifier would collide. Separate relation names let both versions serve consumers."},
  {"topic":1,"prompt":"Which config grants a reporting role read access on a supporting adapter?","choices":["grants: {select: [reporting]}","access: reporting","group: reporting","tags: [select]"],"why":"Grants maps warehouse privileges to grantees. A group or tag does not issue a warehouse grant."},
  {"topic":1,"prompt":"What should a developer verify before relying on dbt-managed grants?","choices":["Adapter support for the privilege","Grant authority of the executing role","A mandatory snapshot timestamp","A data test on the role name"],"correct":[0,1],"why":"The adapter must implement the grant and the executing identity needs sufficient permissions."},
  {"topic":1,"prompt":"Where can you define a reusable long-form explanation referenced by doc('revenue')?","choices":["A docs block in Markdown","A seed CSV header","A package lock entry","A test result file"],"why":"Named docs blocks centralize prose so several descriptions can render the same definition."},
  {"topic":1,"prompt":"Two columns share the same business definition. How can both descriptions stay synchronized?","choices":["Reference the same docs block","Copy the prose twice","Use the same column alias","Add an accepted_values test"],"why":"Each doc call resolves the shared block when documentation is generated. Copies can drift."},
  {"topic":1,"prompt":"Which config can publish column descriptions as warehouse comments on supporting adapters?","choices":["persist_docs with columns enabled","store_failures","quote_columns","full_refresh"],"why":"persist_docs propagates descriptions to the database. Generating a documentation site alone does not publish those comments."},
  {"topic":1,"prompt":"Where should a team record a custom sensitivity classification for automation?","choices":["Model or column meta configuration","Thread count","Seed delimiter","Target path"],"why":"Meta holds structured user-defined attributes for tooling. The classification still needs a separate enforcement mechanism."},
  {"topic":1,"prompt":"A user adds meta containing pii: true. What happens to sensitive values by default?","choices":["They remain unchanged","dbt encrypts the column","The column is dropped","Public access is automatically revoked"],"why":"Meta is descriptive. Masking requires an explicit transformation or warehouse policy."},
  {"topic":1,"prompt":"Which configuration cleanly marks resources for a daily selector without changing permissions?","choices":["tags","access","grants","constraints"],"why":"Tags support resource selection. Access and grants address dbt references and warehouse privileges."},
  {"topic":1,"prompt":"What information is most useful in a model description for analysts choosing a join key?","choices":["The row grain","The business meaning of the key","The path to a developer's profile","The number of CI threads"],"correct":[0,1],"why":"Grain determines expected join cardinality. A key definition prevents confusing entities such as accounts and users."},
  {"topic":1,"prompt":"A source column has a description but its renamed mart column is undocumented. What should the developer do?","choices":["Describe the mart column explicitly","Assume ref copies all descriptions","Set grant select","Refresh the source"],"why":"A ref records a dependency. It does not automatically transfer business descriptions to transformed fields."},
  {"topic":2,"prompt":"dbt parse succeeds but a model fails with invalid identifier in the warehouse. What was left unchecked?","choices":["Whether referenced columns exist in the database","Whether YAML parses","Whether ref names resolve","Whether a dependency cycle exists"],"why":"Parsing builds the project graph. Column resolution normally occurs when the warehouse processes SQL."},
  {"topic":2,"prompt":"Which command validates project structure without running model SQL against the warehouse?","choices":["dbt parse","dbt run","dbt build","dbt show"],"why":"Parse loads resources and resolves graph dependencies. Show executes a preview query."},
  {"topic":2,"prompt":"A macro expands into sum(amount,) in three models. Where should the fix go?","choices":["The macro generating the argument list","Each compiled SQL file","The manifest","The warehouse query history"],"why":"Generated files are overwritten. Repairing the shared generator fixes all consumers on recompilation."},
  {"topic":2,"prompt":"Which two locations help compare rendered model SQL with the materialization statement executed by dbt?","choices":["target/compiled","target/run","packages.yml","selectors.yml"],"correct":[0,1],"why":"Compiled output shows rendered SQL. Run output can include the surrounding warehouse DDL."},
  {"topic":2,"prompt":"A developer edits target/compiled/orders.sql and the bug returns. Why?","choices":["Compilation regenerates it from project sources","The file is a seed","Only the production target permits edits","The file contains only YAML"],"why":"Edit the original model or macro. Generated SQL is diagnostic output."},
  {"topic":2,"prompt":"An undefined macro appears immediately after cloning a project that uses registry packages. What should you check first?","choices":["Whether dependencies were installed","Whether all seeds are unique","The model alias","The snapshot interval"],"why":"A fresh clone may lack downloaded macros. Install declared packages with dbt deps."},
  {"topic":2,"prompt":"A macro uses run_query and reads results.columns during parsing. Why can this fail?","choices":["No query result exists in the parse phase","Every query needs a seed","Macros cannot return columns","Parsing drops temporary tables"],"why":"Guard result access with execute and provide a safe parse-time fallback."},
  {"topic":2,"prompt":"Two models depend on each other after a refactor. Which change restores a valid graph?","choices":["Extract shared logic into an upstream model","Increase thread count","Tag one model last","Move one file to another folder"],"why":"A directed cycle has no valid build order. A common parent can eliminate the mutual dependency."},
  {"topic":2,"prompt":"A ref appears only inside a runtime conditional and dbt misses the edge. How can you declare it explicitly in SQL?","choices":["-- depends_on: {{ ref('rates') }}","A Jinja comment around ref","Add a model description","Set threads to one"],"why":"dbt renders Jinja in SQL comments. Jinja comments discard the reference before it can establish lineage."},
  {"topic":2,"prompt":"What could cause a missing source error during parsing?","choices":["The YAML source name differs from the call","The table is omitted from the source declaration","A source row contains a null","A freshness check warns"],"correct":[0,1],"why":"Both logical names must resolve in the project. Row contents are checked later."},
  {"topic":2,"prompt":"A table exists in production but a local run says relation does not exist. What should you inspect first?","choices":["The resolved database and schema in compiled SQL","The number of source rows","The model description","The latest test duration"],"why":"The active target may resolve an upstream ref to an unbuilt development schema."},
  {"topic":2,"prompt":"A job fails before parsing because a required env_var is absent. What is the durable fix?","choices":["Provide the variable in the job environment","Add a SQL coalesce","Refresh the model table","Rename target/compiled"],"why":"Jinja resolves the environment value before SQL executes. A SQL function cannot catch a missing variable."},
  {"topic":2,"prompt":"A project variable named cutoff is required. Which CLI argument supplies it for a run?","choices":["--vars '{\"cutoff\": 10}'","--select cutoff","--target cutoff","--profiles-dir cutoff"],"why":"The vars mapping supplies values read by var(). Selection and connection flags serve different purposes."},
  {"topic":2,"prompt":"A YAML description contains an unquoted colon followed by a space. Parsing fails there. What change preserves the description?","choices":["Quote the entire description","Remove the model file","Add a semicolon","Change the schema"],"why":"A colon followed by whitespace can start a mapping. Quoting keeps the text a scalar."},
  {"topic":2,"prompt":"Which dbt Core option forces a fresh parse when investigating a stale parse cache?","choices":["--no-partial-parse","--full-refresh","--empty","--defer"],"why":"Disabling partial parsing rebuilds the project representation. Full refresh changes materialization behavior."},
  {"topic":2,"prompt":"Which evidence helps diagnose a warehouse permission failure?","choices":["The executing role","The resolved relation name","The number of tags","The source freshness age"],"correct":[0,1],"why":"Privileges depend on both identity and object. Verify the job role against the fully qualified relation."},
  {"topic":2,"prompt":"A query returns twice the expected revenue after a join. Which check best isolates the cause?","choices":["Count matches per join key on each side","Change the model alias","Increase threads","Generate docs"],"why":"Multiple matches multiply facts. Validate key cardinality before changing the aggregate."},
  {"topic":2,"prompt":"A left join loses customers without orders after WHERE orders.paid = true. How can you preserve them?","choices":["Move the payment condition into ON","Use an inner join","Add DISTINCT","Sort by customer_id"],"why":"WHERE rejects null-extended rows. Filtering matches inside ON retains unmatched customers."},
  {"topic":2,"prompt":"A sum is null for customers with no payments. The metric defines missing payments as zero. What expression matches it?","choices":["coalesce(sum(amount),0)","count(amount)","sum(distinct amount)","nullif(sum(amount),0)"],"why":"An aggregate over only nulls returns null. Coalesce applies the agreed business default."},
  {"topic":2,"prompt":"A local profile named shop exists, but dbt requests retail. Which project field should match the profile name?","choices":["profile","name","version","model-paths"],"why":"The profile field selects a connection profile. The project name can be different."},
  {"topic":2,"prompt":"Which command reports the default dbt Core configuration directory?","choices":["dbt debug --config-dir","dbt clean","dbt ls --resource-type model","dbt docs serve"],"why":"The debug flag locates the profiles directory. It does not rebuild models."},
  {"topic":2,"prompt":"An analyst sees many skipped children after a build. Which failure should they investigate first?","choices":["The earliest failing ancestor in their lineage","The last skipped child","Every skipped child in parallel","The longest successful seed"],"why":"An upstream error can block all dependent nodes. Skipped children may never have executed."},
  {"topic":2,"prompt":"Which two steps confirm a fix to a broken transformation before merging?","choices":["Build the affected branch of the DAG in isolation","Check relevant data tests and totals","Delete failed run logs","Edit generated artifacts"],"correct":[0,1],"why":"A targeted build confirms execution. Tests and reconciliations verify the business result."},
  {"topic":2,"prompt":"A macro must reject an unsupported unit before sending SQL. What should it call?","choices":["exceptions.raise_compiler_error","log with info=true","ref('error')","return('invalid')"],"why":"A compiler error stops rendering with a deliberate message. Logging alone permits processing to continue."},
  {"topic":2,"prompt":"What does the global --warn-error flag do to eligible warnings?","choices":["Promotes them to errors","Suppresses them","Retries the node","Enables verbose SQL"],"why":"Warning promotion can make a previously successful CI invocation fail without a SQL change."},
  {"topic":2,"prompt":"A model passes in one target but not another. Which Jinja branch deserves special attention?","choices":["An if based on target.name","A literal SQL comment","An unreferenced docs block","A static column description"],"why":"Target-dependent rendering can generate different SQL. Compare compiled output for both targets."},
  {"topic":2,"prompt":"A SQL expression uses {{ amount }} for a warehouse column and compilation says undefined. What should replace it?","choices":["The SQL identifier amount","ref('amount')","source('amount')","target.amount"],"why":"Double braces ask Jinja for a variable. Warehouse column identifiers normally belong in the SQL itself."},
  {"topic":2,"prompt":"A filter renders as region = EU and EU is treated as a column. For a trusted fixed region, what is missing?","choices":["SQL string quotes around EU","A model contract","A second ref","A freshness threshold"],"why":"Rendering a string into SQL does not automatically produce a quoted SQL literal."},
  {"topic":2,"prompt":"A one-off failure needs more diagnostic detail in the terminal. Which flag increases verbosity?","choices":["--debug","--quiet","--fail-fast","--empty"],"why":"Debug logging exposes more execution details. Fail-fast controls stopping behavior."},
  {"topic":2,"prompt":"Which file normally contains detailed dbt Core logs under the project directory?","choices":["logs/dbt.log","target/catalog.json","dbt_project.yml","package-lock.yml"],"why":"The default log file records execution events. The catalog describes database metadata."},
  {"topic":3,"prompt":"In dbt build, which selected resources can execute besides models?","choices":["Seeds","Snapshots","Exposures","Docs blocks"],"correct":[0,1],"why":"Build processes executable resources in dependency order. Exposures and documentation describe the project."},
  {"topic":3,"prompt":"Which command lists selected models without materializing them?","choices":["dbt ls --resource-type model","dbt run --empty","dbt build","dbt show"],"why":"List resolves selection without building warehouse relations. Empty still executes SQL."},
  {"topic":3,"prompt":"An analyst runs dbt build --empty. What can still occur?","choices":["Creation of empty model relations","Full input processing by design","Automatic rollback of all writes","Only generation of a manifest"],"why":"Empty limits ref and source inputs to zero rows. Run it in an isolated target because DDL can still execute."},
  {"topic":3,"prompt":"The team wants to process a recent time window using configured event_time fields. Which flag supports this on compatible versions?","choices":["--sample","--empty","--defer","--fail-fast"],"why":"Sample reduces input by time. Empty removes input rows and cannot validate representative values."},
  {"topic":3,"prompt":"A job needs the union of hourly and critical tags. Which selector works?","choices":["--select \"tag:hourly tag:critical\"","--select tag:hourly,tag:critical","--select tag:hourly --exclude tag:critical","--select tag:hourly+"],"why":"Space-separated selectors form a union. A comma requires both criteria."},
  {"topic":3,"prompt":"How do you remove experimental models from a broad selection?","choices":["--exclude tag:experimental","--select tag:experimental","--selector experimental","--exclude path:target"],"why":"Exclusion subtracts matching resources after positive selection."},
  {"topic":3,"prompt":"Where should the team define a reusable named selection for nightly builds?","choices":["selectors.yml","profiles.yml","package-lock.yml","catalog.json"],"why":"Named YAML selectors centralize selection logic and are invoked with --selector."},
  {"topic":3,"prompt":"A project defines a selector named finance_daily. How should the job invoke it?","choices":["dbt build --selector finance_daily","dbt build --select tag:finance_daily","dbt seed --target finance_daily","dbt run-operation finance_daily"],"why":"The selector flag loads a named definition. A tag expression searches resource metadata."},
  {"topic":3,"prompt":"A seed feeds a staging model. What happens if only dbt run is executed on a fresh schema?","choices":["The model can fail because the seed table is absent","dbt run always loads seeds","The seed becomes a CTE","dbt downloads a production seed"],"why":"Run materializes models only. Build the seed first or include it in a build selection."},
  {"topic":3,"prompt":"A team needs to run snapshots without refreshing marts. Which command targets snapshots?","choices":["dbt snapshot","dbt seed","dbt docs generate","dbt run"],"why":"Snapshot updates history tables. Run processes models and seed loads CSV files."},
  {"topic":3,"prompt":"A pipeline must check source age before any transformations. Which sequence fits?","choices":["dbt source freshness then gate dbt build on success","dbt build alone","dbt docs serve then dbt run","dbt compile then dbt seed"],"why":"Freshness is a separate command. Job sequencing makes a stale source block transformation."},
  {"topic":3,"prompt":"Which two factors limit concurrent model execution?","choices":["Available threads","Dependencies among selected nodes","Number of docs blocks","Length of model names"],"correct":[0,1],"why":"Threads cap workers. A dependent model must still wait for its parents."},
  {"topic":3,"prompt":"A chain contains four models and no parallel branches. What happens when threads increase from one to eight?","choices":["The dependency chain still runs serially","All four start together","Only the last model runs","The chain runs eight times"],"why":"Only ready nodes can run concurrently. Every model here waits for its predecessor."},
  {"topic":3,"prompt":"An upstream data test returns a warning with normal warning policy. How does this affect an otherwise valid downstream build?","choices":["Downstream work can continue","All descendants are skipped","The warehouse rolls back","dbt reruns the test until it passes"],"why":"Warnings are nonblocking by default. An error-level failure would gate dependent work."},
  {"topic":3,"prompt":"An engineer needs to preview ad hoc SQL with a ref without saving a model. Which command fits?","choices":["dbt show --inline","dbt seed --inline","dbt clean","dbt snapshot"],"why":"Show renders and executes an inline preview. It does not create a named model for the query."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select +C include?","choices":["A B C","B C","C D","A B C E"],"why":"A leading plus follows every ancestor. E is a sibling branch."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select B+ include?","choices":["B C D E","A B C D E","B C E","A B"],"why":"A trailing plus follows every descendant, including the second hop to D."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select 1+C include?","choices":["B C","A B C","C D","B"],"why":"The leading depth limits ascent to B while retaining C itself."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select B+1 include?","choices":["B C E","B C D E","C E","A B C"],"why":"One downstream hop includes both direct children. D is two edges away."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select +C+ include?","choices":["A B C D","A B C D E","B C D","A B C"],"why":"Both directions are traversed from C. The traversal does not descend again from ancestor B into E."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select B+,+D include?","choices":["B C D","A B C D E","C D","A B C D"],"why":"Intersect descendants of B including B with ancestors of D including D. Only their shared path survives."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select \"E D\" include?","choices":["D E","A B C D E","B C","C D E"],"why":"Separate plain model names form a union without automatically including parents."},
  {"topic":3,"prompt":"Only models are present. DAG A → B → C → D and B → E. Which models does --select 2+D include?","choices":["B C D","A B C D","C D","A B C"],"why":"Walking two parent edges reaches C and B. Reaching A needs a third."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select @P include?","choices":["P Q R S","P R S","P Q R S T","P Q R"],"why":"The at operator includes descendants and all parents required for those descendants. Q is required for R but T is unnecessary."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select P+ include?","choices":["P R S","P Q R S","P R","P Q R S T"],"why":"Downstream selection follows directed edges from P. It does not pull in the other parent Q."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select 1+R include?","choices":["P Q R","P R","Q R","P Q R S"],"why":"R has two direct parents. A leading depth of one includes both and no children."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select Q+,P+ include?","choices":["R S","P Q R S T","R S T","P Q"],"why":"The two downstream sets intersect at R and S. T is reachable only from Q."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select +T include?","choices":["Q T","P Q T","Q R T","P Q R S T"],"why":"T depends only on Q. Other children of Q are outside the upstream traversal."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select \"+S T\" include?","choices":["P Q R S T","P Q R S","R S T","S T"],"why":"All parents of S plus S cover P Q R S. The separate T term adds the remaining node."},
  {"topic":3,"prompt":"Only models are present. DAG P → R ← Q, R → S and Q → T. Which models does --select R+1 include?","choices":["R S","P Q R S","S","R S T"],"why":"S is the only direct child of R. T branches from Q instead."},
  {"topic":4,"prompt":"A foreign key must be populated and match an account. Which checks are needed?","choices":["not_null","relationships","unique on the foreign key","accepted_values on account names"],"correct":[0,1],"why":"Relationships ignores null foreign keys. A separate null check closes that gap while allowing many payments per account."},
  {"topic":4,"prompt":"A singular test selects orders where amount < 0 and returns no rows. What is its default status?","choices":["Pass","Fail","Skipped","Warn"],"why":"Data tests return violations. An empty result means no violations were found."},
  {"topic":4,"prompt":"A developer writes a singular test returning select count(*) from orders. Why does it fail even when orders is empty?","choices":["The aggregate returns one row","dbt ignores numeric results","The test requires two models","An empty table is always an error"],"why":"Default failure counting measures returned rows. Add a HAVING condition so valid data returns none."},
  {"topic":4,"prompt":"Which syntax defines a reusable generic test in Jinja?","choices":["{% test positive(model, column_name) %}","{% model positive() %}","{{ config(test='positive') }}","{% snapshot positive %}"],"why":"A test block accepts a relation and optional arguments, and returns a query selecting invalid records."},
  {"topic":4,"prompt":"Where can you place a custom generic test definition under the default test path?","choices":["tests/generic/","seeds/","target/compiled/","snapshots/"],"why":"Generic test blocks are discovered in tests/generic or macros. Ordinary singular tests are standalone SQL."},
  {"topic":4,"prompt":"What should a test for end_date before start_date return?","choices":["Rows where end_date < start_date","Rows where end_date >= start_date","All records","A list of model names"],"why":"Selecting invalid records makes a clean dataset return zero rows."},
  {"topic":4,"prompt":"Which two sections specify input rows and expected results in a dbt unit test?","choices":["given","expect","grants","sources_freshness"],"correct":[0,1],"why":"Given supplies mocked dependencies. Expect defines the output the model should produce."},
  {"topic":4,"prompt":"A CASE expression marks amount >= 100 as premium. Which fixture pair best distinguishes >= from > for integer amounts around the threshold?","choices":["99 and 100","10 and 20","101 and 102","0 and 1"],"why":"Only an input equal to 100 distinguishes the two operators. The adjacent lower value checks the other branch."},
  {"topic":4,"prompt":"Which selector runs only unit tests with dbt test?","choices":["test_type:unit","resource_type:model","state:modified","tag:unit by convention alone"],"why":"The test_type selector targets actual test categories. A tag would require manual labeling."},
  {"topic":4,"prompt":"A SQL model has a unit test and a data test in dbt build. Which order is expected?","choices":["Unit test, model, data test","Model, data test, unit test","Data test, unit test, model","Model, unit test, data test"],"why":"Unit tests check the logic before materialization. Data tests query the built result."},
  {"topic":4,"prompt":"A test must ignore historical orders before a migration. Where should the row filter be configured?","choices":["Test config where","Model access","Test tags","Model alias"],"why":"A test-level where narrows the rows under validation without changing the model for consumers."},
  {"topic":4,"prompt":"Which config changes the expression used to count failures, such as counting distinct failing users?","choices":["fail_calc","error_if","warn_if","severity"],"why":"fail_calc determines the metric. Thresholds then evaluate that metric."},
  {"topic":4,"prompt":"With severity error, error_if > 10 and warn_if > 0, what happens at 10 failures?","choices":["Warn","Error","Pass","Skipped"],"why":"Ten is not greater than ten, so the warning threshold is checked and exceeded."},
  {"topic":4,"prompt":"With severity warn and warn_if > 5, what happens at 3 failures under normal settings?","choices":["Pass","Warn","Error","Skipped"],"why":"Warn severity bypasses the error threshold. Three does not meet the warning condition."},
  {"topic":4,"prompt":"Which checks catch a duplicated composite grain of (order_id, line_id) without requiring either column to be unique alone?","choices":["Group by both and return counts above one","Use a combination-of-columns uniqueness test","Require unique order_id","Require unique line_id"],"correct":[0,1],"why":"Both correct methods check pairs. Individual column uniqueness would reject valid orders or reused line numbers."},
  {"topic":4,"prompt":"A new source status pending causes accepted_values to fail. What should happen before updating the list?","choices":["Confirm the upstream business meaning","Delete all pending rows","Disable every source test","Set the model to ephemeral"],"why":"Determine whether pending is expected or an upstream regression before changing the contract with consumers."},
  {"topic":4,"prompt":"A test checks one row per invoice but the model also needs at least one invoice. Why is unique alone insufficient?","choices":["An empty table has no duplicates","Unique rejects all empty tables","Unique counts files","Unique requires an exposure"],"why":"Add a minimum row count assertion. No duplicate groups exist in an empty input."},
  {"topic":4,"prompt":"A test uses accepted_values on integer codes 1 and 2. Which argument avoids rendering quoted string literals?","choices":["quote: false","quote_columns: true","severity: warn","store_failures: true"],"why":"The quote argument controls literal quoting for the allowed list. Column identifier quoting is separate."},
  {"topic":4,"prompt":"Which fixtures help test an incremental SQL model's update path?","choices":["Override is_incremental to true","Supply existing rows for this when referenced","Set model access to private","Remove all model inputs"],"correct":[0,1],"why":"The override activates incremental SQL. A fixture for this supplies the prior target used by that SQL."},
  {"topic":4,"prompt":"When unit testing an incremental model, what result should expect describe?","choices":["Rows emitted by the model query for the batch","The final merged table including all unchanged rows","Every upstream row","The compiled merge DDL"],"why":"The unit test evaluates model SQL. Applying the materialization to existing data is a separate step."},
  {"topic":4,"prompt":"A child table contains keys 1, 2, null, 4 and its parent contains 1, 2. Which key violates relationships?","choices":["4 only","null only","4 and null","2 and 4"],"why":"Only non-null keys with no parent match fail. Add not_null if missing keys are disallowed."},
  {"topic":4,"prompt":"A unique test sees values 1, 1, 1, 2, 2, 3. How many failing groups does the standard query return?","choices":["2","3","5","6"],"why":"The query groups duplicate values. Keys 1 and 2 each contribute one failing group."},
  {"topic":4,"prompt":"A not_null test sees null, null, 0 and an empty string on a warehouse that distinguishes empty strings. How many rows fail?","choices":["2","3","4","0"],"why":"Only SQL nulls violate the check. Empty text needs a separate rule."},
  {"topic":4,"prompt":"A model can have future delivery dates but no future order dates. Which test is appropriate?","choices":["Return records with order_date > current_date","Return records with delivery_date > current_date","Require unique order_date","Check order_date is not null only"],"why":"The rule concerns order time. Checking delivery dates would reject legitimate scheduled shipments."},
  {"topic":4,"prompt":"Which actions let analysts inspect actual violating records after a test run?","choices":["Enable store_failures","Read the resulting audit relation with appropriate access","Read only the manifest node name","Increase the thread count"],"correct":[0,1],"why":"Persisting failures makes offending rows queryable. The manifest contains definitions rather than the failed records."},
  {"topic":4,"prompt":"A test should fail when any expected calendar day is absent. What query pattern detects missing rows?","choices":["Left join a complete calendar to facts and select missing matches","Group existing facts by date only","Require unique fact IDs","Select null dates from facts"],"why":"Absent dates produce no fact rows to group. A complete calendar supplies the missing domain."},
  {"topic":4,"prompt":"A developer wants to validate new discount SQL before real discount data arrives. Which test level best fits?","choices":["Unit test with mock discounts","Source freshness","Production uniqueness test only","Warehouse grant check"],"why":"Mock fixtures exercise new logic without waiting for production examples."},
  {"topic":4,"prompt":"Which command tests an existing model without rebuilding its table?","choices":["dbt test --select fct_payments","dbt build --select fct_payments","dbt run --select fct_payments","dbt seed"],"why":"Test queries existing data. Build may refresh the relation before running checks."},
  {"topic":4,"prompt":"A source needs an id check before staging. Where should not_null be declared to test raw input?","choices":["Under the source table's id column","Under an exposure","Only on the mart's id","On a snapshot valid_to field"],"why":"Testing the source isolates ingestion problems before transformations filter or repair them."},
  {"topic":4,"prompt":"Which default indirect selection mode can include a relationship test when only one parent is selected?","choices":["eager","cautious","empty","disabled"],"why":"Eager includes a test if any parent is selected. Cautious requires all its parents."},
  {"topic":5,"prompt":"A source points to raw_eu.crm.customers. Which source property holds raw_eu in a three-part namespace?","choices":["database","schema","identifier","loader"],"why":"The database is the outer namespace. Schema is crm and the physical table identifier is customers."},
  {"topic":5,"prompt":"A source is named shop but its tables live in raw_sales. Which property maps the namespace?","choices":["schema: raw_sales","identifier: raw_sales","alias: raw_sales","group: raw_sales"],"why":"Schema maps the source to a warehouse namespace. Identifier changes an individual table name."},
  {"topic":5,"prompt":"What do the two arguments in source('erp','payments') identify?","choices":["Logical source name","Logical table name","Active profile name","Physical database password"],"correct":[0,1],"why":"The pair locates the YAML declaration. Database, schema and identifier can differ from these names."},
  {"topic":5,"prompt":"What happens to an upstream vendor table when you declare it as a source?","choices":["dbt records metadata and dependencies","dbt starts ingesting it","dbt recreates it as a seed","dbt takes ownership of all grants"],"why":"A source describes externally maintained data. Its ingestion remains the loader's responsibility."},
  {"topic":5,"prompt":"A model hardcodes raw.app.events. What capability is lost for that input compared with source()?","choices":["Automatic source-to-model lineage from that call","SQL joins","Window functions","Warehouse indexing"],"why":"A raw relation string supplies no dbt dependency. A declared source enables graph-based impact analysis."},
  {"topic":5,"prompt":"Which selector targets models downstream of all tables in the stripe source during dbt run?","choices":["source:stripe+","+source:stripe","tag:stripe","source:stripe without expansion"],"why":"The trailing plus adds descendants. Run executes the model nodes among them."},
  {"topic":5,"prompt":"Which expression selects the events table from the app source in a freshness command?","choices":["source:app.events","source:events.app","ref:app.events","model:events"],"why":"The source selector takes the source name followed by the table name."},
  {"topic":5,"prompt":"A load timestamp is stored as epoch seconds. What should the freshness expression produce?","choices":["A comparable warehouse timestamp","A row count","A model name","A duration string"],"why":"Freshness compares the latest load time with the check time. Convert the epoch to a compatible timestamp."},
  {"topic":5,"prompt":"A nightly feed contains old purchases loaded today. Which field measures ingestion timeliness?","choices":["ingested_at","purchase_date","customer_birth_date","invoice_due_date"],"why":"Old business events can arrive in a healthy batch. Ingestion time measures the loader's activity."},
  {"topic":5,"prompt":"Which issues can a recent maximum load timestamp miss?","choices":["Some expected partitions never arrived","Most rows have invalid amounts","No recent timestamps exist at all","The maximum timestamp is older than the error threshold"],"correct":[0,1],"why":"One recent record can satisfy freshness. Completeness and value validity require separate checks."},
  {"topic":5,"prompt":"A recent row has a timestamp far in the future. Why can a freshness check appear healthy?","choices":["The maximum timestamp yields a negative age","Freshness uses the oldest row","dbt ignores every future row","It always triggers a null test"],"why":"An incorrect future maximum can mask stale data. Add a check bounding timestamps against current time."},
  {"topic":5,"prompt":"A source has warn_after 2 hours and error_after 6 hours. Last load 08:00, check 11:30 UTC. What happens?","choices":["Warn","Pass","Error","Skipped"],"why":"The age is three and a half hours. It exceeds the warning limit but remains below six hours."},
  {"topic":5,"prompt":"At 00:20 UTC the latest load is 23:50 the previous day. With warning at 45 minutes and error at 90, what happens?","choices":["Pass","Warn","Error","Skipped"],"why":"Only thirty minutes elapsed across midnight. Compare elapsed time instead of calendar dates."},
  {"topic":5,"prompt":"A table overrides a source-level 24-hour error threshold with 3 hours. The last load was 5 hours ago. What is the result?","choices":["Error","Pass","Only the source threshold applies","The two thresholds are added"],"why":"The table-specific setting takes precedence. Five hours exceeds the three-hour limit."},
  {"topic":5,"prompt":"How can a static lookup opt out of inherited freshness checks?","choices":["Set its freshness config to null","Set error_after to zero","Set its identifier to null","Rename the source"],"why":"A null override disables inherited freshness. Zero would create a very strict threshold."},
  {"topic":5,"prompt":"A freshness check scans years of partitions. Which config can restrict rows considered in the calculation?","choices":["filter","tags","description","alias"],"why":"A freshness filter narrows the lookup. It must still include the most recent valid load even when the feed is late."},
  {"topic":5,"prompt":"A warehouse lacks metadata-based freshness support. What conventional field should be configured to compute max load time?","choices":["loaded_at_field","unique_key","event_id","target_schema"],"why":"An ingestion timestamp expression lets dbt query the latest load directly."},
  {"topic":5,"prompt":"Why can dbt build succeed even though yesterday's vendor load never arrived?","choices":["Source freshness requires a separate check","Build automatically repairs missing loads","A table is always current if it exists","Freshness runs only on seeds"],"why":"SQL can succeed against stale data. Schedule source freshness and use its outcome to gate builds."},
  {"topic":5,"prompt":"A finance dashboard depends on two marts. What should its exposure depend_on include?","choices":["Refs to both marts","Only the dashboard URL","A SQL query to create the dashboard","The BI user's password"],"why":"Direct dependency references connect the dashboard to both branches of the DAG."},
  {"topic":5,"prompt":"Which fields help an incident responder contact a dashboard owner and open the affected report?","choices":["owner","url","materialized","unique_key"],"correct":[0,1],"why":"Owner records responsibility and URL points to the external asset. Model build settings do neither."},
  {"topic":5,"prompt":"How do you include parents of an exposure called board in a model build?","choices":["dbt run --select +exposure:board","dbt run --select exposure:board+","dbt run --select tag:board","dbt run --select board.sql"],"why":"The leading plus reaches upstream resources. Run limits execution to models."},
  {"topic":5,"prompt":"A team adds a dashboard exposure. What will dbt build do to the dashboard itself?","choices":["Leave its refresh to the BI system","Publish a new dashboard","Run every chart","Create a materialized view for each tile"],"why":"An exposure records downstream usage. It has no executable dashboard refresh step."},
  {"topic":5,"prompt":"Which exposure type fits an external churn scoring process?","choices":["ml","source","snapshot","seed"],"why":"The ml type documents machine-learning consumers of dbt data."},
  {"topic":5,"prompt":"A dashboard reads only fct_sales, which depends on stg_sales. Which exposure edge preserves accurate direct lineage?","choices":["depend on fct_sales only","depend on stg_sales only","depend on every raw table directly","omit all dependencies"],"why":"The DAG already carries indirect lineage through fct_sales. Extra direct edges imply reads the dashboard does not perform."},
  {"topic":5,"prompt":"Which artifact records the latest source age checks for subsequent tooling?","choices":["target/sources.json","target/catalog.json","packages.yml","dbt_project.yml"],"why":"Source freshness writes per-source timing and status information to sources.json."},
  {"topic":5,"prompt":"Which two commands together produce documentation artifacts and serve them locally?","choices":["dbt docs generate","dbt docs serve","dbt deps --upgrade","dbt retry"],"correct":[0,1],"why":"Generate prepares the documentation assets. Serve hosts the generated site locally."},
  {"topic":5,"prompt":"Which artifact contains warehouse column metadata collected by docs generation?","choices":["catalog.json","run_results.json","sources.json","package-lock.yml"],"why":"The catalog describes physical relations and columns. Run results describe execution outcomes."},
  {"topic":5,"prompt":"A raw table is renamed from transactions to tx_2026. How can consumers retain source('billing','transactions')?","choices":["Update the table identifier to tx_2026","Rename the logical table only","Replace calls with this","Rename the project"],"why":"A physical identifier mapping insulates logical source references from warehouse renames."},
  {"topic":5,"prompt":"A team wants the declared source to use a different physical database in CI. What can vary with the environment?","choices":["The database property rendered from an environment variable","The number of arguments to source","The keyword source itself","The artifact filename"],"why":"An environment-specific database mapping allows stable logical calls across isolated targets."},
  {"topic":5,"prompt":"A load is timely but many customer IDs are absent from the master table. Which check identifies the broken links?","choices":["Relationships test against the master key","A shorter freshness threshold","An exposure maturity setting","A source description"],"why":"Timeliness and referential integrity are independent. Compare non-null foreign keys to the master relation."},
  {"topic":6,"prompt":"An unchanged model exists in both the current and baseline manifest. Which selector identifies resources present in both regardless of edits?","choices":["state:old","state:new","result:success","source:fresher"],"why":"Old denotes prior existence. It does not imply the resource is unchanged."},
  {"topic":6,"prompt":"Which selector isolates changes to model SQL bodies from unrelated config edits?","choices":["state:modified.body","state:modified.configs","result:error","state:new"],"why":"The body subselector compares model code. Use configs for changed configuration."},
  {"topic":6,"prompt":"A table becomes a view with no SQL change. Which state subselector targets this config change?","choices":["state:modified.configs","state:modified.body","result:fail","source:fresher"],"why":"Materialization belongs to model configuration. SQL text can stay identical."},
  {"topic":6,"prompt":"Which selector focuses on changes to database, schema or alias configuration?","choices":["state:modified.relation","state:modified.body","tag:relation","result:skipped"],"why":"The relation subselector concerns where the resource is built, independently of query text."},
  {"topic":6,"prompt":"A shared macro changes while its model callers retain identical SQL files. Which selector checks affected macro dependencies?","choices":["state:modified.macros","state:new","result:warn","tag:macro"],"why":"dbt tracks macro dependencies so a changed macro can affect callers even when the raw model SQL is unchanged."},
  {"topic":6,"prompt":"Which two events can select a model under state:modified?","choices":["A new model is introduced","Its SQL body changes","New warehouse rows arrive with unchanged code","Yesterday's run lasted longer"],"correct":[0,1],"why":"State comparison includes newly added nodes and changed definitions. Runtime duration and row arrivals are separate."},
  {"topic":6,"prompt":"A model was deleted in a PR. Why does state:modified not drop its production table?","choices":["There is no current node to execute","Deleted nodes automatically become seeds","The selector always truncates instead","The table is deferred forever"],"why":"Selection acts on the current graph. Retiring old warehouse relations requires a separate cleanup decision."},
  {"topic":6,"prompt":"A PR changes an upstream model and must validate every affected descendant. What does the final plus add in state:modified+?","choices":["Downstream nodes even if their files are unchanged","Only parents","Only new sources","All project packages"],"why":"Dependency expansion propagates the impact of a changed definition through consumers."},
  {"topic":6,"prompt":"A change touches a single mart. Which command previews a state selection without building anything?","choices":["dbt ls --select state:modified+ --state prod","dbt run --select state:modified+ --state prod","dbt build --full-refresh","dbt retry"],"why":"List shows the resolved node set. Inspect it before incurring build costs."},
  {"topic":6,"prompt":"What makes a reliable baseline for comparing a PR with production?","choices":["A manifest from the intended production deployment","Storage separate from the current target directory","A manifest generated after applying the PR","Only a local log file"],"correct":[0,1],"why":"Use the deployed graph as the reference and keep it outside paths the current invocation can overwrite."},
  {"topic":6,"prompt":"What should --state point to?","choices":["A directory containing the relevant artifacts","The model SQL file","A Git commit message","A schema name"],"why":"dbt resolves artifact filenames inside a state directory. A Git revision alone is insufficient."},
  {"topic":6,"prompt":"CI must compare with yesterday's code but defer to a different production manifest. Which option separates the deferral location?","choices":["--defer-state","--target-path","--profiles-dir","--selector"],"why":"Use --state for comparison and --defer-state for the alternative relation manifest with deferral enabled."},
  {"topic":6,"prompt":"An unselected parent exists locally and in production. Under ordinary deferral without favor-state, which is preferred?","choices":["The existing local parent","Always production","Both unioned","Neither"],"why":"Default deferral falls back to the state relation when an unselected local relation is absent."},
  {"topic":6,"prompt":"A parent is explicitly selected in a deferred build. Which relation should its child use after it succeeds?","choices":["The newly built target parent","Always the production parent","The baseline's compiled CTE","A temporary seed"],"why":"Selected resources are built for the active target. Deferral concerns unselected dependencies."},
  {"topic":6,"prompt":"Which resource cannot be deferred to a stored warehouse relation because it is inlined?","choices":["Ephemeral model","Table model","Seed table","Incremental table"],"why":"An ephemeral resource exists as query text in its consumers. There is no independent relation to reuse."},
  {"topic":6,"prompt":"What risks arise when CI joins development facts to deferred production dimensions?","choices":["Different data windows can invalidate tests","Developers may need access to production relations","Deferral always overwrites production","All tests are disabled automatically"],"correct":[0,1],"why":"Cross-environment reads require privileges and compatible data slices. Deferral alone does not write to the referenced production parents."},
  {"topic":6,"prompt":"Which prior artifact supplies outcomes for result:fail?","choices":["run_results.json","catalog.json","sources.json","selectors.yml"],"why":"Result selection reads persisted execution statuses. A manifest alone does not record failing tests."},
  {"topic":6,"prompt":"A test assertion returned violating rows without a database exception. Which result selector matches its failing status?","choices":["result:fail","result:error","state:new","result:success"],"why":"An assertion failure uses fail. Execution errors such as invalid SQL use error."},
  {"topic":6,"prompt":"A model could not run because its parent errored. Which saved status identifies it?","choices":["result:skipped","result:warn","result:pass","state:new"],"why":"Blocked downstream resources are marked skipped. Trace the upstream error before retrying them."},
  {"topic":6,"prompt":"How can you select previously errored models and their descendants using stored results?","choices":["result:error+","+result:error","result:success","state:modified.body"],"why":"The trailing plus adds downstream nodes that may have been blocked by those errors."},
  {"topic":6,"prompt":"What does 1+result:fail select for a failed single-parent data test?","choices":["The failed test and its direct parent","The test's descendants only","Every model in production","Only successful tests"],"why":"One upstream hop reaches the model under test. Selecting only a failed test would not rebuild that parent."},
  {"topic":6,"prompt":"A network interruption ends a dbt build. Why preserve target/run_results.json before another command?","choices":["Retry needs prior execution information","It stores the actual table rows","It contains the project credentials","It replaces the model SQL"],"why":"Subsequent invocations can overwrite the latest results and remove the context needed for recovery."},
  {"topic":6,"prompt":"A failed run built ten independent tables successfully. What benefit does dbt retry offer over a full rerun?","choices":["It can skip work that already succeeded","It rolls back successful tables","It changes every model to a view","It removes failing tests"],"why":"Retry uses the last supported invocation's results to resume incomplete work and avoid needless execution."},
  {"topic":6,"prompt":"Which selector compares current and previous source freshness results for newer loaded data?","choices":["source_status:fresher","state:modified.body","result:pass","tag:fresh"],"why":"Source status uses changes in max loaded times across freshness artifacts. Definition comparison cannot see row arrivals."},
  {"topic":6,"prompt":"What inputs are needed to identify newly loaded sources with source_status:fresher?","choices":["Current source freshness results","Previous source freshness results","A downloaded dashboard","A successful unit test on every model"],"correct":[0,1],"why":"Comparing load timestamps requires both observations. Keep the prior sources.json separate from the new one."},
  {"topic":6,"prompt":"A source check passes twice but max_loaded_at remains unchanged. Does it qualify as fresher solely because the second check ran later?","choices":["No, the loaded timestamp did not advance","Yes, check time is later","Yes, both statuses passed","Only if a model failed"],"why":"Freshness status and increased load time are different signals. A later observation may see the same data."},
  {"topic":6,"prompt":"A CI schema needs physical copies of incremental parents before running changed SQL. Which command is intended for this on cloning platforms?","choices":["dbt clone --state prod","dbt parse --state prod","dbt ls --state prod","dbt docs serve"],"why":"Clone can provision target relations from previous state. Deferral alone redirects reads without creating local tables."},
  {"topic":6,"prompt":"On an adapter without zero-copy table cloning, what can the default clone implementation create for a relation?","choices":["A pointer view","A CSV seed","A Python model","A new source declaration"],"why":"A pointer view can reference the original relation. It does not provide an independent writable table."},
  {"topic":6,"prompt":"Why might a first CI build of an incremental model miss bugs in its incremental branch?","choices":["No target table exists yet","CI always sets is_incremental true","State selection disables SQL","Every CI model is a view"],"why":"Incremental logic requires an existing target table. A first build exercises the initial-load path."},
  {"topic":6,"prompt":"A PR introduces a new seed under 1 MiB. Which selector isolates nodes absent from the baseline regardless of resource type?","choices":["state:new","result:skipped","state:old","source_status:fresher"],"why":"A new resource has no matching prior node. Result status instead describes an earlier execution."},
  {"topic":7,"prompt":"For a normal incremental model, which conditions are required for is_incremental() to be true?","choices":["The target already exists as a table","Full refresh is not in effect","A unique_key must be declared","The source must have new rows"],"correct":[0,1],"why":"With incremental materialization configured, dbt checks relation type and refresh mode. It does not inspect row counts or require a key for this predicate."},
  {"topic":7,"prompt":"An existing incremental table is empty. A filter uses updated_at > (select max(updated_at) from {{ this }}). Why are no rows loaded?","choices":["The comparison to null is unknown","The filter includes every row","dbt disables empty tables","The target becomes a view"],"why":"Max over an empty input returns null. Coalesce to a safe starting timestamp so initial recovery can load rows."},
  {"topic":7,"prompt":"Two pages of events share a second-resolution timestamp. Why can a strict greater-than watermark lose records?","choices":["Later arrivals can equal the saved maximum","The comparison includes equal timestamps","Merge never inserts new IDs","A timestamp cannot be aggregated"],"why":"A strict boundary excludes ties. Re-read the boundary and deduplicate by a reliable event key."},
  {"topic":7,"prompt":"A source only emits immutable, never-repeated events with a reliable cursor. Which simple incremental strategy fits?","choices":["append","Snapshot check","Full table rebuild each minute","View with no cursor"],"why":"Append inserts new rows without matching prior keys. It works when the filter guarantees unseen immutable rows."},
  {"topic":7,"prompt":"An append model reprocesses yesterday's rows every hour. What is likely without deduplication?","choices":["Repeated copies of yesterday's events","Updates in place","Automatic hard deletes","A failed schema contract every time"],"why":"Append does not reconcile overlapping input. Use a strategy that replaces or matches prior data."},
  {"topic":7,"prompt":"A merge target contains IDs 1 and 2. A unique incoming batch updates 2 and adds 3. How many IDs remain under standard upsert behavior?","choices":["3","2","4","1"],"why":"ID 1 remains unchanged, 2 is updated and 3 is inserted. Missing target keys are not automatically deleted."},
  {"topic":7,"prompt":"Which two problems can undermine merge correctness?","choices":["Nulls in key columns","Multiple input rows per key","Distinct non-null source keys","A stable source identifier"],"correct":[0,1],"why":"Null equality may prevent matches and competing rows can cause duplicate inserts or ambiguous updates. Validate the incoming grain."},
  {"topic":7,"prompt":"Which config represents a two-column incremental key on a supporting adapter?","choices":["unique_key: [shop_id, order_id]","unique_key: shop_id only","partition_by: order_id","tags: [shop_id, order_id]"],"why":"A list tells dbt to match both fields. A partition or tag is not a row identity."},
  {"topic":7,"prompt":"A merge should update only price and quantity on matched rows. Which supported config lists those fields?","choices":["merge_update_columns","check_cols","cluster_by","column_types"],"why":"The allowlist limits matched updates. Snapshot check columns govern change detection instead."},
  {"topic":7,"prompt":"A supported warehouse should preserve created_at during matched updates but refresh all other fields. Which setting fits?","choices":["merge_exclude_columns: [created_at]","unique_key: created_at","on_schema_change: ignore","check_cols: all"],"why":"An exclusion list keeps selected fields out of the matched update clause. A unique key controls matching."},
  {"topic":7,"prompt":"A warehouse replaces complete daily partitions. Which strategy fits recalculating the entire affected dates?","choices":["insert_overwrite","append","Snapshot timestamp","Ephemeral expansion"],"why":"Partition replacement is appropriate when each input contains the full replacement data for those partitions."},
  {"topic":7,"prompt":"A partition overwrite receives only the changed customers in an affected day. What is the main risk?","choices":["Unchanged customers in the replaced partition disappear","All prior partitions are necessarily duplicated","The source becomes a view","The run automatically switches to merge"],"why":"Replacing a partition requires all rows that should survive within it. A delta alone is incomplete."},
  {"topic":7,"prompt":"Which on_schema_change mode adds new columns while retaining removed ones?","choices":["append_new_columns","fail","ignore","sync_all_columns"],"why":"Append-new adds columns without dropping old fields. Full synchronization can remove fields no longer returned."},
  {"topic":7,"prompt":"A team wants the build to stop if incremental output columns drift. Which on_schema_change setting fits?","choices":["fail","ignore","append_new_columns","sync_all_columns"],"why":"Fail makes the mismatch explicit before allowing automatic schema migration."},
  {"topic":7,"prompt":"A new derived column appears after append_new_columns. Why are older rows null?","choices":["Schema evolution does not recompute historical rows","The model is necessarily ephemeral","dbt deleted all historical values","Only seeds support computed fields"],"why":"Adding a column changes the table structure. Backfill or rebuild to populate data outside the incremental filter."},
  {"topic":7,"prompt":"Which settings define microbatch time boundaries for a first build?","choices":["begin","batch_size","check_cols","merge_update_columns"],"correct":[0,1],"why":"Begin gives the historical starting point. Batch size sets the interval for splitting work along event time."},
  {"topic":7,"prompt":"Which field should be configured on a time-based parent so dbt can automatically filter it per microbatch?","choices":["event_time","unique_key","alias","check_cols"],"why":"Event time identifies the timestamp used to constrain each upstream read to the batch interval."},
  {"topic":7,"prompt":"An events model needs to reprocess previous microbatches for delayed arrivals. Which config controls how many?","choices":["lookback","threads","grants","persist_docs"],"why":"Lookback reopens earlier batches relative to the bookmark. Threads change concurrency only."},
  {"topic":7,"prompt":"Daily microbatch processing covers 2026-01-01 inclusive through 2026-01-04 exclusive, aligned to midnight. How many batches is that?","choices":["3","4","2","1"],"why":"The intervals begin on January 1, 2 and 3. The exclusive boundary excludes January 4."},
  {"topic":7,"prompt":"A mutable customer record changes from bronze to gold. Analysts need the previous value and validity period. Which dbt resource fits?","choices":["Snapshot","Standard merge keeping the latest row","View of current customers","Source freshness check"],"why":"Snapshots retain historical row versions. A current-state merge normally replaces the old value."},
  {"topic":7,"prompt":"For a timestamp snapshot, which fields should be reliable?","choices":["A stable unique key","A timestamp advancing on every relevant update","A nullable random row number","A constant creation time"],"correct":[0,1],"why":"The key connects versions of an entity. The update timestamp tells dbt whether the source has changed."},
  {"topic":7,"prompt":"A vendor overwrites addresses without updating any clock. Which snapshot configuration detects address changes?","choices":["check strategy with address in check_cols","timestamp strategy on created_at","append without a filter","Freshness on ingestion time only"],"why":"The check strategy compares tracked values directly. A static timestamp cannot reveal later edits."},
  {"topic":7,"prompt":"A check snapshot tracks only status. Email changes while status stays active. What happens to that entity?","choices":["No new version from the email change","A new version is always inserted","The row is deleted","The snapshot fails"],"why":"Only the configured check columns determine changes. Include email if its history matters."},
  {"topic":7,"prompt":"With default open-ended snapshot validity, which condition selects the current version of a present customer?","choices":["dbt_valid_to is null","dbt_valid_from is null","dbt_valid_to < current_timestamp","dbt_scd_id is null"],"why":"An open interval has no end timestamp by default. A configured sentinel requires a different filter."},
  {"topic":7,"prompt":"A row is first observed Monday, changes twice Tuesday, and is next observed Wednesday. How many Tuesday transitions can the snapshot reconstruct with certainty from only those observations?","choices":["None of the individual intermediate transitions","Both changes and their exact values","Exactly one intermediate version","Every status in the source history"],"why":"Snapshots capture observed states. An intermediate value overwritten between runs is unavailable without an event history."},
  {"topic":7,"prompt":"A historical order occurred at t. Which predicate matches a closed snapshot interval without double-counting adjacent versions?","choices":["valid_from <= t and t < valid_to","valid_from <= t and t <= valid_to","t < valid_from","t >= valid_to"],"why":"Half-open intervals assign the boundary to the next version. Handle an open end separately."},
  {"topic":7,"prompt":"On a supported adapter, which hard_deletes option closes a disappeared record without adding a tombstone row?","choices":["invalidate","ignore","new_record","append"],"why":"Invalidate sets the prior version's end time. New_record also represents deletion as a separate version."},
  {"topic":7,"prompt":"Which metadata column identifies a deletion version with hard_deletes: new_record?","choices":["dbt_is_deleted","dbt_scd_id","dbt_valid_from","dbt_updated_at"],"why":"The deletion indicator distinguishes a tombstone from ordinary versions. A version ID alone cannot express that state."},
  {"topic":7,"prompt":"Which property specifies the input of a YAML-defined snapshot?","choices":["relation","access","grants","event_time"],"why":"Relation points to the source or model being observed. The strategy and key configure how changes are recognized."},
  {"topic":7,"prompt":"A snapshot uses a customer's email as unique_key. The email changes. Why can the history split?","choices":["The new address looks like a different entity","dbt always compares all columns","The snapshot will rename the key automatically","Email changes are ignored by every strategy"],"why":"Use an immutable customer ID to connect versions. Changing the identity field prevents a match."}
);
