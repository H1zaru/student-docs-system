import { useState, useEffect } from 'react'
import api from '../api'

export default function DocumentForm({ templates, onCreated }) {
  const [title, setTitle] = useState('')
  const [eventName, setEventName] = useState('')
  const [templateId, setTemplateId] = useState('')
  const [fields, setFields] = useState([])
  const [fieldValues, setFieldValues] = useState({})
  const [error, setError] = useState('')

  // Когда выбирается шаблон — загружаем его поля
  useEffect(() => {
    if (!templateId) { setFields([]); return }
    const tpl = templates.find((t) => t.id === parseInt(templateId))
    if (tpl) setFields(tpl.fields || [])
  }, [templateId, templates])

  const handleFieldChange = (fieldName, value) => {
    setFieldValues((prev) => ({ ...prev, [fieldName]: value }))
  }

  const submit = () => {
    setError('')
    if (!title || !templateId) {
      setError('Заполните название и выберите шаблон')
      return
    }

    const field_values = fields.map((f) => ({
      field_name: f.name,
      value: fieldValues[f.name] || '',
    }))

    api.post('/documents/', { title, template: parseInt(templateId), event_name: eventName, field_values })
      .then(() => onCreated())
      .catch(() => setError('Ошибка при создании документа'))
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4">Новый документ</h2>

      {error && <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">{error}</div>}

      <input
        type="text"
        placeholder="Название документа"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      />

      <input
        type="text"
        placeholder="Название мероприятия"
        value={eventName}
        onChange={(e) => setEventName(e.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      />

      <select
        value={templateId}
        onChange={(e) => setTemplateId(e.target.value)}
        className="w-full border rounded-lg p-3 mb-4"
      >
        <option value="">— Выберите шаблон —</option>
        {templates.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>

      {/* Динамические поля шаблона */}
      {fields.map((field) => (
        <div key={field.id} className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          {field.field_type === 'textarea' ? (
            <textarea
              value={fieldValues[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              className="w-full border rounded-lg p-3 h-24"
            />
          ) : field.field_type === 'select' ? (
            <select
              value={fieldValues[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              className="w-full border rounded-lg p-3"
            >
              <option value="">— Выберите —</option>
              {(field.options || []).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          ) : (
            <input
              type={field.field_type === 'date' ? 'date' : field.field_type === 'number' ? 'number' : 'text'}
              value={fieldValues[field.name] || ''}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              className="w-full border rounded-lg p-3"
            />
          )}
        </div>
      ))}

      <button
        onClick={submit}
        className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 font-medium"
      >
        Создать
      </button>
    </div>
  )
}