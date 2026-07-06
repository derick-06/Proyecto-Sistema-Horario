<!-- ── MateriasView.vue ── CRUD de materias con filtro por semestre -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header"><h1>Gestion de Materias</h1><p>Administra las materias de los 8 semestres</p></div>
      <div class="flex gap-2 mb-4" style="align-items:center;flex-wrap:wrap">
        <button class="btn btn-primary" @click="abrirModalNueva">+ Nueva Materia</button>
        <!-- El select filtra la tabla automaticamente gracias al computed materiasFiltradas -->
        <select v-model.number="filtroSemestre" style="padding:8px 12px;border-radius:8px;border:1.5px solid var(--border);font-family:var(--font);font-size:0.875rem">
          <option value="">Todos los semestres</option>
          <option v-for="n in 8" :key="n" :value="n">Semestre {{ n }}</option>
        </select>
      </div>
      <div class="tabla-datos-wrap">
        <table class="tabla-datos">
          <thead><tr><th>Codigo</th><th>Nombre</th><th>Semestre</th><th>Creditos</th><th>Acciones</th></tr></thead>
          <tbody>
            <tr v-for="mat in materiasFiltradas" :key="mat.id">
              <td><code style="font-size:0.8rem;background:var(--bg);padding:2px 6px;border-radius:4px">{{ mat.codigo }}</code></td>
              <td>{{ mat.nombre }}</td>
              <td><span class="badge badge-lab">Sem. {{ mat.semestre }}</span></td>
              <td>{{ mat.creditos }}</td>
              <td>
                <button class="btn btn-secondary btn-sm" @click="abrirModalEditar(mat)">Editar</button>
                <button class="btn btn-danger btn-sm"    @click="eliminar(mat.id)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="modal-overlay" :class="{ abierto: modalVisible }" @click.self="cerrarModal">
        <div class="modal-box" @click.stop>
          <div class="modal-titulo">{{ form.id ? 'Editar Materia' : 'Nueva Materia' }}</div>
          <div class="form-group"><label>Nombre</label><input v-model="form.nombre" type="text" placeholder="Ej: Programacion Avanzada"></div>
          <div class="form-group"><label>Codigo</label><input v-model="form.codigo" type="text" placeholder="Ej: SW-105"></div>
          <div class="form-group"><label>Semestre</label>
            <select v-model.number="form.semestre">
              <option value="">-- Selecciona --</option>
              <option v-for="n in 8" :key="n" :value="n">Semestre {{ n }}</option>
            </select>
          </div>
          <div class="form-group"><label>Creditos</label><input v-model.number="form.creditos" type="number" min="1" max="10" placeholder="Ej: 4"></div>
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
import { getData, saveData, generateId, obtenerSesion, subscribeToStorageChanges } from '../utils/storage.js'
export default {
  name: 'MateriasView', components: { Sidebar },
  data() { return { sesion:null, materias:[], horarios:[], filtroSemestre:'', modalVisible:false, form:{id:null,nombre:'',codigo:'',semestre:'',creditos:''}, storageUnsubscribe:null } },
  computed: {
    // Si hay filtro activo, solo mostramos las materias de ese semestre
    materiasFiltradas() { return this.filtroSemestre ? this.materias.filter(m => Number(m.semestre) === Number(this.filtroSemestre)) : this.materias }
  },
  mounted() {
    this.sesion = obtenerSesion()
    this.cargarDatos()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['materias', 'horarios'].includes(key)) this.cargarDatos()
    })
  },
  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },
  methods: {
    cargarDatos() {
      const materiasGuardadas = getData('materias') || []
      let siguienteId = generateId(materiasGuardadas)
      let reparoIds = false

      this.materias = materiasGuardadas.map(m => {
        const idValido = Number(m.id)
        if (Number.isFinite(idValido) && idValido > 0) return m
        reparoIds = true
        return { ...m, id: siguienteId++ }
      })

      if (reparoIds) saveData('materias', this.materias)
      this.horarios = getData('horarios')
    },
    abrirModalNueva()    { this.form = {id:null,nombre:'',codigo:'',semestre:'',creditos:''}; this.modalVisible = true },
    abrirModalEditar(m)  { this.form = { ...m, semestre: Number(m.semestre), creditos: Number(m.creditos) }; this.modalVisible = true },
    cerrarModal()        { this.modalVisible = false },
    guardar() {
      const nombre = String(this.form.nombre || '').trim()
      const codigo = String(this.form.codigo || '').trim()
      const semestre = Number(this.form.semestre)
      const creditos = Number(this.form.creditos)
      const materiasActuales = getData('materias') || []

      if (!nombre || !codigo || !semestre || !creditos) {
        alert('Completa nombre, codigo, semestre y creditos.')
        return
      }

      if (creditos <= 0) {
        alert('Los creditos deben ser un numero mayor que 0.')
        return
      }

      const idActual = Number(this.form.id) || null
      const codigoRepetido = materiasActuales.find(m => String(m.codigo).trim().toLowerCase() === codigo.toLowerCase() && Number(m.id) !== idActual)
      if (codigoRepetido) {
        alert(`Ya existe otra materia con codigo "${codigo}".`)
        return
      }

      const nombreRepetido = materiasActuales.find(m => String(m.nombre).trim().toLowerCase() === nombre.toLowerCase() && Number(m.id) !== idActual)
      if (nombreRepetido) {
        alert(`Ya existe otra materia con nombre "${nombre}".`)
        return
      }

      const listaActualizada = [...materiasActuales]
      const materiaParaGuardar = { ...this.form, nombre, codigo, semestre, creditos }

      if (idActual) {
        const indice = listaActualizada.findIndex(m => Number(m.id) === Number(idActual))
        if (indice !== -1) {
          listaActualizada[indice] = { ...listaActualizada[indice], ...materiaParaGuardar, id: listaActualizada[indice].id }
        } else {
          listaActualizada.push({ ...materiaParaGuardar, id: generateId(listaActualizada) })
        }
      } else {
        listaActualizada.push({ ...materiaParaGuardar, id: generateId(listaActualizada) })
      }

      this.materias = listaActualizada
      saveData('materias', this.materias)
      this.cargarDatos()
      this.cerrarModal()
    },
    eliminar(id) {
      const materia = this.materias.find(m => String(m.id) === String(id))
      if (!materia) return

      const horarios = getData('horarios') || []
      const horariosRestantes = horarios.filter(h => String(h.materiaId) !== String(id))
      const horariosEliminados = horarios.length - horariosRestantes.length
      const pregunta = horariosEliminados > 0
        ? `Eliminar "${materia.nombre}" tambien eliminara ${horariosEliminados} horario(s) asociado(s). ¿Deseas continuar?`
        : `Eliminar la materia "${materia.nombre}"?`

      if (!confirm(pregunta)) return

      this.materias = this.materias.filter(m => String(m.id) !== String(id))
      saveData('materias', this.materias)
      if (horariosEliminados > 0) saveData('horarios', horariosRestantes)
      this.cargarDatos()
    }
  }
}
</script>
