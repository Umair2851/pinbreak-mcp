(() => {
  'use strict';
  const empty='47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=';
  const zero='A'.repeat(43)+'=';
  const we2='vh78KSg1Ry4NaqGDV10w/cTb9VH3BQUZoCWNa93W/EY=';
  const guide='https://pinbreak.dev/gts-certificate-rotation';
  const limit='A static match cannot establish trust or connectivity. Test the supported build in staging.';
  function normalise(value){
    if(typeof value!=='string'||value.length>64)return null;
    const pin=value.trim().replace(/^sha256\//i,'');
    if(!/^[A-Za-z0-9+/]{43}=?$/.test(pin)||btoa(atob(pin)).replace(/=$/,'')!==pin.slice(0,43))return null;
    return pin.slice(0,43)+'=';
  }
  function load(){return {db:require('./data/pindb.json'),gts:require('./data/gts-2026-12.json')}}
  async function identify(value){
    const hash=normalise(value);
    if(!hash)return {kind:'invalid',label:'Check the format',detail:'Paste a single Base64 SHA-256 value, with or without sha256/. It should decode to 32 bytes.'};
    const data=await load();
    if(hash===empty)return {kind:'empty',label:'Hash of empty input',detail:'A command may have hashed an empty file or a failed pipeline. Check the public key source before relying on this backup.'};
    if(hash===zero)return {kind:'zero',label:'32 zero bytes',detail:'This looks like a placeholder. Check the release configuration for a real backup key.'};
    if(!data)return {kind:'unavailable',label:'Reference data unavailable',detail:'Try again to load the public CA data.'};
    const {db,gts}=data;
    const extra=gts.keys.find(k=>k.spkiSha256===hash);
    if(extra)return {kind:'ca',label:extra.name+' · '+extra.type,issuerNames:[extra.name],asOf:gts.verified,guide,limit,
      detail:'Google Trust Services lists this intermediate under '+extra.root+'. Ask your provider which chain your app will see.'};
    const key=db.k.findIndex(k=>k[0]===hash);
    if(key===-1){
      const fingerprint=gts.keys.find(k=>k.certificateSha256===hash)?.name||db.c.find(c=>c[1]===hash)?.[3];
      if(fingerprint)return {kind:'fingerprint',label:'Certificate fingerprint',detail:'This matches the whole certificate for '+fingerprint+'. For SPKI pinning, verify the hash of the public key information instead.',limit};
      return {kind:'unknown',label:'No CA match in this snapshot',detail:'This could be a server key, a private CA or a key outside the snapshot. Compare it with your own intended chain before drawing a conclusion.',limit};
    }
    const records=db.c.filter(c=>c[0]===key);
    const names=[...new Set(records.map(c=>c[3]).filter(Boolean))].slice(0,3);
    const label=(names.join(' / ')||'CA public key')+' · '+db.kl[db.k[key][2]];
    const next=hash===we2?'Ask your provider which issuer will replace WE2. Check the oldest supported build against that chain in staging.':'Check whether this key appears in the chain your provider will serve to the app. A CA can issue several certificates with the same key.';
    return {kind:'ca',label,issuerNames:names,asOf:'2026-12-11',limit,
      detail:'Public key match in '+records.length+(records.length===1?' certificate record. ':' certificate records. ')+next,
      ...(hash===we2?{guide}:{})};
  }
  function compare(pins,chain){
    function list(values){
      if(!Array.isArray(values)||!values.length||values.length>16)throw new TypeError('Use 1 to 16 pins per list.');
      const keys=Array.from(values,normalise);
      if(keys.includes(null))throw new TypeError('Each entry must be a Base64 SHA-256 hash.');
      if(keys.includes(empty)||keys.includes(zero))throw new TypeError('Replace empty hashes and zero placeholders with real public key pins.');
      return [...new Set(keys)];
    }
    const left=list(pins),right=list(chain);
    const matches=left.filter(k=>right.includes(k)).length;
    return {distinctPins:left.length,distinctChainKeys:right.length,matches,
      detail:matches?'Check every other required pin group for this host.':'Check that you used the right host, pin group and chain before switching.',
      limit,guide};
  }
  module.exports=Object.freeze({normalise,identify,compare,load});
})();
