const assert=require('node:assert/strict');
const respond=require('./server.cjs');
const keys=require('./data/gts-2026-12.json').keys;
const [a,b]=keys.map(k=>k.spkiSha256);
const call=async(name,args)=>(await respond({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'pinbreak_'+name,arguments:args}})).result;
(async()=>{
 for(const k of keys){
   const r=await call('check_pin',{pin:'sha256/'+k.spkiSha256});
   assert.equal(r.structuredContent.issuerNames[0],k.name);
   assert(!JSON.stringify(r).includes(k.spkiSha256));
   assert.equal((await call('check_pin',{pin:k.certificateSha256})).structuredContent.kind,'fingerprint');
 }
 for(const args of [{pin:'x'},{pin:a,extra:1},null,{},[]])assert((await call('check_pin',args)).isError);
 for(const pins of [[],[a,null],Array(17).fill(a),['A'.repeat(43)+'=']])assert((await call('compare_pins',{pins,chain:[a]})).isError);
 for(const [chain,count] of [[[a],1],[[b],0]])assert.equal((await call('compare_pins',{pins:[a,a],chain})).structuredContent.matches,count);
 assert((await call('release_checklist',{})).structuredContent.worksheet.includes('Proposed issuer'));
 console.log('Passed issuer, fingerprint, validation, redaction, distinct overlap and checklist tests');
})().catch(e=>{console.error(e);process.exitCode=1});
