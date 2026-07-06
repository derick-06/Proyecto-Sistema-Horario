<!-- ── AulasView.vue ── CRUD de aulas -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header"><h1>Gestion de Aulas</h1><p>Registra y administra las aulas disponibles</p></div>
      <div class="mb-4" style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <button class="btn btn-primary" @click="abrirModalNueva">+ Nueva Aula</button>
      </div>
      <p class="text-muted" v-if="aulas.length === 0">No hay aulas registradas.</p>
      <div class="tabla-datos-wrap" v-else>
        <table class="tabla-datos">
          <thead><tr><th>Nombre</th><th>Tipo</th><th>Capacidad</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            <tr v-for="aula in aulas" :key="aula.id">
              <td><strong>{{ aula.nombre }}</strong></td>
              <td><span class="badge" :class="aula.tipo==='laboratorio' ? 'badge-lab' : 'badge-normal'">{{ aula.tipo==='laboratorio' ? 'Laboratorio' : 'Aula Normal' }}</span></td>
              <td>{{ aula.capacidad }} personas</td>
              <td><span class="badge" :class="tieneHorarios(aula.id) ? 'badge-ocupada' : 'badge-libre'">{{ tieneHorarios(aula.id) ? 'Con clases' : 'Disponible' }}</span></td>
              <td>
                <button class="btn btn-secondary btn-sm" @click="abrirModalEditar(aula)">Editar</button>
                <button class="btn btn-danger btn-sm"    @click="eliminar(aula.id)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="modal-overlay" :class="{ abierto: modalVisible }" @click.self="cerrarModal">
        <div class="modal-box" @click.stop>
          <div class="modal-titulo">{{ form.id ? 'Editar Aula' : 'Nueva Aula' }}</div>
          <div class="form-group"><label>Nombre / Codigo</label><input v-model="form.nombre" type="text" placeholder="Ej: Lab-01, A-203"></div>
          <div class="form-group"><label>Tipo</label>
            <select v-model="form.tipo">
              <option value="laboratorio">Laboratorio (con computadoras)</option>
              <option value="normal">Aula Normal (sin computadoras)</option>
            </select>
          </div>
          <div class="form-group"><label>Capacidad</label><input v-model.number="form.capacidad" type="number" min="1" max="200" placeholder="Ej: 30"></div>
          <div class="modal-acciones">
            <button class="btn btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-primary"   @click="guardar">Guardar</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
<script>
import Sidebar from '../components/Sidebar.vue'
import { getData, saveData, generateId, obtenerSesion, subscribeToStorageChanges, idsCoinciden } from '../utils/storage.js'
export default {
  name: 'AulasView', components: { Sidebar },
  data() { return { sesion: null, aulas: [], horarios: [], modalVisible: false, form: { id:null, nombre:'', tipo:'normal', capacidad:'' }, storageUnsubscribe:null } },
  mounted() {
    this.sesion = obtenerSesion()
    this.cargarDatos()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['aulas', 'horarios'].includes(key)) this.cargarDatos()
    })
  },
  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },
  methods: {
    cargarDatos() {
      this.aulas = getData('aulas')
      this.horarios = getData('horarios')
    },
    tieneHorarios(id) { return this.horarios.some(h => idsCoinciden(h.aulaId, id)) },
    abrirModalNueva()   { this.form = { id:null, nombre:'', tipo:'normal', capacidad:'' }; this.modalVisible = true },
    abrirModalEditar(a) { this.form = { ...a }; this.modalVisible = true },
    cerrarModal() { this.modalVisible = false },
    guardar() {
      if (!this.form.nombre.trim() || !this.form.capacidad || this.form.capacidad < 1) { alert('Completa nombre y capacidad.'); return }

      const idActual = Number(this.form.id)
      const listaActualizada = [...this.aulas]

      if (idActual) {
        const indice = listaActualizada.findIndex(a => Number(a.id) === idActual)
        if (indice !== -1) {
          listaActualizada[indice] = { ...listaActualizada[indice], ...this.form, id: Number(listaActualizada[indice].id) }
        } else {
          listaActualizada.push({ ...this.form, id: generateId(listaActualizada) })
        }
      } else {
        listaActualizada.push({ ...this.form, id: generateId(listaActualizada) })
      }

      this.aulas = listaActualizada
      saveData('aulas', this.aulas)
      this.cargarDatos()
      this.cerrarModal()
    },
    eliminar(id) {
      if (this.tieneHorarios(id)) { alert('Esta aula tiene clases asignadas.'); return }
      if (!confirm('Eliminar esta aula?')) return
      this.aulas = this.aulas.filter(a => a.id !== id); saveData('aulas', this.aulas)
      this.cargarDatos()
    }
  }
}
</script>
