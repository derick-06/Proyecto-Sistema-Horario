<!-- ── EditorView.vue ── Formulario de creacion y edicion de horarios -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header">
        <h1>{{ idEditando ? 'Editar Horario' : 'Crear Horario' }}</h1>
        <p>El sistema verifica conflictos de aula automaticamente antes de guardar.</p>
      </div>

      <div class="alerta alerta-error"   v-show="alertaConflicto">{{ mensajeConflicto }}</div>
      <div class="alerta alerta-success" v-show="sinConflicto">Sin conflictos - puedes guardar el horario.</div>

      <div class="form-box">
        <div class="form-group">
          <label>Semestre</label>
          <select v-model.number="form.semestre" @change="alCambiarSemestre">
            <option value="">-- Selecciona un semestre --</option>
            <option v-for="n in 8" :key="n" :value="n">Semestre {{ n }}</option>
          </select>
        </div>

        <div class="form-group">
          <label>Materia</label>
          <!-- :disabled bloquea este campo hasta que se elija un semestre -->
          <select v-model.number="form.materiaId" :disabled="!form.semestre" @change="verificarConflicto">
            <option value="">-- Selecciona una materia --</option>
            <option v-for="m in materiasFiltradas" :key="m.id" :value="m.id">{{ m.nombre }} ({{ m.codigo }})</option>
          </select>
        </div>

        <div class="form-group">
          <label>Docente</label>
          <select v-model.number="form.docenteId" @change="verificarConflicto">
            <option value="">-- Selecciona un docente --</option>
            <option v-for="d in docentes" :key="d.id" :value="d.id">{{ d.nombre }}</option>
          </select>
        </div>

        <div class="form-group">
          <label>Aula</label>
          <select v-model.number="form.aulaId" @change="verificarConflicto">
            <option value="">-- Selecciona un aula --</option>
            <option v-for="a in aulas" :key="a.id" :value="a.id">
              {{ a.nombre }} - {{ a.tipo === 'laboratorio' ? 'Laboratorio' : 'Aula Normal' }} ({{ a.capacidad }} personas)
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Dia</label>
          <div class="chips-dias">
            <button v-for="dia in dias" :key="dia" type="button" class="chip-dia"
              :class="{ seleccionado: form.dia === dia }" @click="seleccionarDia(dia)">
              {{ dia.substring(0, 3) }}
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>Hora de inicio</label>
          <select v-model="form.horaInicio" @change="alCambiarHoraInicio">
            <option value="">-- Selecciona hora de inicio --</option>
            <option v-for="h in horasDisponibles" :key="h" :value="h">{{ h }}</option>
          </select>
        </div>

        <div class="form-group">
          <label>Hora de fin</label>
          <!-- horasFinDisponibles solo muestra horas mayores a la hora de inicio elegida -->
          <select v-model="form.horaFin" @change="verificarConflicto">
            <option value="">-- Selecciona hora de fin --</option>
            <option v-for="h in horasFinDisponibles" :key="h" :value="h">{{ h }}</option>
          </select>
        </div>

        <div class="flex gap-2">
          <!-- El boton permanece deshabilitado hasta que no haya conflictos -->
          <button class="btn btn-primary" @click="guardar" :disabled="!puedeGuardarHorario">Guardar Horario</button>
          <router-link to="/horarios" class="btn btn-secondary">Cancelar</router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import Sidebar from '../components/Sidebar.vue'
import { getData, saveData, generateId, obtenerSesion, HORAS, HORAS_FIN, subscribeToStorageChanges, idsCoinciden } from '../utils/storage.js'

