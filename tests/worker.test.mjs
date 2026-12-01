import assert from 'node:assert/strict';
import worker, { SuggestionQuota } from '../worker/index.mjs';

const encoder = new TextEncoder();
const base64url = bytes => Buffer.from(bytes).toString('base64url');
const encodeJson = value => base64url(JSON.stringify(value));
const keys = await crypto.subtle.generateKey(
  { name:'RSASSA-PKCS1-v1_5', modulusLength:2048, publicExponent:new Uint8Array([1, 0, 1]), hash:'SHA-256' },
  true,
  ['sign', 'verify']
);
const publicKey = await crypto.subtle.exportKey('jwk', keys.publicKey);
publicKey.kid = 'test-key';
const issued = Math.floor(Date.now() / 1000);
const claims = { iss:'https://team.cloudflareaccess.com', aud:['audience'], exp:issued + 3600, email:'me@example.com' };

async function tokenFor(payload) {
  const unsigned = `${encodeJson({ alg:'RS256', kid:'test-key' })}.${encodeJson(payload)}`;
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', keys.privateKey, encoder.encode(unsigned));
  return `${unsigned}.${base64url(signature)}`;
}

let count = 0;
const state = { storage:{ sql:{ exec(query) {
  if (query.startsWith('INSERT')) return { toArray:() => count < 5 ? [{ count:++count }] : [] };
  return { toArray:() => [] };
} } } };
const quota = new SuggestionQuota(state);
const originalFetch = globalThis.fetch;
let openaiRequests = 0;
globalThis.fetch = async (url, options) => {
  if (String(url).endsWith('/cdn-cgi/access/certs')) return Response.json({ keys:[publicKey] });
  assert.equal(url, 'https://api.openai.com/v1/responses');
  const body = JSON.parse(options.body);
  assert.equal(body.store, false);
  assert.equal(body.text.format.type, 'json_schema');
  assert.deepEqual(JSON.parse(body.input), { title:'Write paper', dueDate:'', minutes:20 });
  openaiRequests++;
  return Response.json({ status:'completed', output:[{ content:[{ type:'output_text', text:'{"steps":["Choose a topic","Make an outline"]}' }] }] });
};

const env = {
  CF_ACCESS_TEAM_DOMAIN:'team.cloudflareaccess.com',
  CF_ACCESS_AUD:'audience',
  ALLOWED_EMAIL:'me@example.com',
  OPENAI_API_KEY:'server-only-test-key',
  ASSETS:{ fetch:() => new Response('private app') },
  SUGGESTION_QUOTA:{ idFromName:name => name, get:() => quota },
};
const token = await tokenFor(claims);
const req = (path, init = {}) => new Request(`https://next.example${path}`, init);
const headers = { 'Cf-Access-Jwt-Assertion':token, Origin:'https://next.example', 'Content-Type':'application/json' };
const body = JSON.stringify({ title:'Write paper', dueDate:'', minutes:20 });

try {
  assert.equal((await worker.fetch(req('/'), env)).status, 403);
  assert.equal((await worker.fetch(req('/', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, email:'other@example.com' }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, exp:issued - 1 }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, aud:['other'] }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/', { headers:{ 'Cf-Access-Jwt-Assertion':token + 'x' } }), env)).status, 403);
  assert.equal(await (await worker.fetch(req('/', { headers }), env)).text(), 'private app');
  assert.equal((await worker.fetch(req('/other-file', { headers }), env)).status, 404);
  assert.equal((await worker.fetch(req('/api/suggestions', { method:'POST', headers:{ ...headers, Origin:'https://other.example' }, body }), env)).status, 403);
  assert.equal((await worker.fetch(req('/api/suggestions', { method:'POST', headers, body:'{"title":""}' }), env)).status, 400);
  assert.equal((await worker.fetch(req('/api/suggestions', { method:'POST', headers, body:JSON.stringify({ title:'x', dueDate:'2030-02-30', minutes:null }) }), env)).status, 400);
  assert.equal((await worker.fetch(req('/api/suggestions', { method:'POST', headers, body:'x'.repeat(4097) }), env)).status, 413);
  for (let i = 0; i < 5; i++) {
    const response = await worker.fetch(req('/api/suggestions', { method:'POST', headers, body }), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { steps:['Choose a topic', 'Make an outline'] });
  }
  assert.equal((await worker.fetch(req('/api/suggestions', { method:'POST', headers, body }), env)).status, 429);
  assert.equal(openaiRequests, 5);
  console.log('Worker authentication, quota, and AI response handling passed.');
} finally {
  globalThis.fetch = originalFetch;
}
