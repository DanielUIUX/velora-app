const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const ts=require('typescript');
const source=ts.transpileModule(readFileSync('src/app/api/weddings/[weddingId]/invitation/save/route.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const doc=()=>({schema_version:1,template:{key:'bloom',style:{story_collection:'serata'}},hero:{names:'Ana & Andrei'},sections:{story:{image:''},gallery:{images:[]}}});
async function request(body,options={}){
 const record={};const exports={};
 const client={auth:{getUser:async()=>({data:{user:options.anonymous?null:{id:'owner'}}})},from(table){
  const query={select(){return query;},eq(key,value){(record.filters??=[]).push([key,value]);return query;},maybeSingle:async()=>({data:{id:'invitation',draft_version:7}}),update(value){record.update=value;return query;},in:async()=>({data:options.foreign?[]:[{id:'asset'}]}),single:async()=>options.race?{error:{code:'PGRST116'}}:{data:{id:'invitation',draft_version:8,status:'draft',template_key:'bloom'}}};return query;
 }};
 runInNewContext(source,{exports,require(name){if(name==='next/server')return{NextResponse:{json:(body,options={})=>({body,status:options.status||200})}};if(name.includes('supabase/server'))return{createClient:async()=>client};if(name.includes('story-collections'))return{isStoryCollection:key=>['serata','limona','perla','maison','bloom','sage','sylva','herbarium','la-serre'].includes(key)};if(name.includes('velora/invitation'))return{isVeloraInvitationDocumentV1:d=>d?.schema_version===1};throw Error(name);}});
 const result=await exports.POST({json:async()=>body},{params:Promise.resolve({weddingId:'wedding'})});return{...result,record};
}
test('requires an authenticated account',async()=>assert.equal((await request({}, {anonymous:true})).status,401));
test('rejects malformed documents',async()=>assert.equal((await request(null)).status,400));
test('collection cannot downgrade its billing template',async()=>{const d=doc();d.template.style.story_collection='maison';assert.equal((await request({document:d})).status,400);});
test('browser-only photo URLs cannot be persisted',async()=>{const d=doc();d.sections.story.image='blob:temporary';assert.equal((await request({document:d})).status,400);});
test('photo references must belong to the wedding',async()=>{const d=doc();d.sections.story.image='velora-media:asset';assert.equal((await request({document:d},{foreign:true})).status,400);});
test('stale drafts cannot overwrite newer edits',async()=>assert.equal((await request({document:doc(),expectedDraftVersion:6})).status,409));
test('save increments version and atomically checks the old version',async()=>{const d=doc();d.sections.story.image='velora-media:asset';const r=await request({document:d,expectedDraftVersion:7});assert.equal(r.status,200);assert.equal(r.record.update.draft_version,8);assert.ok(r.record.filters.some(([key,value])=>key==='draft_version'&&value===7));});
test('a simultaneous save returns a conflict',async()=>assert.equal((await request({document:doc(),expectedDraftVersion:7},{race:true})).status,409));
