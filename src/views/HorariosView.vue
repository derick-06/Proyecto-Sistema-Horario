<!-- ── HorariosView.vue ── Gestion de horarios del administrador -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
        <div><h1>Gestion de Horarios</h1><p>Visualiza y administra los horarios por semestre</p></div>
        <button class="btn btn-secondary" @click="imprimir">Imprimir</button>
      </div>

      <div class="semestre-tabs mb-4">
        <button v-for="n in 8" :key="n" class="semestre-tab" :class="{ activo: semestreActivo === n }" @click="semestreActivo = n">
          Semestre {{ n }}
        </button>
      </div>

      <div class="flex gap-2 mb-4">
        <router-link to="/editor" class="btn btn-primary">+ Nuevo Horario</router-link>
      </div>

      <!-- Componente compartido de tabla; clickeable porque es vista de admin -->
      <TablaHorario
        :horarios="horariosDelSemestre"
        :materias="materias"
        :docentes="docentes"
        :aulas="aulas"
        :clickeable="true"
        @celda-click="abrirDetalle"
      />

      <!-- Modal detalle de la clase seleccionada -->
      <!-- @click.self cierra si click en el fondo oscuro; @click.stop en el box evita que el click pase al overlay -->
      <div class="modal-overlay" :class="{ abierto: modalVisible }" @click.self="cerrarModal">
        <div class="modal-box" v-if="claseSeleccionada" @click.stop>
          <div class="modal-titulo">Detalle de Clase</div>
          <table class="tabla-datos">
            <tr><td><strong>Materia</strong></td><td>{{ nombreMateria(claseSeleccionada.materiaId) }}</td></tr>
            <tr><td><strong>Semestre</strong></td><td>Semestre {{ claseSeleccionada.semestre }}</td></tr>
            <tr><td><strong>Docente</strong></td><td>{{ nombreDocente(claseSeleccionada.docenteId) }}</td></tr>
            <tr><td><strong>Aula</strong></td><td>{{ nombreAula(claseSeleccionada.aulaId) }}</td></tr>
            <tr><td><strong>Dia</strong></td><td>{{ claseSeleccionada.dia }}</td></tr>
            <tr><td><strong>Horario</strong></td><td>{{ claseSeleccionada.horaInicio }} - {{ claseSeleccionada.horaFin }}</td></tr>
          </table>
          <div class="modal-acciones">
            <button class="btn btn-secondary" @click="cerrarModal">Cerrar</button>
            <router-link :to="'/editor?id=' + claseSeleccionada.id" class="btn btn-secondary">Editar</router-link>
            <button class="btn btn-danger" @click="eliminarClase">Eliminar</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import Sidebar from '../components/Sidebar.vue'
import TablaHorario from '../components/TablaHorario.vue'
import { getData, saveData, obtenerSesion, subscribeToStorageChanges, findById, normalizeId, sameSemester, idsCoinciden } from '../utils/storage.js'

export default {
  name: 'HorariosView',
  components: { Sidebar, TablaHorario },
  data() {
    return {
      sesion: null, semestreActivo: 1,
      horarios: [], materias: [], docentes: [], aulas: [],
      modalVisible: false, claseSeleccionada: null,
      storageUnsubscribe: null
    }
  },
  computed: {
    // Solo los horarios del semestre activo para pasarselos a la tabla
    horariosDelSemestre() {
      return this.horarios.filter(h => sameSemester(h.semestre, this.semestreActivo))
    }
  },
  mounted() {
    this.sesion = obtenerSesion()
    this.cargarDatos()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['horarios', 'materias', 'docentes', 'aulas'].includes(key)) this.cargarDatos()
    })
  },
  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },
  methods: {
    cargarDatos() {
      this.horarios = (getData('horarios') || []).map(h => ({
        ...h,
        id: normalizeId(h.id) || h.id,
        semestre: normalizeId(h.semestre) || h.semestre,
        materiaId: normalizeId(h.materiaId) || h.materiaId,
        docenteId: normalizeId(h.docenteId) || h.docenteId,
        aulaId: normalizeId(h.aulaId) || h.aulaId
      }))
      this.materias = (getData('materias') || []).map(m => ({ ...m, id: normalizeId(m.id) || m.id }))
      this.docentes = (getData('docentes') || []).map(d => ({ ...d, id: normalizeId(d.id) || d.id }))
      this.aulas = (getData('aulas') || []).map(a => ({ ...a, id: normalizeId(a.id) || a.id }))
    },
    nombreMateria(id) { return findById(this.materias, id)?.nombre || '-' },
    nombreDocente(id) { return findById(this.docentes, id)?.nombre || '-' },
    nombreAula(id)    { return findById(this.aulas, id)?.nombre    || '-' },
    imprimir() { window.print() },
    abrirDetalle(clase) { this.claseSeleccionada = clase; this.modalVisible = true },
    cerrarModal()       { this.modalVisible = false; this.claseSeleccionada = null },
    eliminarClase() {
      if (!confirm('¿Eliminar esta clase del horario?')) return
      this.horarios = this.horarios.filter(h => !idsCoinciden(h.id, this.claseSeleccionada.id))
      saveData('horarios', this.horarios)
      this.cerrarModal()
    }
  }
}
</script>
