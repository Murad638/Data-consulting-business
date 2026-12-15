# Publishing ProDelta Insights

The public site remains static (docs/ on main). Article source files live in content/articles/ outside the published directory. All six existing article URLs and content were migrated. The visual editor is Pages CMS; only the repository owner should authorize access. No public admin panel, token in the website or new server is required.

## One-time setup

1. Merge the CMS integration PR into test. Open https://app.pagescms.org/ and sign in with GitHub.
2. Install/authorize the Pages CMS GitHub App for **Murad638/Data-consulting-business only**. Select the **test** branch, not main. The .pages.yml config exposes the Insights articles and article media. The app is not installed by this repository change. Review its permissions before granting access.
3. Open an existing article to verify fields and the Source/Editor modes. The six migrated articles preserve their original complex HTML in a single legacy block; edit those blocks in Source mode if needed. New articles use normal Markdown and the visual editor. Do not remove historical anchors accidentally.
4. Verify the Build Insights (test only) GitHub Actions workflow is enabled. GitHub branch protection must allow the automation's non-force generated-file commit to test; if it rejects the push, use the manual workflow after resolving permissions or create a normal feature PR with locally regenerated files instead. Never relax main protection.

## Writing and publishing

1. In Pages CMS select test, then Insights articles → New. Enter title, description, optional shorter summary, category, difficulty, publication date, optional cover and its alt text, and body. Slug is chosen on creation and stays stable. Markdown supports headings, paragraphs, links, lists, tables, images and fenced SQL/Python code. Use H2 for sections and H3 for subsections. No H1 in the body; title generates the H1. Add relevant Academy topics and levels only if the article is useful for them.
2. Keep Draft checked while composing. Saving a draft commits source to test, but the article is excluded from generated public output. Drafts are NOT private/confidential in a public GitHub repository. Do not put customer secrets or unpublished sensitive information here. Use trusted editors only.
3. Uncheck Draft and save when ready. Each content change on test triggers Build Insights (test only). It generates article HTML, the index, reading time, contents navigation, SEO metadata, sitemap, llms.txt and the Academy resource manifest, then runs the existing unit suite and commits generated changes to test if needed. The workflow never writes main. Wait for its successful completion before preparing a production merge; if concurrent edits conflict, the workflow does not force push. Re-run it on test if necessary.
4. Review the generated page and links. Keep existing light/dark theme and editorial layout. To preview locally: npm install --no-audit --no-fund, npm run build:insights, then serve docs/ with a local static server. Check content accuracy, mobile layout, accessibility, images and source references.
5. The founder merges test into main through the existing production workflow. CI rejects stale generated outputs. Verify https://prodelta.ee/pages/insights/<slug> resolves before posting the link to LinkedIn.

## Source and build rules

- Article Markdown is the single source of truth. Do not manually edit generated docs/pages/insights/*.html, docs/assets/js/insights-resources.js, docs/sitemap.xml or docs/llms.txt. Shared article/index templates, non-article sitemap and discovery links are in templates/insights/.
- All generated files must be committed with article changes in development PRs. Run npm run build:insights and npm run test:unit locally; CI checks freshness. The existing six browser smoke tests remain unchanged in count.
- Pages CMS can upload images into docs/assets/images/insights; use descriptive alt text. No SVG uploads or scripts/forms/iframes in article content. Do not allow untrusted users to edit repository source.
- Unpublishing by checking Draft removes only generated pages, not original Markdown. Renaming and deleting are disabled in CMS to avoid breaking URLs. If a URL must change, plan redirects deliberately.
- For future custom code, all assistant development PRs still originate from test and target test only. The CMS owner edits content on test; the generator's only write target is test. Production remains founder-controlled.

- Code examples: use fenced Markdown with a language (e.g. sql, python, json, r, javascript). The article template automatically adds local syntax highlighting, a language label, line numbers and a copy button; old unlabelled SQL/JSON examples are detected. Unknown languages remain readable plain text. No code is executed.
