'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {plan,args,groups}=require('../scripts/ci-plan.cjs');
test('homepage and article changes do not trigger unrelated Academy exercises',()=>{
 assert.deepEqual(plan(['docs/index.html']),{level:'selective',groups:['smoke','home']});
 const article=plan(['docs/pages/insights/data-contracts.html','docs/assets/images/insights/cover.webp']);
 assert.deepEqual(article.groups,['smoke','insights','home']);
});
test('module-specific changes include affected dependencies and smoke checks',()=>{
 for(const [file,expected] of [
  ['docs/pages/analytics/work.html','analytics'],
  ['docs/assets/js/assessment.js','assessments'],
  ['docs/assets/js/office.js','workplace'],
  ['docs/assets/js/dbt-bank.js','dbt'],
  ['docs/assets/js/sql-lab.js','sql'],
  ['docs/pages/company/contact.html','contact'],
  ['docs/pages/services/services.html','services']
 ]){const selection=plan([file]);assert.equal(selection.level,'selective',file);assert.ok(selection.groups.includes('smoke'));assert.ok(selection.groups.includes(expected),file)}
});
test('multiple module edits combine their coverage; shared and unknown files fail closed',()=>{
 const mixed=plan(['docs/index.html','docs/pages/analytics/work.html']);
 assert.deepEqual(mixed.groups,['smoke','home','analytics']);
 for(const file of ['docs/assets/css/styles.css','docs/assets/js/script.js','docs/_headers','docs/_redirects','new-module.js','tests/essential.spec.cjs'])assert.equal(plan([file]).level,'essential',file);
 for(const file of ['playwright.config.cjs','package.json','tests/site.spec.cjs','tests/server.cjs'])assert.equal(plan([file]).level,'full',file);
});
test('selector matches literal test names, including parentheses, and excludes unrelated names',()=>{
 const selection=args(plan(['docs/pages/company/contact.html']));
 const regex=new RegExp(selection.at(-1));
 assert.ok(regex.test('essential.spec.cjs essential: contact form (mocked)'));
 assert.ok(regex.test('essential: pages and local links'));
 assert.ok(!regex.test('Academy formatted code preserves text and hides deferred feedback'));
 assert.deepEqual(args({level:'essential',groups:[]}).includes('--grep'),false);
 assert.deepEqual(args({level:'full',groups:[]}).includes('--project=desktop'),false);
});
test('CI-only changes still execute site-wide smoke; Academy destinations cover all submodules',()=>{
 assert.deepEqual(plan(['.github/workflows/ci.yml','scripts/ci-plan.cjs','tests/ci-plan.test.cjs']),{level:'selective',groups:['smoke']});
 const academy=plan(['docs/pages/academy/academy.html']);
 for(const g of ['assessments','sql','workplace','dbt','competition','academyShell'])assert.ok(academy.groups.includes(g));
 const union=new Set(Object.values(groups).flat());
 assert.equal(union.size,28);
});
