import { useMemo, useState } from 'react'
import {
  IconBook,
  IconClock,
  IconClose,
  IconSearch,
  IconSparkles,
  IconUsers,
} from './Icons'

export default function CoursesSection({ courses, onEnrollCourse }) {
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [search, setSearch] = useState('')
  const [detailCourse, setDetailCourse] = useState(null)

  const categories = useMemo(() => {
    const unique = Array.from(new Set(courses.map((c) => c.category)))
    return ['Todos', ...unique]
  }, [courses])

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    return courses.filter((course) => {
      const matchCat = selectedCategory === 'Todos' || course.category === selectedCategory
      const matchSearch =
        !query ||
        course.title.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.instructor.toLowerCase().includes(query)
      return matchCat && matchSearch
    })
  }, [courses, selectedCategory, search])

  return (
    <section id="cursos" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <span className="section-eyebrow">
              <IconBook size={14} />
              Oferta Formativa CETPRO
            </span>
            <h2 className="section-title">Cursos y Módulos Ocupacionales</h2>
            <p className="section-subtitle">
              Aprende con talleres equipados y docentes especialistas. Solo se muestran los cursos
              aprobados y publicados desde nuestro gestor CMS.
            </p>
          </div>
        </div>

        <div className="filter-toolbar">
          <div className="pill-group" role="tablist" aria-label="Categorías de cursos">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="search-box">
            <IconSearch size={17} />
            <input
              type="search"
              className="search-input"
              placeholder="Buscar curso o docente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="empty-state">
            <h3 style={{ marginTop: 0, color: '#083344' }}>No hay cursos disponibles</h3>
            <p style={{ marginBottom: 0 }}>
              No se encontraron cursos publicados con los filtros actuales. Puedes publicar nuevos
              cursos desde el Panel CMS.
            </p>
          </div>
        ) : (
          <div className="cards-grid">
            {filteredCourses.map((course) => {
              const occupied = Math.min(course.capacity, course.enrolledCount)
              const percent = course.capacity > 0 ? Math.round((occupied / course.capacity) * 100) : 0
              const available = Math.max(0, course.capacity - course.enrolledCount)

              return (
                <article key={course.id} className="course-card">
                  <div className={`course-banner ${course.theme || 'theme-cyan'}`}>
                    <div className="course-banner-top">
                      <span className="course-cat-badge">{course.category}</span>
                      {course.featured && (
                        <span className="featured-tag">
                          <IconSparkles size={11} /> Destacado
                        </span>
                      )}
                    </div>
                    <h3>{course.title}</h3>
                  </div>

                  <div className="course-body">
                    <p className="course-desc">{course.description}</p>

                    <div className="course-meta-grid">
                      <div className="meta-item">
                        <IconClock size={15} />
                        <span>{course.duration}</span>
                      </div>
                      <div className="meta-item">
                        <IconUsers size={15} />
                        <span>{course.shift}</span>
                      </div>
                      <div className="meta-item">
                        <span>Modalidad: {course.modality}</span>
                      </div>
                      <div className="meta-item">
                        <span>{course.price}</span>
                      </div>
                    </div>

                    <div className="capacity-wrap">
                      <div className="capacity-labels">
                        <span>{course.instructor}</span>
                        <span>
                          {available > 0 ? `${available} vacantes libres` : 'Sin vacantes'}
                        </span>
                      </div>
                      <div className="progress-track" aria-hidden="true">
                        <div className="progress-fill" style={{ width: `${percent}%` }} />
                      </div>
                    </div>

                    <div className="course-footer">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setDetailCourse(course)}
                      >
                        Ver Temario
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onEnrollCourse(course.id)}
                      >
                        Inscribirme
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {detailCourse && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-detail-title"
          onClick={() => setDetailCourse(null)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <small style={{ color: '#0891b2', fontWeight: 700 }}>{detailCourse.code}</small>
                <h3 id="course-detail-title">{detailCourse.title}</h3>
              </div>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setDetailCourse(null)}
                aria-label="Cerrar detalles"
              >
                <IconClose />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <p style={{ margin: 0, color: '#475569' }}>{detailCourse.description}</p>

              <div className="course-meta-grid">
                <div className="meta-item">Categoría: {detailCourse.category}</div>
                <div className="meta-item">Duración: {detailCourse.duration}</div>
                <div className="meta-item">Turno: {detailCourse.shift}</div>
                <div className="meta-item">Docente: {detailCourse.instructor}</div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 10px', color: '#083344' }}>Temario del Módulo</h4>
                <ul style={{ margin: 0, paddingLeft: 20, color: '#334155', display: 'grid', gap: 6 }}>
                  {(detailCourse.syllabus || []).map((topic, idx) => (
                    <li key={idx}>{topic}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setDetailCourse(null)}
                >
                  Cerrar
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const id = detailCourse.id
                    setDetailCourse(null)
                    onEnrollCourse(id)
                  }}
                >
                  Inscribirme en este Curso
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

