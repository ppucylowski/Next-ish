const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const storage = new Map();
const element = {
  hidden: false,
  addEventListener() {},
  focus() {},
  querySelector() { return null; },
  querySelectorAll() { return []; },
};
const context = {
  assert,
  clearTimeout() {},
  setTimeout() { return 1; },
  crypto: { getRandomValues(bytes) { bytes[0] = storage.size + 1; return bytes; } },
  CSS: { escape(value) { return value; } },
  document: {
    getElementById() { return element; },
    querySelector() { return element; },
    querySelectorAll() { return []; },
  },
  location: { hash:'#tasks' },
  window: { addEventListener() {}, confirm() { return true; } },
  localStorage: {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, value); },
  },
};

vm.runInNewContext(`${script}
  const task = { id:'task', title:'Write paper', minutes:20, completed:false, dueDate:'' };
  const event = {
    id:'event', title:'Class', start:'2030-12-02T09:00', end:'2030-12-02T10:00',
    weekly:true, until:'', exceptions:{'2030-12-09':null}
  };
  assert.equal(isPlanner({ version:1, tasks:[task], events:[event] }), true);
  tasks = [task];
  events = [event];
  task.steps = [
    { id:'one', title:'Choose topic', completed:false, completedOn:null },
    { id:'two', title:'Outline', completed:false, completedOn:null }
  ];
  assert.equal(isPlanner({ version:2, tasks, events }), true);
  assert.equal(isPlanner({ version:2, tasks:[{ ...task, steps:[task.steps[0], task.steps[0]] }], events }), false);
  assert.equal(isPlanner({ version:2, tasks:[{ ...task, steps:[{ ...task.steps[0], completedOn:'2030-12-02' }] }], events }), false);

  setStepCompleted('task', 'one', true);
  assert.equal(task.completed, false);
  assert.equal(task.steps[0].completedOn, localDay());
  setStepCompleted('task', 'two', true);
  assert.equal(task.completed, true);
  assert.equal(task.completedOn, localDay());
  setStepCompleted('task', 'one', false);
  assert.equal(task.completed, false);
  assert.equal(task.completedOn, null);
  assert.equal(task.steps[0].completedOn, null);

  window.confirm = () => false;
  setTaskCompleted('task', true);
  assert.equal(task.completed, false);
  assert.equal(task.steps[0].completed, false);
  window.confirm = () => true;
  setTaskCompleted('task', true);
  assert.equal(task.completed, true);
  assert.equal(task.steps[0].completedOn, localDay());
  setTaskCompleted('task', false);
  assert.equal(task.completed, false);
  assert.equal(task.steps.every(step => step.completed), true);
  addSteps(task, ['Find sources']);
  assert.equal(task.completed, false);
  assert.equal(task.steps.at(-1).title, 'Find sources');

  const saved = JSON.parse(localStorage.getItem(plannerStorageKey));
  assert.equal(saved.version, 2);
  assert.equal(saved.events[0].exceptions['2030-12-09'], null);
  assert.equal(saved.tasks[0].steps.length, 3);
`, context);

console.log('Step completion, migration, and planner preservation passed.');
