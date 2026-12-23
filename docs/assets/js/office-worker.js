'use strict';
importScripts('vendor/sql-wasm.js','vendor/sql-wasm-binary.js');
const engine=initSqlJs({wasmBinary:Uint8Array.from(atob(self.prodeltaSqlWasm),c=>c.charCodeAt(0))});
delete self.prodeltaSqlWasm;
self.onmessage=async({data:{table,columns,rows,alternate,query,reference,preview,extra}})=>{
  try{
    const SQL=await engine;
    function evaluate(records){
      const db=new SQL.Database();
      try{
        db.run('CREATE TABLE '+table+' ('+columns.join(',')+')');
        const insert='INSERT INTO '+table+' VALUES ('+columns.map(()=>'?').join(',')+')';
        for(const row of records)db.run(insert,row);
        if(preview&&extra){
          db.run('CREATE TABLE customers (id,name)');
          for(const row of extra.rows)db.run('INSERT INTO customers VALUES (?,?)',row);
        }
        db.run('PRAGMA query_only=ON');
        if(!/^\s*(SELECT|WITH)\b/i.test(query)||query.trim().replace(/;$/,'').includes(';'))throw Error('Use one SELECT or WITH query.');
        if(preview){
          const stmt=db.prepare(query);
          try{
            const values=[];
            while(values.length<30&&stmt.step())values.push(stmt.get());
            return {columns:stmt.getColumnNames(),values};
          }finally{stmt.free()}
        }
        const actual=db.exec(query)[0];
        if(!actual)throw Error('No rows returned. Check your filters.');
        const expected=db.exec(reference)[0];
        const match=actual.values.length===expected.values.length && actual.values.every((row,i)=>
          row.length===expected.values[i].length&&row.every((v,j)=>v===expected.values[i][j]));
        let reason='';
        if(actual.columns.length!==expected.columns.length)reason='You sent '+actual.columns.length+' columns. The team needs '+expected.columns.length+'.';
        else if(actual.values.length!==expected.values.length)reason='You sent '+actual.values.length+' rows. The team needs '+expected.values.length+'.';
        else if(!match){
          const index=actual.values.findIndex((row,i)=>row.some((v,j)=>v!==expected.values[i][j]));
          const column=actual.values[index].findIndex((v,j)=>v!==expected.values[index][j]);
          reason='Check row '+(index+1)+', column '+(column+1)+'. The value or sort order differs.';
        }
        return {match,reason,columns:actual.columns,values:actual.values.slice(0,30)};
      }finally{db.close()}
    }
    const result=evaluate(rows);
    if(result.match){
      result.match=evaluate(alternate).match;
      if(!result.match)result.reason='The sample matches, but the result changes incorrectly when new records arrive.';
    }
    postMessage(result);
  }catch(error){postMessage({error:error.message})}
};
