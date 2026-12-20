'use strict';
importScripts('vendor/sql-wasm.js','vendor/sql-wasm-binary.js');
const engine=initSqlJs({wasmBinary:Uint8Array.from(atob(self.prodeltaSqlWasm),c=>c.charCodeAt(0))});
delete self.prodeltaSqlWasm;
self.onmessage=async({data:{table,columns,rows,alternate,query,reference}})=>{
  try{
    const SQL=await engine;
    function evaluate(records){
      const db=new SQL.Database();
      try{
        db.run('CREATE TABLE '+table+' ('+columns.join(',')+')');
        const insert='INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')';
        for(const row of records)db.run(insert,row);
        db.run('PRAGMA query_only=ON');
        if(!/^\s*(SELECT|WITH)\b/i.test(query)||query.trim().replace(/;$/,'').includes(';'))throw Error('Use one SELECT or WITH query.');
        const actual=db.exec(query)[0];
        if(!actual)throw Error('No rows returned. Check your filters.');
        const expected=db.exec(reference)[0];
        const match=actual.values.length===expected.values.length && actual.values.every((row,i)=>
          row.length===expected.values[i].length&&row.every((v,j)=>v===expected.values[i][j]));
        return {match,columns:actual.columns,values:actual.values.slice(0,30)};
      }finally{db.close()}
    }
    const result=evaluate(rows);
    if(result.match)result.match=evaluate(alternate).match;
    postMessage(result);
  }catch(error){postMessage({error:error.message})}
};
