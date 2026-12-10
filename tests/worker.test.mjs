import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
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
  assert.equal(await (await worker.fetch(req('/'), env)).text(), 'private app');
  assert.equal((await worker.fetch(req('/account/planner'), env)).status, 403);
  assert.equal((await worker.fetch(req('/account/planner', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, email:'other@example.com' }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/account/planner', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, exp:issued - 1 }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/account/planner', { headers:{ 'Cf-Access-Jwt-Assertion':await tokenFor({ ...claims, aud:['other'] }) } }), env)).status, 403);
  assert.equal((await worker.fetch(req('/account/planner', { headers:{ 'Cf-Access-Jwt-Assertion':token + 'x' } }), env)).status, 403);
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
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync(new URL('../migrations/0001_planner_accounts.sql', import.meta.url), 'utf8'));
  let failNextWrite = false;
  env.PLANNERS = { prepare(sql) {
    const statement = sqlite.prepare(sql);
    return { bind: (...values) => ({
      first: async () => statement.get(...values),
      run: async () => {
        if (failNextWrite) {
          failNextWrite = false;
          throw new Error('Unavailable');
        }
        return { meta:statement.run(...values) };
      },
    }) };
  } };
  const sync = async (operation, expected = 200, overrides = {}) => {
    const response = await worker.fetch(req('/account/planner', {
      headers, ...(operation ? { method:'POST', body:JSON.stringify(operation) } : {}), ...overrides
    }), env);
    const result = await response.json();
    assert.equal(response.status, expected, JSON.stringify(result));
    return result;
  };
  const planner = (...tasks) => ({ version:2, tasks, events:[] });
  const task = { id:'a', title:'Original', completed:false, dueDate:'', minutes:null };
  const base = planner(task);
  const operation = (draft, fields = {}) => ({
    action:'sync', identity:claims.email, epoch:0, sequence:1, device:crypto.randomUUID(), base, draft, ...fields
  });
  assert.deepEqual((await sync()).planner, planner());
  const initial = operation(base, { base:planner() });
  failNextWrite = true;
  await sync(initial, 503);
  assert.deepEqual((await sync()).planner, planner());
  assert.deepEqual((await sync(initial)).planner, base);
  assert.equal((await sync(initial)).revision, 1);
  const left = operation(planner({ ...task, title:'Laptop' }));
  const right = operation(planner({ ...task, dueDate:'2030-01-01' }));
  await Promise.all([sync(left), sync(right)]);
  assert.deepEqual((await sync()).planner.tasks[0], { ...task, title:'Laptop', dueDate:'2030-01-01' });
  const second = await sync(operation(planner({ ...task, title:'Phone' })));
  const third = await sync(operation(planner({ ...task, title:'Tablet' })));
  assert.deepEqual(new Set(third.conflicts[0].versions.map(item => item.title)), new Set(['Laptop','Phone','Tablet']));
  assert.ok(third.conflicts[0].versions.every(item => item.dueDate === '2030-01-01'));
  await sync(operation(base, { action:'resolve', token:second.conflicts[0].token, choice:0 }), 409);
  const chosen = third.conflicts[0].versions.findIndex(item => item.title === 'Phone');
  const resolved = await sync(operation(base, { action:'resolve', token:third.conflicts[0].token, choice:chosen }));
  assert.equal(resolved.planner.tasks[0].title, 'Phone');
  assert.equal(resolved.conflicts.length, 0);
  const lateBase = resolved.planner;
  const lateEdit = (title, minutes = null) => operation(
    planner({ ...lateBase.tasks[0], title, minutes }), { base:lateBase });
  const laptop = await sync(lateEdit('Laptop'));
  await sync(lateEdit('Tablet'));
  const late = await sync(operation(planner({ ...laptop.planner.tasks[0], title:'Desktop', minutes:15 }),
    { base:laptop.planner }));
  const lateConflict = late.conflicts[0];
  assert.deepEqual(new Set(lateConflict.versions.map(item => item.title)), new Set(['Laptop','Tablet','Desktop']));
  assert.ok(lateConflict.versions.every(item => item.minutes === 15));
  await sync(operation(late.planner, { action:'resolve', token:lateConflict.token,
    choice:lateConflict.versions.findIndex(item => item.title === 'Laptop') }));
  const beforeSteps = await sync();
  const steps = ['one', 'two', 'three'].map(id => ({ id, title:id, completed:false }));
  const ordered = { ...task, id:'ordered', steps };
  const withSteps = await sync(operation(planner(beforeSteps.planner.tasks[0], ordered), { base:beforeSteps.planner }));
  const orderBase = withSteps.planner;
  const orderDraft = list => planner(orderBase.tasks[0], { ...ordered, steps:list });
  const firstOrder = await sync(operation(orderDraft([steps[1], steps[0], steps[2]]), { base:orderBase }));
  await sync(operation(orderDraft([steps[0], steps[2], steps[1]]), { base:orderBase }));
  const renamed = await sync(operation(orderDraft([{ ...steps[0], title:'renamed' }, steps[1], steps[2]]), { base:orderBase }));
  const orderConflict = renamed.conflicts.find(conflict => conflict.itemId === 'ordered');
  assert.ok(orderConflict.versions.length >= 2);
  assert.ok(orderConflict.versions.every(version => version.steps.find(step => step.id === 'one').title === 'renamed'));
  const lateReorder = await sync(operation(orderDraft([steps[2], steps[1], steps[0]]), { base:firstOrder.planner }));
  const reorderConflict = lateReorder.conflicts.find(conflict => conflict.itemId === 'ordered');
  assert.deepEqual(new Set(reorderConflict.versions.map(version => version.steps.map(step => step.id).join(','))),
    new Set(['two,one,three','one,three,two','three,two,one']));
  assert.ok(reorderConflict.versions.every(version => version.steps.find(step => step.id === 'one').title === 'renamed'));
  const cleared = await sync(operation(lateReorder.planner, { action:'resolve', token:reorderConflict.token, choice:0 }));
  await sync(operation(resolved.planner, { base:cleared.planner }));
  const otherEmail = 'another@example.com';
  const otherToken = await tokenFor({ ...claims, email:otherEmail });
  const other = await worker.fetch(req('/account/planner', { headers:{ 'Cf-Access-Jwt-Assertion':otherToken } }),
    { ...env, ALLOWED_EMAIL:otherEmail });
  assert.deepEqual((await other.json()).planner, planner());
  const crossed = await worker.fetch(req('/account/planner', {
    method:'POST', headers:{ ...headers, 'Cf-Access-Jwt-Assertion':otherToken }, body:JSON.stringify(initial)
  }), { ...env, ALLOWED_EMAIL:otherEmail });
  assert.equal(crossed.status, 403);
  const series = { id:'series', title:'Class', start:'2030-12-02T09:00', end:'2030-12-02T10:00',
    weekly:true, until:'', exceptions:{} };
  const beforeRestore = { ...resolved.planner, events:[series] };
  const withSeries = await sync(operation(beforeRestore, { base:resolved.planner }));
  const movedSeries = { ...series, start:'2030-12-03T09:00', end:'2030-12-03T10:00' };
  await sync(operation({ ...withSeries.planner, events:[movedSeries] }, {
    action:'restore', revision:withSeries.revision, base:withSeries.planner
  }));
  const skipped = { ...series, exceptions:{ '2030-12-09':null } };
  const recurringConflict = await sync(operation({ ...withSeries.planner, events:[skipped] }, { base:withSeries.planner }));
  assert.deepEqual(recurringConflict.conflicts[0].versions, [movedSeries, skipped]);
  const deletion = operation(base, { action:'delete', revision:recurringConflict.revision });
  const deleted = await sync(deletion);
  assert.deepEqual(deleted.planner, planner());
  assert.equal((await sync(deletion)).epoch, 1);
  assert.equal((await sync(operation(base), 409)).reason, 'deleted');
  sqlite.close();
  console.log('Planner account isolation, concurrent edits, conflicts, retries, and deletion passed.');
  console.log('Worker authentication, quota, and AI response handling passed.');
} finally {
  globalThis.fetch = originalFetch;
}
