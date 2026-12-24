import { memo } from 'react'
import Icon from './Icon.jsx'

function TaskCard({ task, onToggle, onAction }) {
  const { title, done, priority } = task
  return (
    <li className={'task' + (done ? ' completed' : '')}>
      <label className="task-label">
        <input type="checkbox" checked={done} onChange={() => onToggle(task)}
          aria-label={(done ? 'Reopen ' : 'Complete ') + title} />
        <span className="box">{done && <Icon name="done" size={16} />}</span>
        <span className="task-name">{title}</span>
      </label>
      {priority && (
        <span className={'badge ' + priority}>
          {priority === 'High' && <Icon name="flag" size={13} />}
          {priority}
        </span>
      )}
      <div className="actions">
        {['edit', 'delete'].map(action => {
          const label = action === 'edit' ? 'Edit' : 'Delete'
          return <button key={action} type="button" className={'icon ' + action}
            title={label} aria-label={label + ' ' + title} onClick={() => onAction({ action, task })}>
            <Icon name={action} size={16} />
          </button>
        })}
      </div>
    </li>
  )
}

export default memo(TaskCard)
