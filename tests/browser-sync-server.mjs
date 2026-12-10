import http from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
const {default:worker}=await import(pathToFileURL(process.cwd()+'/worker/index.mjs'));
const sql = new DatabaseSync(':memory:');
sql.exec(readFileSync('migrations/0001_planner_accounts.sql','utf8'));
const keys=await crypto.subtle.generateKey({ name:'RSASSA-PKCS1-v1_5', modulusLength:2048, publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256' },true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);
jwk.kid='test';
const enc=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const prefix=enc({alg:'RS256',kid:'test'})+'.'+enc({iss:'https://team.cloudflareaccess.com',aud:['test'],exp:Math.floor(Date.now()/1000)+3600,email:'owner@example.com'});
const token=prefix+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,Buffer.from(prefix))).toString('base64url');
globalThis.fetch=async()=>Response.json({keys:[jwk]});
const env={CF_ACCESS_TEAM_DOMAIN:'team.cloudflareaccess.com',CF_ACCESS_AUD:'test',ALLOWED_EMAIL:'owner@example.com',
  PLANNERS:{prepare(query){const stmt=sql.prepare(query);return {bind:(...args)=>({first:async()=>stmt.get(...args),run:async()=>({meta:stmt.run(...args)})})};}},
  ASSETS:{fetch(request){const sw=new URL(request.url).pathname.endsWith('.js');return new Response(readFileSync(sw?'static/planner-offline.js':'dist/nextish-worker/index.html'),{headers:{'Content-Type':sw?'text/javascript':'text/html'}});}}
};
http.createServer(async (req,res)=>{
  const origin='http://localhost:8769';
  const headers=new Headers(req.headers);
  if (req.url==='/account/sign-in' || headers.get('cookie')?.includes('test_access=yes')) headers.set('Cf-Access-Jwt-Assertion',token);
  const body=req.method==='GET'?undefined:await Array.fromAsync(req).then(chunks=>Buffer.concat(chunks));
  if (req.url==='/cdn-cgi/access/logout') {
    res.writeHead(302,{'Location':'/#settings','Set-Cookie':'test_access=; Path=/; Max-Age=0'});return res.end();
  }
  const response=await worker.fetch(new Request(origin+req.url,{method:req.method,headers,body}),env);
  const result=Object.fromEntries(response.headers);
  if(req.url==='/account/sign-in') result['Set-Cookie']='test_access=yes; Path=/; HttpOnly';
  res.writeHead(response.status,result);res.end(Buffer.from(await response.arrayBuffer()));
}).listen(8769);
