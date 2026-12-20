'use strict';
importScripts('vendor/sql-wasm.js','vendor/sql-wasm-binary.js');
const engine=initSqlJs({wasmBinary:Uint8Array.from(atob(self.prodeltaSqlWasm),c=>c.charCodeAt(0))});delete self.prodeltaSqlWasm;
function seed(db,variant){
 db.run(`CREATE TABLE order_events(event_id INTEGER PRIMARY KEY,order_id INTEGER,customer_id INTEGER,ordered_at TEXT,status TEXT,updated_at TEXT,ingested_at TEXT);
 CREATE TABLE order_lines(line_id INTEGER PRIMARY KEY,order_id INTEGER,product_id TEXT,quantity INTEGER,unit_price REAL,unit_cost REAL,discount REAL,refund REAL);
 CREATE TABLE ad_spend(date TEXT,channel TEXT,ad_spend REAL);
 CREATE TABLE price_history(product_id TEXT,valid_from TEXT,valid_to TEXT,list_price REAL);
 CREATE TABLE web_events(event_id INTEGER PRIMARY KEY,customer_id INTEGER,occurred_at TEXT);
 CREATE TABLE calendar(date TEXT PRIMARY KEY);`);
 const base=Date.UTC(2026,0,1), day=86400000,stamp=ms=>new Date(ms).toISOString().slice(0,19).replace('T',' '),date=n=>stamp(base+n*day).slice(0,10);
 let event=0,line=0,web=0;db.run('BEGIN');
 const insert=(table,values)=>db.run('INSERT INTO '+table+' VALUES ('+values.map(()=>'?').join(',')+')',values);
 for(let d=0;d<90;d++){insert('calendar',[date(d)]);if((d+variant)%4!==0){insert('ad_spend',[date(d),'search',20+(d%6)*5]);if(d%3===0)insert('ad_spend',[date(d),'social',20+(d%6)*5])}}
 for(let p=1;p<=6;p++){if(p!==6)insert('price_history',['P'+p,'2026-01-01','2026-02-15',25+p*8+variant]);insert('price_history',['P'+p,'2026-02-15',null,30+p*8+variant])}
 for(let i=1;i<=72+variant*7;i++){
  const d=(i*7+variant*3)%90,customer=1+(i*3+Math.floor(i/11)+variant)%19;
  const time=base+d*day+(8+i%10)*3600000,ordered=stamp(time),old=stamp(time+60000),current=stamp(time+120000),ingest=stamp(time+180000);
  insert('order_events',[++event,i,customer,ordered,'pending',old,stamp(time+240000)]);
  insert('order_events',[++event,i,customer,ordered,'completed',current,ingest]);
  if(i%7===0)insert('order_events',[++event,i,customer,ordered,'cancelled',current,stamp(time+300000)]);
  if(i%11===0)insert('order_events',[++event,i,customer,ordered,'cancelled',current, i%7===0?stamp(time+300000):ingest]);
  if(i%5===0)insert('order_events',[++event,i,customer,ordered,'pending',old,stamp(time+86400000)]);
  for(let j=0;j<(i%3===0?2:1);j++){const p=1+(i+j+variant)%6;insert('order_lines',[++line,i,'P'+p,1+(i+j)%3,30+p*8+variant,15+p*4,(i%4)*2,i%9===0?5:0])}
 }
 for(let c=1;c<=12+variant;c++){const t=base+(c*3+variant)*day+9*3600000;const offsets=[0,5,35,66,66,96,140+(c%3)*10];for(const m of offsets)insert('web_events',[++web,c,stamp(t+m*60000)])}
 db.run('COMMIT');db.run('PRAGMA query_only=ON;');
}
function execute(db,q){const stmt=db.prepare(q);try{const columns=stmt.getColumnNames(),values=[];while(stmt.step()){if(values.length===200)return{columns,values,truncated:true};values.push(stmt.get())}return{columns,values,truncated:false}}finally{stmt.free()}}
function normalize(rows){return rows.map(r=>JSON.stringify(r.map(v=>typeof v==='number'?Math.round(v*1e6)/1e6:v))).sort().join('\n')}
function matches(a,b){return !a.truncated&&!b.truncated&&a.columns.length===b.columns.length&&normalize(a.values)===normalize(b.values)}
self.onmessage=async e=>{let db,alt;try{const SQL=await engine;const {query,reference}=e.data;if(typeof query!=='string'||query.length>15000||!/^\s*(SELECT|WITH)\b/i.test(query))throw Error('Use a SELECT or WITH query up to 15,000 characters.');db=new SQL.Database();seed(db,0);const result=execute(db,query);let correct=false,reason="";if(reference){const expected=execute(db,reference);if(matches(result,expected)){alt=new SQL.Database();seed(alt,1);correct=matches(execute(alt,query),execute(alt,reference));if(!correct)reason='The sample matches, but the second dataset differs. Check for fixed IDs or values.';
}else if(result.truncated)reason='More than 200 rows returned. Check your filters and grouping.';
else if(result.columns.length!==expected.columns.length)reason='You returned '+result.columns.length+' columns. The task needs '+expected.columns.length+'.';
else if(result.values.length!==expected.values.length)reason='You returned '+result.values.length+' rows. Expected '+expected.values.length+'.';
else reason='Your row and column counts match. Check the values and the order of your columns.';
}self.postMessage({result,correct,reason})}catch(err){self.postMessage({error:String(err.message||err)})}finally{if(db)db.close();if(alt)alt.close()}};
