// Run the actual bundled React client with min-document. This is not a browser.
// The shims below cover missing DOM properties, focus, storage and dialog methods.
// No CSS layout, native default actions, accessibility tree or visual output is emulated.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { setTimeout as delay } from 'node:timers/promises'
import Document from 'min-document/document.js'
import Element from 'min-document/dom-element.js'
import Text from 'min-document/dom-text.js'
import { keys } from '../src/model.js'

const html = readFileSync(new URL('../dist/Taskboard.html', import.meta.url), 'utf8')
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1]
Object.defineProperties(Element.prototype, {
  firstChild: { get() { return this.childNodes[0] || null } },
  lastChild: { get() { return this.childNodes.at(-1) || null } },
  options: { get() { return this.getElementsByTagName('option') } },
  textContent: {
    get() { return this.childNodes.map(node => node.textContent).join('') },
    set(text) {
      while (this.firstChild) this.removeChild(this.firstChild)
      if (text) this.appendChild(this.ownerDocument.createTextNode(String(text)))
    },
  },
})
for (const prop of ['textContent', 'nodeValue']) {
  Object.defineProperty(Text.prototype, prop, {
    get() { return this.data },
    set(value) { this.data = value },
  })
}
// React restores controlled radio siblings using this selector after a click.
Element.prototype.querySelectorAll = function (selector) {
  const group = /^input\[name="([^"]+)"\]\[type="radio"\]$/.exec(selector)
  if (!group) throw new Error('Unsupported test selector ' + selector)
  return this.getElementsByTagName('input').filter(node =>
    node.type === 'radio' && (node.name || node.getAttribute('name')) === group[1])
}
Element.prototype.focus = function () { this.ownerDocument.activeElement = this }
Element.prototype.showModal = function () { this.open = true }
Element.prototype.close = function () { this.open = false }

async function settle() {
  // Give React's scheduler time to finish the commit and passive effects.
  await delay(25)
}
async function mount(store = new Map()) {
  const document = new Document()
  document.oninput = null
  const root = document.createElement('div')
  root.id = 'root'
  document.body.appendChild(root)
  const window = {
    document, HTMLIFrameElement: class {}, HTMLElement: Element, Node: Element,
    addEventListener() {}, removeEventListener() {},
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
  }
  document.defaultView = window
  const errors = []
  const context = { document, window, console: { ...console, error: (...args) => errors.push(args) },
    navigator: { userAgent: 'min-document' }, setTimeout, clearTimeout, setImmediate, queueMicrotask }
  runInNewContext(script, context, { filename: 'Taskboard.inline.js' })
  await settle()
  const tags = name => root.getElementsByTagName(name)
  const by = (attribute, value) => tags('*').find(node => node.getAttribute(attribute) === value)
  const button = text => tags('button').find(node => node.textContent.trim() === text)
  const read = key => JSON.parse(store.get(key) ?? 'null')
  async function dispatch(node, type, changes = {}) {
    assert.ok(node, 'DOM target found for ' + type)
    Object.assign(node, changes)
    node.dispatchEvent({ type, target: node, bubbles: true, preventDefault() { this.defaultPrevented = true } })
    await settle()
    assert.deepEqual(errors, [])
  }
  return { tags, by, button, dispatch, read, store, root, document, errors }
}

test('standalone output embeds its CSS and entry script with no external assets', () => {
  assert.ok(html.includes('<style>') && script.length > 0)
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet|@import\s|url\(https?:/)
})

test('React mounts, focuses Quick add and renders the initial counts without a log', async () => {
  const ui = await mount()
  assert.equal(ui.document.title, '4 pending | Summit')
  assert.equal(ui.tags('li').length, 6)
  assert.equal(ui.document.activeElement, ui.by('id', 'new-title'))
  assert.equal(ui.by('role', 'progressbar').getAttribute('aria-valuenow'), '33')
  assert.equal(ui.read(keys.history), null)
  assert.deepEqual(ui.errors, [])
})

test('form rejects blanks, trims input, saves priority, resets focus and shows a timed toast', async () => {
  const ui = await mount()
  const input = ui.by('id', 'new-title')
  const form = ui.by('aria-label', 'Add task')
  await ui.dispatch(input, 'input', { value: '  ' })
  await ui.dispatch(form, 'submit')
  assert.ok(ui.root.textContent.includes('Enter a task name.'))
  assert.equal(ui.read(keys.tasks).length, 6)
  await ui.dispatch(input, 'input', { value: '  Revise hooks  ' })
  const high = ui.tags('input').find(n => n.type === 'radio' && n.value === 'High')
  await ui.dispatch(high, 'click', { checked: true })
  ui.document.activeElement = null
  await ui.dispatch(form, 'submit')
  const [first] = ui.read(keys.tasks)
  assert.equal(first.title, 'Revise hooks')
  assert.equal(first.priority, 'High')
  assert.equal(input.value, '')
  assert.equal(ui.document.activeElement, input)
  assert.equal(ui.document.title, '5 pending | Summit')
  assert.equal(ui.read(keys.history).length, 1)
  assert.ok(ui.by('class', 'toast')?.textContent.includes('Revise hooks'))
  await delay(2700)
  assert.equal(ui.by('class', 'toast'), undefined)
  assert.equal(ui.read(keys.history).length, 1)
})

