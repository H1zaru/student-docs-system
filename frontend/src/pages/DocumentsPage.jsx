import { useState, useEffect } from 'react'
import api from '../api'
import DocumentCard from '../components/DocumentCard'
import DocumentForm from '../components/DocumentForm'

export default function DocumentsPage({ onLogout, onOpenTemplates, onOpenTasks }) {
  const [documents, setDocuments] = useState([])
  const [templates, setTemplates] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchDocuments = () => {
    api.get('/documents/').then((res) => {
      setDocuments(res.data)
      setLoading(false)
    })
  }

  const fetchTemplates = () => {
    api.get('/templates/').then((res) => setTemplates(res.data))
  }

  useEffect(() => {
    fetchDocuments()
    fetchTemplates()
  }, [])

  const statusLabels = {
    draft: 'Черновик',
    review: 'На согласовании',
    approved: 'Утверждён',
    rejected: 'Отклонён',
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Шапка */}
      <div className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Документооборот студсовета</h1>
        <div className="flex gap-4 items-center">
          {onOpenTemplates && (
            <button
              onClick={onOpenTemplates}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Шаблоны
            </button>
          )}
          <button
            onClick={onOpenTasks}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Задачи
          </button>
          <button
            onClick={onLogout}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Выйти
          </button>
        </div>
      </div>

      {/* Контент */}
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Документы</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {showForm ? 'Отмена' : '+ Создать документ'}
          </button>
        </div>

        {showForm && (
          <DocumentForm
            templates={templates}
            onCreated={() => { setShowForm(false); fetchDocuments() }}
          />
        )}

        {loading ? (
          <p className="text-gray-500">Загрузка...</p>
        ) : documents.length === 0 ? (
          <p className="text-gray-500">Документов пока нет</p>
        ) : (
          documents.map((doc) => (
            <DocumentCard
              key={doc.id}
              doc={doc}
              statusLabels={statusLabels}
              fetchDocuments={fetchDocuments}
            />
          ))
        )}
      </div>
    </div>
  )
}