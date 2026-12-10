function isDeepStrictEqual(left, right) {
  if (left === right) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object'
    || Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length
    && keys.every(key => Object.hasOwn(right, key) && isDeepStrictEqual(left[key], right[key]));
}

const scheduleFields = ['start', 'end', 'weekly', 'until'];

const empty = () => ({ version:2, tasks:[], events:[] });
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const title = value => typeof value === 'string' && value.trim().length > 0;
const id = value => typeof value === 'string' && value.length > 0;
const day = value => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
};
const time = value => typeof value === 'string' && value.length === 16
  && day(value.slice(0, 10)) && /^T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.slice(10));
const interval = value => time(value.start) && time(value.end) && value.end > value.start;
const completion = value => typeof value.completed === 'boolean'
  && (value.completedOn == null || (value.completed && day(value.completedOn)));
const unique = (list, valid) => Array.isArray(list) && list.every(valid)
  && new Set(list.map(item => item.id)).size === list.length;
const validStep = step => record(step) && id(step.id) && title(step.title) && step.title.length <= 200 && completion(step);
const validTask = task => record(task) && id(task.id) && title(task.title) && completion(task)
  && (task.dueDate === '' || day(task.dueDate))
  && (task.important === undefined || typeof task.important === 'boolean')
  && (task.minutes === null || (Number.isSafeInteger(task.minutes) && task.minutes > 0))
  && (task.steps === undefined || unique(task.steps, validStep));
const validEvent = event => record(event) && id(event.id) && title(event.title) && event.title.length <= 200
  && interval(event) && typeof event.weekly === 'boolean'
  && (event.until === '' || (event.weekly && day(event.until) && event.until >= event.start.slice(0, 10)))
  && record(event.exceptions) && Object.entries(event.exceptions).every(([date, edit]) =>
    day(date) && (edit === null || (record(edit) && title(edit.title) && edit.title.length <= 200 && interval(edit))));
const validPlanner = value => record(value) && value.version === 2
  && unique(value.tasks, validTask) && unique(value.events, validEvent);

function mergeValue(base, saved, incoming, kind, preferIncoming, conflict, alternatives = []) {
  if (isDeepStrictEqual(base, incoming) || isDeepStrictEqual(saved, incoming)) return saved;
  const hasAlternative = alternatives.some(value => !isDeepStrictEqual(value, saved));
  if (!hasAlternative && isDeepStrictEqual(base, saved)) return incoming;
  const choose = () => {
    conflict.found = true;
    return preferIncoming ? incoming : saved;
  };
  if (kind === 'steps' && [base, saved, incoming].every(value => value === undefined || Array.isArray(value))) {
    const lists = [base ?? [], saved ?? [], incoming ?? []];
    const maps = lists.map(steps => new Map(steps.map(step => [step.id, step])));
    const otherOrders = alternatives.filter(Array.isArray).map(steps => new Map(steps.map(step => [step.id, step])));
    const versions = new Map();
    for (const stepId of new Set(maps.flatMap(map => [...map.keys()]))) {
      const step = mergeValue(...maps.map(map => map.get(stepId)), 'item', preferIncoming, conflict,
        otherOrders.map(map => map.get(stepId)));
      if (step) versions.set(stepId, step);
    }
    const orders = lists.map(list => list.map(step => step.id).filter(id => versions.has(id)));
    const shared = orders.map(order => order.filter(id => orders.every(other => other.includes(id))));
    const contestedOrder = otherOrders.some(map => {
      const ids = shared[1].filter(id => map.has(id));
      return !isDeepStrictEqual(ids, [...map.keys()].filter(id => ids.includes(id)));
    });
    let order = orders[0];
    if (!isDeepStrictEqual(shared[1], shared[2])) {
      if (isDeepStrictEqual(shared[0], shared[1]) && !contestedOrder) order = orders[2];
      else if (isDeepStrictEqual(shared[0], shared[2])) order = orders[1];
      else {
        conflict.found = true;
        order = orders[preferIncoming ? 2 : 1];
      }
    } else order = orders[preferIncoming ? 2 : 1];
    order = [...order];
    for (const source of [orders[1], orders[2]]) {
      for (const [index, stepId] of source.entries()) {
        if (order.includes(stepId)) continue;
        const following = source.slice(index + 1).find(id => order.includes(id));
        order.splice(following === undefined ? order.length : order.indexOf(following), 0, stepId);
      }
    }
    return order.map(id => versions.get(id));
  }
  if (kind === 'scalar' || ![base, saved, incoming].every(record)) return choose();

  if (kind === 'item' && Object.hasOwn(base, 'exceptions')) {
    const schedule = item => scheduleFields.map(field => item[field]);
    const moves = item => !isDeepStrictEqual(schedule(base), schedule(item));
    const exceptions = item => !isDeepStrictEqual(base.exceptions, item.exceptions);
    if ((moves(saved) && exceptions(incoming)) || (moves(incoming) && exceptions(saved))) return choose();
  }

  const output = Object.create(null);
  const keys = new Set([...Object.keys(base), ...Object.keys(saved), ...Object.keys(incoming)]);
  const otherRecords = alternatives.filter(record);
  for (const group of [['completed', 'completedOn'], scheduleFields]) {
    if (kind !== 'item' || !keys.has(group[0])) continue;
    const values = [base, saved, incoming].map(item => group.map(key => item[key]));
    const selected = mergeValue(...values, 'scalar', preferIncoming, conflict,
      otherRecords.map(item => group.map(key => item[key])));
    group.forEach((key, index) => {
      keys.delete(key);
      if (selected[index] !== undefined) output[key] = selected[index];
    });
  }
  for (const key of keys) {
    const child = key === 'steps' && kind === 'item' ? 'steps'
      : key === 'exceptions' && kind === 'item' ? 'exceptions' : 'scalar';
    const next = mergeValue(base[key], saved[key], incoming[key], child, preferIncoming, conflict,
      otherRecords.map(item => item[key]));
    if (next !== undefined) output[key] = next;
  }
  if (kind === 'item' && output.steps?.length) {
    if (output.steps.some(step => !step.completed) && output.completed) {
      output.completed = false;
      output.completedOn = null;
    } else if (!output.completed && output.steps.every(step => step.completed)
      && [base, saved, incoming].every(task => task.steps?.some(step => !step.completed))) {
      output.completed = true;
      output.completedOn = output.steps.map(step => step.completedOn).filter(Boolean).sort().at(-1) ?? null;
    }
  }
  return output;
}

