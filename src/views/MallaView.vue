<!-- ── MallaView.vue ── Malla curricular completa para el estudiante -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
        <div><h1>Malla Curricular</h1><p>Ingenieria de Software - ULEAM - {{ totalMaterias }} materias - {{ totalCreditos }} creditos totales</p></div>
        <button class="btn btn-secondary" @click="imprimir">Imprimir</button>
      </div>
      <!-- Indicamos visualmente cual es el semestre actual del estudiante -->
      <div class="alerta alerta-success" style="display:inline-flex;margin-bottom:20px" v-if="sesion">
        Tu semestre actual es el <strong style="margin:0 4px">{{ sesion.semestre }}</strong> (resaltado en azul)
      </div>
      <!-- Una tarjeta por cada semestre; el del estudiante se resalta con borde azul -->
      <div class="malla-grid">
        <div v-for="sem in 8" :key="sem" class="malla-sem" :class="{ activo: sameSemester(sesion?.semestre, sem) }">
          <div class="malla-sem-hdr">
            Semestre {{ sem }}
            <span style="float:right;font-weight:400;opacity:0.8">{{ creditosPorSemestre(sem) }} cr.</span>
          </div>
          <div class="malla-mat" v-for="mat in materiasPorSemestre(sem)" :key="mat.id">
            <div><div>{{ mat.nombre }}</div><div class="mat-cod">{{ mat.codigo }}</div></div>
            <span class="cr-pill">{{ mat.creditos }} cr.</span>
          </div>
          <div class="malla-mat text-muted" v-if="materiasPorSemestre(sem).length === 0">Sin materias registradas</div>
        </div>
      </div>
    </main>
  </div>
</template>
<script>
import Sidebar from '../components/Sidebar.vue'
import { getData, obtenerSesion, sameSemester } from '../utils/storage.js'
export default {
  name: 'MallaView', components: { Sidebar },
  data() { return { sesion:null, materias:[] } },
  computed: {
    totalMaterias() { return this.materias.length },
    totalCreditos()  { return this.materias.reduce((s, m) => s + (m.creditos || 0), 0) }
  },
  mounted() { this.sesion = obtenerSesion(); this.materias = getData('materias') },
  methods: {
    sameSemester,
    materiasPorSemestre(sem)  { return this.materias.filter(m => sameSemester(m.semestre, sem)) },
    creditosPorSemestre(sem)  { return this.materiasPorSemestre(sem).reduce((s, m) => s + (m.creditos || 0), 0) },
    imprimir() { window.print() }
  }
}
</script>
