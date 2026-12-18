#!/usr/bin/env node
'use strict';
const {identify,normalise,compare}=require('./engine.cjs');
const worksheet=require('node:fs').readFileSync(require('node:path').join(__dirname,'release-check.txt'),'utf8');
const hash={type:'string',minLength:43,maxLength:64,description:'Public Base64 SHA-256 SPKI hash with optional sha256/ prefix'};
const list={type:'array',minItems:1,maxItems:16,items:hash};
const tools=[];
const handlers=new Map();
function add(name,description,properties,action){
  const required=Object.keys(properties);
  tools.push({name,description,inputSchema:{type:'object',properties,required,additionalProperties:false},
    annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}});
  handlers.set(name,async args=>{
    if(!object(args)||Object.keys(args).length!==required.length||required.some(k=>!Object.hasOwn(args,k)))throw Error();
    return action(args);
  });
}
add('pinbreak_check_pin','Identify an Android, OkHttp or iOS certificate pin offline. Detect CA public keys, full certificate fingerprints and placeholders.',{pin:hash},({pin})=>{
  if(!normalise(pin))throw Error();
  return identify(pin);
});
add('pinbreak_compare_pins','Count distinct matching SPKI hashes for a single host and pin group. Use eligible keys for one proposed chain. Does not validate TLS.',{pins:{...list,description:'App pins'},chain:{...list,description:'Eligible chain keys'}},({pins,chain})=>compare(pins,chain));
add('pinbreak_release_checklist','Get a device test worksheet for a mobile certificate rotation.',{},()=>({worksheet}));
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const versions=['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
async function respond(q){
  const fail=(code,message)=>({error:{code,message}});
  if(!object(q)||q.jsonrpc!=='2.0'||typeof q.method!=='string')return fail(-32600,'Invalid request');
  if(!Object.hasOwn(q,'id'))return;
  if(q.params!==undefined&&!object(q.params))return fail(-32602,'Invalid parameters');
  const p=q.params||{};
  switch(q.method){
    case 'initialize':return {result:{protocolVersion:versions.includes(p.protocolVersion)?p.protocolVersion:versions[0],capabilities:{tools:{}},serverInfo:{name:'pinbreak-mcp',version:'1.0.0'}}};
    case 'ping':return {result:{}};
    case 'tools/list':return {result:{tools}};
    case 'tools/call':{
      if(!handlers.has(p.name))return fail(-32602,'Unknown tool');
      try{
        const result=await handlers.get(p.name)(p.arguments===undefined?{}:p.arguments);
        return {result:{content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result}};
      }catch{return {result:{isError:true,content:[{type:'text',text:'Check the tool arguments. Use public Base64 SHA-256 values. Comparisons require 1 to 16 non-placeholder keys per group.'}]}}}
    }
    default:return fail(-32601,'Method not found');
  }
}
async function main(){
  let line='',overflow=false;
  process.stdin.setEncoding('utf8');
  for await(const chunk of process.stdin){
    const parts=chunk.split('\n');
    for(let i=0;i<parts.length;i++){
      if(line.length+parts[i].length>65536)overflow=true;
      if(!overflow)line+=parts[i];
      if(i===parts.length-1)break;
      let q,out;
      try{if(overflow)throw Error();q=JSON.parse(line);out=await respond(q)}
      catch{out={error:{code:-32700,message:'Invalid JSON or oversized request'}}}
      line='';overflow=false;
      if(out){
        const id=['string','number'].includes(typeof q?.id)?q.id:null;
        if(!process.stdout.write(JSON.stringify({jsonrpc:'2.0',id,...out})+'\n'))await require('node:events').once(process.stdout,'drain');
      }
    }
  }
}
if(require.main===module)main().catch(()=>{process.exitCode=1});
module.exports=respond;