function mergePlanner(state, base, draft, replace) {
  for (const kind of ['tasks', 'events']) {
    const collections = [base, state.planner, draft].map(planner => new Map(planner[kind].map(item => [item.id, item])));
    for (const itemId of new Set(collections.flatMap(items => [...items.keys()]))) {
      const [previous, saved, incoming] = collections.map(items => items.get(itemId));
      if (!replace && isDeepStrictEqual(previous, incoming)) continue;
      const index = state.conflicts.findIndex(item => item.kind === kind && item.itemId === itemId);
      const existing = state.conflicts[index];
      const conflict = { found:false };
      const variants = [];
      const current = replace ? incoming : mergeValue(previous, saved, incoming, 'item', false, conflict);
      if (existing && replace) state.conflicts.splice(index, 1);
      if (!replace && (existing || conflict.found)) {
        const addVariant = candidate => {
          if (!variants.some(value => isDeepStrictEqual(value, candidate))) variants.push(candidate);
        };
        // Existing choices establish which fields are already contested, even when a device's base matches one choice.
        const alternatives = existing?.versions.map(item => item ?? undefined);
        for (const version of existing?.versions ?? [saved ?? null]) {
          for (const preferIncoming of [false, true]) {
            const candidate = mergeValue(previous, version ?? undefined, incoming, 'item', preferIncoming, conflict, alternatives) ?? null;
            addVariant(candidate);
          }
        }
        if (existing && variants.every((value, i) => isDeepStrictEqual(value, existing.versions[i]))
          && variants.length === existing.versions.length) continue;
        const updated = { kind, itemId, token:crypto.randomUUID(), versions:variants };
        if (existing) state.conflicts[index] = updated;
        else state.conflicts.push(updated);
      }
      if (current === undefined) collections[1].delete(itemId);
      else collections[1].set(itemId, current);
    }
    state.planner[kind] = [...collections[1].values()];
  }
}

const json = (value, status = 200) => Response.json(value, { status, headers:{ 'Cache-Control':'no-store' } });

