// ── router/index.js ──
// Define todas las rutas del sistema y protege cada una segun el rol del usuario
// Vue Router intercepta cada navegacion y verifica que el usuario tenga permiso

import { createRouter, createWebHashHistory } from 'vue-router'
import { obtenerSesion } from '../utils/storage.js'

// Importamos las vistas de forma "lazy" (se cargan solo cuando se necesitan)
// Esto hace que la aplicacion inicie mas rapido
const LoginView     = () => import('../views/LoginView.vue')
const IndexView     = () => import('../views/IndexView.vue')
const HorariosView  = () => import('../views/HorariosView.vue')
const EditorView    = () => import('../views/EditorView.vue')
const AulasView     = () => import('../views/AulasView.vue')
const MateriasView  = () => import('../views/MateriasView.vue')
const UsuariosView  = () => import('../views/UsuariosView.vue')
const DocenteView   = () => import('../views/DocenteView.vue')
const MiHorarioView = () => import('../views/MiHorarioView.vue')
const EstudianteView  = () => import('../views/EstudianteView.vue')
const MiSemestreView  = () => import('../views/MiSemestreView.vue')
const MallaView       = () => import('../views/MallaView.vue')

// Definimos cada ruta con su URL, componente y el rol que tiene permiso de verla
// "meta.rol" es la etiqueta que usamos despues para decidir si dejar pasar al usuario
const routes = [
  { path: '/',              component: LoginView,      meta: { publica: true } },
  { path: '/inicio',        component: IndexView,      meta: { rol: 'admin' } },
  { path: '/horarios',      component: HorariosView,   meta: { rol: 'admin' } },
  { path: '/editor',        component: EditorView,     meta: { rol: 'admin' } },
  { path: '/aulas',         component: AulasView,      meta: { rol: 'admin' } },
  { path: '/materias',      component: MateriasView,   meta: { rol: 'admin' } },
  { path: '/usuarios',      component: UsuariosView,   meta: { rol: 'admin' } },
  { path: '/docente',       component: DocenteView,    meta: { rol: 'docente' } },
  { path: '/mi-horario',    component: MiHorarioView,  meta: { rol: 'docente' } },
  { path: '/estudiante',    component: EstudianteView, meta: { rol: 'estudiante' } },
  { path: '/mi-semestre',   component: MiSemestreView, meta: { rol: 'estudiante' } },
  { path: '/malla',         component: MallaView,      meta: { rol: 'estudiante' } },
]

// Usamos "hash history" para que funcione en GitHub Pages sin configuracion extra
// Las URLs quedan como: /#/horarios en vez de /horarios
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// Guardia global: se ejecuta ANTES de cada cambio de pagina
// Aqui decidimos si el usuario puede entrar o lo mandamos al login
router.beforeEach((to) => {
  const sesion = obtenerSesion()

  // Si la ruta es publica (login), la dejamos pasar siempre
  if (to.meta.publica) return true

  // Si no hay sesion activa, mandamos al login
  if (!sesion) return '/'

  // Si la ruta requiere un rol especifico y el usuario no lo tiene, lo mandamos a su propia pagina
  if (to.meta.rol && sesion.rol !== to.meta.rol) {
    const destinos = { admin: '/inicio', docente: '/docente', estudiante: '/estudiante' }
    return destinos[sesion.rol] || '/'
  }

  // Todo en orden: dejamos pasar
  return true
})

export default router
