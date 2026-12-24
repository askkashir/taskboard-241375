import { useCallback, useContext, useEffect, useMemo, useState } from 'react'
import ActivityLogger from './components/class/ActivityLogger.jsx'
import Header from './components/functional/Header.jsx'
import MetricsSummary from './components/functional/MetricsSummary.jsx'
import TaskList from './components/functional/TaskList.jsx'
import TaskForm from './components/functional/TaskForm.jsx'
import TaskDialog from './components/functional/TaskDialog.jsx'
import CardWrapper from './components/functional/CardWrapper.jsx'
import { ThemeContext } from './context/ThemeContext.jsx'
import { useStoredState } from './hooks/useStoredState.js'
import { examples, filterTasks, isTask, keys, summary, uniqueId, validList } from './model.js'

const initialFilters = { status: 'All', priority: 'All', search: '' }

export default function App() {
  const [tasks, setTasks, saved] = useStoredState(keys.tasks, examples, list => validList(list, isTask))
  const [filters, setFilters] = useState(initialFilters)
  const [selected, setSelected] = useState(null)
  const [event, setEvent] = useState(null)
  const { saved: themeSaved } = useContext(ThemeContext)

  const stats = useMemo(() => summary(tasks), [tasks])
  const visible = useMemo(() =>
    filterTasks(tasks, filters.status, filters.priority, filters.search), [tasks, filters])

  useEffect(() => {
    document.title = stats.pending + ' pending | Summit'
  }, [stats.pending])

  const record = useCallback((kind, text) => {
    setEvent({ id: uniqueId(), kind, text, time: Date.now() })
  }, [])

  const add = useCallback(values => {
    const task = { ...values, done: false, id: uniqueId() }
    setTasks(list => [task, ...list])
    setFilters(initialFilters) // The new task should always be visible.
    record('add', 'Added “' + task.title + '”')
  }, [record, setTasks])

  const toggle = useCallback(task => {
    setTasks(list => list.map(item => item.id === task.id ? { ...item, done: !item.done } : item))
    record(task.done ? 'reopen' : 'done', (task.done ? 'Reopened “' : 'Completed “') + task.title + '”')
  }, [record, setTasks])

  function edit(task, values) {
    if (values.title !== task.title || values.priority !== task.priority) {
      setTasks(list => list.map(item => item.id === task.id ? { ...item, ...values } : item))
      record('edit', 'Edited “' + values.title + '”')
    }
    setSelected(null)
  }

  function remove(task) {
    setTasks(list => list.filter(item => item.id !== task.id))
    record('delete', 'Deleted “' + task.title + '”')
    setSelected(null)
  }

  function changeFilter(key, value) {
    if (value === filters[key]) return
    setFilters(current => ({ ...current, [key]: value }))
    // Search changes on every keystroke. Keep search text out of persisted logs.
    if (key !== 'search') record('filter', 'Filtered by ' + key + ' · ' + value)
  }

  function reset() {
    setFilters(initialFilters)
    record('filter', 'Cleared all filters')
  }

  return (
    <>
      <Header onActivity={record} />
      <main className="wrap">
        {(!saved || !themeSaved) &&
          <p className="warning" role="alert">Local storage is unavailable. Changes may be lost on reload.</p>}
        <MetricsSummary stats={stats} />
        <div className="columns">
          <TaskList tasks={visible} stats={stats} filters={filters} onFilter={changeFilter}
            onReset={reset} onToggle={toggle} onAction={setSelected} />
          <aside>
            <CardWrapper className="quick" headingId="add-title">
              <h2 id="add-title">Quick add</h2>
              <TaskForm onSave={add} />
            </CardWrapper>
            <ActivityLogger event={event} />
          </aside>
        </div>
        {selected && <TaskDialog selected={selected} onClose={() => setSelected(null)}
          onSave={edit} onDelete={remove} />}
      </main>
    </>
  )
}
