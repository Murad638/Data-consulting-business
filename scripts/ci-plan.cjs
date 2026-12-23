'use strict';
// Conservative change-based selection for PRs targeting test. Production and
// manual runs do not use this selector. Keep checks for shared/unknown changes.
const {execFileSync,spawnSync}=require('node:child_process');
const groups={
 smoke:['essential: pages and local links','essential: mobile layout','essential: theme switch'],
 home:['essential: redesigned homepage content and interactive previews'],
 services:['essential: service-specific delivery steps and mobile deep links'],
 contact:['essential: contact form (mocked)'],
 analytics:['essential: dashboard','waterfalls reconcile with KPIs and preserve original chart views at 1440px','waterfalls reconcile with KPIs and preserve original chart views at 390px'],
 insights:['essential: browse Insights by topic and search'],
 reading:['Academy unified subjects, certification and related reading'],
 assessments:['essential: navigation','Academy sample feedback, history and workspace example','Academy notebook retains wrong answers until a successful retry','Academy catalogue launches real sets, records scores and counts unique achievements','Academy validates every assessment, XP, badges and streak','Diagnostic answers, saved plan, SQL Lab redirect and glossary','Academy keeps previous scores separate from the new diagnostic','Academy unified subjects, certification and related reading','Academy formatted code preserves text and hides deferred feedback'],
 sql:['essential: navigation','essential: Academy workspace, technical projects and coaching inquiries','Academy practice catalogue, daily SQL and virtual week','SQL lessons return to Academy and reveal answers after three failed submissions per task'],
 workplace:['Academy practice catalogue, daily SQL and virtual week','Virtual Workplace validates queries and exports a briefing for every employer','Role exit, team reporting and assessment shortcuts have predictable return paths'],
 dbt:['Academy retired dbt route redirects without discarding previous progress','Academy formatted code preserves text and hides deferred feedback','Academy unified subjects, certification and related reading'],
 competition:['Weekly mock interview and public opt-in board'],
 academyShell:['essential: Academy workspace, technical projects and coaching inquiries','Academy shared site navigation, sidebar, direct interfaces and reference','Academy sidebar expands content and keeps mobile navigation accessible']
};
const academyGroups=['assessments','sql','workplace','dbt','competition','academyShell'];
function plan(files){
 const selected=new Set(['smoke']);
 let level='selective';
 const add=(...names)=>names.forEach(n=>selected.add(n));
 for(const file of files){
  // Non-runtime changes still get the smoke tests and always-on unit checks.
  if(/^(?:README(?:\.md)?|LICENSE(?:\.md)?|AGENTS\.md|\.github\/workflows\/ci\.yml|scripts\/ci-plan\.cjs|tests\/ci-plan\.test\.cjs)$/.test(file))continue;
  if(/^(?:tests\/(?!essential\.spec\.cjs$|unit\.test\.cjs$)|playwright\.config\.cjs$|package(?:-lock)?\.json$)/.test(file))return {level:'full',groups:[]};
  if(/^tests\//.test(file)){level='essential';continue}
  if(/^docs\/(?:sitemap\.xml|robots\.txt|llms\.txt)$/.test(file))continue;
  if(/^docs\/(?:index\.html|assets\/(?:css|js)\/homepage\.[a-z]+)$/.test(file)){add('home');continue}
  if(/^docs\/(?:pages\/services\/|assets\/(?:css|js)\/service-guide\.)/.test(file)){add('services','home');continue}
  if(/^docs\/pages\/company\//.test(file)){add('contact','academyShell');continue}
  if(/^docs\/(?:pages\/analytics\/|assets\/(?:js|css)\/(?:lab|analytics-lab|waterfall|calculator|simulator)[\w-]*\.)/.test(file)){add('analytics','home');continue}
  if(/^docs\/(?:pages\/insights\/|assets\/images\/insights\/|assets\/(?:css|js)\/(?:insights[\w-]*|article-code)\.)/.test(file)||/^scripts\/build-insights\.cjs$/.test(file)||/^content\/insights\//.test(file)){add('insights','home');if(file.includes('insights-resources'))add('reading');continue}
  if(/^docs\/pages\/academy\/dbt\.html$|^docs\/assets\/(?:css|js)\/dbt[\w-]*\./.test(file)){add('dbt','assessments');continue}
  if(/^docs\/pages\/academy\/(?:sql-lab|learners)\.html$|^docs\/assets\/(?:css|js)\/(?:sql-lab|sql-worker|coding-tasks)[\w-]*\./.test(file)){add('sql','academyShell');continue}
  if(/^docs\/assets\/js\/office\.js$/.test(file)){add('workplace','academyShell');continue}
  if(/^docs\/pages\/academy\/assessment\.html$|^docs\/assets\/(?:css|js)\/(?:assessment[\w-]*|academy-catalog|academy-subjects)\.|^docs\/assets\/questions\/|^scripts\/build-question-bank\.cjs$/.test(file)){add('assessments','dbt','academyShell');continue}
  if(/^docs\/pages\/academy\/|^docs\/assets\/(?:css|js)\/(?:academy[\w-]*|learning|workspace)\./.test(file)){add(...academyGroups);continue}
  // Unknown paths (including shared styles/scripts, routing, data and new assets)
  // fall back to the original whole essential suite, never silently skip.
  level='essential';
 }
 return {level,groups:[...selected]};
}
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function args(result){
 const common=['playwright','test','--workers=2','--reporter=list'];
 if(result.level==='full')return [...common,'--fully-parallel'];
 const essential=[...common,'tests/essential.spec.cjs','--project=desktop','--fully-parallel'];
 if(result.level==='essential')return essential;
 const names=[...new Set(result.groups.flatMap(g=>groups[g]))];
 return [...essential,'--grep','(?:'+names.map(escape).join('|')+')$'];
}
if(require.main===module){
 let result={level:'essential',groups:[]};
 try {
  if(!process.env.BASE_SHA||!(/^[a-f0-9]{40}$/i.test(process.env.BASE_SHA)))throw Error('Missing PR base SHA');
  const files=execFileSync('git',['diff','--name-only','--no-renames','-z',process.env.BASE_SHA,'HEAD'],{encoding:'utf8'}).split('\0').filter(Boolean);
  result=plan(files);
  console.log('Changed files:',files.join(', ')||'(none)');
 } catch(error){console.warn('Cannot classify changes; running all essential tests:',error.message)}
 console.log('CI plan:',result.level,result.groups.join(', '));
 const run=spawnSync('npx',args(result),{stdio:'inherit'});
 if(run.error)throw run.error;
 process.exitCode=run.status??1;
}
module.exports={plan,args,groups};