export default {
  name: 'EditorView',
  components: { Sidebar },
  data() {
    return {
      sesion: null,
      idEditando: null,
      form: { id: null, semestre: '', materiaId: '', docenteId: '', aulaId: '', dia:'', horaInicio:'', horaFin:'' },
      materias: [], docentes: [], aulas: [],
      dias: ['Lunes','Martes','Miercoles','Jueves','Viernes','Sabado'],
      horasDisponibles: HORAS,
      horasFin: HORAS_FIN,
      alertaConflicto: false, sinConflicto: false,
      mensajeConflicto: '',
      hayConflicto: false,
      storageUnsubscribe: null
    }
  },
  computed: {
    // Solo las materias del semestre elegido
    materiasFiltradas() {
      if (!this.form.semestre) return []
      return this.materias.filter(m => Number(m.semestre) === Number(this.form.semestre))
    },
    // Solo horas de fin mayores a la hora de inicio (permite clases de 1, 2 o 3 horas)
    horasFinDisponibles() {
      if (!this.form.horaInicio) return []
      const inicioIndex = this.horasDisponibles.indexOf(this.form.horaInicio)
      if (inicioIndex === -1) return []

      return this.horasFin.filter((h, index) => {
        const finIndex = this.horasDisponibles.indexOf(h)
        return finIndex > inicioIndex && finIndex <= inicioIndex + 5
      })
    },
    formularioCompleto() {
      const valores = [this.form.semestre, this.form.materiaId, this.form.docenteId, this.form.aulaId, this.form.dia, this.form.horaInicio, this.form.horaFin]
      return valores.every(v => v !== '')
    },
    puedeGuardarHorario() {
      return this.formularioCompleto && !this.hayConflicto && this.parseHora(this.form.horaFin) > this.parseHora(this.form.horaInicio)
    }
  },

  // Cuando el usuario entra o vuelve al editor, recargamos los datos desde localStorage.
  // Tambien verificamos automaticamente si se puede guardar cuando cambian los campos.
  watch: {
    '$route.fullPath': {
      immediate: true,
      handler() {
        this.cargarDatos()
        const id = this.$route.query?.id
        if (id) {
          this.idEditando = Number(id)
          this.precargarDatos()
        } else {
          this.idEditando = null
          this.form = { id: null, semestre: '', materiaId: '', docenteId: '', aulaId: '', dia:'', horaInicio:'', horaFin:'' }
        }
        this.$nextTick(() => this.verificarConflicto())
      }
    },
    form: {
      deep: true,
      handler() {
        this.verificarConflicto()
      }
    }
  },
  mounted() {
    this.sesion = obtenerSesion()
    this.cargarDatos()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['materias', 'docentes', 'aulas', 'horarios'].includes(key)) {
        this.cargarDatos()
        this.$nextTick(() => this.verificarConflicto())
      }
    })
    // Si la URL trae ?id=X es porque venimos a editar un horario existente
    const id = this.$route.query?.id
    if (id) { this.idEditando = Number(id); this.precargarDatos() }
  },
  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },
  methods: {
    parseHora(hora) {
      if (!hora) return null
      const [horas, minutos] = String(hora).split(':').map(Number)
      return horas * 60 + minutos
    },
    idsCoinciden: idsCoinciden,
    horasSeTraslapan(inicioA, finA, inicioB, finB) {
      const inicio1 = this.parseHora(inicioA)
      const fin1 = this.parseHora(finA)
      const inicio2 = this.parseHora(inicioB)
      const fin2 = this.parseHora(finB)

      if (inicio1 === null || fin1 === null || inicio2 === null || fin2 === null) return false
      return inicio1 < fin2 && inicio2 < fin1
    },
    cargarDatos() {
      this.materias = getData('materias')
      this.docentes = getData('docentes')
      this.aulas = getData('aulas')
    },

    alCambiarSemestre() { this.form.materiaId = ''; this.verificarConflicto() },
    alCambiarHoraInicio() {
      // Calculamos la hora de fin automaticamente: una hora despues del inicio
      const idx = this.horasDisponibles.indexOf(this.form.horaInicio)
      if (idx !== -1 && idx + 1 < this.horasDisponibles.length) {
        const horaFinPorDefecto = this.horasDisponibles[idx + 1]
        this.form.horaFin = horaFinPorDefecto
      } else {
        this.form.horaFin = ''
      }
      if (this.form.horaFin && this.parseHora(this.form.horaFin) - this.parseHora(this.form.horaInicio) > 300) this.form.horaFin = ''
      this.verificarConflicto()
    },
    seleccionarDia(dia) { this.form.dia = dia; this.verificarConflicto() },

    verificarConflicto() {
      this.alertaConflicto = false
      this.sinConflicto = false
      this.hayConflicto = false
      this.mensajeConflicto = ''

      if (!this.formularioCompleto) return

      // Validacion 1: la hora de fin debe ser mayor que la de inicio y no exceder las 5 horas
      const duracion = this.parseHora(this.form.horaFin) - this.parseHora(this.form.horaInicio)
      if (duracion <= 0) {
        this.mensajeConflicto = 'La hora de fin debe ser mayor que la de inicio.'
        this.alertaConflicto = true
        this.hayConflicto = true
        return
      }

      if (duracion > 300) {
        this.mensajeConflicto = 'La clase no puede durar más de 5 horas.'
        this.alertaConflicto = true
        this.hayConflicto = true
        return
      }

      const horarios = getData('horarios')
      const idActual = Number(this.form.id || this.idEditando)
      const detectarMismoHorario = h => this.idsCoinciden(h.id, idActual)

      const conflictoSemestre = horarios.find(h =>
        !detectarMismoHorario(h) &&
        Number(h.semestre) === Number(this.form.semestre) &&
        h.dia === this.form.dia &&
        this.horasSeTraslapan(h.horaInicio, h.horaFin, this.form.horaInicio, this.form.horaFin)
      )

      if (conflictoSemestre) {
        const materia = this.materias.find(m => this.idsCoinciden(m.id, conflictoSemestre.materiaId))
        this.mensajeConflicto = `El semestre ${this.form.semestre} ya tiene otra clase asignada el ${this.form.dia} de ${this.form.horaInicio} a ${conflictoSemestre.horaFin}${materia ? ` con "${materia.nombre}"` : ''}. El estudiante no puede estar en dos clases a la vez.`
        this.alertaConflicto = true
        this.hayConflicto = true
        return
      }

      const conflictoAula = horarios.find(h =>
        !detectarMismoHorario(h) &&
        this.idsCoinciden(h.aulaId, this.form.aulaId) &&
        h.dia === this.form.dia &&
        this.horasSeTraslapan(h.horaInicio, h.horaFin, this.form.horaInicio, this.form.horaFin)
      )

      if (conflictoAula) {
        const aula = this.aulas.find(a => this.idsCoinciden(a.id, this.form.aulaId))
        const mat = this.materias.find(m => this.idsCoinciden(m.id, conflictoAula.materiaId))
        this.mensajeConflicto = `El ${aula?.tipo === 'laboratorio' ? 'laboratorio' : 'aula'} "${aula?.nombre}" ya está ocupado el ${this.form.dia} de ${this.form.horaInicio} a ${conflictoAula.horaFin}${mat ? ` con "${mat.nombre}"` : ''}.`
        this.alertaConflicto = true
        this.hayConflicto = true
        return
      }

      const conflictoDocente = horarios.find(h =>
        !detectarMismoHorario(h) &&
        this.idsCoinciden(h.docenteId, this.form.docenteId) &&
        h.dia === this.form.dia &&
        this.horasSeTraslapan(h.horaInicio, h.horaFin, this.form.horaInicio, this.form.horaFin)
      )

      if (conflictoDocente) {
        const docente = this.docentes.find(d => this.idsCoinciden(d.id, this.form.docenteId))
        const mat = this.materias.find(m => this.idsCoinciden(m.id, conflictoDocente.materiaId))
        this.mensajeConflicto = `El docente "${docente?.nombre}" ya tiene una clase asignada el ${this.form.dia} de ${this.form.horaInicio} a ${conflictoDocente.horaFin}${mat ? ` con "${mat.nombre}"` : ''}.`
        this.alertaConflicto = true
        this.hayConflicto = true
      } else {
        this.sinConflicto = true
        this.hayConflicto = false
      }
    },

    guardar() {
      this.cargarDatos()

      if (!this.formularioCompleto) {
        alert('Completa todos los campos antes de guardar el horario.')
        return
      }

      const materiaSeleccionada = this.materias.find(m => this.idsCoinciden(m.id, this.form.materiaId))
      if (!materiaSeleccionada || !Number(materiaSeleccionada.creditos)) {
        alert('Selecciona una materia valida que tenga creditos.')
        return
      }

      if (!this.docentes.find(d => this.idsCoinciden(d.id, this.form.docenteId))) {
        alert('Selecciona un docente valido.')
        return
      }

      if (!this.aulas.find(a => this.idsCoinciden(a.id, this.form.aulaId))) {
        alert('Selecciona un aula valida.')
        return
      }

      this.verificarConflicto()
      if (!this.puedeGuardarHorario) {
        alert(this.mensajeConflicto || 'Evita conflictos y completa todos los campos.')
        return
      }

      const horarios = getData('horarios')
      const horarioParaGuardar = {
        ...this.form,
        semestre: Number(this.form.semestre),
        materiaId: Number(this.form.materiaId),
        docenteId: Number(this.form.docenteId),
        aulaId: Number(this.form.aulaId)
      }

      const idActual = Number(this.form.id)
      if (idActual) {
        const idx = horarios.findIndex(h => this.idsCoinciden(h.id, idActual))
        if (idx !== -1) {
          horarios[idx] = { ...horarios[idx], ...horarioParaGuardar, id: horarios[idx].id }
        } else {
          horarios.push({ ...horarioParaGuardar, id: idActual })
        }
      } else {
        horarios.push({ ...horarioParaGuardar, id: generateId(horarios) })
      }
      saveData('horarios', horarios)
      this.$router.push('/horarios')
    },

    precargarDatos() {
      const h = getData('horarios').find(x => this.idsCoinciden(x.id, this.idEditando))
      if (!h) return

      // Cargamos todos los campos del formulario con los datos del horario existente
      this.form = {
        id:         h.id,
        semestre:   Number(h.semestre),
        materiaId:  Number(h.materiaId),
        docenteId:  Number(h.docenteId),
        aulaId:     Number(h.aulaId),
        dia:        h.dia,
        horaInicio: h.horaInicio,
        horaFin:    h.horaFin
      }

      // nextTick espera a que Vue termine de actualizar el DOM con los datos nuevos
      // antes de verificar conflictos — sin esto el boton "Guardar" queda deshabilitado
      this.$nextTick(() => {
        this.verificarConflicto()
      })
    }
  }
}
</script>
