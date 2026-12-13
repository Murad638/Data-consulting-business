# Publishing ProDelta Insights

The public site is static and published from docs/ on main. No visitor login or database is required.

1. Create a development branch from main using the repository's normal workflow.
2. Copy docs/pages/insights/data-grain-before-joining.html to a new descriptive slug ending in .html in the same folder.
3. Replace its title, description, canonical URL, Open Graph title/description/URL, category, headline and article body. Keep the shared header, footer and relative paths. Canonical and Open Graph URLs use https://prodelta.ee/pages/insights/<slug> without .html.
4. Add an article row to docs/pages/insights/insights.html with the category, title, summary and relative link.
5. Add the canonical URL to docs/sitemap.xml. Include a relevant internal link to a service, Academy or Analytics Lab when appropriate.
6. Review accuracy, accessibility, mobile layout and originality. Do not publish confidential customer data, invented results or unsupported claims.
7. Run npm test, open a pull request and merge only after review and passing checks.

For this pilot, authors edit files through GitHub (or locally). There is no browser-based CMS or publishing login. The two initial articles are editorial starter content for owner review before merging. 
