const STORAGE_KEY = 'cetpro_turquesa_cms_v1'

export function loadPortalState(defaults) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw)
    return {
      settings: { ...defaults.settings, ...(parsed.settings || {}) },
      courses: Array.isArray(parsed.courses) ? parsed.courses : defaults.courses,
      activities: Array.isArray(parsed.activities) ? parsed.activities : defaults.activities,
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : defaults.enrollments,
    }
  } catch {
    return defaults
  }
}

export function savePortalState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearPortalState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore
  }
}

export function generateEnrollmentCode(existingCount = 0) {
  const num = 101 + existingCount + Math.floor(Math.random() * 89)
  return `INS-2026-${String(num).padStart(3, '0')}`
}

export function formatActivityDate(isoDate) {
  if (!isoDate) return { day: '--', month: '---', full: 'Por definir' }
  const parts = isoDate.split('-')
  if (parts.length !== 3) return { day: '--', month: '---', full: isoDate }
  const [year, monthStr, dayStr] = parts
  const months = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']
  const monthIdx = Math.max(0, Math.min(11, Number(monthStr) - 1))
  return {
    day: dayStr,
    month: months[monthIdx] || 'MES',
    full: `${dayStr}/${monthStr}/${year}`,
  }
}

export function exportEnrollmentsToCsv(enrollments) {
  const headers = [
    'Codigo',
    'Tipo',
    'Curso o Actividad',
    'Nombre Completo',
    'DNI',
    'Telefono',
    'Correo',
    'Turno',
    'Estado',
    'Fecha Registro',
    'Notas',
  ]

  const escapeCell = (val) => {
    const text = String(val ?? '').replace(/"/g, '""')
    return `"${text}"`
  }

  const rows = enrollments.map((item) => [
    item.code,
    item.targetType === 'curso' ? 'Curso' : 'Actividad',
    item.targetTitle,
    item.fullName,
    item.dni,
    item.phone,
    item.email,
    item.shift,
    item.status,
    new Date(item.createdAt).toLocaleString('es-PE'),
    item.notes || '',
  ])

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `inscripciones-cetpro-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

