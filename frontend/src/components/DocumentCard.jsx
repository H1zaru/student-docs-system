import { useState } from 'react'
import api from '../api'

export default function DocumentCard({ doc, statusLabels, fetchDocuments }) {
  const [rejectComment, setRejectComment] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)

  // Читаем роль из токена
  const getRole = () => {
    const token = localStorage.getItem('access')
    if (!token) return null
    try {
      return JSON.parse(atob(token.split('.')[1])).role
    } catch { return null }
  }

  const role = getRole()

  const statusColor = {
    draft: 'bg-gray-100 text-gray-700',
    review: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }

  const submit = () => {
    api.post(`/documents/${doc.id}/submit/`).then(fetchDocuments)
  }

  const approve = () => {
    api.post(`/documents/${doc.id}/approve/`).then(fetchDocuments)
  }

  const reject = () => {
    if (!rejectComment.trim()) return
    api.post(`/documents/${doc.id}/reject/`, { comment: rejectComment })
      .then(() => {
        setRejectComment('')
        setShowRejectForm(false)
        fetchDocuments()
      })
  }

  const download = () => {
    const token = localStorage.getItem('access')
    window.open(`http://127.0.0.1:8000/api/documents/${doc.id}/download/?token=${token}`)
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mb-4">
      {/* Заголовок и статус */}
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-lg font-bold">{doc.title}</h3>
          {doc.event_name && (
            <p className="text-sm text-gray-500">Мероприятие: {doc.event_name}</p>
          )}
          <p className="text-sm text-gray-500">Шаблон: {doc.template_name}</p>
          <p className="text-sm text-gray-500">Автор: {doc.author_name}</p>
          <p className="text-sm text-gray-400">
            {new Date(doc.created_at).toLocaleDateString('ru-RU')}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor[doc.status]}`}>
          {statusLabels[doc.status]}
        </span>
      </div>

      {/* Причина отклонения */}
      {doc.status === 'rejected' && doc.rejection_comment && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mt-2 mb-3 text-sm">
          <span className="font-medium">Причина отклонения:</span> {doc.rejection_comment}
        </div>
      )}

      {/* Значения полей */}
      {doc.field_values && doc.field_values.length > 0 && (
        <div className="mt-3 mb-4 border-t pt-3 grid grid-cols-2 gap-1">
          {doc.field_values.map((fv) => (
            <p key={fv.id} className="text-sm text-gray-600">
              <span className="font-medium">{fv.field_name}:</span> {fv.value}
            </p>
          ))}
        </div>
      )}

      {/* Форма отклонения */}
      {showRejectForm && (
        <div className="mt-3 mb-3">
          <textarea
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            placeholder="Укажите причину отклонения..."
            className="w-full border rounded-lg p-3 h-20 text-sm"
          />
          <div className="flex gap-2 mt-2">
            <button
              onClick={reject}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm"
            >
              Подтвердить отклонение
            </button>
            <button
              onClick={() => { setShowRejectForm(false); setRejectComment('') }}
              className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 text-sm"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Кнопки действий */}
      <div className="flex gap-2 mt-3 flex-wrap">
        {/* Отправить на согласование — автор, черновик */}
        {doc.status === 'draft' && (
          <button
            onClick={submit}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
          >
            Отправить на согласование
          </button>
        )}

        {/* Утвердить / Отклонить — chairman или admin, статус review */}
        {doc.status === 'review' && (role === 'chairman' || role === 'admin') && (
          <>
            <button
              onClick={approve}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
            >
              Утвердить
            </button>
            <button
              onClick={() => setShowRejectForm(!showRejectForm)}
              className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm"
            >
              Отклонить
            </button>
          </>
        )}

        {/* Скачать — всегда */}
        <button
          onClick={download}
          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 text-sm"
        >
          Скачать DOCX
        </button>
      </div>
    </div>
  )
}