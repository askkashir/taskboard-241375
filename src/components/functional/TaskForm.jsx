import { useEffect, useRef, useState } from 'react'
import { priorities } from '../../model.js'
import Icon from './Icon.jsx'

export default function TaskForm({ onSave, task, onCancel }) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [priority, setPriority] = useState(task?.priority ?? 'Medium')
  const [error, setError] = useState(false)
  const input = useRef(null)
  const field = task ? 'edit-title' : 'new-title'

  useEffect(() => { input.current.focus({ preventScroll: true }) }, [])

  function submit(event) {
    event.preventDefault()
    if (!title.trim()) {
      setError(true)
      input.current.focus()
      return
    }
    onSave({ title: title.trim(), priority })
    if (!task) {
      setTitle('')
      setPriority('Medium')
      input.current.focus({ preventScroll: true })
    }
  }

  return (
    <form onSubmit={submit} aria-label={task ? 'Edit task' : 'Add task'}>
      <label htmlFor={field}>Task name</label>
      <input id={field} ref={input} type="text" value={title} maxLength={100}
        placeholder="What needs doing?" autoComplete="off" aria-invalid={error}
        aria-describedby={error ? field + '-error' : undefined}
        onChange={event => { setTitle(event.target.value); setError(false) }} />
      {error && <p className="error" role="alert" id={field + '-error'}>Enter a task name.</p>}
      <fieldset>
        <legend>Priority</legend>
        <div className="choices">
          {priorities.map(level => (
            <label key={level} className={'choice ' + level}>
              <input type="radio" name={field + '-priority'} value={level}
                checked={priority === level} onChange={event => setPriority(event.target.value)} />
              <span><i className="dot" />{level}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="buttons">
        {task && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="primary">
          <Icon name={task ? 'done' : 'plus'} />{task ? 'Save changes' : 'Add task'}
        </button>
      </div>
    </form>
  )
}
