export const priorities = ['High', 'Medium', 'Low']
export const statuses = ['All', 'Pending', 'Completed']
export const keys = {
  tasks: 'summit.tasks.v1',
  theme: 'summit.theme.v1',
  history: 'summit.activity.v1',
}
export const logLimit = 100

// Example records only. An explicitly saved empty array stays empty on reload.
export const examples = [
  { id: 's1', title: 'Review React lifecycle notes', priority: 'High', done: false },
  { id: 's2', title: 'Sketch the mobile dashboard', priority: 'Medium', done: false },
  { id: 's3', title: 'Prepare database lab queries', priority: 'High', done: false },
  { id: 's4', title: 'Organize lecture slides', priority: 'Low', done: false },
  { id: 's5', title: 'Write component test cases', priority: 'Medium', done: true },
  { id: 's6', title: 'Read the assignment brief', priority: 'Low', done: true },
]

export function isTask(item) {
  return typeof item?.title === 'string' && item.title.trim().length > 0 &&
    item.title.length <= 100 && priorities.includes(item.priority) && typeof item.done === 'boolean'
}

export function isLog(item) {
  return typeof item?.text === 'string' && item.text.length > 0 &&
    ['add', 'edit', 'done', 'reopen', 'delete', 'filter', 'theme'].includes(item.kind) &&
    Number.isFinite(item.time) && !Number.isNaN(new Date(item.time).getTime())
}

export function validList(value, valid) {
  if (!Array.isArray(value)) return false
  const ids = new Set()
  for (const item of value) {
    if (typeof item?.id !== 'string' || !item.id || ids.has(item.id) || !valid(item)) return false
    ids.add(item.id)
  }
  return true
}

export function summary(tasks) {
  const total = tasks.length
  const completed = tasks.filter(task => task.done).length
  return { total, completed, pending: total - completed,
    percent: total ? Math.round(completed * 100 / total) : 0 }
}

export function filterTasks(tasks, status, priority, search) {
  const query = search.trim().toLowerCase()
  return tasks.filter(task =>
    (status === 'All' || task.done === (status === 'Completed')) &&
    (priority === 'All' || task.priority === priority) &&
    task.title.toLowerCase().includes(query)
  )
}

export function uniqueId() {
  return globalThis.crypto?.randomUUID?.() ??
    Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}
