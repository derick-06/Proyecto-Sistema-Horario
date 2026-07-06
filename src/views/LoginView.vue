<!-- ── LoginView.vue ── -->
<template>
  <div class="login-body">
    <div class="login-card">

      <div class="login-header">
        <div class="login-brand">US</div>
        <h1 class="login-titulo">ULEAM Schedules</h1>
        <p class="login-subtitulo">Sistema de Gestion de Horarios - Ingenieria de Software</p>
      </div>

      <!-- Mensaje de error que aparece solo cuando las credenciales son incorrectas -->
      <div class="alerta alerta-error" v-if="error" style="margin-bottom:16px">{{ error }}</div>

      <div class="form-group">
        <label>Usuario</label>
        <input v-model="usuario" type="text" placeholder="Ingresa tu usuario" @keyup.enter="iniciarSesion">
      </div>

      <div class="form-group">
        <label>Contrasena</label>
        <input v-model="contrasena" type="password" placeholder="Ingresa tu contrasena" @keyup.enter="iniciarSesion">
      </div>

      <button class="btn btn-primary" style="width:100%;margin-top:8px" @click="iniciarSesion" :disabled="cargando">
        {{ cargando ? 'Verificando...' : 'Iniciar Sesion' }}
      </button>

      <!-- Credenciales de prueba visibles durante el desarrollo -->
      <div class="login-ayuda">
        <strong>Credenciales de prueba</strong>
        <div class="credenciales-grid">
          <div><span class="rol-tag admin">Admin</span> admin / admin123</div>
          <div><span class="rol-tag docente">Docente</span> jperez / doc123</div>
          <div><span class="rol-tag estudiante">Estudiante</span> estudiante1 / est123</div>
        </div>
      </div>

    </div>
  </div>
</template>

<script>
import { getData, guardarSesion, obtenerSesion } from '../utils/storage.js'

export default {
  name: 'LoginView',
  data() {
    return { usuario: '', contrasena: '', error: '', cargando: false }
  },

  mounted() {
    // Si ya hay sesion activa, mandamos al usuario a su pagina directamente
    const sesion = obtenerSesion()
    if (sesion) this.redirigir(sesion.rol)
  },

  methods: {
    iniciarSesion() {
      this.error = ''
      if (!this.usuario.trim() || !this.contrasena.trim()) {
        this.error = 'Ingresa tu usuario y contrasena.'
        return
      }
      this.cargando = true

      // Buscamos un usuario activo que coincida exactamente con las credenciales
      const usuarios = getData('usuarios')
      const encontrado = usuarios.find(u =>
        u.usuario === this.usuario.trim() &&
        u.contrasena === this.contrasena.trim() &&
        u.activo === true
      )

      setTimeout(() => {
        this.cargando = false
        if (!encontrado) {
          this.error = 'Usuario o contrasena incorrectos.'
          return
        }
        // Guardamos la sesion sin la contrasena y redirigimos segun el rol
        guardarSesion({
          id: encontrado.id, nombre: encontrado.nombre,
          usuario: encontrado.usuario, rol: encontrado.rol,
          docenteId: encontrado.docenteId || null,
          semestre:  encontrado.semestre  || null,
        })
        this.redirigir(encontrado.rol)
      }, 400)
    },

    redirigir(rol) {
      const destinos = { admin: '/inicio', docente: '/docente', estudiante: '/estudiante' }
      this.$router.push(destinos[rol] || '/')
    }
  }
}
</script>
