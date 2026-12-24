import { useEffect, useRef } from 'react'
import TaskForm from './TaskForm.jsx'

export default function TaskDialog({ selected, onSave, onDelete, onClose }) {
  const ref = useRef(null)
  const { task, action } = selected
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onCancel={onClose}>
      <h2 id="dialog-title">{action === 'edit' ? 'Edit task' : 'Delete task?'}</h2>
      {action === 'edit' ? (
        <TaskForm task={task} onSave={values => onSave(task, values)} onCancel={onClose} />
      ) : (
        <>
          <p>“{task.title}” will be removed from your list.</p>
          <div className="buttons">
            <button type="button" className="secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="primary danger" onClick={() => onDelete(task)}>Delete task</button>
          </div>
        </>
      )}
    </dialog>
  )
}
