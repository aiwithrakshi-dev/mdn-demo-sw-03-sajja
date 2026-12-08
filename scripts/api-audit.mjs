/*! Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ */
import fs from 'node:fs';
const base=process.env.AUDIT_URL || 'http://localhost:3000';
const rows=[];let failed=0;
function expect(name,actual,expected){const pass=actual===expected;rows.push({name,actual,expected,pass});console.log(pass?'PASS':'FAIL',name,actual);if(!pass)failed++;}
async function req(path,cookie='',body,method){const r=await fetch(base+'/api/v1'+path,{method:method??(body?'POST':'GET'),headers:{'Content-Type':'application/json','X-Requested-With':'XMLHttpRequest',...(cookie?{Cookie:cookie}:{})},...(body?{body:JSON.stringify(body)}:{})});let data;try{data=await r.json();}catch{data=null;}return{status:r.status,data,cookie:r.headers.get('set-cookie')?.split(';')[0]};}
const accounts=['owner@nandi.demo','editor@nandi.demo','compliance@nandi.demo','viewer@nandi.demo','owner@hampi.demo','admin@sajja.demo'];const cookies={};
expect('Unauthenticated private products',(await req('/products')).status,401);
for(const email of accounts){const r=await req('/auth/login','',{email,password:'Demo@12345'});expect(email+' login',r.status,200);cookies[email]=r.cookie;const me=await req('/auth/me',r.cookie);expect(email+' session',me.data?.user?.email,email);}
const owner=cookies[accounts[0]],editor=cookies[accounts[1]],compliance=cookies[accounts[2]],viewer=cookies[accounts[3]],hampi=cookies[accounts[4]];
const stores=await req('/stores',owner);expect('Agency sees 2 stores',stores.data?.stores?.length,2);
const hs=await req('/stores',hampi);expect('Store owner sees 1 store',hs.data?.stores?.length,1);
expect('Cross-tenant store query',(await req('/products?storeId=store_nandi_hampi',hampi)).status,404);
const pq=await req('/products?storeId=store_nandi_hampi',owner);const p=pq.data?.products?.[0];expect('Products available',Boolean(p?.id),true);
if(p){
 expect('Cross-tenant product detail',(await req('/products/'+p.id,hampi)).status,404);
 expect('Viewer cannot edit',(await req('/products/'+p.id,viewer,{field:'material',value:'cotton'},'PATCH')).status,403);
 expect('Editor cannot approve price',(await req('/products/'+p.id,editor,{field:'price',value:'1999'},'PATCH')).status,403);
 expect('Editor cannot accept declarations',(await req('/declarations/'+p.id,editor,{fields:{}})).status,403);
 expect('Bulk rejects unapproved field',(await req('/bulk',owner,{ids:[p.id],field:'orgId',value:'other'})).status,400);
 expect('Bulk refuses cross-tenant IDs',(await req('/bulk',hampi,{ids:[p.id],field:'material',value:'cotton'})).status,404);
 const before=p.material;const b=await req('/bulk',owner,{ids:[p.id],field:'material',value:'audit-fixture'});expect('Bulk saves',b.status,200);
 const reread=await req('/products/'+p.id,owner);expect('Bulk persists through API reread',reread.data?.product?.material,'audit-fixture');
 if(b.data?.batchId){const u=await req('/bulk/undo',owner,{batchId:b.data.batchId});expect('Bulk undo',u.status,200);const read=await req('/products/'+p.id,owner);expect('Undo restores original',read.data?.product?.material,before);}
}
const foods=await req('/products?storeId=store_nandi_malnad',owner);const food=foods.data?.products?.[0];if(food)expect('Empty human declaration rejected',(await req('/declarations/'+food.id,compliance,{fields:{}})).status,400);
fs.mkdirSync('docs/evidence',{recursive:true});fs.writeFileSync('docs/evidence/api-results.json',JSON.stringify({date:new Date().toISOString(),scope:'Implemented API smoke contracts only. Not full Section 16 coverage.',rows,failed},null,2));
fs.writeFileSync('docs/evidence/API_SMOKE.md','<!-- Sajja · Design & developed by mydesignnexus — https://www.mydesignnexus.in/ -->\n# API smoke evidence\n\n|Test|Actual|Expected|Status|\n|---|---|---|---|\n'+rows.map(r=>`|${r.name}|${r.actual}|${r.expected}|${r.pass?'PASS':'FAIL'}|`).join('\n')+'\n');
if(failed)process.exitCode=1;
