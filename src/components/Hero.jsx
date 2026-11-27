import { IconBook, IconCalendar, IconSparkles } from './Icons'

export default function Hero({
  settings,
  publishedCourses,
  publishedActivities,
  onOpenEnroll,
}) {
  const totalAvailableSpots = publishedCourses.reduce(
    (sum, c) => sum + Math.max(0, c.capacity - c.enrolledCount),
    0,
  )

  const featuredCourses = publishedCourses.slice(0, 3)

  return (
    <section id="inicio" className="hero-section">
      <div className="hero-orb hero-orb-1" aria-hidden="true" />
      <div className="hero-orb hero-orb-2" aria-hidden="true" />

      <div className="container hero-grid">
        <div>
          <div className="hero-chip">
            <IconSparkles size={15} />
            <span>{settings.heroBadge}</span>
          </div>

          <h1 className="hero-title">
            {settings.heroTitle} <span>{settings.heroHighlight}</span>
          </h1>

          <p className="hero-desc">{settings.heroDescription}</p>

          <div className="hero-cta-row">
            <a href="#cursos" className="btn btn-primary btn-lg">
              <IconBook size={18} />
              Explorar Cursos
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onOpenEnroll()}
            >
              Inscribirme en Línea
            </button>
            {settings.showActivitiesSection && (
              <a href="#actividades" className="btn btn-ghost btn-lg" style={{ color: '#cffafe' }}>
                <IconCalendar size={18} />
                Ver Actividades
              </a>
            )}
          </div>

          <div className="hero-stats-row">
            <div className="hero-stat-box">
              <div className="hero-stat-value">{publishedCourses.length}</div>
              <div className="hero-stat-label">Cursos Publicados</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-value">{publishedActivities.length}</div>
              <div className="hero-stat-label">Actividades Activas</div>
            </div>
            <div className="hero-stat-box">
              <div className="hero-stat-value">{totalAvailableSpots}</div>
              <div className="hero-stat-label">Vacantes Libres</div>
            </div>
          </div>
        </div>

        <aside className="hero-showcase" aria-label="Cursos destacados">
          <div className="hero-showcase-header">
            <div>
              <strong style={{ fontSize: '1.05rem', display: 'block' }}>
                Próximos Inicios CETPRO
              </strong>
              <small style={{ color: '#a5f3fc' }}>
                Contenido publicado en tiempo real desde el CMS
              </small>
            </div>
            <span className="announcement-pill">En Vivo</span>
          </div>

          <div className="hero-mini-list">
            {featuredCourses.length > 0 ? (
              featuredCourses.map((course) => {
                const spots = Math.max(0, course.capacity - course.enrolledCount)
                return (
                  <div key={course.id} className="hero-mini-item">
                    <div>
                      <strong>{course.title}</strong>
                      <small>
                        {course.duration} • Turno {course.shift}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onOpenEnroll('curso', course.id)}
                    >
                      {spots > 0 ? `${spots} cupos` : 'Lista espera'}
                    </button>
                  </div>
                )
              })
            ) : (
              <div className="hero-mini-item">
                <div>
                  <strong>Sin cursos publicados</strong>
                  <small>Activa cursos desde el Panel CMS para mostrarlos aquí.</small>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}

