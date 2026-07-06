<!-- ── DocenteView.vue ── Dashboard del docente -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header"><h1>Bienvenido, {{ sesion?.nombre }}</h1><p>{{ fechaHoy }}</p></div>
      <div class="cards-grid mb-6">
        <div class="card"><div class="card-icon">📚</div><div class="card-value">{{ totalMisClases }}</div><div class="card-label">Clases asignadas</div></div>
        <div class="card"><div class="card-icon">📅</div><div class="card-value">{{ diasConClases }}</div><div class="card-label">Dias con clases</div></div>
        <div class="card"><div class="card-icon">🏫</div><div class="card-value">{{ aulasUsadas }}</div><div class="card-label">Aulas que uso</div></div>
      </div>
      <div class="seccion">
        <div class="seccion-titulo">Accesos Rapidos</div>
        <div class="accesos-grid">
          <router-link to="/mi-horario" class="acceso-card"><div class="acceso-icon">📅</div><div class="acceso-label">Ver Mi Horario</div></router-link>
        </div>
      </div>
      <div class="seccion">
        <div class="seccion-titulo">Mis Clases de Hoy - {{ diaHoy }}</div>
        <p class="text-muted" v-if="misClasesHoy.length === 0">No tienes clases programadas para hoy.</p>
        <div class="tabla-datos-wrap" v-else>
          <table class="tabla-datos">
            <thead><tr><th>Hora</th><th>Materia</th><th>Aula</th><th>Semestre</th></tr></thead>
            <tbody>
              <tr v-for="c in misClasesHoy" :key="c.id">
                <td>{{ c.horaInicio }} - {{ c.horaFin }}</td><td>{{ c.materiaNombre }}</td><td>{{ c.aulaNombre }}</td><td>Semestre {{ c.semestre }}</td>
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
import { getData, obtenerSesion, idsCoinciden, findById } from '../utils/storage.js'
export default {
  name: 'DocenteView', components: { Sidebar },
  data() { return { sesion:null, fechaHoy:'', diaHoy:'', totalMisClases:0, diasConClases:0, aulasUsadas:0, misClasesHoy:[] } },
  mounted() {
    this.sesion = obtenerSesion()
    const hoy = new Date()
    const ds  = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado']
    this.diaHoy   = ds[hoy.getDay()]
    this.fechaHoy = hoy.toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
    const horarios = getData('horarios')
    const materias = getData('materias')
    const aulas    = getData('aulas')
    // Solo las clases donde este docente esta asignado
    const misH = horarios.filter(h => idsCoinciden(h.docenteId, this.sesion.docenteId))
    this.totalMisClases = misH.length
    this.diasConClases  = new Set(misH.map(h => h.dia)).size
    this.aulasUsadas    = new Set(misH.map(h => h.aulaId)).size
    this.misClasesHoy = misH
      .filter(h => h.dia.toLowerCase() === this.diaHoy)
      .map(h => ({ ...h, materiaNombre: findById(materias, h.materiaId)?.nombre || '-', aulaNombre: findById(aulas, h.aulaId)?.nombre || '-' }))
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
  }
}
</script>
