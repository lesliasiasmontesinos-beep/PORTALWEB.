import { useMemo, useState } from 'react'
import { formatActivityDate } from '../utils/storage'
import { IconCalendar, IconClock, IconMapPin, IconUsers } from './Icons'

export default function ActivitiesSection({ activities, onEnrollActivity }) {
  const [selectedType, setSelectedType] = useState('Todas')

  const types = useMemo(() => {
    const unique = Array.from(new Set(activities.map((a) => a.type)))
    return ['Todas', ...unique]
  }, [activities])

  const filtered = useMemo(() => {
    return activities
      .filter((item) => selectedType === 'Todas' || item.type === selectedType)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [activities, selectedType])

  return (
    <section id="actividades" className="section section-alt">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <IconCalendar size={14} />
              Agenda Institucional
            </span>
            <h2 className="section-title">Actividades y Talleres del CETPRO</h2>
            <p className="section-subtitle">
              Participa en nuestras ferias tecnológicas, talleres gratuitos, campañas de proyección
              social y ceremonias oficiales.
            </p>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="pill-group" role="tablist" aria-label="Tipos de actividad">
            {types.map((type) => (
              <button
                key={type}
                type="button"
                className={`filter-pill ${selectedType === type ? 'active' : ''}`}
                onClick={() => setSelectedType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0, color: '#083344' }}>Sin actividades publicadas</h3>
            <p style={{ marginBottom: 0 }}>
              Actualmente no hay actividades visibles en esta categoría. Administra las
              publicaciones desde el Panel CMS.
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {filtered.map((act) => {
              const dateInfo = formatActivityDate(act.date)
              const spotsLeft = Math.max(0, act.capacity - act.registeredCount)

              return (
                <article key={act.id} className="activity-card">
                  <div className="activity-top">
                    <div className="date-box">
                      <span className="date-box-day">{dateInfo.day}</span>
                      <span className="date-box-month">{dateInfo.month}</span>
                    </div>
                    <div>
                      <span className="activity-type-pill">{act.type}</span>
                      <h3 className="activity-title">{act.title}</h3>
                    </div>
                  </div>

                  <p style={{ margin: 0, color: '#475569', fontSize: '0.92rem' }}>
                    {act.description}
                  </p>

                  <div className="activity-info-list">
                    <span className="activity-info-item">
                      <IconClock size={15} />
                      {act.time}
                    </span>
                    <span className="activity-info-item">
                      <IconMapPin size={15} />
                      {act.location}
                    </span>
                    <span className="activity-info-item">
                      <IconUsers size={15} />
                      {spotsLeft} cupos disponibles ({act.organizer})
                    </span>
                  </div>

                  <div style={{ marginTop: 'auto', paddingTop: 6, display: 'flex', gap: 10 }}>
                    {act.allowRegistration ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%' }}
                        onClick={() => onEnrollActivity(act.id)}
                      >
                        Registrar Asistencia
                      </button>
                    ) : (
                      <span
                        className="status-pill status-publicado"
                        style={{ width: '100%', justifyContent: 'center', padding: '8px 12px' }}
                      >
                        Evento Institucional • Ingreso Libre
                      </span>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

