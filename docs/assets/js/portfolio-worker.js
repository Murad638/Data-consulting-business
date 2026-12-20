'use strict';
importScripts('portfolio-data.js','vendor/sql-wasm.js','vendor/sql-wasm-binary.js');
let db;
async function build(){
  const SQL=await initSqlJs({wasmBinary:Uint8Array.from(atob(self.prodeltaSqlWasm),c=>c.charCodeAt(0))});
  db=new SQL.Database();
  const inserts={},counts={};
  db.run('BEGIN');
  for(const [name,fields] of Object.entries(portfolioData.tables)){
    counts[name]=0;
    const columns=fields.map((f,i)=>f+(/(_id|_cents|_days|units)$/.test(f)?' INTEGER':' TEXT')+(i?'':' PRIMARY KEY'));
    db.run('CREATE TABLE '+name+' ('+columns.join(',')+')');
    inserts[name]=db.prepare('INSERT INTO '+name+' VALUES ('+fields.map(()=>'?').join(',')+')');
  }
  portfolioData.generate((name,row)=>{inserts[name].run(row);counts[name]++});
  for(const stmt of Object.values(inserts))stmt.free();
  db.run('CREATE INDEX by_order ON order_lines(order_id); CREATE INDEX by_line ON refunds(line_id); COMMIT; PRAGMA query_only=ON');
  postMessage({counts});
}
function execute(sql){
  if(!/^\s*(select|with)\b/i.test(sql)||sql.trim().replace(/;$/,'').includes(';'))throw Error('Use one SELECT or WITH statement.');
  const stmt=db.prepare(sql);
  try{
    const rows=[];
    while(rows.length<51&&stmt.step())rows.push(stmt.get());
    return {columns:stmt.getColumnNames(),rows};
  }finally{stmt.free()}
}
self.onmessage=async({data})=>{
  try{
    if(data.build)return await build();
    if(data.csv){
      const name=data.csv;
      if(!Object.hasOwn(portfolioData.tables,name))throw Error('Unknown table');
      // Generated values contain no delimiters, quotes or line breaks.
      const lines=[portfolioData.tables[name].join(',')];
      const stmt=db.prepare('SELECT * FROM '+name);
      try{while(stmt.step())lines.push(stmt.get().join(','))}finally{stmt.free()}
      return postMessage({csv:name,file:new Blob([lines.join('\n')],{type:'text/csv'})});
    }
    const result=execute(data.sql);
    if(data.reference){
      const expected=execute(data.reference).rows;
      const diff=expected.findIndex((row,i)=>JSON.stringify(row)!==JSON.stringify(result.rows[i]));
      result.feedback=result.rows.length!==expected.length?'Expected '+expected.length+' rows. Check your grouping and filters.':
        diff<0?'':('Check row '+(diff+1)+', column '+(1+expected[diff].findIndex((v,i)=>v!==result.rows[diff][i]))+'. Compare column order and join grain.');
      if(result.columns.length!==expected[0].length)result.feedback='Return exactly '+expected[0].length+' columns in the requested order.';
    }
    postMessage(result);
  }catch(error){postMessage({error:error.message})}
};
