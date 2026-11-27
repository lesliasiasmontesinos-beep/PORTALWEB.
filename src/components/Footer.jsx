import { IconGraduation } from './Icons'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer({ settings, onGoCms }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div className="brand-logo" aria-hidden="true">
                <IconGraduation size={22} />
              </div>
              <div>
                <strong style={{ fontSize: '1.1rem', color: '#ffffff', display: 'block' }}>
                  {settings.institutionName}
                </strong>
                <small style={{ color: '#67e8f9' }}>{settings.slogan}</small>
              </div>
            </div>
            <p style={{ margin: 0, color: '#a5f3fc', fontSize: '0.9rem', maxWidth: 420 }}>
              Portal educativo técnico-productivo con gestión integrada de cursos, actividades e
              inscripciones CMS en tiempo real.
            </p>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', color: '#ffffff' }}>Contacto y Sede</h4>
            <div style={{ display: 'grid', gap: 6, fontSize: '0.9rem', color: '#cffafe' }}>
              <span>Dirección: {settings.address}</span>
              <span>Teléfono: {settings.phone}</span>
              <span>Correo: {settings.email}</span>
              <span>Horario: {settings.schedule}</span>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 12px', color: '#ffffff' }}>Accesos Directos</h4>
            <div style={{ display: 'grid', gap: 8, fontSize: '0.9rem' }}>
              <a href="#cursos" style={{ color: '#67e8f9' }}>
                Catálogo de Cursos CETPRO
              </a>
              <a href="#actividades" style={{ color: '#67e8f9' }}>
                Agenda de Actividades
              </a>
              <a href="#inscripcion" style={{ color: '#67e8f9' }}>
                Inscripción en Línea
              </a>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                style={{ width: 'fit-content', marginTop: 4 }}
                onClick={onGoCms}
              >
                Ingresar al Panel CMS
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © {CURRENT_YEAR} {settings.institutionName}. Todos los derechos reservados.
          </span>
          <span>Diseñado en React JS • Paleta Turquesa CETPRO</span>
        </div>
      </div>
    </footer>
  )
}