test('completion, reopening, editing, cancellation and confirmed deletion update the correct record', async () => {
  const ui = await mount()
  const { by, dispatch, read, button } = ui
  const before = read(keys.tasks)[0]
  await dispatch(by('aria-label', 'Complete ' + before.title), 'click', { checked: true })
  assert.equal(ui.document.title, '3 pending | Summit')
  assert.equal(read(keys.tasks)[0].done, true)
  await dispatch(by('aria-label', 'Reopen ' + before.title), 'click', { checked: false })
  assert.equal(read(keys.tasks)[0].done, false)
  await dispatch(by('aria-label', 'Edit ' + before.title), 'click')
  await dispatch(by('id', 'edit-title'), 'input', { value: 'Edited task' })
  await dispatch(by('aria-label', 'Edit task'), 'submit')
  assert.equal(read(keys.tasks)[0].id, before.id)
  assert.equal(read(keys.tasks)[0].title, 'Edited task')
  await dispatch(by('aria-label', 'Delete Edited task'), 'click')
  await dispatch(button('Cancel'), 'click')
  assert.equal(read(keys.tasks).length, 6)
  await dispatch(by('aria-label', 'Delete Edited task'), 'click')
  await dispatch(button('Delete task'), 'click')
  assert.equal(read(keys.tasks).length, 5)
  assert.deepEqual(read(keys.history).map(e => e.kind), ['delete', 'edit', 'reopen', 'done'])
})

test('combined filters show the empty result, reset restores rows and search stays out of the log', async () => {
  const ui = await mount()
  await ui.dispatch(ui.button('Completed 2'), 'click')
  await ui.dispatch(ui.by('aria-label', 'Filter by priority'), 'change', { value: 'High' })
  assert.ok(ui.root.textContent.includes('No matching tasks'))
  assert.equal(ui.document.title, '4 pending | Summit')
  await ui.dispatch(ui.button('Clear filters'), 'click')
  assert.ok(ui.root.textContent.includes('Showing 6 of 6 tasks'))
  await ui.dispatch(ui.by('aria-label', 'Search tasks'), 'input', { value: 'DATABASE' })
  assert.ok(ui.root.textContent.includes('Showing 1 of 6 tasks'))
  assert.equal(ui.read(keys.history).length, 3)
})

test('a fresh React mount restores theme, tasks and activity without replaying the toast', async () => {
  const ui = await mount()
  await ui.dispatch(ui.by('aria-label', 'Switch to dark mode'), 'click')
  await ui.dispatch(ui.by('id', 'new-title'), 'input', { value: 'Check storage' })
  await ui.dispatch(ui.by('aria-label', 'Add task'), 'submit')
  const fresh = await mount(ui.store)
  assert.ok(fresh.by('data-theme', 'dark'))
  assert.ok(fresh.by('aria-label', 'Complete Check storage'))
  assert.equal(fresh.document.title, '5 pending | Summit')
  assert.equal(fresh.tags('ol')[0].childNodes.length, 2)
  assert.equal(fresh.read(keys.history).length, 2)
  assert.equal(fresh.by('class', 'toast'), undefined)
})

test('a saved empty list remains empty and malformed activity does not break mounting', async () => {
  const ui = await mount(new Map([[keys.tasks, '[]'], [keys.history, '{invalid']]))
  assert.equal(ui.document.title, '0 pending | Summit')
  assert.ok(ui.root.textContent.includes('No tasks yet'))
  assert.deepEqual(ui.read(keys.tasks), [])
  assert.equal(ui.tags('ol').length, 0)
})

test('adding under a filter reveals the new task and duplicate titles keep independent IDs', async () => {
  const ui = await mount()
  const title = ui.read(keys.tasks)[0].title
  await ui.dispatch(ui.button('Completed 2'), 'click')
  await ui.dispatch(ui.by('id', 'new-title'), 'input', { value: title })
  await ui.dispatch(ui.by('aria-label', 'Add task'), 'submit')
  const tasks = ui.read(keys.tasks)
  assert.equal(tasks[0].title, tasks[1].title)
  assert.notEqual(tasks[0].id, tasks[1].id)
  assert.ok(ui.root.textContent.includes('Showing 7 of 7 tasks'))
  await ui.dispatch(ui.by('aria-label', 'Complete ' + title), 'click', { checked: true })
  assert.equal(ui.read(keys.tasks)[0].done, true)
  assert.equal(ui.read(keys.tasks)[1].done, false)
})

test('activity retains the newest 100 records, expands, collapses and ignores repeated status clicks', async () => {
  const entries = Array.from({ length: 100 }, (_, i) =>
    ({ id: 'old-' + i, text: 'Test entry ' + i, kind: 'edit', time: 1700000000000 - i }))
  const ui = await mount(new Map([[keys.history, JSON.stringify(entries)]]))
  await ui.dispatch(ui.button('Pending 4'), 'click')
  await ui.dispatch(ui.button('Pending 4'), 'click')
  assert.equal(ui.read(keys.history).length, 100)
  assert.equal(ui.read(keys.history)[0].kind, 'filter')
  assert.equal(ui.read(keys.history)[1].id, 'old-0')
  assert.equal(ui.read(keys.history).at(-1).id, 'old-98')
  assert.equal(ui.tags('ol')[0].childNodes.length, 4)
  await ui.dispatch(ui.button('View all (100)'), 'click')
  assert.equal(ui.tags('ol')[0].childNodes.length, 100)
  await ui.dispatch(ui.button('Show less'), 'click')
  assert.equal(ui.tags('ol')[0].childNodes.length, 4)
})

test('storage failure raises a warning and leaves the current React session usable', async () => {
  const ui = await mount({
    get() { throw new Error('blocked') },
    set() { throw new Error('blocked') },
  })
  assert.ok(ui.root.textContent.includes('Local storage is unavailable'))
  await ui.dispatch(ui.by('id', 'new-title'), 'input', { value: 'Temporary task' })
  await ui.dispatch(ui.by('aria-label', 'Add task'), 'submit')
  assert.ok(ui.by('aria-label', 'Complete Temporary task'))
  assert.ok(ui.root.textContent.includes('Activity could not be saved'))
  assert.equal(ui.document.title, '5 pending | Summit')
})
