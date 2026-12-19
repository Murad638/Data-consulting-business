'use strict';
importScripts('vendor/sql-wasm.js','vendor/sql-wasm-binary.js');
self.onmessage=async({data:{sql,expected}})=>{
 try{
  sql=sql.trim().replace(/;$/,'');
  if(!/^(select|with)\b/i.test(sql)||sql.includes(';'))throw Error('Use one SELECT query.');
  const SQL=await initSqlJs({wasmBinary:Uint8Array.from(atob(self.prodeltaSqlWasm),c=>c.charCodeAt(0))});
  let output='',ok=true;
  const datasets=[
   "(1,'Ana',80,'paid'),(2,'Tom',50,'pending'),(3,'Ana',20,'paid'),(4,'Leo',60,'paid')",
   "(1,'Leo',10,'paid'),(2,'Tom',20,'paid'),(3,'Ana',20,'paid'),(4,'Tom',15,'pending'),(5,'Leo',75,'paid')"
  ];
  for(const rows of datasets){
   const db=new SQL.Database();
   db.run('CREATE TABLE orders(id INTEGER,customer TEXT,amount INTEGER,status TEXT);INSERT INTO orders VALUES '+rows+';PRAGMA query_only=ON;');
   const target=db.exec(expected)[0].values;
   const result=db.exec('SELECT * FROM ('+sql+'\n) LIMIT 10')[0]?.values||[];
   if(!output)output=result.map(row=>row.join(' · ')).join(', ').slice(0,200)||'No rows';
   if(JSON.stringify(target)!==JSON.stringify(result))ok=false;
   db.close();
  }
  postMessage({ok,output});
 }catch(e){postMessage({error:e.message});}
};
