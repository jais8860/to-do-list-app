import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [task, setTask] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [filter, setFilter] = useState('all')
  const [editIndex, setEditIndex] = useState(null)

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('myTasks')
    return savedTasks ? JSON.parse(savedTasks) : []
  })

  useEffect(() => {
    localStorage.setItem('myTasks', JSON.stringify(tasks))
  }, [tasks])

  function addTask() {
    if (!task.trim()) {
      alert('Please enter a task!')
      return
    }

    if (editIndex !== null) {
      setTasks(tasks.map((item, index) =>
        index === editIndex
          ? { ...item, text: task, dueDate }
          : item
      ))
      setEditIndex(null)
    } else {
      setTasks([...tasks, {
        text: task,
        dueDate,
        completed: false
      }])
    }

    setTask('')
    setDueDate('')
  }

  function deleteTask(index) {
    setTasks(tasks.filter((_, i) => i !== index))

    if (editIndex === index) {
      setTask('')
      setDueDate('')
      setEditIndex(null)
    } else if (editIndex !== null && index < editIndex) {
      setEditIndex(editIndex - 1)
    }
  }

  function toggleTask(index) {
    setTasks(tasks.map((item, i) =>
      i === index
        ? { ...item, completed: !item.completed }
        : item
    ))
  }

  function editTask(index) {
    setTask(tasks[index].text)
    setDueDate(tasks[index].dueDate || '')
    setEditIndex(index)
  }

  function clearCompleted() {
    setTasks(tasks.filter(item => !item.completed))
    setTask('')
    setDueDate('')
    setEditIndex(null)
  }

  const completedCount = tasks.filter(
    item => item.completed
  ).length

  const pendingCount = tasks.length - completedCount

  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0

  const filteredTasks = tasks
    .map((item, index) => ({
      ...item,
      originalIndex: index
    }))
    .filter(item => {
      if (filter === 'completed') return item.completed
      if (filter === 'pending') return !item.completed
      return true
    })

  function formatDate(date) {
    if (!date) return 'No deadline'

    return new Date(date + 'T00:00:00')
      .toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
  }

  function isOverdue(item) {
    if (!item.dueDate || item.completed) return false

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return new Date(item.dueDate + 'T00:00:00') < today
  }

  return (
    <div className="container">
      <div className="todo-card">

        <header className="header">
          <div>
            <span className="welcome">WELCOME BACK 👋</span>
            <h1>My To-Do List</h1>
            <p>Organize your day, one task at a time!</p>
          </div>
          <div className="header-icon">✓</div>
        </header>

        <section className="stats">

          <div className="stat-card total">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
            <small>All your activities</small>
          </div>

          <div className="stat-card completed">
            <span>Completed</span>
            <h2>{completedCount}</h2>
            <small>Successfully finished</small>
          </div>

          <div className="stat-card pending">
            <span>Pending</span>
            <h2>{pendingCount}</h2>
            <small>Tasks to complete</small>
          </div>

        </section>

        <section className="progress-section">
          <div className="progress-heading">
            <h3>Your Progress</h3>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p>Keep going! Every small step counts.</p>
        </section>

        <section className="add-section">

          <h3>+ Add a New Task</h3>

          <div className="input-section">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addTask()
              }}
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button onClick={addTask} className="add-button">
              {editIndex !== null ? 'Update Task' : '+ Add Task'}
            </button>
          </div>

        </section>

        <section className="task-list">

          <div className="task-heading">
            <h3>My Tasks</h3>

            <button
              className="clear-button"
              onClick={clearCompleted}
              disabled={completedCount === 0}
            >
              Clear Completed
            </button>
          </div>

          <div className="filters">

            {['all', 'pending', 'completed'].map(item => (
              <button
                key={item}
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}

          </div>

          {filteredTasks.length === 0 ? (

            <div className="empty">
              <div className="empty-icon">📝</div>
              <h3>No tasks found!</h3>
              <p>Add a new task and get started.</p>
            </div>

          ) : (

            <div className="task-items">

              {filteredTasks.map(item => (

                <div
                  className={`task-item ${item.completed ? 'is-completed' : ''}`}
                  key={item.originalIndex}
                >

                  <input
                    type="checkbox"
                    checked={item.completed}
                    onChange={() => toggleTask(item.originalIndex)}
                  />

                  <div className="task-details">

                    <span className="task-name">
                      {item.text}
                    </span>

                    <small className={isOverdue(item) ? 'overdue' : ''}>
                      📅 {formatDate(item.dueDate)}
                      {isOverdue(item) && ' • Overdue'}
                    </small>

                  </div>

                  <div className="task-actions">

                    <button
                      className="edit-button"
                      onClick={() => editTask(item.originalIndex)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteTask(item.originalIndex)}
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

        <footer>
          Made with ❤️ | Stay Productive!
        </footer>

      </div>
    </div>
  )
}

export default App