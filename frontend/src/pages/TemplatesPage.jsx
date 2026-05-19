import { useState, useEffect } from 'react'
import api from '../api'

const DOCUMENT_TYPES = [
  { value: 'passport', label: 'Паспорт мероприятия' },
  { value: 'order', label: 'Приказ' },
  { value: 'memo', label: 'Служебная записка' },
  { value: 'protocol', label: 'Протокол собрания' },
  { value: 'report', label: 'Отчёт' },
]

export default function TemplatesPage({ onBack }) {
  const [templates, setTemplates] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [documentType, setDocumentType] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchTemplates = () => {
    api.get('/templates/').then((res) => setTemplates(res.data))
  }

  useEffect(() => { fetchTemplates() }, [])

  const submit = () => {
    setError('')
    setSuccess('')
    if (!name || !documentType || !file) {
      setError('Заполните все поля и загрузите .docx файл')
      return
    }

    const formData = new FormData()
    formData.append('name', name)
    formData.append('document_type', documentType)
    formData.append('description', description)
    formData.append('file', file)

    api.post('/templates/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
      .then((res) => {
        setSuccess(`Шаблон создан. Найдено полей: ${res.data.fields.length}`)
        setName('')
        setDocumentType('')
        setDescription('')
        setFile(null)
        setShowForm(false)
        fetchTemplates()
      })
      .catch(() => setError('Ошибка при загрузке шаблона'))
  }

  const deleteTemplate = (id) => {
    if (!confirm('Удалить шаблон?')) return
    api.delete(`/templates/${id}/`).then(fetchTemplates)
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow px-8 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Управление шаблонами</h1>
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800">
          ← Назад к документам
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Шаблоны</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            {showForm ? 'Отмена' : '+ Загрузить шаблон'}
          </button>
        </div>

        {success && (
          <div className="bg-green-100 text-green-700 p-3 rounded-lg mb-4">{success}</div>
        )}

        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h3 className="text-lg font-bold mb-4">Новый шаблон</h3>

            {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

            <input
              type="text"
              placeholder="Название шаблона"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            >
              <option value="">— Тип документа —</option>
              {DOCUMENT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>

            <textarea
              placeholder="Описание (необязательно)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4 h-20"
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Файл шаблона (.docx) с плейсхолдерами вида {`{{название_поля}}`}
              </label>
              <input
                type="file"
                accept=".docx"
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full border rounded-lg p-2"
              />
            </div>

            <button
              onClick={submit}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
            >
              Загрузить
            </button>
          </div>
        )}

        {templates.length === 0 ? (
          <p className="text-gray-500">Шаблонов пока нет</p>
        ) : (
          templates.map((t) => (
            <div key={t.id} className="bg-white p-5 rounded-xl shadow-md mb-4">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold">{t.name}</h3>
                  <p className="text-sm text-gray-500">{t.document_type}</p>
                  {t.description && <p className="text-sm text-gray-600 mt-1">{t.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {t.fields.map((f) => (
                      <span key={f.id} className="bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full">
                        {`{{${f.name}}}`}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => deleteTemplate(t.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Удалить
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}