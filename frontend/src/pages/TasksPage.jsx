import { useState, useEffect } from 'react'
import api from '../api'

const STATUS_LABELS = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  done: 'Выполнено',
  overdue: 'Просрочено',
}

const STATUS_COLORS = {
  pending: 'bg-gray-100 text-gray-700',
  in_progress: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
  overdue: 'bg-red-100 text-red-700',
}

export default function TasksPage({ onBack }) {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [assignedTo, setAssignedTo] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')

  const getRole = () => {
    const token = localStorage.getItem('access')
    if (!token) return null
    try { return JSON.parse(atob(token.split('.')[1])).role }
    catch { return null }
  }

  const role = getRole()

  const fetchTasks = () => {
    api.get('/tasks/').then((res) => {
      setTasks(res.data)
      setLoading(false)
    })
  }

  const fetchUsers = () => {
    api.get('/users/').then((res) => setUsers(res.data))
  }

  useEffect(() => {
    fetchTasks()
    if (role === 'admin' || role === 'chairman') fetchUsers()
  }, [])

  const createTask = () => {
    setError('')
    if (!title || !assignedTo || !dueDate) {
      setError('Заполните все обязательные поля')
      return
    }
    api.post('/tasks/', {
      title,
      description,
      assigned_to: parseInt(assignedTo),
      due_date: dueDate,
    })
      .then(() => {
        setTitle('')
        setDescription('')
        setAssignedTo('')
        setDueDate('')
        setShowForm(false)
        fetchTasks()
      })
      .catch(() => setError('Ошибка при создании задачи'))
  }

  const updateStatus = (taskId, newStatus) => {
    api.post(`/tasks/${taskId}/update_status/`, { status: newStatus })
      .then(fetchTasks)
  }

  const deleteTask = (taskId) => {
    if (!confirm('Удалить задачу?')) return
    api.delete(`/tasks/${taskId}/`).then(fetchTasks)
  }

  const isOverdue = (task) => {
    return task.status !== 'done' && new Date(task.due_date) < new Date()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Задачи</h1>
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800">
          ← Назад к документам
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Список задач</h2>
          {(role === 'admin' || role === 'chairman') && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
            >
              {showForm ? 'Отмена' : '+ Создать задачу'}
            </button>
          )}
        </div>

        {/* Форма создания */}
        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h3 className="text-lg font-bold mb-4">Новая задача</h3>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

            <input
              type="text"
              placeholder="Название задачи *"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <textarea
              placeholder="Описание (необязательно)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4 h-20"
            />

            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            >
              <option value="">— Назначить исполнителя *—</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.first_name} {u.last_name} ({u.username})
                </option>
              ))}
            </select>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Срок выполнения *</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full border rounded-lg p-3"
              />
            </div>

            <button
              onClick={createTask}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              Создать
            </button>
          </div>
        )}

        {/* Список задач */}
        {loading ? (
          <p className="text-gray-500">Загрузка...</p>
        ) : tasks.length === 0 ? (
          <p className="text-gray-500">Задач пока нет</p>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`bg-white p-5 rounded-xl shadow-md mb-4 ${isOverdue(task) ? 'border-l-4 border-red-500' : ''}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="text-lg font-bold">{task.title}</h3>
                  <p className="text-sm text-gray-500">Исполнитель: {task.assigned_to_name}</p>
                  <p className="text-sm text-gray-500">Поставил: {task.created_by_name}</p>
                  <p className={`text-sm font-medium mt-1 ${isOverdue(task) ? 'text-red-600' : 'text-gray-500'}`}>
                    Срок: {new Date(task.due_date).toLocaleDateString('ru-RU')}
                    {isOverdue(task) && ' — просрочено!'}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${STATUS_COLORS[task.status]}`}>
                  {STATUS_LABELS[task.status]}
                </span>
              </div>

              {task.description && (
                <p className="text-sm text-gray-600 mt-2 mb-3">{task.description}</p>
              )}

              <div className="flex gap-2 flex-wrap mt-3">
                {/* Смена статуса */}
                {task.status === 'pending' && (
                  <button
                    onClick={() => updateStatus(task.id, 'in_progress')}
                    className="bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 text-sm"
                  >
                    Взять в работу
                  </button>
                )}
                {task.status === 'in_progress' && (
                  <button
                    onClick={() => updateStatus(task.id, 'done')}
                    className="bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 text-sm"
                  >
                    Отметить выполненной
                  </button>
                )}
                {task.status === 'done' && (
                  <button
                    onClick={() => updateStatus(task.id, 'in_progress')}
                    className="bg-gray-500 text-white px-3 py-1.5 rounded-lg hover:bg-gray-600 text-sm"
                  >
                    Вернуть в работу
                  </button>
                )}

                {/* Удалить — только admin/chairman */}
                {(role === 'admin' || role === 'chairman') && (
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-red-500 hover:text-red-700 text-sm px-3 py-1.5"
                  >
                    Удалить
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}