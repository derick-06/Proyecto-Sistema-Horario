// ── datosIniciales.js ──
// Carga los datos de ejemplo la primera vez que se abre el sistema.
// En produccion no debe pisar lo que el usuario ya creo: valida el storage,
// limpia solo lo corrupto y siembra unicamente las colecciones que no existan.

import { saveData, DB_VERSION } from './storage.js'

const CLAVES_APP = ['usuarios', 'docentes', 'materias', 'aulas', 'horarios', 'sesion_activa']
const CLAVES_ARREGLOS = ['usuarios', 'docentes', 'materias', 'aulas', 'horarios']

// Antes se borraba todo al cambiar la version. Para produccion es mejor
// conservar los datos del usuario y tocar solo las claves que esten corruptas.
function validarStorage() {
  CLAVES_ARREGLOS.forEach((clave) => {
    const raw = localStorage.getItem(clave)
    if (!raw) return

    try {
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) localStorage.removeItem(clave)
    } catch {
      localStorage.removeItem(clave)
    }
  })

  try {
    const sesion = localStorage.getItem('sesion_activa')
    if (sesion) JSON.parse(sesion)
  } catch {
    localStorage.removeItem('sesion_activa')
  }

  localStorage.setItem('db_version', DB_VERSION)
}

function sembrarSiFalta(clave, datos) {
  if (!localStorage.getItem(clave)) saveData(clave, datos)
}

