<!-- ── MiSemestreView.vue ── Horario del semestre del estudiante (solo lectura) -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
        <div><h1>Mi Horario - Semestre {{ sesion?.semestre }}</h1><p>Ingenieria de Software - ULEAM - Solo lectura</p></div>
        <button class="btn btn-secondary" @click="imprimir">Imprimir</button>
      </div>
      <div class="alerta alerta-warning" v-if="misHorarios.length === 0">
        Aun no hay horarios publicados para tu semestre. Consulta con el administrador.
      </div>
      <!-- Componente compartido; color fijo verde para la vista del estudiante -->
      <TablaHorario v-else :horarios="misHorarios" :materias="materias" :docentes="docentes" :aulas="aulas" :color-fijo="{ bg:'#D1FAE5', text:'#065F46' }" />
    </main>
  </div>
</template>
<script>
import Sidebar from '../components/Sidebar.vue'
import TablaHorario from '../components/TablaHorario.vue'
import { getData, obtenerSesion, sameSemester } from '../utils/storage.js'
export default {
  name: 'MiSemestreView', components: { Sidebar, TablaHorario },
  data() { return { sesion:null, misHorarios:[], materias:[], docentes:[], aulas:[] } },
  mounted() {
    this.sesion      = obtenerSesion()
    this.materias    = getData('materias')
    this.docentes    = getData('docentes')
    this.aulas       = getData('aulas')
    this.misHorarios = getData('horarios').filter(h => sameSemester(h.semestre, this.sesion.semestre))
  },
  methods: {
    imprimir() { window.print() }
  }
}
</script>
