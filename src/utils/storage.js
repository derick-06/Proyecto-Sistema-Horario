// storage.js
// Capa unica de persistencia del proyecto.
// Mantener localStorage detras de estas funciones evita que cada vista tenga
// que resolver por su cuenta conversiones, eventos o errores de datos.

const STORAGE_EVENT_NAME = 'app:storage:updated'

export function normalizeId(value) {
  const parsed = Number(String(value ?? '').trim())
  return Number.isFinite(parsed) ? parsed : null
}

export function idsCoinciden(a, b) {
  const idA = normalizeId(a)
  const idB = normalizeId(b)
  return idA !== null && idB !== null && idA === idB
}

export function sameSemester(a, b) {
  return idsCoinciden(a, b)
}

export function findById(list, id) {
  return (list || []).find(item => idsCoinciden(item?.id, id)) || null
}

function normalizeValue(value) {
  if (Array.isArray(value)) return value.map(item => normalizeValue(item))

  if (value && typeof value === 'object') {
    const clone = { ...value }
    Object.keys(clone).forEach((key) => {
      const debeSerNumero = key === 'id' || key === 'semestre' || key.endsWith('Id')
      if (debeSerNumero && (typeof clone[key] === 'number' || typeof clone[key] === 'string')) {
        const parsed = normalizeId(clone[key])
        clone[key] = parsed === null ? clone[key] : parsed
      }
    })
    return clone
  }

  return value
}

function dispatchStorageChange(key, data) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(STORAGE_EVENT_NAME, { detail: { key, data } }))
}

// Lee un arreglo del localStorage. Si falta o esta danado, devolvemos []
// para que la interfaz pueda seguir viva y datosIniciales.js reponga lo basico.
export function getData(key) {
  const raw = localStorage.getItem(key)
  if (!raw) return []

  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? normalizeValue(parsed) : []
  } catch {
    return []
  }
}

// Guarda datos normalizados y avisa a las vistas abiertas en la misma pestana.
// El evento propio complementa al evento "storage", que solo dispara entre pestanas.
export function saveData(key, data) {
  const normalized = normalizeValue(data)
  localStorage.setItem(key, JSON.stringify(normalized))
  dispatchStorageChange(key, normalized)
  return normalized
}

// Suscribe una vista a los cambios de datos. Devolvemos una funcion de limpieza
// para evitar listeners colgados cuando Vue desmonta el componente.
export function subscribeToStorageChanges(callback) {
  if (typeof window === 'undefined') return () => {}

  const handler = (event) => callback(event.detail || {})
  window.addEventListener(STORAGE_EVENT_NAME, handler)

  return () => window.removeEventListener(STORAGE_EVENT_NAME, handler)
}

// Genera un ID unico buscando el mayor ID actual y sumandole 1.
export function generateId(list) {
  const ids = (Array.isArray(list) ? list : [])
    .map(item => normalizeId(item?.id))
    .filter(id => Number.isFinite(id))

  return ids.length === 0 ? 1 : Math.max(...ids) + 1
}

// Guarda el usuario logueado (sin contrasena) como objeto simple.
export function guardarSesion(usuario) {
  localStorage.setItem('sesion_activa', JSON.stringify(usuario))
}

// Devuelve el usuario logueado, o null si no hay sesion valida.
export function obtenerSesion() {
  try {
    return JSON.parse(localStorage.getItem('sesion_activa')) || null
  } catch {
    cerrarSesion()
    return null
  }
}

// Borra la sesion activa sin tocar los datos de la aplicacion.
export function cerrarSesion() {
  localStorage.removeItem('sesion_activa')
}

// Version del esquema de datos.
// datosIniciales.js la usa para saber si debe validar y normalizar el storage.
export const DB_VERSION = '2.2.0'

// Dias que aparecen como columnas en la tabla semanal.
export const DIAS = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes', 'Sabado']

// Franjas horarias visibles en la tabla. El rango obligatorio es 07:00 a 20:00.
export const HORAS = [
  '07:00','08:00','09:00','10:00','11:00','12:00','13:00',
  '14:00','15:00','16:00','17:00','18:00','19:00','20:00'
]

// Horas posibles de fin: cada valor existe como limite posterior de una clase.
export const HORAS_FIN = [
  '08:00','09:00','10:00','11:00','12:00','13:00','14:00',
  '15:00','16:00','17:00','18:00','19:00','20:00'
]

// Paleta estable para diferenciar materias sin guardar colores en cada horario.
export const COLORES = [
  { bg: '#DBEAFE', text: '#1E40AF' },
  { bg: '#D1FAE5', text: '#065F46' },
  { bg: '#FEF3C7', text: '#92400E' },
  { bg: '#FCE7F3', text: '#9D174D' },
  { bg: '#EDE9FE', text: '#5B21B6' },
  { bg: '#FFEDD5', text: '#9A3412' },
  { bg: '#CFFAFE', text: '#155E75' },
  { bg: '#F0FDF4', text: '#14532D' },
]