export function inicializarDatos() {
  // Validamos primero para que los datos precargados convivan con lo que
  // el usuario ya creo. Solo sembramos una coleccion cuando no existe.
  validarStorage()

  // ── USUARIOS: los 3 roles del sistema ──
  sembrarSiFalta('usuarios', [
      { id:1,  usuario:'admin',       contrasena:'admin123', nombre:'Administrador ULEAM',  rol:'admin',      activo:true },
      { id:2,  usuario:'jperez',      contrasena:'doc123',   nombre:'Ing. Juan Perez',       rol:'docente',    activo:true, docenteId:1, materiaPrincipalId:1 },
      { id:3,  usuario:'mlopez',      contrasena:'doc123',   nombre:'Ing. Maria Lopez',      rol:'docente',    activo:true, docenteId:2, materiaPrincipalId:2 },
      { id:4,  usuario:'cmendoza',    contrasena:'doc123',   nombre:'Ing. Carlos Mendoza',   rol:'docente',    activo:true, docenteId:3, materiaPrincipalId:3 },
      { id:5,  usuario:'aguerrero',   contrasena:'doc123',   nombre:'Ing. Ana Guerrero',     rol:'docente',    activo:true, docenteId:4, materiaPrincipalId:4 },
      { id:6,  usuario:'rcevallos',   contrasena:'doc123',   nombre:'Ing. Roberto Cevallos', rol:'docente',    activo:true, docenteId:5, materiaPrincipalId:5 },
      { id:7,  usuario:'estudiante1', contrasena:'est123',   nombre:'Carlos Espinoza',       rol:'estudiante', activo:true, semestre:1 },
      { id:8,  usuario:'estudiante2', contrasena:'est123',   nombre:'Valeria Torres',        rol:'estudiante', activo:true, semestre:2 },
      { id:9,  usuario:'estudiante3', contrasena:'est123',   nombre:'Miguel Andrade',        rol:'estudiante', activo:true, semestre:3 },
      { id:10, usuario:'estudiante4', contrasena:'est123',   nombre:'Sofia Reyes',           rol:'estudiante', activo:true, semestre:4 },
      { id:11, usuario:'estudiante5', contrasena:'est123',   nombre:'Diego Moreira',         rol:'estudiante', activo:true, semestre:5 },
  ])

  // ── DOCENTES ──
  sembrarSiFalta('docentes', [
      { id:1, nombre:'Ing. Juan Perez',       especialidad:'Programacion' },
      { id:2, nombre:'Ing. Maria Lopez',       especialidad:'Bases de Datos' },
      { id:3, nombre:'Ing. Carlos Mendoza',    especialidad:'Redes y Sistemas' },
      { id:4, nombre:'Ing. Ana Guerrero',      especialidad:'Ingenieria de Software' },
      { id:5, nombre:'Ing. Roberto Cevallos',  especialidad:'Matematicas' },
  ])

  // ── MATERIAS: 24 materias en 8 semestres ──
  sembrarSiFalta('materias', [
      { id:1,  nombre:'Fundamentos de Programacion',      codigo:'SW-101', semestre:1, creditos:4 },
      { id:2,  nombre:'Matematicas Discretas',            codigo:'MAT-101',semestre:1, creditos:3 },
      { id:3,  nombre:'Introduccion a la Ing. Software',  codigo:'SW-102', semestre:1, creditos:3 },
      { id:4,  nombre:'Programacion Orientada a Objetos', codigo:'SW-201', semestre:2, creditos:4 },
      { id:5,  nombre:'Calculo I',                        codigo:'MAT-201',semestre:2, creditos:3 },
      { id:6,  nombre:'Base de Datos I',                  codigo:'SW-202', semestre:2, creditos:4 },
      { id:7,  nombre:'Estructuras de Datos',             codigo:'SW-301', semestre:3, creditos:4 },
      { id:8,  nombre:'Base de Datos II',                 codigo:'SW-302', semestre:3, creditos:4 },
      { id:9,  nombre:'Redes de Computadoras',            codigo:'SW-303', semestre:3, creditos:3 },
      { id:10, nombre:'Ingenieria de Requisitos',         codigo:'SW-401', semestre:4, creditos:3 },
      { id:11, nombre:'Diseno de Software',               codigo:'SW-402', semestre:4, creditos:4 },
      { id:12, nombre:'Sistemas Operativos',              codigo:'SW-403', semestre:4, creditos:3 },
      { id:13, nombre:'Arquitectura de Software',         codigo:'SW-501', semestre:5, creditos:4 },
      { id:14, nombre:'Desarrollo Web',                   codigo:'SW-502', semestre:5, creditos:4 },
      { id:15, nombre:'Seguridad Informatica',            codigo:'SW-503', semestre:5, creditos:3 },
      { id:16, nombre:'Gestion de Proyectos',             codigo:'SW-601', semestre:6, creditos:3 },
      { id:17, nombre:'Inteligencia Artificial',          codigo:'SW-602', semestre:6, creditos:4 },
      { id:18, nombre:'Desarrollo Movil',                 codigo:'SW-603', semestre:6, creditos:4 },
      { id:19, nombre:'Auditoria de Sistemas',            codigo:'SW-701', semestre:7, creditos:3 },
      { id:20, nombre:'DevOps y CI/CD',                   codigo:'SW-702', semestre:7, creditos:3 },
      { id:21, nombre:'Tesis I',                          codigo:'SW-703', semestre:7, creditos:6 },
      { id:22, nombre:'Emprendimiento Tecnologico',       codigo:'SW-801', semestre:8, creditos:3 },
      { id:23, nombre:'Tesis II',                         codigo:'SW-802', semestre:8, creditos:6 },
      { id:24, nombre:'Etica Profesional',                codigo:'SW-803', semestre:8, creditos:2 },
  ])

  // ── AULAS ──
  sembrarSiFalta('aulas', [
      { id:1, nombre:'Lab-01', tipo:'laboratorio', capacidad:30 },
      { id:2, nombre:'Lab-02', tipo:'laboratorio', capacidad:25 },
      { id:3, nombre:'A-101',  tipo:'normal',      capacidad:40 },
      { id:4, nombre:'A-102',  tipo:'normal',      capacidad:40 },
      { id:5, nombre:'A-203',  tipo:'normal',      capacidad:35 },
  ])

  // ── HORARIOS: datos de ejemplo bien formateados para probar los 3 roles ──
  // Incluye a proposito: una clase de 1 hora, una de 2 horas y una de 3 horas
  // seguidas (para verificar el rowspan), una clase que empieza justo a las
  // 08:00 y otra que termina justo a las 19:00 (para verificar los limites
  // del rango obligatorio de horas).
  sembrarSiFalta('horarios', [
      // Semestre 1 (estudiante1 - Carlos Espinoza)
      { id:1, semestre:1, materiaId:1, docenteId:1, aulaId:1, dia:'Lunes',     horaInicio:'08:00', horaFin:'10:00' },
      { id:2, semestre:1, materiaId:2, docenteId:5, aulaId:3, dia:'Lunes',     horaInicio:'10:00', horaFin:'12:00' },
      { id:3, semestre:1, materiaId:3, docenteId:4, aulaId:3, dia:'Miercoles', horaInicio:'09:00', horaFin:'12:00' },
      { id:4, semestre:1, materiaId:1, docenteId:1, aulaId:1, dia:'Viernes',   horaInicio:'17:00', horaFin:'19:00' },

      // Semestre 2 (estudiante2 - Valeria Torres)
      { id:5, semestre:2, materiaId:4, docenteId:1, aulaId:1, dia:'Martes',  horaInicio:'08:00', horaFin:'10:00' },
      { id:6, semestre:2, materiaId:5, docenteId:5, aulaId:4, dia:'Martes',  horaInicio:'10:00', horaFin:'11:00' },
      { id:7, semestre:2, materiaId:6, docenteId:2, aulaId:2, dia:'Jueves',  horaInicio:'14:00', horaFin:'17:00' },

      // Semestre 3 (estudiante3 - Miguel Andrade)
      { id:8, semestre:3, materiaId:7, docenteId:3, aulaId:3, dia:'Lunes',     horaInicio:'13:00', horaFin:'15:00' },
      { id:9, semestre:3, materiaId:9, docenteId:3, aulaId:3, dia:'Miercoles', horaInicio:'15:00', horaFin:'17:00' },
  ])
}

export function reiniciarDatos() {
  CLAVES_APP.forEach(clave => localStorage.removeItem(clave))
  localStorage.removeItem('db_version')
  inicializarDatos()
}
