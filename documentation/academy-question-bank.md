# Managing ProDelta Academy questions

Edit the JSON files in docs/assets/questions/ using GitHub or a local editor. Do not edit the assessment engine to add questions.

- catalog.json lists topic IDs, display labels and JSON filenames.
- sql.json, engineering.json and analytics.json contain questions.
- Add a new topic by creating its JSON array and registering its filename in catalog.json. Topic IDs must match the topic field of each record.
- Each question has a globally unique, permanent id, topic, difficulty (beginner/intermediate/advanced), type (single/multi/order), prompt, options, key (zero-based option indexes; ordered for ordering questions), hint and explanation. Optional code is displayed as a code block.
- Hints are conceptual prompts, not answers, SQL solutions or exact implementation steps. Explanations may reveal answers after checking or submitting an attempted question.
- Do not change option order, correct keys or meaning under an existing ID once published; create a new ID for a material revision. Removing old IDs can invalidate saved sessions.
- All existing questions are public practice content. The browser loads answer keys, so never put confidential hiring questions, applicant data, CVs or actual client data here.
- Use small reviewed batches and unique IDs. After editing any topic file or the catalog, run `npm run build:questions` from the repository root and commit the regenerated `docs/assets/js/assessment-bank.js` together with the JSON changes. The existing unit command checks that the bundle matches the source files. The browser loads this generated bundle without fetching JSON at runtime. Do not edit the generated bundle manually. For thousands of questions, move to indexed storage or per-topic bundles and a private administration interface.
- Branch from test, open a PR to test only, and review question accuracy before release. Main is controlled by the owner.

## Public session rules
New sessions randomly select up to 20 unique questions from the selected topic and difficulty. Smaller pools use all available questions without duplication. Existing saved sessions and incorrect-answer retries retain their own question sets.

## Coding challenges
Edit `docs/assets/js/coding-tasks.js` to add or revise coding exercises. Each task has a stable ID, language, level, title, prompt, conceptual hint and reference query. The current SQL engine uses two synthetic SQLite datasets and compares returned values, ignoring row order. Keep reference outputs within the 200-row grading limit. Python and R are planned; they require separate execution and grading adapters, not just new catalog entries. In-session drafts and solved markers are temporary. Public solutions are not confidential.

## Future private recruitment
Separate public practice from private versioned assessment blueprints and candidate-specific attempts. Use authenticated server-side evaluation, private CV storage, secure invitation links, expiration, role-scoped access, retention/deletion controls and manual review. No automatic hiring promises. Publish only real opportunities or clearly labelled expressions of interest.