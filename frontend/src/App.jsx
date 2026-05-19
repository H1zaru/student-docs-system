import { useState } from 'react'
import LoginPage from './pages/LoginPage'
import DocumentsPage from './pages/DocumentsPage'
import TemplatesPage from './pages/TemplatesPage'
import TasksPage from './pages/TasksPage'

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('access'))
  const [page, setPage] = useState('documents')

  const getRole = () => {
    const token = localStorage.getItem('access')
    if (!token) return null
    try { return JSON.parse(atob(token.split('.')[1])).role }
    catch { return null }
  }

  const handleLogin = () => setIsLoggedIn(true)
  const handleLogout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setIsLoggedIn(false)
  }

  if (!isLoggedIn) return <LoginPage onLogin={handleLogin} />

  const role = getRole()

  if (page === 'templates' && role === 'admin') {
    return <TemplatesPage onBack={() => setPage('documents')} />
  }

  if (page === 'tasks') {
    return <TasksPage onBack={() => setPage('documents')} />
  }

  return (
    <DocumentsPage
      onLogout={handleLogout}
      onOpenTemplates={role === 'admin' ? () => setPage('templates') : null}
      onOpenTasks={() => setPage('tasks')}
    />
  )
}

export default App