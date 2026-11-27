import { IconEye, IconGraduation, IconSettings, IconSparkles } from './Icons'

export default function Navbar({
  settings,
  mode,
  onToggleMode,
  pendingCount,
  onOpenEnroll,
}) {
  return (
    <>
      {settings.bannerEnabled && mode === 'public' && (
        <div className="announcement-bar">
          <span className="announcement-pill">Aviso Oficial</span>
          <span>{settings.bannerText}</span>
        </div>
      )}

      <header className="navbar">
        <div className="container navbar-inner">
          <a
            href="#inicio"
            className="brand"
            onClick={(e) => {
              if (mode === 'cms') {
                e.preventDefault()
                onToggleMode('public')
              }
            }}
          >
            <div className="brand-logo" aria-hidden="true">
              <IconGraduation size={24} />
            </div>
            <div className="brand-text">
              <div className="brand-title">{settings.institutionName}</div>
              <div className="brand-sub">{settings.slogan}</div>
            </div>
          </a>

          {mode === 'public' && (
            <nav className="nav-links" aria-label="Navegación principal">
              <a href="#inicio" className="nav-link">
                Inicio
              </a>
              <a href="#cursos" className="nav-link">
                Cursos CETPRO
              </a>
              {settings.showActivitiesSection && (
                <a href="#actividades" className="nav-link">
                  Actividades
                </a>
              )}
              {settings.showEnrollmentSection && (
                <a href="#inscripcion" className="nav-link">
                  Inscripción
                </a>
              )}
            </nav>
          )}

          <div className="nav-actions">
            {mode === 'public' ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onOpenEnroll()}
                >
                  <IconSparkles size={15} />
                  Inscribirme
                </button>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={() => onToggleMode('cms')}
                >
                  <IconSettings size={15} />
                  Panel CMS
                  {pendingCount > 0 && (
                    <span className="badge-count" title="Inscripciones pendientes">
                      {pendingCount}
                    </span>
                  )}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onToggleMode('public')}
              >
                <IconEye size={15} />
                Ver Portal Público
              </button>
            )}
          </div>
        </div>
      </header>
    </>
  )
}

