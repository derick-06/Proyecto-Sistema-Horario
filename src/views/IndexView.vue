<!-- ── IndexView.vue ── Dashboard del administrador -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header">
        <h1>Panel Principal</h1>
        <p>{{ fechaHoy }}</p>
      </div>

      <div class="cards-grid mb-6">
        <div class="card"><div class="card-icon">📚</div><div class="card-value">{{ totalMaterias }}</div><div class="card-label">Materias registradas</div></div>
        <div class="card"><div class="card-icon">🏫</div><div class="card-value">{{ totalAulas }}</div><div class="card-label">Aulas disponibles</div></div>
        <div class="card" :class="totalConflictos > 0 ? 'danger' : 'success'">
          <div class="card-icon">{{ totalConflictos > 0 ? '⚠️' : '✅' }}</div>
          <div class="card-value">{{ totalConflictos }}</div>
          <div class="card-label">Conflictos activos</div>
        </div>
        <div class="card"><div class="card-icon">📋</div><div class="card-value">{{ totalHorarios }}</div><div class="card-label">Clases programadas</div></div>
      </div>

      <div class="seccion">
        <div class="seccion-titulo">Accesos Rapidos</div>
        <div class="accesos-grid">
          <router-link to="/horarios"  class="acceso-card"><div class="acceso-icon">📅</div><div class="acceso-label">Gestion de Horarios</div></router-link>
          <router-link to="/editor"    class="acceso-card"><div class="acceso-icon">✏️</div><div class="acceso-label">Crear Horario</div></router-link>
          <router-link to="/aulas"     class="acceso-card"><div class="acceso-icon">🏫</div><div class="acceso-label">Gestion de Aulas</div></router-link>
          <router-link to="/materias"  class="acceso-card"><div class="acceso-icon">📚</div><div class="acceso-label">Materias</div></router-link>
          <router-link to="/usuarios"  class="acceso-card"><div class="acceso-icon">👥</div><div class="acceso-label">Usuarios</div></router-link>
        </div>
      </div>

      <div class="seccion">
        <div class="seccion-titulo">Clases de Hoy - {{ diaHoy }}</div>
        <p class="text-muted" v-if="clasesHoy.length === 0">No hay clases programadas para hoy.</p>
        <div class="tabla-datos-wrap" v-else>
          <table class="tabla-datos">
            <thead><tr><th>Hora</th><th>Materia</th><th>Docente</th><th>Aula</th><th>Semestre</th></tr></thead>
            <tbody>
              <tr v-for="c in clasesHoy" :key="c.id">
                <td>{{ c.horaInicio }} - {{ c.horaFin }}</td>
                <td>{{ c.materiaNombre }}</td>
                <td>{{ c.docenteNombre }}</td>
                <td>{{ c.aulaNombre }}</td>
                <td>Semestre {{ c.semestre }}</td>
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
import { getData, obtenerSesion, subscribeToStorageChanges, idsCoinciden, findById } from '../utils/storage.js'

export default {
  name: 'IndexView',
  components: { Sidebar },
  data() {
    return {
      sesion: null, fechaHoy: '', diaHoy: '',
      totalMaterias: 0, totalAulas: 0, totalHorarios: 0, totalConflictos: 0,
      clasesHoy: [],
      storageUnsubscribe: null
    }
  },
  mounted() {
    this.sesion = obtenerSesion()
    const hoy = new Date()
    const ds  = ['domingo','lunes','martes','miercoles','jueves','viernes','sabado']
    this.diaHoy   = ds[hoy.getDay()]
    this.fechaHoy = hoy.toLocaleDateString('es-ES', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
    this.cargarResumen()
    this.cargarClasesHoy()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['materias', 'docentes', 'aulas', 'horarios'].includes(key)) {
        this.cargarResumen()
        this.cargarClasesHoy()
      }
    })
  },
  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },
  methods: {
    cargarResumen() {
      const horarios = getData('horarios')
      this.totalMaterias = getData('materias').length
      this.totalAulas    = getData('aulas').length
      this.totalHorarios = horarios.length
      // Contamos conflictos comparando cada horario con todos los demas
      let c = 0
      for (let i = 0; i < horarios.length; i++)
        for (let j = i + 1; j < horarios.length; j++)
          if (idsCoinciden(horarios[i].aulaId, horarios[j].aulaId) &&
              horarios[i].dia    === horarios[j].dia    &&
              horarios[i].horaInicio === horarios[j].horaInicio) c++
      this.totalConflictos = c
    },
    cargarClasesHoy() {
      const horarios = getData('horarios')
      const materias = getData('materias')
      const docentes = getData('docentes')
      const aulas    = getData('aulas')
      this.clasesHoy = horarios
        .filter(h => h.dia.toLowerCase() === this.diaHoy)
        .map(h => ({
          ...h,
          materiaNombre: findById(materias, h.materiaId)?.nombre || '-',
          docenteNombre: findById(docentes, h.docenteId)?.nombre || '-',
          aulaNombre:    findById(aulas, h.aulaId)?.nombre || '-',
        }))
        .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
    }
  }
}
</script>
