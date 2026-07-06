<!-- ── MiHorarioView.vue ── Horario personal del docente (solo lectura) -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
        <div><h1>Mi Horario de Clases</h1><p>Solo lectura - Clases asignadas a ti</p></div>
        <button class="btn btn-secondary" @click="imprimir">Imprimir</button>
      </div>
      <div class="alerta alerta-warning" v-if="misHorarios.length === 0">
        Aun no tienes clases asignadas. Consulta con el administrador.
      </div>
      <div v-else>
        <!-- Resumen de materias unicas que imparte este docente -->
        <div class="seccion">
          <div class="seccion-titulo">Mis Materias ({{ misHorarios.length }} clases)</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px">
            <span v-for="mat in misMaterias" :key="mat.id" class="badge badge-lab" style="font-size:0.8rem;padding:5px 10px">
              {{ mat.nombre }} - Sem. {{ mat.semestre }}
            </span>
          </div>
        </div>
        <!-- Componente compartido; sin click porque es solo lectura; color fijo azul -->
        <TablaHorario :horarios="misHorarios" :materias="materias" :aulas="aulas" :color-fijo="{ bg:'#DBEAFE', text:'#1E40AF' }" />
      </div>
    </main>
  </div>
</template>
<script>
import Sidebar from '../components/Sidebar.vue'
import TablaHorario from '../components/TablaHorario.vue'
import { getData, obtenerSesion, idsCoinciden, findById } from '../utils/storage.js'
export default {
  name: 'MiHorarioView', components: { Sidebar, TablaHorario },
  data() { return { sesion:null, misHorarios:[], materias:[], aulas:[] } },
  computed: {
    // Lista de materias unicas que este docente imparte (sin repetir)
    misMaterias() {
      const vistas = new Set()
      return this.misHorarios.reduce((acc, h) => {
        if (!vistas.has(h.materiaId)) { vistas.add(h.materiaId); const m = findById(this.materias, h.materiaId); if (m) acc.push(m) }
        return acc
      }, [])
    }
  },
  mounted() {
    this.sesion      = obtenerSesion()
    this.materias    = getData('materias')
    this.aulas       = getData('aulas')
    this.misHorarios = getData('horarios').filter(h => idsCoinciden(h.docenteId, this.sesion.docenteId))
  },
  methods: {
    // Bug corregido: este metodo estaba escrito por error dentro de mounted(),
    // lo cual es JavaScript invalido y rompia el boton "Imprimir".
    imprimir() { window.print() }
  }
}
</script>
