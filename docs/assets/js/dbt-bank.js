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
