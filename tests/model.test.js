import test from 'node:test'
import assert from 'node:assert/strict'
import { examples, filterTasks, summary, validList, isTask, isLog } from '../src/model.js'
import { readStored, writeStored } from '../src/storage.js'

test('summary counts all tasks, rounds percentages and handles zero tasks', () => {
  assert.deepEqual(summary(examples), { total: 6, completed: 2, pending: 4, percent: 33 })
  assert.deepEqual(summary([]), { total: 0, completed: 0, pending: 0, percent: 0 })
  assert.equal(summary(examples.filter(item => item.done)).percent, 100)
})

test('filters intersect and search ignores case and surrounding spaces', () => {
  const matches = filterTasks(examples, 'Pending', 'High', ' REACT ')
  assert.deepEqual(matches.map(task => task.id), ['s1'])
  assert.deepEqual(filterTasks(examples, 'Completed', 'High', ''), [])
  assert.equal(filterTasks(examples, 'All', 'Medium', '').length, 2)
  assert.equal(filterTasks(examples, 'All', 'All', '').length, 6)
})

test('storage validation accepts an empty collection and rejects duplicate IDs and malformed values', () => {
  const one = examples[0]
  assert.ok(validList([], isTask))
  assert.ok(validList(examples, isTask))
  assert.ok(!validList([one, one], isTask))
  for (const bad of [null, {}, { ...one, title: '  ' }, { ...one, priority: 'Urgent' }, { ...one, done: 0 }]) {
    assert.ok(!validList([bad], isTask))
  }
  const log = { id: 'log', kind: 'add', time: 100, text: 'Test' }
  assert.ok(validList([log], isLog))
  assert.ok(!validList([{ ...log, time: 1e40 }], isLog))
})

test('invalid JSON, denied reads and failed writes do not crash the storage helpers', () => {
  globalThis.window = { localStorage: {
    getItem: () => '{bad',
    setItem: () => { throw new Error('full') },
  } }
  try {
    assert.equal(readStored('x', 'default', Boolean), 'default')
    assert.equal(writeStored('x', []), false)
    window.localStorage.getItem = () => { throw new Error('denied') }
    assert.equal(readStored('x', 'default', Boolean), 'default')
  } finally {
    delete globalThis.window
  }
})
