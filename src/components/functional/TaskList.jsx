import { priorities, statuses } from '../../model.js'
import CardWrapper from './CardWrapper.jsx'
import Icon from './Icon.jsx'
import TaskCard from './TaskCard.jsx'

export default function TaskList({ tasks, stats, filters, onFilter, onReset, onToggle, onAction }) {
  const counts = { All: stats.total, Pending: stats.pending, Completed: stats.completed }
  const filtered = filters.status !== 'All' || filters.priority !== 'All' || filters.search !== ''
  return (
    <CardWrapper className="tasks" headingId="task-title">
      <div className="list-top">
        <h2 id="task-title">My tasks</h2>
        <div className="search">
          <Icon name="search" size={16} />
          <input type="search" value={filters.search} placeholder="Search tasks" aria-label="Search tasks"
            onChange={event => onFilter('search', event.target.value)} />
        </div>
      </div>
      <div className="filters">
        <div className="statuses" role="group" aria-label="Filter by status">
          {statuses.map(status => (
            <button type="button" key={status} aria-pressed={filters.status === status}
              onClick={() => onFilter('status', status)}>
              {status} <span>{counts[status]}</span>
            </button>
          ))}
        </div>
        <div className="select">
          <Icon name="filter" size={15} />
          <select aria-label="Filter by priority" value={filters.priority}
            onChange={event => onFilter('priority', event.target.value)}>
            <option value="All">All priorities</option>
            {priorities.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <Icon name="chevron" size={14} />
        </div>
      </div>
      {tasks.length ? (
        <ul className="task-rows">
          {tasks.map(task => <TaskCard key={task.id} task={task} onToggle={onToggle} onAction={onAction} />)}
        </ul>
      ) : (
        <div className="empty" role="status">
          <Icon name="list" size={30} />
          <h3>{stats.total ? 'No matching tasks' : 'No tasks yet'}</h3>
          <p>{stats.total ? 'Try another priority, status or search.' : 'Use Quick add to create your first task.'}</p>
        </div>
      )}
      <div className="list-bottom">
        <span aria-live="polite">Showing {tasks.length} of {stats.total} tasks</span>
        {filtered && <button type="button" className="link" onClick={onReset}>Clear filters</button>}
      </div>
    </CardWrapper>
  )
}
