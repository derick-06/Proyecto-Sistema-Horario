<!-- ── EstudianteView.vue ── Dashboard del estudiante -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header"><h1>Bienvenido, {{ sesion?.nombre }}</h1><p>{{ fechaHoy }}</p></div>
      <div class="cards-grid mb-6">
        <div class="card"><div class="card-icon">🎓</div><div class="card-value">{{ sesion?.semestre || '-' }}</div><div class="card-label">Mi Semestre</div></div>
        <div class="card"><div class="card-icon">📚</div><div class="card-value">{{ misMateriasCount }}</div><div class="card-label">Materias en mi semestre</div></div>
        <div class="card"><div class="card-icon">📅</div><div class="card-value">{{ misClasesCount }}</div><div class="card-label">Clases programadas</div></div>
      </div>
      <div class="seccion">
        <div class="seccion-titulo">Accesos Rapidos</div>
        <div class="accesos-grid">
          <router-link to="/mi-semestre" class="acceso-card"><div class="acceso-icon">📅</div><div class="acceso-label">Mi Horario</div></router-link>
          <router-link to="/malla"       class="acceso-card"><div class="acceso-icon">📋</div><div class="acceso-label">Malla Curricular</div></router-link>
        </div>
      </div>
      <div class="seccion">
        <div class="seccion-titulo">Mis Clases de Hoy - {{ diaHoy }}</div>
        <p class="text-muted" v-if="clasesHoy.length === 0">No hay clases programadas para hoy en tu semestre.</p>
        <div class="tabla-datos-wrap" v-else>
          <table class="tabla-datos">
            <thead><tr><th>Hora</th><th>Materia</th><th>Docente</th><th>Aula</th></tr></thead>
            <tbody>
              <tr v-for="c in clasesHoy" :key="c.id">
                <td>{{ c.horaInicio }} - {{ c.horaFin }}</td><td>{{ c.materiaNombre }}</td><td>{{ c.docenteNombre }}</td><td>{{ c.aulaNombre }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>
<script>
import Sidebar from '../components/Sidebar.vue'
import { getData, obtenerSesion, sameSemester, findById } from '../utils/storage.js'
export default {
  name: 'EstudianteView', components: { Sidebar },
  data() { return { sesion:null, fechaHoy:'', diaHoy:'', misMateriasCount:0, misClasesCount:0, clasesHoy:[] } },
  mounted() {
    this.sesion = obtenerSesion()
    const hoy = new Date()
    const ds  = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado']
    this.diaHoy   = ds[hoy.getDay()]
    this.fechaHoy = hoy.toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
    const horarios = getData('horarios').filter(h => sameSemester(h.semestre, this.sesion.semestre))
    const materias = getData('materias'), docentes = getData('docentes'), aulas = getData('aulas')
    this.misMateriasCount = materias.filter(m => sameSemester(m.semestre, this.sesion.semestre)).length
    this.misClasesCount   = horarios.length
    this.clasesHoy = horarios
      .filter(h => h.dia.toLowerCase() === this.diaHoy)
      .map(h => ({ ...h,
        materiaNombre: findById(materias, h.materiaId)?.nombre || '-',
        docenteNombre: findById(docentes, h.docenteId)?.nombre || '-',
        aulaNombre:    findById(aulas, h.aulaId)?.nombre || '-'
      }))
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
  }
}
</script>
