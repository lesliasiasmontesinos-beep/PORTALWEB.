import { useMemo, useState } from 'react'
import { exportEnrollmentsToCsv, formatActivityDate } from '../utils/storage'
import {
  IconBook,
  IconCalendar,
  IconCheck,
  IconClose,
  IconDownload,
  IconEdit,
  IconEye,
  IconPlus,
  IconSearch,
  IconSettings,
  IconSparkles,
  IconTrash,
  IconUsers,
} from './Icons'

const EMPTY_COURSE = {
  code: '',
  title: '',
  category: 'Computación e Informática',
  duration: '3 meses (240 hrs)',
  shift: 'Mañana',
  modality: 'Presencial',
  instructor: '',
  capacity: 25,
  enrolledCount: 0,
  price: 'S/ 80 matrícula',
  theme: 'theme-cyan',
  featured: false,
  published: true,
  description: '',
  syllabusText: '',
}

const EMPTY_ACTIVITY = {
  title: '',
  type: 'Taller Práctico',
  date: '2026-12-15',
  time: '10:00 a.m. - 12:30 p.m.',
  location: 'Sede Central',
  organizer: 'Dirección Académica',
  capacity: 50,
  registeredCount: 0,
  allowRegistration: true,
  featured: false,
  published: true,
  description: '',
}

