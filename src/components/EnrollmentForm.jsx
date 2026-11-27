import { useState } from 'react'
import { IconCheck, IconSparkles } from './Icons'

export default function EnrollmentForm({
  courses,
  activities,
  initialType = 'curso',
  initialTargetId = '',
  onSubmitEnrollment,
  compact = false,
}) {
  const [targetType, setTargetType] = useState(initialType)
  const [targetId, setTargetId] = useState(initialTargetId)
  const [fullName, setFullName] = useState('')
  const [dni, setDni] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [shift, setShift] = useState('Mañana')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)

  const registerableActivities = activities.filter((a) => a.allowRegistration)
  const options = targetType === 'curso' ? courses : registerableActivities
  const effectiveTargetId = options.some((o) => o.id === targetId)
    ? targetId
    : options[0]?.id || ''

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (!effectiveTargetId) {
      setError('Selecciona un curso o actividad publicada para inscribirte.')
      return
    }
    if (fullName.trim().length < 4) {
      setError('Ingresa tus nombres y apellidos completos.')
      return
    }
    if (!/^\d{8,12}$/.test(dni.trim())) {
      setError('Ingresa un DNI o documento válido (8 a 12 dígitos).')
      return
    }
    if (phone.trim().length < 7) {
      setError('Ingresa un número de teléfono o WhatsApp válido.')
      return
    }

    const selected = options.find((o) => o.id === effectiveTargetId)
    const created = onSubmitEnrollment({
      targetType,
      targetId: effectiveTargetId,
      targetTitle: selected ? selected.title : 'Programa CETPRO',
      fullName: fullName.trim(),
      dni: dni.trim(),
      phone: phone.trim(),
      email: email.trim() || 'No especificado',
      shift,
      notes: notes.trim(),
    })

    setReceipt(created)
    setFullName('')
    setDni('')
    setPhone('')
    setEmail('')
    setNotes('')
  }

  if (receipt) {
    return (
      <div className="receipt-box">
        <div
          style={{
            width: 52,
            height: 52,
            margin: '0 auto 12px',
            borderRadius: '50%',
            background: '#d1fae5',
            color: '#059669',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <IconCheck size={26} />
        </div>
        <h3 style={{ margin: '0 0 6px', color: '#083344' }}>
          ¡Inscripción Registrada con Éxito!
        </h3>
        <p style={{ margin: 0, color: '#475569', fontSize: '0.94rem' }}>
          Tu solicitud fue enviada al sistema CMS del CETPRO para su validación.
        </p>
        <div className="receipt-code">{receipt.code}</div>
        <div
          style={{
            textAlign: 'left',
            background: '#ffffff',
            borderRadius: 12,
            padding: 14,
            border: '1px solid #cdeee9',
            fontSize: '0.88rem',
            display: 'grid',
            gap: 6,
            marginBottom: 16,
          }}
        >
          <div>
            <strong>Postulante:</strong> {receipt.fullName} (DNI {receipt.dni})
          </div>
          <div>
            <strong>{receipt.targetType === 'curso' ? 'Curso:' : 'Actividad:'}</strong>{' '}
            {receipt.targetTitle}
          </div>
          <div>
            <strong>Turno:</strong> {receipt.shift} • <strong>Estado:</strong> {receipt.status}
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setReceipt(null)}
        >
          Realizar otra inscripción
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <div className="form-field">
          <label className="form-label" htmlFor={compact ? 'm-type' : 'p-type'}>
            Tipo de inscripción
          </label>
          <select
            id={compact ? 'm-type' : 'p-type'}
            className="form-select"
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
          >
            <option value="curso">Curso / Módulo CETPRO</option>
            <option value="actividad">Actividad / Taller CETPRO</option>
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={compact ? 'm-shift' : 'p-shift'}>
            Turno preferido
          </label>
          <select
            id={compact ? 'm-shift' : 'p-shift'}
            className="form-select"
            value={shift}
            onChange={(e) => setShift(e.target.value)}
          >
            <option value="Mañana">Mañana (8:00 a.m. - 1:00 p.m.)</option>
            <option value="Tarde">Tarde (2:00 p.m. - 6:00 p.m.)</option>
            <option value="Noche">Noche (6:00 p.m. - 9:30 p.m.)</option>
          </select>
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor={compact ? 'm-target' : 'p-target'}>
            {targetType === 'curso'
              ? 'Selecciona el curso publicado'
              : 'Selecciona la actividad publicada'}
          </label>
          <select
            id={compact ? 'm-target' : 'p-target'}
            className="form-select"
            value={effectiveTargetId}
            onChange={(e) => setTargetId(e.target.value)}
          >
            {options.length === 0 ? (
              <option value="">No hay opciones publicadas disponibles</option>
            ) : (
              options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.title}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor={compact ? 'm-name' : 'p-name'}>
            Nombres y Apellidos *
          </label>
          <input
            id={compact ? 'm-name' : 'p-name'}
            type="text"
            className="form-input"
            placeholder="Ej. Ana Lucía Torres Vega"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={compact ? 'm-dni' : 'p-dni'}>
            DNI / Documento *
          </label>
          <input
            id={compact ? 'm-dni' : 'p-dni'}
            type="text"
            inputMode="numeric"
            className="form-input"
            placeholder="Ej. 74859612"
            value={dni}
            onChange={(e) => setDni(e.target.value)}
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor={compact ? 'm-phone' : 'p-phone'}>
            Teléfono / WhatsApp *
          </label>
          <input
            id={compact ? 'm-phone' : 'p-phone'}
            type="tel"
            className="form-input"
            placeholder="Ej. 987654321"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor={compact ? 'm-email' : 'p-email'}>
            Correo electrónico
          </label>
          <input
            id={compact ? 'm-email' : 'p-email'}
            type="email"
            className="form-input"
            placeholder="ejemplo@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-field full">
          <label className="form-label" htmlFor={compact ? 'm-notes' : 'p-notes'}>
            Observaciones o consulta (opcional)
          </label>
          <textarea
            id={compact ? 'm-notes' : 'p-notes'}
            className="form-textarea"
            placeholder="Indícanos tu horario ideal o alguna consulta sobre materiales..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div
          style={{
            marginTop: 14,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#fee2e2',
            color: '#b91c1c',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      <div style={{ marginTop: 18 }}>
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={options.length === 0}
        >
          <IconSparkles size={18} />
          Enviar Inscripción al CETPRO
        </button>
      </div>
    </form>
  )
}
