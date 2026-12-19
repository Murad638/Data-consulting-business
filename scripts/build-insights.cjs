'use strict';
const fs=require('node:fs'),path=require('node:path');
const {parse}=require('yaml');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function decode(s){return String(s).replace(/&(?:amp|lt|gt|quot|apos|#39|#x27|#(\d+)|#x([0-9a-f]+));/gi,(m,d,h)=>{if(d||h){try{return String.fromCodePoint(d?Number(d):parseInt(h,16))}catch{return m}}return {"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&apos;":"'","&#39;":"'","&#x27;":"'"}[m.toLowerCase()]??m})}
function strip(s){return decode(String(s).replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim()}
function esc(s){return String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}
function apply(t,values){return t.replace(/@@([A-Z_]+)@@/g,(_,k)=>{if(!(k in values))throw Error("Unknown template token "+k);return values[k]})}
function dateLabel(date){if(!date)return "";const [y,m,d]=date.split("-");return Number(d)+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][Number(m)-1]+" "+y}
function renderAll(entries,templates,markdown){
 const base="https://prodelta.ee/pages/insights/",outputs={},resources=[],cards=[],urls=[],links=[],seen=new Set(),published=[];
 for(const a of entries){
  const {slug,data:d}=a;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug==="insights"||seen.has(slug))throw Error("Invalid or duplicate article filename: "+slug);
  seen.add(slug);
  if(!d||typeof d!=="object"||typeof d.draft!=="boolean")throw Error(slug+": draft must be true or false");
  if(d.draft)continue;
  for(const field of ["title","description","category"])if(typeof d[field]!=="string"||!d[field].trim())throw Error(slug+": missing "+field);
  if(!["Data Engineering","Business Analytics","SME Strategy","Automation","SQL","Other"].includes(d.category))throw Error(slug+": invalid category");
  if(d.difficulty&&!["Beginner","Intermediate","Advanced","All levels"].includes(d.difficulty))throw Error(slug+": invalid difficulty");
  if(d.date&&(!/^\d{4}-\d{2}-\d{2}$/.test(d.date)||Number.isNaN(Date.parse(d.date+"T00:00:00Z"))||new Date(d.date+"T00:00:00Z").toISOString().slice(0,10)!==d.date))throw Error(slug+": invalid date");
  for(const [field,allowed] of [["topics",["sql","engineering","analytics"]],["levels",["beginner","intermediate","advanced"]]])if(d[field]!=null&&(!Array.isArray(d[field])||d[field].some(x=>!allowed.includes(x))))throw Error(slug+": invalid "+field);
  if(d.cover&&(!/^\/assets\/images\/insights\/[a-zA-Z0-9._/-]+\.(?:png|jpe?g|webp|gif|avif)$/i.test(d.cover)||d.cover.includes("..")||typeof d.cover_alt!=="string"||!d.cover_alt.trim()))throw Error(slug+": cover must be a local raster image with alt text");
  if(!a.body.trim())throw Error(slug+": empty article");
  published.push(a);
 }
 published.sort((a,b)=>(b.data.date||"").localeCompare(a.data.date||"")||(a.data.legacy_order??999)-(b.data.legacy_order??999)||a.slug.localeCompare(b.slug));
 for(const {slug,data:d,body} of published){
  const legacy=body.trim().match(/^<div class="legacy-article">\n([\s\S]*?)\n<\/div>$/);
  let html=legacy?legacy[1]:markdown(body);
  // Only repository-authorized editors can create content. Reject active markup in articles.
  if(/<\s*(script|iframe|object|embed|form|base|meta|link|style)\b/i.test(html)||/<[^>]*\son[a-z]+\s*=/i.test(html)||/<[^>]*(?:href|src)\s*=\s*["']?\s*(?:javascript|vbscript|data):/i.test(html))throw Error(slug+": active markup is not allowed");
  html=html.replace(/(<img\b[^>]*\bsrc=")\/assets\/images\/insights\//gi,"$1../../assets/images/insights/");
  if(!legacy)html=html.replace(/<table>/g,'<div class="project-table"><table>').replace(/<\/table>/g,"</table></div>").replace(/<pre>/g,'<pre class="project-code">');
  const anchors=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])),toc=[],headings=new Set();
  html=html.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g,(_,attrs,label)=>{
   const text=strip(label);let id=attrs.match(/\bid="([^"]+)"/)?.[1];
   if(!id){const stem=text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"section";id=stem;let n=2;while(anchors.has(id))id=stem+"-"+n++;anchors.add(id);attrs+=' id="'+esc(id)+'"'}
   if(headings.has(id))throw Error(slug+": duplicate heading id "+id);headings.add(id);toc.push(`<a href="#${esc(id)}">${esc(text)}</a>`);return `<h2${attrs}>${label}</h2>`;
  });
  const title=esc(d.title),desc=esc(d.description),url=base+slug,summary=String(d.summary||d.description),minutes=Math.max(1,Math.ceil(strip(html).split(/\s+/).length/210)),category=esc(d.category.toUpperCase()),level=d.difficulty&&d.difficulty!=="All levels"?" · "+esc(d.difficulty.toUpperCase()):"",meta=category+level+" · "+minutes+" MIN READ",date=d.date?` · <time datetime="${esc(d.date)}">${dateLabel(d.date)}</time>`:"",caseStudy=d.illustrative?" · Illustrative case study":"",cover=d.cover?`<figure class="editorial-cover"><img src="../..${esc(d.cover)}" alt="${esc(d.cover_alt)}" loading="eager" decoding="async"/></figure>`:"";
  const main=`<main id="main"><div class="wrap editorial-shell${toc.length?"":" editorial-no-toc"}"><article class="editorial-story"><a class="link" href="insights.html">← All Insights</a><p class="editorial-meta">${meta}</p><h1>${title}</h1><p class="editorial-deck">${desc}</p><p class="editorial-meta">ProDelta Insights${date}${caseStudy}</p>${cover}${toc.length?`<details class="editorial-mobile-toc"><summary>In this article</summary><nav aria-label="Article contents">${toc.join("")}</nav></details>`:""}<div class="editorial-body">${html}</div></article>${toc.length?`<aside class="editorial-aside" aria-label="Article contents"><strong>In this article</strong>${toc.join("")}</aside>`:""}</div></main>`;
  const page=apply(templates.article,{TITLE:title,DESCRIPTION:desc,URL:url,OG_IMAGE:d.cover?`<meta property="og:image" content="https://prodelta.ee${esc(d.cover)}"/>`:"",MAIN:main});
  outputs["docs/pages/insights/"+slug+".html"]=page.replace(/<!DOCTYPE html>/i,"<!DOCTYPE html>\n<!-- Generated by build:insights; edit content/articles/"+slug+".md -->");
  const art=d.cover?`<div class="insight-art insight-cover"><img src="../..${esc(d.cover)}" alt="${esc(d.cover_alt)}" loading="lazy" decoding="async"/></div>`:templates.art[slug]||`<div class="insight-art${["Data Engineering","SQL","Automation"].includes(d.category)?" tech":""}"><svg viewBox="0 0 120 80" fill="none" aria-hidden="true"><rect x="28" y="12" width="64" height="56" rx="6" stroke="currentColor" stroke-width="2"/><path d="M40 26H80M40 38H80M40 50H70" stroke="currentColor" stroke-width="2.5"/></svg><span>${esc(d.category)}</span></div>`;
  cards.push(`<article data-category="${d.category==="Data Engineering"?"engineering":"business"}">${art}<div class="insight-copy"><small>${meta}</small><h2><a href="${slug}.html">${title}</a></h2><p>${esc(summary)}</p><a class="link" href="${slug}.html">Read article ↗</a></div></article>`);
  urls.push(`  <url><loc>${url}</loc></url>\n`);links.push(`- [${d.title.replace(/[\[\]\r\n]/g," ")}](${url}): ${summary.replace(/\s+/g," ")}`);
  if(d.topics?.length&&d.levels?.length)resources.push({title:d.title,summary,kind:"Article",meta:minutes+" min read",icon:d.category==="Business Analytics"||d.category==="SME Strategy"?"chart":d.category==="SQL"?"code":"table",href:"../insights/"+slug+".html",topics:d.topics,levels:d.levels});
 }
 outputs["docs/pages/insights/insights.html"]=apply(templates.index,{CARDS:cards.join("")||'<p>No articles published yet.</p>'});
 outputs["docs/sitemap.xml"]=apply(templates.sitemap,{ARTICLE_URLS:urls.join("")});
 outputs["docs/llms.txt"]=apply(templates.llms,{ARTICLE_LINKS:links.join("\n")});
 outputs["docs/assets/js/insights-resources.js"]="'use strict';\n// Generated by build:insights.\nwindow.prodeltaInsightResources="+JSON.stringify(resources)+";\n";
 return outputs;
}

// Exercise normal Markdown publishing as well as migrated HTML, without adding public files.
function verifyRenderer(templates,markdown){
 const assert=require('node:assert/strict');
 const data={title:'CMS build fixture',description:'Fixture only',category:'SQL',difficulty:'Beginner',date:'2026-01-01',draft:false,topics:['sql'],levels:['beginner']};
 const body=['## A section','A **formatted** paragraph.','| Key | Value |','| --- | --- |','| A | 1 |','~~~sql','SELECT 1;','~~~','## A section'].join('\n\n').replace('| Key | Value |\n\n| --- | --- |\n\n| A | 1 |','| Key | Value |\n| --- | --- |\n| A | 1 |').replace('~~~sql\n\nSELECT 1;\n\n~~~','~~~sql\nSELECT 1;\n~~~');
 const out=renderAll([{slug:'cms-build-fixture',data,body},{slug:'private-draft-fixture',data:{...data,draft:true},body:'Draft only'}],templates,markdown);
 const page=out['docs/pages/insights/cms-build-fixture.html'];
 assert.ok(page.includes('<h2 id="a-section">A section</h2>'));
 assert.ok(page.includes('<h2 id="a-section-2">A section</h2>'));
 assert.ok(page.includes('<strong>formatted</strong>'));
 assert.ok(page.includes('<div class="project-table"><table>'));
 assert.ok(page.includes('<pre class="project-code"><code class="language-sql">SELECT 1;'));
 assert.ok(out['docs/pages/insights/insights.html'].includes('cms-build-fixture.html'));
 assert.ok(out['docs/sitemap.xml'].includes('/cms-build-fixture</loc>'));
 assert.ok(out['docs/assets/js/insights-resources.js'].includes('"topics":["sql"]'));
 assert.ok(!Object.keys(out).some(k=>k.includes('private-draft-fixture')));
 assert.ok(!Object.values(out).some(v=>v.includes('private-draft-fixture')));
}
async function main(){
 const {marked}=await import('marked');
 const contentDir=path.join(root,'content/articles');
 const entries=fs.readdirSync(contentDir,{withFileTypes:true}).filter(e=>e.isFile()&&e.name.endsWith('.md')).map(e=>{const slug=e.name.slice(0,-3),raw=read('content/articles/'+e.name),m=raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);if(!m)throw Error(e.name+': missing YAML front matter');const data=parse(m[1],{maxAliasCount:0});return {slug,data,body:m[2].trim()}});
 const templates={article:read('templates/insights/article.html'),index:read('templates/insights/index.html'),sitemap:read('templates/insights/sitemap.xml'),llms:read('templates/insights/llms.txt'),art:JSON.parse(read('templates/insights/legacy-art.json'))};
 for(const a of entries)if(!a.data?.draft&&a.data?.cover){const p=path.join(root,'docs',a.data.cover);if(!fs.existsSync(p))throw Error(a.slug+': cover image missing');}
 const markdown=body=>marked.parse(body,{gfm:true,breaks:false});
 const check=process.argv.includes('--check');if(check)verifyRenderer(templates,markdown);
 const outputs=renderAll(entries,templates,markdown),changed=[];
 for(const [rel,value] of Object.entries(outputs)){const dest=path.join(root,rel);if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==value){changed.push(rel);if(!check){fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,value)}}}
 const destDir=path.join(root,'docs/pages/insights');for(const file of fs.readdirSync(destDir)){const rel='docs/pages/insights/'+file;if(file.endsWith('.html')&&!outputs[rel]&&read(rel).includes('<!-- Generated by build:insights;')){changed.push(rel+' (remove)');if(!check)fs.unlinkSync(path.join(root,rel))}}
 if(check&&changed.length)throw Error('Generated Insights files are stale. Run npm run build:insights.\n'+changed.join('\n'));
 console.log('Insights: '+entries.filter(a=>!a.data.draft).length+' published, '+entries.filter(a=>a.data.draft).length+' draft, '+changed.length+' changed output(s).');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