export default function CmsPanel({
  settings,
  courses,
  activities,
  enrollments,
  onUpdateSettings,
  onSaveCourse,
  onDeleteCourse,
  onToggleCoursePublish,
  onSaveActivity,
  onDeleteActivity,
  onToggleActivityPublish,
  onUpdateEnrollmentStatus,
  onDeleteEnrollment,
  onAddManualEnrollment,
  onResetDemoData,
  onGoPublic,
}) {
  const [activeTab, setActiveTab] = useState('resumen')

  // Course Modal State
  const [courseModalOpen, setCourseModalOpen] = useState(false)
  const [editingCourseId, setEditingCourseId] = useState(null)
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE)

  // Activity Modal State
  const [activityModalOpen, setActivityModalOpen] = useState(false)
  const [editingActivityId, setEditingActivityId] = useState(null)
  const [activityForm, setActivityForm] = useState(EMPTY_ACTIVITY)

  // Enrollments Filters & Manual Modal
  const [enrollFilterStatus, setEnrollFilterStatus] = useState('Todas')
  const [enrollSearch, setEnrollSearch] = useState('')
  const [manualModalOpen, setManualModalOpen] = useState(false)
  const [manualForm, setManualForm] = useState({
    targetType: 'curso',
    targetId: courses[0]?.id || '',
    fullName: '',
    dni: '',
    phone: '',
    email: '',
    shift: 'Mañana',
    status: 'Aprobada',
    notes: 'Registro presencial en secretaría',
  })

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState(settings)

  const stats = useMemo(() => {
    const publishedCourses = courses.filter((c) => c.published).length
    const publishedActivities = activities.filter((a) => a.published).length
    const pendingEnrollments = enrollments.filter((e) => e.status === 'Pendiente').length
    const approvedEnrollments = enrollments.filter((e) => e.status === 'Aprobada').length
    return {
      publishedCourses,
      draftCourses: courses.length - publishedCourses,
      publishedActivities,
      draftActivities: activities.length - publishedActivities,
      pendingEnrollments,
      approvedEnrollments,
      totalEnrollments: enrollments.length,
    }
  }, [courses, activities, enrollments])

  const filteredEnrollments = useMemo(() => {
    const q = enrollSearch.trim().toLowerCase()
    return enrollments.filter((e) => {
      const matchStatus = enrollFilterStatus === 'Todas' || e.status === enrollFilterStatus
      const matchSearch =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.dni.includes(q) ||
        e.code.toLowerCase().includes(q) ||
        e.targetTitle.toLowerCase().includes(q)
      return matchStatus && matchSearch
    })
  }, [enrollments, enrollFilterStatus, enrollSearch])

  // Course Handlers
  const openNewCourse = () => {
    setEditingCourseId(null)
    setCourseForm({
      ...EMPTY_COURSE,
      code: `MOD-CET-${String(courses.length + 1).padStart(2, '0')}`,
    })
    setCourseModalOpen(true)
  }

  const openEditCourse = (course) => {
    setEditingCourseId(course.id)
    setCourseForm({
      ...course,
      syllabusText: (course.syllabus || []).join('\n'),
    })
    setCourseModalOpen(true)
  }

  const submitCourseForm = (e) => {
    e.preventDefault()
    if (!courseForm.title.trim()) return
    const syllabus = courseForm.syllabusText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    onSaveCourse(
      {
        ...courseForm,
        capacity: Number(courseForm.capacity) || 20,
        enrolledCount: Number(courseForm.enrolledCount) || 0,
        syllabus,
      },
      editingCourseId,
    )
    setCourseModalOpen(false)
  }

  // Activity Handlers
  const openNewActivity = () => {
    setEditingActivityId(null)
    setActivityForm(EMPTY_ACTIVITY)
    setActivityModalOpen(true)
  }

  const openEditActivity = (act) => {
    setEditingActivityId(act.id)
    setActivityForm({ ...act })
    setActivityModalOpen(true)
  }

  const submitActivityForm = (e) => {
    e.preventDefault()
    if (!activityForm.title.trim()) return
    onSaveActivity(
      {
        ...activityForm,
        capacity: Number(activityForm.capacity) || 40,
        registeredCount: Number(activityForm.registeredCount) || 0,
      },
      editingActivityId,
    )
    setActivityModalOpen(false)
  }

  // Manual Enrollment Handler
  const submitManualEnrollment = (e) => {
    e.preventDefault()
    if (!manualForm.fullName.trim() || !manualForm.dni.trim()) return
    const list = manualForm.targetType === 'curso' ? courses : activities
    const selected = list.find((item) => item.id === manualForm.targetId) || list[0]
    onAddManualEnrollment({
      ...manualForm,
      targetId: selected?.id || '',
      targetTitle: selected?.title || 'Programa CETPRO',
    })
    setManualModalOpen(false)
    setManualForm((prev) => ({ ...prev, fullName: '', dni: '', phone: '', email: '' }))
  }

  const handleSaveSettings = (e) => {
    e.preventDefault()
    onUpdateSettings(settingsDraft)
  }

  return (
    <main className="cms-shell">
      <div className="container">
        <div className="cms-header-bar">
          <div>
            <h2>Panel CMS • Control de Publicaciones e Inscripciones</h2>
            <p>
              Publica u oculta cursos y actividades al instante, aprueba matrículas y personaliza la
              portada de tu CETPRO.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onGoPublic}>
              <IconEye size={15} />
              Ver cómo quedó la web
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.28)',
              }}
              onClick={() => {
                onResetDemoData()
              }}
            >
              Restaurar Demo
            </button>
          </div>
        </div>

        <nav className="cms-tabs" aria-label="Secciones del CMS">
          <button
            type="button"
            className={`cms-tab ${activeTab === 'resumen' ? 'active' : ''}`}
            onClick={() => setActiveTab('resumen')}
          >
            <IconSparkles size={16} />
            Resumen General
          </button>
          <button
            type="button"
            className={`cms-tab ${activeTab === 'inscripciones' ? 'active' : ''}`}
            onClick={() => setActiveTab('inscripciones')}
          >
            <IconUsers size={16} />
            Inscripciones ({stats.pendingEnrollments} pendientes)
          </button>
          <button
            type="button"
            className={`cms-tab ${activeTab === 'cursos' ? 'active' : ''}`}
            onClick={() => setActiveTab('cursos')}
          >
            <IconBook size={16} />
            Cursos ({courses.length})
          </button>
          <button
            type="button"
            className={`cms-tab ${activeTab === 'actividades' ? 'active' : ''}`}
            onClick={() => setActiveTab('actividades')}
          >
            <IconCalendar size={16} />
            Actividades ({activities.length})
          </button>
          <button
            type="button"
            className={`cms-tab ${activeTab === 'publicacion' ? 'active' : ''}`}
            onClick={() => {
              setSettingsDraft(settings)
              setActiveTab('publicacion')
            }}
          >
            <IconSettings size={16} />
            Control de Portada
          </button>
        </nav>

        {/* TAB 1: RESUMEN */}
        {activeTab === 'resumen' && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">Inscripciones Totales</div>
                <div className="kpi-value">{stats.totalEnrollments}</div>
                <div className="kpi-sub">
                  {stats.approvedEnrollments} aprobadas • {stats.pendingEnrollments} por revisar
                </div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Cursos en el Portal</div>
                <div className="kpi-value">{stats.publishedCourses}</div>
                <div className="kpi-sub">{stats.draftCourses} ocultos / en borrador</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Actividades Publicadas</div>
                <div className="kpi-value">{stats.publishedActivities}</div>
                <div className="kpi-sub">{stats.draftActivities} en borrador</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Estado del Portal</div>
                <div className="kpi-value" style={{ fontSize: '1.35rem', color: '#0d9488' }}>
                  En Línea
                </div>
                <div className="kpi-sub">
                  {settings.bannerEnabled ? 'Banner promocional activo' : 'Banner oculto'}
                </div>
              </div>
            </div>

            <div className="cms-panel-card" style={{ marginBottom: 24 }}>
              <div className="cms-panel-header">
                <h3>Control Rápido de Publicación</h3>
                <span style={{ fontSize: '0.86rem', color: '#64748b' }}>
                  Activa o desactiva lo que ven los visitantes en la página pública
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: 16,
                }}
              >
                <div
                  style={{
                    border: '1px solid #cdeee9',
                    borderRadius: 16,
                    padding: 16,
                    background: '#f8feff',
                  }}
                >
                  <strong style={{ display: 'block', marginBottom: 12, color: '#083344' }}>
                    Cursos CETPRO
                  </strong>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {courses.map((c) => (
                      <div
                        key={c.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          fontSize: '0.88rem',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{c.title}</span>
                        <button
                          type="button"
                          className={`switch-btn ${c.published ? 'is-on' : ''}`}
                          onClick={() => onToggleCoursePublish(c.id)}
                        >
                          <span className="switch-track">
                            <span className="switch-thumb" />
                          </span>
                          {c.published ? 'Publicado' : 'Oculto'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    border: '1px solid #cdeee9',
                    borderRadius: 16,
                    padding: 16,
                    background: '#f8feff',
                  }}
                >
                  <strong style={{ display: 'block', marginBottom: 12, color: '#083344' }}>
                    Actividades Institucionales
                  </strong>
                  <div style={{ display: 'grid', gap: 10 }}>
                    {activities.map((a) => (
                      <div
                        key={a.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          fontSize: '0.88rem',
                        }}
                      >
                        <span style={{ fontWeight: 600 }}>{a.title}</span>
                        <button
                          type="button"
                          className={`switch-btn ${a.published ? 'is-on' : ''}`}
                          onClick={() => onToggleActivityPublish(a.id)}
                        >
                          <span className="switch-track">
                            <span className="switch-thumb" />
                          </span>
                          {a.published ? 'Publicado' : 'Oculto'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* TAB 2: INSCRIPCIONES CMS */}
        {activeTab === 'inscripciones' && (
          <div className="cms-panel-card">
            <div className="cms-panel-header">
              <div>
                <h3>Control de Inscripciones y Matrículas</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                  Al aprobar una inscripción de curso, el cupo ocupado se actualiza automáticamente en
                  el portal.
                </p>
              </div>
              <div className="action-row">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => exportEnrollmentsToCsv(filteredEnrollments)}
                >
                  <IconDownload size={15} />
                  Exportar CSV
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setManualModalOpen(true)}
                >
                  <IconPlus size={15} />
                  Registrar Manual
                </button>
              </div>
            </div>

            <div className="filter-toolbar">
              <div className="pill-group">
                {['Todas', 'Pendiente', 'Aprobada', 'Rechazada'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${enrollFilterStatus === st ? 'active' : ''}`}
                    onClick={() => setEnrollFilterStatus(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="search-box">
                <IconSearch size={17} />
                <input
                  type="search"
                  className="search-input"
                  placeholder="Buscar por nombre, DNI o código..."
                  value={enrollSearch}
                  onChange={(e) => setEnrollSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-responsive">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Postulante</th>
                    <th>Programa / Actividad</th>
                    <th>Contacto</th>
                    <th>Estado</th>
                    <th>Acciones CMS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnrollments.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#64748b', padding: 30 }}>
                        No hay inscripciones que coincidan con el filtro seleccionado.
                      </td>
                    </tr>
                  ) : (
                    filteredEnrollments.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.code}</strong>
                          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                            {new Date(item.createdAt).toLocaleDateString('es-PE')}
                          </div>
                        </td>
                        <td>
                          <strong>{item.fullName}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#475569' }}>
                            DNI: {item.dni} • Turno {item.shift}
                          </div>
                          {item.notes && (
                            <div style={{ fontSize: '0.78rem', color: '#0e7490', marginTop: 2 }}>
                              Nota: {item.notes}
                            </div>
                          )}
                        </td>
                        <td>
                          <span
                            className="activity-type-pill"
                            style={{ marginBottom: 4, textTransform: 'uppercase' }}
                          >
                            {item.targetType}
                          </span>
                          <div style={{ fontWeight: 600 }}>{item.targetTitle}</div>
                        </td>
                        <td>
                          <div>{item.phone}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.email}</div>
                        </td>
                        <td>
                          <span
                            className={`status-pill status-${item.status.toLowerCase()}`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-row">
                            {item.status !== 'Aprobada' && (
                              <button
                                type="button"
                                className="btn btn-success btn-sm"
                                onClick={() => onUpdateEnrollmentStatus(item.id, 'Aprobada')}
                              >
                                <IconCheck size={14} />
                                Aprobar
                              </button>
                            )}
                            {item.status !== 'Rechazada' && (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => onUpdateEnrollmentStatus(item.id, 'Rechazada')}
                              >
                                Rechazar
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title="Eliminar registro"
                              onClick={() => onDeleteEnrollment(item.id)}
                            >
                              <IconTrash size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CURSOS */}
        {activeTab === 'cursos' && (
          <div className="cms-panel-card">
            <div className="cms-panel-header">
              <div>
                <h3>Gestión de Cursos CETPRO</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                  Crea nuevos módulos, edita vacantes o decide qué cursos se publican en el portal.
                </p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={openNewCourse}>
                <IconPlus size={15} />
                Nuevo Curso
              </button>
            </div>

            <div className="table-responsive">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Curso y Categoría</th>
                    <th>Docente / Turno</th>
                    <th>Cupos</th>
                    <th>Visibilidad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id}>
                      <td>
                        <small style={{ color: '#0891b2', fontWeight: 700 }}>{course.code}</small>
                        <div style={{ fontWeight: 800, color: '#083344' }}>{course.title}</div>
                        <small style={{ color: '#64748b' }}>
                          {course.category} • {course.duration}
                        </small>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{course.instructor}</div>
                        <small style={{ color: '#64748b' }}>
                          Turno {course.shift} • {course.modality}
                        </small>
                      </td>
                      <td>
                        <strong>
                          {course.enrolledCount} / {course.capacity}
                        </strong>
                        <div style={{ fontSize: '0.78rem', color: '#0d9488' }}>{course.price}</div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`switch-btn ${course.published ? 'is-on' : ''}`}
                          onClick={() => onToggleCoursePublish(course.id)}
                        >
                          <span className="switch-track">
                            <span className="switch-thumb" />
                          </span>
                          {course.published ? 'Publicado' : 'Oculto'}
                        </button>
                      </td>
                      <td>
                        <div className="action-row">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEditCourse(course)}
                          >
                            <IconEdit size={14} />
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => onDeleteCourse(course.id)}
                          >
                            <IconTrash size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: ACTIVIDADES */}
        {activeTab === 'actividades' && (
          <div className="cms-panel-card">
            <div className="cms-panel-header">
              <div>
                <h3>Gestión de Actividades CETPRO</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                  Controla las ferias, talleres, campañas y ceremonias visibles para los estudiantes.
                </p>
              </div>
              <button type="button" className="btn btn-primary btn-sm" onClick={openNewActivity}>
                <IconPlus size={15} />
                Nueva Actividad
              </button>
            </div>

            <div className="table-responsive">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Actividad</th>
                    <th>Fecha y Lugar</th>
                    <th>Asistentes</th>
                    <th>Visibilidad</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => {
                    const d = formatActivityDate(act.date)
                    return (
                      <tr key={act.id}>
                        <td>
                          <span className="activity-type-pill">{act.type}</span>
                          <div style={{ fontWeight: 800, color: '#083344' }}>{act.title}</div>
                          <small style={{ color: '#64748b' }}>Organiza: {act.organizer}</small>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {d.full} • {act.time}
                          </div>
                          <small style={{ color: '#64748b' }}>{act.location}</small>
                        </td>
                        <td>
                          <strong>
                            {act.registeredCount} / {act.capacity}
                          </strong>
                          <div style={{ fontSize: '0.76rem', color: '#0891b2' }}>
                            {act.allowRegistration ? 'Con inscripción' : 'Ingreso libre'}
                          </div>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`switch-btn ${act.published ? 'is-on' : ''}`}
                            onClick={() => onToggleActivityPublish(act.id)}
                          >
                            <span className="switch-track">
                              <span className="switch-thumb" />
                            </span>
                            {act.published ? 'Publicado' : 'Oculto'}
                          </button>
                        </td>
                        <td>
                          <div className="action-row">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditActivity(act)}
                            >
                              <IconEdit size={14} />
                              Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => onDeleteActivity(act.id)}
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: CONTROL DE PORTADA Y PUBLICACIÓN */}
        {activeTab === 'publicacion' && (
          <div className="cms-panel-card">
            <div className="cms-panel-header">
              <div>
                <h3>Configuración de Portada y Secciones Publicadas</h3>
                <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                  Edita los textos principales, el cintillo superior y qué módulos aparecen en la web.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveSettings}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Nombre del CETPRO</label>
                  <input
                    className="form-input"
                    value={settingsDraft.institutionName}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, institutionName: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Lema / Eslogan</label>
                  <input
                    className="form-input"
                    value={settingsDraft.slogan}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, slogan: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Etiqueta superior del Hero</label>
                  <input
                    className="form-input"
                    value={settingsDraft.heroBadge}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroBadge: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Texto destacado (Turquesa)</label>
                  <input
                    className="form-input"
                    value={settingsDraft.heroHighlight}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroHighlight: e.target.value })
                    }
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label">Título principal del Hero</label>
                  <input
                    className="form-input"
                    value={settingsDraft.heroTitle}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })
                    }
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label">Descripción de bienvenida</label>
                  <textarea
                    className="form-textarea"
                    value={settingsDraft.heroDescription}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, heroDescription: e.target.value })
                    }
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label">Texto del Banner de Aviso Oficial</label>
                  <input
                    className="form-input"
                    value={settingsDraft.bannerText}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, bannerText: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Teléfono / WhatsApp</label>
                  <input
                    className="form-input"
                    value={settingsDraft.phone}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Correo Institucional</label>
                  <input
                    className="form-input"
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Dirección de Sede</label>
                  <input
                    className="form-input"
                    value={settingsDraft.address}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, address: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Horario de Atención</label>
                  <input
                    className="form-input"
                    value={settingsDraft.schedule}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, schedule: e.target.value })
                    }
                  />
                </div>

                <div className="form-field full">
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 16,
                      padding: 16,
                      background: '#ecfeff',
                      borderRadius: 12,
                      border: '1px solid #a5f3fc',
                    }}
                  >
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={settingsDraft.bannerEnabled}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, bannerEnabled: e.target.checked })
                        }
                      />
                      Mostrar Banner Superior de Avisos
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={settingsDraft.showActivitiesSection}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            showActivitiesSection: e.target.checked,
                          })
                        }
                      />
                      Publicar Sección de Actividades
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={settingsDraft.showEnrollmentSection}
                        onChange={(e) =>
                          setSettingsDraft({
                            ...settingsDraft,
                            showEnrollmentSection: e.target.checked,
                          })
                        }
                      />
                      Publicar Formulario de Inscripción en Portada
                    </label>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary">
                  <IconCheck size={16} />
                  Guardar y Publicar Cambios
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* MODAL CURSO */}
      {courseModalOpen && (
        <div className="modal-backdrop" onClick={() => setCourseModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingCourseId ? 'Editar Curso CETPRO' : 'Crear Nuevo Curso CETPRO'}</h3>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setCourseModalOpen(false)}
              >
                <IconClose />
              </button>
            </div>
            <form className="modal-body" onSubmit={submitCourseForm}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Código</label>
                  <input
                    className="form-input"
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Categoría</label>
                  <input
                    className="form-input"
                    value={courseForm.category}
                    onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Nombre del Curso / Módulo</label>
                  <input
                    className="form-input"
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Duración</label>
                  <input
                    className="form-input"
                    value={courseForm.duration}
                    onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Turno</label>
                  <input
                    className="form-input"
                    value={courseForm.shift}
                    onChange={(e) => setCourseForm({ ...courseForm, shift: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Modalidad</label>
                  <select
                    className="form-select"
                    value={courseForm.modality}
                    onChange={(e) => setCourseForm({ ...courseForm, modality: e.target.value })}
                  >
                    <option value="Presencial">Presencial</option>
                    <option value="Semipresencial">Semipresencial</option>
                    <option value="Virtual / Híbrido">Virtual / Híbrido</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Docente</label>
                  <input
                    className="form-input"
                    value={courseForm.instructor}
                    onChange={(e) => setCourseForm({ ...courseForm, instructor: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Vacantes Totales</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={courseForm.capacity}
                    onChange={(e) => setCourseForm({ ...courseForm, capacity: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Costo / Matrícula</label>
                  <input
                    className="form-input"
                    value={courseForm.price}
                    onChange={(e) => setCourseForm({ ...courseForm, price: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Tema Visual Turquesa</label>
                  <select
                    className="form-select"
                    value={courseForm.theme}
                    onChange={(e) => setCourseForm({ ...courseForm, theme: e.target.value })}
                  >
                    <option value="theme-cyan">Turquesa Vibrante</option>
                    <option value="theme-teal">Turquesa Menta</option>
                    <option value="theme-deep">Turquesa Profundo</option>
                    <option value="theme-emerald">Turquesa Esmeralda</option>
                  </select>
                </div>
                <div className="form-field" style={{ justifyContent: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={courseForm.published}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, published: e.target.checked })
                      }
                    />
                    Publicar inmediatamente
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                    <input
                      type="checkbox"
                      checked={courseForm.featured}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, featured: e.target.checked })
                      }
                    />
                    Marcar como Destacado
                  </label>
                </div>
                <div className="form-field full">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-textarea"
                    value={courseForm.description}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, description: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Temario (un tema por línea)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Unidad 1: Fundamentos&#10;Unidad 2: Práctica guiada"
                    value={courseForm.syllabusText}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, syllabusText: e.target.value })
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setCourseModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar Curso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ACTIVIDAD */}
      {activityModalOpen && (
        <div className="modal-backdrop" onClick={() => setActivityModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingActivityId ? 'Editar Actividad CETPRO' : 'Nueva Actividad CETPRO'}</h3>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setActivityModalOpen(false)}
              >
                <IconClose />
              </button>
            </div>
            <form className="modal-body" onSubmit={submitActivityForm}>
              <div className="form-grid">
                <div className="form-field full">
                  <label className="form-label">Título de la Actividad</label>
                  <input
                    className="form-input"
                    value={activityForm.title}
                    onChange={(e) => setActivityForm({ ...activityForm, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={activityForm.type}
                    onChange={(e) => setActivityForm({ ...activityForm, type: e.target.value })}
                  >
                    <option value="Taller Práctico">Taller Práctico</option>
                    <option value="Feria Técnica">Feria Técnica</option>
                    <option value="Proyección Social">Proyección Social</option>
                    <option value="Ceremonia">Ceremonia</option>
                    <option value="Charla Informativa">Charla Informativa</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Fecha</label>
                  <input
                    type="date"
                    className="form-input"
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Horario</label>
                  <input
                    className="form-input"
                    value={activityForm.time}
                    onChange={(e) => setActivityForm({ ...activityForm, time: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Lugar / Taller</label>
                  <input
                    className="form-input"
                    value={activityForm.location}
                    onChange={(e) =>
                      setActivityForm({ ...activityForm, location: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Organizador</label>
                  <input
                    className="form-input"
                    value={activityForm.organizer}
                    onChange={(e) =>
                      setActivityForm({ ...activityForm, organizer: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Aforo / Cupos</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={activityForm.capacity}
                    onChange={(e) =>
                      setActivityForm({ ...activityForm, capacity: e.target.value })
                    }
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-textarea"
                    value={activityForm.description}
                    onChange={(e) =>
                      setActivityForm({ ...activityForm, description: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="form-field full">
                  <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={activityForm.published}
                        onChange={(e) =>
                          setActivityForm({ ...activityForm, published: e.target.checked })
                        }
                      />
                      Publicar en portal web
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                      <input
                        type="checkbox"
                        checked={activityForm.allowRegistration}
                        onChange={(e) =>
                          setActivityForm({
                            ...activityForm,
                            allowRegistration: e.target.checked,
                          })
                        }
                      />
                      Permitir inscripción en línea
                    </label>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setActivityModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar Actividad
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL INSCRIPCIÓN MANUAL */}
      {manualModalOpen && (
        <div className="modal-backdrop" onClick={() => setManualModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Registrar Inscripción Manual (Secretaría)</h3>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setManualModalOpen(false)}
              >
                <IconClose />
              </button>
            </div>
            <form className="modal-body" onSubmit={submitManualEnrollment}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Tipo</label>
                  <select
                    className="form-select"
                    value={manualForm.targetType}
                    onChange={(e) => {
                      const nextType = e.target.value
                      const list = nextType === 'curso' ? courses : activities
                      setManualForm({
                        ...manualForm,
                        targetType: nextType,
                        targetId: list[0]?.id || '',
                      })
                    }}
                  >
                    <option value="curso">Curso</option>
                    <option value="actividad">Actividad</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Estado inicial</label>
                  <select
                    className="form-select"
                    value={manualForm.status}
                    onChange={(e) => setManualForm({ ...manualForm, status: e.target.value })}
                  >
                    <option value="Aprobada">Aprobada</option>
                    <option value="Pendiente">Pendiente</option>
                  </select>
                </div>
                <div className="form-field full">
                  <label className="form-label">Curso o Actividad</label>
                  <select
                    className="form-select"
                    value={manualForm.targetId}
                    onChange={(e) => setManualForm({ ...manualForm, targetId: e.target.value })}
                  >
                    {(manualForm.targetType === 'curso' ? courses : activities).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field full">
                  <label className="form-label">Nombres y Apellidos *</label>
                  <input
                    className="form-input"
                    value={manualForm.fullName}
                    onChange={(e) => setManualForm({ ...manualForm, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">DNI *</label>
                  <input
                    className="form-input"
                    value={manualForm.dni}
                    onChange={(e) => setManualForm({ ...manualForm, dni: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Teléfono</label>
                  <input
                    className="form-input"
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Turno</label>
                  <select
                    className="form-select"
                    value={manualForm.shift}
                    onChange={(e) => setManualForm({ ...manualForm, shift: e.target.value })}
                  >
                    <option value="Mañana">Mañana</option>
                    <option value="Tarde">Tarde</option>
                    <option value="Noche">Noche</option>
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Correo</label>
                  <input
                    className="form-input"
                    value={manualForm.email}
                    onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setManualModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Registrar Inscripción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  )
}

