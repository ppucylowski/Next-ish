const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const element = {
  addEventListener() {},
  focus() {},
  querySelector() { return element; },
};
const storage = new Map();
const context = {
  assert,
  clearTimeout() {},
  setTimeout() { return 1; },
  document: {
    getElementById() { return element; },
    querySelector() { return element; },
    querySelectorAll() { return []; },
  },
  location: { hash:'' },
  window: { addEventListener() {} },
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, value); },
  },
};

vm.runInNewContext(`${script}
  const makeEvent = (id, start, end, weekly = false, until = '', exceptions = {}) => ({
    id, title:id, start, end, weekly, until, exceptions
  });
  const classEvent = makeEvent('class', '2030-12-02T23:00', '2030-12-03T02:00', true);
  const overlapping = makeEvent('shift', '2030-12-03T01:00', '2030-12-03T03:00', true);
  const adjacent = makeEvent('adjacent', '2030-12-03T02:00', '2030-12-03T03:00', true);
  assert.equal(conflictingEvents(classEvent, overlapping), true);
  assert.equal(conflictingEvents(classEvent, adjacent), false);
  assert.equal(occurrencesBetween(classEvent, '2030-12-02', '2030-12-03').length, 1);
  assert.equal(occurrencesBetween(classEvent, '2030-12-03', '2030-12-04').length, 1);

  classEvent.exceptions['2030-12-02'] = null;
  const oneTime = makeEvent('single', '2030-12-03T01:00', '2030-12-03T01:30');
  assert.equal(conflictingEvents(classEvent, oneTime), false);
  classEvent.exceptions['2030-12-02'] = {
    title:'moved', start:'2030-12-05T09:00', end:'2030-12-05T10:00'
  };
  const sameTime = makeEvent('single', '2030-12-05T09:30', '2030-12-05T10:30');
  assert.equal(conflictingEvents(classEvent, sameTime), true);
  assert.equal(occurrencesBetween(classEvent, '2030-12-05', '2030-12-06')[0].title, 'moved');

  const finite = makeEvent('finite', '2030-12-02T09:00', '2030-12-02T10:00', true, '2030-12-09');
  assert.equal(occurrencesBetween(finite, '2030-12-16', '2030-12-17').length, 0);
  const long = makeEvent('long', '2030-12-02T09:00', '2030-12-10T09:00', true, '2030-12-20');
  assert.equal(seriesOverlapsItself(long), true);
  long.exceptions['2030-12-09'] = null;
  assert.equal(seriesOverlapsItself(long), false);

  const task = { id:'task', title:'Task', minutes:null, completed:false, dueDate:'' };
  assert.equal(isPlanner({ version:1, tasks:[task], events:[classEvent] }), true);
  assert.equal(isPlanner({ version:1, tasks:[task, task], events:[] }), false);
  assert.equal(isPlanner({ version:1, tasks:[], events:[{...classEvent, end:'invalid'}] }), false);
`, context);

console.log('Calendar recurrence, conflicts, and backup validation passed.');
