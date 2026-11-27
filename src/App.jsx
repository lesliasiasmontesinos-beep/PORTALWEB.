import { useEffect, useMemo, useState } from 'react'
import ActivitiesSection from './components/ActivitiesSection'
import CmsPanel from './components/CmsPanel'
import CoursesSection from './components/CoursesSection'
import EnrollmentForm from './components/EnrollmentForm'
import Footer from './components/Footer'
import Hero from './components/Hero'
import { IconCheck, IconClose, IconSparkles } from './components/Icons'
import Navbar from './components/Navbar'
import {
  INITIAL_ACTIVITIES,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_SETTINGS,
} from './data/initialData'
import {
  clearPortalState,
  generateEnrollmentCode,
  loadPortalState,
  savePortalState,
} from './utils/storage'

const DEFAULTS = {
  settings: INITIAL_SETTINGS,
  courses: INITIAL_COURSES,
  activities: INITIAL_ACTIVITIES,
  enrollments: INITIAL_ENROLLMENTS,
}

export default function App() {
  const [portalState, setPortalState] = useState(() => loadPortalState(DEFAULTS))
  const [mode, setMode] = useState('public') // 'public' | 'cms'
  const [enrollModal, setEnrollModal] = useState({
    open: false,
    type: 'curso',
    targetId: '',
  })
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    savePortalState(portalState)
  }, [portalState])

  const pushToast = (message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`
    setToasts((prev) => [...prev, { id, message, tone }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3600)
  }

  const publishedCourses = useMemo(
    () => portalState.courses.filter((c) => c.published),
    [portalState.courses],
  )

  const publishedActivities = useMemo(
    () => portalState.activities.filter((a) => a.published),
    [portalState.activities],
  )

  const pendingCount = useMemo(
    () => portalState.enrollments.filter((e) => e.status === 'Pendiente').length,
    [portalState.enrollments],
  )

  const adjustCapacityCount = (prevState, targetType, targetId, delta) => {
    if (!delta) return prevState
    if (targetType === 'curso') {
      return {
        ...prevState,
        courses: prevState.courses.map((c) =>
          c.id === targetId
            ? { ...c, enrolledCount: Math.max(0, c.enrolledCount + delta) }
            : c,
        ),
      }
    }
    return {
      ...prevState,
      activities: prevState.activities.map((a) =>
        a.id === targetId
          ? { ...a, registeredCount: Math.max(0, a.registeredCount + delta) }
          : a,
      ),
    }
  }

  const handlePublicEnrollment = (payload) => {
    const newItem = {
      id: `ins-${Date.now()}`,
      code: generateEnrollmentCode(portalState.enrollments.length),
      ...payload,
      status: 'Pendiente',
      createdAt: new Date().toISOString(),
    }

    setPortalState((prev) => ({
      ...prev,
      enrollments: [newItem, ...prev.enrollments],
    }))
    pushToast(`Inscripción ${newItem.code} registrada. Pendiente de revisión en CMS.`)
    return newItem
  }

  const handleAddManualEnrollment = (payload) => {
    const newItem = {
      id: `ins-${Date.now()}`,
      code: generateEnrollmentCode(portalState.enrollments.length),
      ...payload,
      createdAt: new Date().toISOString(),
    }

    setPortalState((prev) => {
      let next = {
        ...prev,
        enrollments: [newItem, ...prev.enrollments],
      }
      if (newItem.status === 'Aprobada') {
        next = adjustCapacityCount(next, newItem.targetType, newItem.targetId, 1)
      }
      return next
    })
    pushToast(`Inscripción manual ${newItem.code} agregada.`)
  }

  const handleUpdateEnrollmentStatus = (id, nextStatus) => {
    setPortalState((prev) => {
      const target = prev.enrollments.find((e) => e.id === id)
      if (!target || target.status === nextStatus) return prev

      let delta = 0
      if (target.status !== 'Aprobada' && nextStatus === 'Aprobada') delta = 1
      if (target.status === 'Aprobada' && nextStatus !== 'Aprobada') delta = -1

      let next = {
        ...prev,
        enrollments: prev.enrollments.map((e) =>
          e.id === id ? { ...e, status: nextStatus } : e,
        ),
      }
      next = adjustCapacityCount(next, target.targetType, target.targetId, delta)
      return next
    })
    pushToast(`Inscripción marcada como ${nextStatus}.`)
  }

  const handleDeleteEnrollment = (id) => {
    setPortalState((prev) => {
      const target = prev.enrollments.find((e) => e.id === id)
      if (!target) return prev
      let next = {
        ...prev,
        enrollments: prev.enrollments.filter((e) => e.id !== id),
      }
      if (target.status === 'Aprobada') {
        next = adjustCapacityCount(next, target.targetType, target.targetId, -1)
      }
      return next
    })
    pushToast('Registro de inscripción eliminado.', 'warning')
  }

  const handleSaveCourse = (courseData, editingId) => {
    setPortalState((prev) => {
      if (editingId) {
        return {
          ...prev,
          courses: prev.courses.map((c) => (c.id === editingId ? { ...c, ...courseData } : c)),
        }
      }
      const created = { ...courseData, id: `cur-${Date.now()}` }
      return { ...prev, courses: [created, ...prev.courses] }
    })
    pushToast(editingId ? 'Curso actualizado correctamente.' : 'Nuevo curso creado en el CMS.')
  }

  const handleToggleCoursePublish = (id) => {
    setPortalState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, published: !c.published } : c)),
    }))
    pushToast('Visibilidad del curso actualizada.')
  }

  const handleDeleteCourse = (id) => {
    setPortalState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }))
    pushToast('Curso eliminado del CMS.', 'warning')
  }

  const handleSaveActivity = (actData, editingId) => {
    setPortalState((prev) => {
      if (editingId) {
        return {
          ...prev,
          activities: prev.activities.map((a) => (a.id === editingId ? { ...a, ...actData } : a)),
        }
      }
      const created = { ...actData, id: `act-${Date.now()}` }
      return { ...prev, activities: [created, ...prev.activities] }
    })
    pushToast(editingId ? 'Actividad actualizada.' : 'Nueva actividad creada.')
  }

  const handleToggleActivityPublish = (id) => {
    setPortalState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) =>
        a.id === id ? { ...a, published: !a.published } : a,
      ),
    }))
    pushToast('Visibilidad de la actividad actualizada.')
  }

  const handleDeleteActivity = (id) => {
    setPortalState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }))
    pushToast('Actividad eliminada.', 'warning')
  }

  const handleUpdateSettings = (nextSettings) => {
    setPortalState((prev) => ({ ...prev, settings: nextSettings }))
    pushToast('Cambios de portada publicados en la web.')
  }

  const handleResetDemoData = () => {
    clearPortalState()
    setPortalState(DEFAULTS)
    pushToast('Datos de demostración restaurados.')
  }

  const openEnrollModal = (type = 'curso', targetId = '') => {
    setEnrollModal({ open: true, type, targetId })
  }

  return (
    <>
      <Navbar
        settings={portalState.settings}
        mode={mode}
        onToggleMode={setMode}
        pendingCount={pendingCount}
        onOpenEnroll={openEnrollModal}
      />

      {mode === 'public' ? (
        <main>
          <Hero
            settings={portalState.settings}
            publishedCourses={publishedCourses}
            publishedActivities={publishedActivities}
            onOpenEnroll={openEnrollModal}
          />

          <CoursesSection
            courses={publishedCourses}
            onEnrollCourse={(courseId) => openEnrollModal('curso', courseId)}
          />

          {portalState.settings.showActivitiesSection && (
            <ActivitiesSection
              activities={publishedActivities}
              onEnrollActivity={(actId) => openEnrollModal('actividad', actId)}
            />
          )}

          {portalState.settings.showEnrollmentSection && (
            <section id="inscripcion" className="section">
              <div className="container">
                <div className="enroll-section-card">
                  <aside className="enroll-aside">
                    <span className="announcement-pill">Matrícula Digital</span>
                    <h3 style={{ marginTop: 12 }}>Inscríbete hoy en tu especialidad</h3>
                    <p style={{ margin: 0, color: '#cffafe', fontSize: '0.94rem' }}>
                      Completa tus datos y genera tu código de constancia al instante. Nuestro
                      equipo valida tu matrícula desde el CMS del CETPRO.
                    </p>
                    <ul className="enroll-steps">
                      <li>
                        <span className="step-num">1</span>
                        <span>Elige un curso modular o actividad publicada.</span>
                      </li>
                      <li>
                        <span className="step-num">2</span>
                        <span>Registra tus datos personales y turno preferido.</span>
                      </li>
                      <li>
                        <span className="step-num">3</span>
                        <span>Recibe tu código único y confirmación de secretaría.</span>
                      </li>
                    </ul>
                  </aside>

                  <div>
                    <span className="section-eyebrow">
                      <IconSparkles size={14} />
                      Formulario Oficial
                    </span>
                    <h2 className="section-title" style={{ marginBottom: 18 }}>
                      Ficha de Inscripción en Línea
                    </h2>
                    <EnrollmentForm
                      courses={publishedCourses}
                      activities={publishedActivities}
                      onSubmitEnrollment={handlePublicEnrollment}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </main>
      ) : (
        <CmsPanel
          settings={portalState.settings}
          courses={portalState.courses}
          activities={portalState.activities}
          enrollments={portalState.enrollments}
          onUpdateSettings={handleUpdateSettings}
          onSaveCourse={handleSaveCourse}
          onDeleteCourse={handleDeleteCourse}
          onToggleCoursePublish={handleToggleCoursePublish}
          onSaveActivity={handleSaveActivity}
          onDeleteActivity={handleDeleteActivity}
          onToggleActivityPublish={handleToggleActivityPublish}
          onUpdateEnrollmentStatus={handleUpdateEnrollmentStatus}
          onDeleteEnrollment={handleDeleteEnrollment}
          onAddManualEnrollment={handleAddManualEnrollment}
          onResetDemoData={handleResetDemoData}
          onGoPublic={() => setMode('public')}
        />
      )}

      <Footer settings={portalState.settings} onGoCms={() => setMode('cms')} />

      {/* MODAL DE INSCRIPCIÓN RÁPIDA */}
      {enrollModal.open && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enroll-modal-title"
          onClick={() => setEnrollModal((prev) => ({ ...prev, open: false }))}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <small style={{ color: '#0891b2', fontWeight: 700 }}>
                  {portalState.settings.institutionName}
                </small>
                <h3 id="enroll-modal-title">Inscripción Rápida CETPRO</h3>
              </div>
              <button
                type="button"
                className="close-icon-btn"
                onClick={() => setEnrollModal((prev) => ({ ...prev, open: false }))}
                aria-label="Cerrar formulario"
              >
                <IconClose />
              </button>
            </div>
            <div className="modal-body">
              <EnrollmentForm
                key={`${enrollModal.type}-${enrollModal.targetId}`}
                compact
                courses={publishedCourses}
                activities={publishedActivities}
                initialType={enrollModal.type}
                initialTargetId={enrollModal.targetId}
                onSubmitEnrollment={handlePublicEnrollment}
              />
            </div>
          </div>
        </div>
      )}

      {/* TOASTS */}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            <IconCheck size={16} />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </>
  )
}