async function readOperation(request) {
  const limit = 2 * 1024 * 1024;
  if (!request.body || Number(request.headers.get('Content-Length')) > limit) throw new Error('Invalid size');
  const reader = request.body.getReader();
  const decoder = new TextDecoder('utf-8', { fatal:true });
  let bytes = 0;
  let text = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.length;
    if (bytes > limit) {
      await reader.cancel();
      throw new Error('Request too large');
    }
    text += decoder.decode(value, { stream:true });
  }
  return JSON.parse(text + decoder.decode());
}

export async function plannerRequest(request, db, identity) {
  if (!db) return json({ error:'Planner sync is not configured.' }, 503);
  const { method } = request;
  let operation;
  if (method === 'POST') {
    if (request.headers.get('Origin') !== new URL(request.url).origin) return json({ error:'Invalid origin.' }, 403);
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') || '')) return json({ error:'Expected JSON.' }, 415);
    try { operation = await readOperation(request); } catch { return json({ error:'Invalid sync request.' }, 400); }
    if (!record(operation) || operation.identity !== identity) return json({ error:'The upload belongs to a different account.' }, 403);
    if (typeof operation.device !== 'string' || !/^[a-f0-9-]{36}$/.test(operation.device)
      || !Number.isSafeInteger(operation.sequence) || operation.sequence < 1
      || !Number.isSafeInteger(operation.epoch) || operation.epoch < 0
      || !['sync','restore','transfer','resolve','delete'].includes(operation.action)
      || (['sync','restore','transfer'].includes(operation.action)
        && (!validPlanner(operation.base) || !validPlanner(operation.draft)))) return json({ error:'Invalid sync request.' }, 400);
  } else if (method !== 'GET') return json({ error:'Method not allowed.' }, 405);

  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const row = await db.prepare('SELECT revision, state FROM planner_accounts WHERE identity = ?').bind(identity).first();
      const revision = row?.revision ?? 0;
      const state = row ? JSON.parse(row.state) : { epoch:0, planner:empty(), conflicts:[], receipts:{} };
      const result = () => ({ identity, revision, epoch:state.epoch, planner:state.planner, conflicts:state.conflicts });
      if (!operation) return json(result());
      if ((state.receipts[operation.device] ?? 0) >= operation.sequence) return json(result());
      if (operation.epoch !== state.epoch) return json({ ...result(), reason:'deleted' }, 409);
      if (['restore','transfer','delete'].includes(operation.action) && operation.revision !== revision) {
        return json({ ...result(), reason:'changed' }, 409);
      }

      if (operation.action === 'delete') {
        state.epoch++;
        state.planner = empty();
        state.conflicts = [];
        state.receipts = {};
      } else if (operation.action === 'resolve') {
        const index = state.conflicts.findIndex(conflict => conflict.token === operation.token);
        if (index < 0) return json({ ...result(), reason:'changed' }, 409);
        const { kind, itemId, versions } = state.conflicts[index];
        if (!Number.isInteger(operation.choice) || !Object.hasOwn(versions, operation.choice)) return json({ error:'Invalid choice.' }, 400);
        const selected = versions[operation.choice];
        const items = state.planner[kind].filter(item => item.id !== itemId);
        if (selected) items.push(selected);
        state.planner[kind] = items;
        state.conflicts.splice(index, 1);
      } else {
        mergePlanner(state, operation.base, operation.draft, operation.action === 'restore');
      }

      if (!validPlanner(state.planner)) return json({ error:'The combined planner is invalid.' }, 422);
      state.receipts[operation.device] = operation.sequence;
      const serialized = JSON.stringify(state);
      if (new TextEncoder().encode(serialized).length > 900 * 1024) return json({ error:'The account planner exceeds its storage allowance.' }, 413);
      const update = await db.prepare(`INSERT INTO planner_accounts (identity, revision, state) VALUES (?, ?, ?)
        ON CONFLICT(identity) DO UPDATE SET revision = excluded.revision, state = excluded.state
        WHERE planner_accounts.revision = ?`)
        .bind(identity, revision + 1, serialized, revision).run();
      if (update.meta.changes) return json({ ...result(), revision:revision + 1 });
    }
    return json({ error:'Planner changed during synchronization. Retry shortly.' }, 503);
  } catch {
    return json({ error:'Planner storage is temporarily unavailable.' }, 503);
  }
}
