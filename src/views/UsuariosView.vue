<!-- ── UsuariosView.vue ── CRUD de usuarios con filtro por rol -->
<template>
  <div class="layout">
    <Sidebar :sesion="sesion" />
    <main class="main">
      <div class="page-header">
        <h1>Gestion de Usuarios</h1>
        <p>Administra las cuentas de acceso al sistema</p>
      </div>

      <div class="flex gap-2 mb-4" style="align-items:center;flex-wrap:wrap">
        <button class="btn btn-primary" @click="abrirModalNuevo">+ Nuevo Usuario</button>
        <select v-model="filtroRol" style="padding:8px 12px;border-radius:8px;border:1.5px solid var(--border);font-family:var(--font);font-size:0.875rem">
          <option value="">Todos los roles</option>
          <option value="admin">Administrador</option>
          <option value="docente">Docente</option>
          <option value="estudiante">Estudiante</option>
        </select>
      </div>

      <div class="tabla-datos-wrap">
        <table class="tabla-datos">
          <thead>
            <tr><th>Nombre</th><th>Usuario</th><th>Rol</th><th>Detalle</th><th>Estado</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            <tr v-for="u in usuariosFiltrados" :key="u.id">
              <td><strong>{{ u.nombre }}</strong></td>
              <td><code style="font-size:0.8rem;background:var(--bg);padding:2px 6px;border-radius:4px">{{ u.usuario }}</code></td>
              <td><span class="badge" :class="badgeRol(u.rol)">{{ u.rol }}</span></td>
              <td style="font-size:0.8rem">
                <!-- 💡 AHORA LEEMOS LA PROPIEDAD PRE-CALCULADA DIRECTAMENTE -->
                <span v-if="u.rol === 'docente'">{{ u.nombreMateriaReal }}</span>
                <span v-else-if="u.rol === 'estudiante'" class="text-muted">Semestre {{ u.semestre || '-' }}</span>
                <span v-else class="text-muted">-</span>
              </td>
              <td>
                <span class="badge" :class="u.activo ? 'badge-libre' : 'badge-ocupada'">
                  {{ u.activo ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td>
                <button class="btn btn-secondary btn-sm" @click="abrirModalEditar(u)">Editar</button>
                <button class="btn btn-danger btn-sm" @click="eliminar(u.id)" :disabled="sesion && u.id === sesion.id">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modal crear / editar usuario -->
      <div class="modal-overlay" :class="{ abierto: modalVisible }" @click.self="cerrarModal">
        <div class="modal-box" @click.stop>
          <div class="modal-titulo">{{ form.id ? 'Editar Usuario' : 'Nuevo Usuario' }}</div>

          <div class="alerta alerta-error" v-if="errorForm">{{ errorForm }}</div>

          <div class="form-group">
            <label>Nombre completo</label>
            <input v-model="form.nombre" type="text" placeholder="Ej: Ing. Laura Villacis">
          </div>
          <div class="form-group">
            <label>Usuario (para login)</label>
            <input
              v-model="form.usuario"
              type="text"
              placeholder="Ej: lvillacis"
              class="input-error-check"
              :class="{ 'input-error': usuarioDuplicado }"
              @input="usuarioDuplicado = false"
            >
            <p v-if="usuarioDuplicado" style="color:var(--danger);font-size:0.75rem;margin-top:5px;font-weight:600">
              ⚠ Ese nombre de usuario ya esta en uso.
            </p>
          </div>
          <div class="form-group">
            <label>Contraseña</label>
            <input v-model="form.contrasena" type="password" placeholder="Min. 6 caracteres">
          </div>
          <div class="form-group">
            <label>Rol</label>
            <select v-model="form.rol">
              <option value="admin">Administrador</option>
              <option value="docente">Docente</option>
              <option value="estudiante">Estudiante</option>
            </select>
          </div>

          <!-- Materia principal -->
          <div class="form-group" v-if="form.rol === 'docente'">
            <label>Materia principal</label>
            <select v-model.number="form.materiaPrincipalId">
              <option value="">-- Selecciona la materia principal --</option>
              <option v-for="m in materias" :key="m.id" :value="m.id">
                {{ m.nombre }} (Sem. {{ m.semestre }})
              </option>
            </select>
          </div>

          <!-- Semestre -->
          <div class="form-group" v-if="form.rol === 'estudiante'">
            <label>Semestre asignado</label>
            <select v-model.number="form.semestre">
              <option value="">-- Selecciona --</option>
              <option v-for="n in 8" :key="n" :value="n">Semestre {{ n }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Estado</label>
            <select v-model="form.activo">
              <option :value="true">Activo</option>
              <option :value="false">Inactivo</option>
            </select>
          </div>

          <div class="modal-acciones">
            <button class="btn btn-secondary" @click="cerrarModal">Cancelar</button>
            <button class="btn btn-primary" @click="guardar">Guardar</button>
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
  name: 'UsuariosView',
  components: { Sidebar },

  data() {
    return {
      sesion: null,
      usuarios: [],
      materias: [],
      filtroRol: '',
      modalVisible: false,
      form: {
        id: null, nombre: '', usuario: '', contrasena: '',
        rol: 'estudiante', activo: true, semestre: '',
        materiaPrincipalId: '', docenteId: null
      },
      errorForm: '',
      usuarioDuplicado: false,
      storageUnsubscribe: null
    }
  },

  computed: {
    usuariosFiltrados() {
      return this.filtroRol
        ? this.usuarios.filter(u => u.rol === this.filtroRol)
        : this.usuarios
    }
  },

  // 💡 FORZAR actualización si se navega a esta vista sin recargar la web (Solución de Caché)
  watch: {
    $route() {
      this.cargarDatos()
    }
  },

  mounted() {
    this.sesion = obtenerSesion()
    this.cargarDatos()
    this.storageUnsubscribe = subscribeToStorageChanges(({ key }) => {
      if (['usuarios', 'materias', 'docentes'].includes(key)) this.cargarDatos()
    })
  },

  beforeUnmount() {
    if (this.storageUnsubscribe) this.storageUnsubscribe()
  },

  methods: {
    cargarDatos() {
      // 1. Obtenemos listas frescas asegurando que no haya referencias cruzadas raras
      const materiasGuardadas = JSON.parse(JSON.stringify(getData('materias') || []))
      let siguienteMateriaId = generateId(materiasGuardadas)
      let reparoMaterias = false

      this.materias = materiasGuardadas.map(m => {
        const idValido = this.normalizeId(m.id)
        if (idValido) return { ...m, id: idValido }
        reparoMaterias = true
        return { ...m, id: siguienteMateriaId++ }
      })

      if (reparoMaterias) saveData('materias', this.materias)
      const rawUsuarios = JSON.parse(JSON.stringify(getData('usuarios') || []))

      // 2. 💡 PRE-CALCULAR el nombre de la materia y mapearlo dentro del objeto del usuario.
      // Así garantizamos que la vista siempre tenga el texto procesado de forma estática y reactiva.
      this.usuarios = rawUsuarios.map(u => {
        const materiaPrincipalId = this.normalizeId(u.materiaPrincipalId)
        const rolNormalizado = String(u.rol || '').trim().toLowerCase()
        let nombreMat = 'Sin materia asignada'
        
        if (rolNormalizado === 'docente' && materiaPrincipalId) {
          const materiaEncontrada = this.materias.find(m => Number(m.id) === materiaPrincipalId)
          if (materiaEncontrada) {
            nombreMat = materiaEncontrada.nombre
          }
        }

        return {
          ...u,
          rol: rolNormalizado || u.rol,
          materiaPrincipalId,
          nombreMateriaReal: nombreMat // Nueva propiedad inyectada exclusivamente para la tabla
        }
      })
    },

    badgeRol(r) {
      return { admin: 'badge-lab', docente: 'badge-normal', estudiante: 'badge-libre' }[r] || ''
    },
    normalizeId(value) {
      const cleaned = String(value ?? '').trim()
      const parsed = Number(cleaned)
      return Number.isFinite(parsed) && parsed > 0 ? parsed : ''
    },

    abrirModalNuevo() {
      this.form = {
        id: null, nombre: '', usuario: '', contrasena: '',
        rol: 'estudiante', activo: true, semestre: '',
        materiaPrincipalId: '', docenteId: null
      }
      this.errorForm = ''
      this.usuarioDuplicado = false
      this.modalVisible = true
    },

    abrirModalEditar(u) {
      this.form = {
        id:                 u.id,
        nombre:             u.nombre,
        usuario:            u.usuario,
        contrasena:         u.contrasena,
        rol:                String(u.rol || '').trim().toLowerCase() || 'estudiante',
        activo:             u.activo,
        semestre:           u.semestre           || '',
        materiaPrincipalId: this.normalizeId(u.materiaPrincipalId) || '',
        docenteId:          u.docenteId          || null
      }
      this.errorForm = ''
      this.usuarioDuplicado = false
      this.modalVisible = true
    },

    cerrarModal() {
      this.modalVisible = false
      this.errorForm = ''
      this.usuarioDuplicado = false
    },

    guardar() {
      this.errorForm = ''
      this.usuarioDuplicado = false
      this.cargarDatos()

      if (!this.form.nombre.trim() || !this.form.usuario.trim() || !this.form.contrasena.trim()) {
        this.errorForm = 'Completa nombre, usuario y contraseña.'
        return
      }

      const rolNormalizado = String(this.form.rol || '').trim().toLowerCase()
      this.form.rol = rolNormalizado

      if (rolNormalizado !== 'docente') {
        this.form.materiaPrincipalId = ''
      } else {
        const materiaSeleccionada = this.materias.find(m => String(m.id).trim() === String(this.form.materiaPrincipalId).trim())
        if (materiaSeleccionada) {
          this.form.materiaPrincipalId = Number(materiaSeleccionada.id)
        } else if (String(this.form.materiaPrincipalId).trim() !== '') {
          this.form.materiaPrincipalId = this.normalizeId(this.form.materiaPrincipalId)
        }
      }
      if (rolNormalizado !== 'estudiante') {
        this.form.semestre = ''
      }

      const usuarioRepetido = this.usuarios.find(u =>
        String(u.usuario).trim() === String(this.form.usuario).trim() && String(u.id) !== String(this.form.id)
      )
      
      if (usuarioRepetido) {
        this.usuarioDuplicado = true
        this.errorForm = `El usuario "${this.form.usuario.trim()}" ya esta registrado (usado por "${usuarioRepetido.nombre}"). Elige otro nombre de usuario.`
        return
      }

      if (this.form.rol === 'estudiante' && !this.form.semestre) {
        this.errorForm = 'Debes asignar un semestre al estudiante.'
        return
      }

      if (this.form.rol === 'docente' && !this.form.materiaPrincipalId) {
        this.errorForm = 'Debes asignar una materia principal al docente.'
        return
      }

      // Nos basamos en los datos crudos del LocalStorage para guardar (evitando guardar nuestra variable pre-calculada)
      const dataA_Guardar = getData('usuarios') || []

      if (this.form.id) {
        // ── EDICIÓN ──
        const indice = dataA_Guardar.findIndex(u => String(u.id) === String(this.form.id))
        
        if (indice !== -1) {
          const usuarioAnterior = dataA_Guardar[indice]

          if (this.form.rol === 'docente' && !this.form.docenteId) {
            const docentes = getData('docentes') || []
            this.form.docenteId = generateId(docentes)
            docentes.push({ id: this.form.docenteId, nombre: this.form.nombre, especialidad: '' })
            saveData('docentes', docentes)
          }

          dataA_Guardar[indice] = { ...usuarioAnterior, ...this.form, id: usuarioAnterior.id }

          if (this.form.rol === 'docente' && this.form.docenteId) {
            const docentes = getData('docentes') || []
            const d = docentes.find(d => String(d.id) === String(this.form.docenteId))
            if (d) { d.nombre = this.form.nombre; saveData('docentes', docentes) }
          }
        }
      } else {
        // ── CREACIÓN ──
        let docenteId = null
        if (this.form.rol === 'docente') {
          const docentes = getData('docentes') || []
          docenteId = generateId(docentes)
          docentes.push({ id: docenteId, nombre: this.form.nombre, especialidad: '' })
          saveData('docentes', docentes)
        }

        dataA_Guardar.push({
          ...this.form,
          id: generateId(dataA_Guardar),
          docenteId: docenteId
        })
      }

      saveData('usuarios', dataA_Guardar)
      this.cargarDatos() // Vuelve a cargar y aplicar el pre-calculo
      this.cerrarModal()
    },

    eliminar(id) {
      if (this.sesion && String(id) === String(this.sesion.id)) {
        alert('No puedes eliminarte a ti mismo.')
        return
      }

      const rawUsuarios = getData('usuarios') || []
      const usuario = rawUsuarios.find(u => String(u.id) === String(id))
      
      if (!usuario) return

      if (usuario.rol === 'docente') {
        const horarios = getData('horarios') || []
        const horarioAsignado = horarios.find(h => String(h.docenteId) === String(usuario.docenteId))
        if (horarioAsignado) {
          alert('No puedes eliminar este docente porque tiene al menos un horario asignado. Se abrirá el editor para que cambies el docente de ese horario primero.')
          this.$router.push(`/editor?id=${horarioAsignado.id}`)
          return
        }
      }

      if (!confirm('¿Eliminar este usuario?')) return

      if (usuario.rol === 'docente' && usuario.docenteId) {
        const docentes = getData('docentes') || []
        const docentesRestantes = docentes.filter(d => String(d.id) !== String(usuario.docenteId))
        saveData('docentes', docentesRestantes)
      }

      const usuariosRestantes = rawUsuarios.filter(u => String(u.id) !== String(id))
      saveData('usuarios', usuariosRestantes)
      
      this.cargarDatos() // Vuelve a cargar y aplicar el pre-calculo
    }
  }
}
</script>
