'use strict';
// Lightweight shared code highlighting; never interprets code as HTML.
function languageFor(code,text){
 const aliases={sql:'sql',pgsql:'sql',postgres:'sql',postgresql:'sql',sqlite:'sql',tsql:'sql',json:'json',yaml:'yaml',yml:'yaml',python:'python',py:'python',r:'r',javascript:'javascript',js:'javascript',typescript:'javascript',ts:'javascript',bash:'shell',sh:'shell',shell:'shell',jinja:'jinja',jinja2:'jinja',text:'text',plain:'text',plaintext:'text'};
 const hint=Array.from(code.classList).find(s=>s.startsWith('language-'))?.slice(9).toLowerCase();
 if(hint)return {name:aliases[hint]||'text',label:({sql:'SQL',json:'JSON',yaml:'YAML',python:'Python',r:'R',javascript:'JavaScript',shell:'Shell',jinja:'Jinja',text:'Text'})[aliases[hint]]||(hint.toUpperCase())};
 if(/^\s*(?:\{|\[)/.test(text)){try{JSON.parse(text);return {name:'json',label:'JSON'}}catch{}}
 if(/^\s*(?:#.*\n\s*)*(?:---\s*\n\s*)?[\w.-]+:\s*/.test(text))return {name:'yaml',label:'YAML'};
 if(/\b(?:def|import|from)\s+\w+|^\s*print\(/m.test(text)&&!/^\s*(?:--[^\n]*\n\s*)*(?:SELECT|WITH)\b/i.test(text))return {name:'python',label:'Python'};
 if(/^\s*(?:--[^\n]*\n\s*)*(?:SELECT|WITH|CREATE|INSERT|UPDATE|DELETE|ALTER|DROP|MERGE|BEGIN|EXPLAIN)\b/i.test(text))return {name:'sql',label:'SQL'};
 if(/\{%|\{\{/.test(text))return {name:'jinja',label:'Jinja'};
 if(/^\s*(?:const|let|var|function|export)\s+/m.test(text))return {name:'javascript',label:'JavaScript'};
 if(/^\s*(?:dbt|pip|python|git|npm|cd|ls|echo)\s+/m.test(text))return {name:'shell',label:'Shell'};
 return {name:'text',label:'Text'};
}

function tokenize(text,lang){
 const jinja=lang==='jinja',yaml=lang==='yaml',sql=lang==='sql',json=lang==='json',py=lang==='python',r=lang==='r',js=lang==='javascript',shell=lang==='shell';
 if(!jinja&&!yaml&&!sql&&!json&&!py&&!r&&!js&&!shell)return [{text,kind:''}];
 const words=new Set((sql?'SELECT FROM WHERE JOIN INNER LEFT RIGHT FULL OUTER CROSS ON AS AND OR NOT NULL TRUE FALSE IS IN EXISTS BETWEEN LIKE ILIKE GROUP BY HAVING ORDER ASC DESC LIMIT OFFSET DISTINCT UNION ALL INTERSECT EXCEPT CASE WHEN THEN ELSE END WITH RECURSIVE CREATE TABLE VIEW MATERIALIZED EXTENSION IF EXISTS INSERT INTO VALUES UPDATE SET DELETE MERGE USING RETURNING ALTER ADD DROP PRIMARY KEY FOREIGN REFERENCES UNIQUE CHECK CONSTRAINT DEFAULT EXCLUDE INDEX CONFLICT DO NOTHING OVER PARTITION ROWS RANGE UNBOUNDED PRECEDING FOLLOWING CURRENT ROW FILTER WINDOW CAST COLLATE BEGIN COMMIT ROLLBACK TRANSACTION EXPLAIN ANALYZE BIGINT INTEGER INT SMALLINT TEXT BOOLEAN NUMERIC DECIMAL TIMESTAMP TIMESTAMPTZ DATE VARCHAR DOUBLE PRECISION GIST':py?'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield':r?'if else repeat while function for in next break TRUE FALSE NULL NA NaN Inf':js?'const let var function class return if else for while do switch case break continue new try catch finally throw import export default from async await true false null undefined this extends typeof instanceof in of':jinja?'macro endmacro set if elif else endif for endfor in filter endfilter true false none':shell?'if then else elif fi for do done while case esac function export local return':'true false null').split(' '));
 const comments=sql?String.raw`--[^\r\n]*|\/\*[\s\S]*?\*\/`:js?String.raw`\/\/[^\r\n]*|\/\*[\s\S]*?\*\/`:yaml||py||r||shell?String.raw`#[^\r\n]*`:String.raw`(?!)`;
 const strings=sql?String.raw`'(?:''|[^'])*'|"(?:\"\"|[^"])*"`:py?String.raw`"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'`:js?String.raw`"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\x60(?:\\[\s\S]|[^\x60\\])*\x60`:String.raw`"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'`;
 const re=new RegExp(String.raw`(?<comment>${comments})|(?<string>${strings})|(?<number>\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(?<word>[A-Za-z_][A-Za-z0-9_$]*)|(?<operator><=|>=|<>|!=|==|::|->>|->|&&|\|\||:=|[=<>+*/%&|!-])`,'g');
 const out=[];let pos=0;
 for(const m of text.matchAll(re)){
  if(m.index>pos)out.push({text:text.slice(pos,m.index),kind:''});
  let kind=Object.keys(m.groups).find(k=>m.groups[k]!==undefined)||'';
  const after=text.slice(m.index+m[0].length);
  if(kind==='word'){
   const word=sql?m[0].toUpperCase():m[0];
   kind=yaml&&/^\s*:/.test(after)?'property':words.has(word)?'keyword':/^\s*\(/.test(after)?'function':'';
  }else if(kind==='string'&&json&&/^\s*:/.test(after))kind='property';
  out.push({text:m[0],kind});pos=m.index+m[0].length;
 }
 if(pos<text.length)out.push({text:text.slice(pos),kind:''});
 return out;
}

function installArticleCode(){
 'use strict';
 function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node}
 async function copyText(text){
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(text);return true}}catch{}
  const area=el('textarea','article-copy-fallback',text);
  area.value=text;area.setAttribute('readonly','');document.body.append(area);
  const previous=document.activeElement;area.select();let ok=false;
  try{ok=document.execCommand('copy')}catch{}finally{area.remove();previous?.focus({preventScroll:true})}
  return ok;
 }
 for(const pre of document.querySelectorAll('.editorial-body pre')){
  const code=pre.querySelector('code');if(!code||pre.closest('.article-code-frame'))continue;
  const original=code.textContent;
  const language=languageFor(code,original);
  const frame=el('div','article-code-frame'),bar=el('div','article-code-toolbar'),label=el('span','article-code-language',language.label);
  const copy=el('button','article-code-copy','Copy code');copy.type='button';
  const status=el('span','article-code-status');status.setAttribute('role','status');
  bar.append(label,status,copy);
  const scroll=el('div','article-code-scroll');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',language.label+' code example');
  const count=original.replace(/\n$/,'').split('\n').length;
  const gutter=el('div','article-code-gutter',Array.from({length:Math.max(1,count)},(_,i)=>i+1).join('\n'));gutter.setAttribute('aria-hidden','true');
  const fragment=document.createDocumentFragment();
  for(const token of tokenize(original,language.name)){
   fragment.append(token.kind?el('span','syntax-'+token.kind,token.text):document.createTextNode(token.text));
  }
  code.replaceChildren(fragment);
  pre.before(frame);scroll.append(gutter,pre);frame.append(bar,scroll);
  let timer;
  copy.addEventListener('click',async()=>{
   copy.disabled=true;
   const ok=await copyText(original);
   status.textContent=ok?'Copied to clipboard':'Copy unavailable; select the code manually';
   copy.textContent=ok?'Copied!':'Copy code';copy.disabled=false;
   clearTimeout(timer);timer=setTimeout(()=>{copy.textContent='Copy code';status.textContent=''},2600);
  });
 }
}
installArticleCode();

