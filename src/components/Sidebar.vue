<!-- ── Sidebar.vue ──
  Barra lateral de navegacion reutilizada en todas las vistas.
  Recibe la sesion activa como prop y muestra el menu segun el rol del usuario.
  Usa <router-link> de Vue Router para navegar sin recargar la pagina.

  Responsivo: en pantallas de escritorio se muestra como columna fija de
  siempre. En movil se oculta detras de un menu hamburguesa: aparece una
  barra superior con el boton hamburguesa y el menu se desliza desde la
  izquierda como panel, con un fondo oscuro (overlay) que lo cierra al
  tocarlo fuera. El menu tambien se cierra automaticamente al navegar.
-->
<template>
  <!-- Barra superior, solo visible en movil (ver style.css) -->
  <header class="sidebar-topbar">
    <button
      class="hamburguesa"
      :class="{ activo: menuAbierto }"
      @click="menuAbierto = !menuAbierto"
      aria-label="Abrir menu de navegacion"
      :aria-expanded="menuAbierto"
    >
      <span></span><span></span><span></span>
    </button>
    <div class="sidebar-topbar-logo">ULEAM Schedules</div>
  </header>

  <!-- Fondo oscuro detras del menu movil; un click aqui lo cierra -->
  <div class="sidebar-overlay" :class="{ visible: menuAbierto }" @click="cerrarMenu"></div>

  <nav class="sidebar" :class="{ abierto: menuAbierto }">

    <div class="sidebar-logo">
      ULEAM Schedules
      <span>Ingenieria de Software</span>
    </div>

    <!-- Menu del ADMINISTRADOR -->
    <ul class="sidebar-menu" v-if="sesion?.rol === 'admin'" @click="cerrarMenu">
      <li><router-link to="/inicio"   active-class="activo"><span class="icon">🏠</span> Inicio</router-link></li>
      <li><router-link to="/horarios" active-class="activo"><span class="icon">📅</span> Gestion de Horarios</router-link></li>
      <li><router-link to="/editor"   active-class="activo"><span class="icon">✏️</span> Crear / Editar Horario</router-link></li>
      <li><router-link to="/aulas"    active-class="activo"><span class="icon">🏫</span> Gestion de Aulas</router-link></li>
      <li><router-link to="/materias" active-class="activo"><span class="icon">📚</span> Gestion de Materias</router-link></li>
      <li><router-link to="/usuarios" active-class="activo"><span class="icon">👥</span> Gestion de Usuarios</router-link></li>
    </ul>

    <!-- Menu del DOCENTE -->
    <ul class="sidebar-menu" v-if="sesion?.rol === 'docente'" @click="cerrarMenu">
      <li><router-link to="/docente"    active-class="activo"><span class="icon">🏠</span> Mi Inicio</router-link></li>
      <li><router-link to="/mi-horario" active-class="activo"><span class="icon">📅</span> Mi Horario</router-link></li>
    </ul>

    <!-- Menu del ESTUDIANTE -->
    <ul class="sidebar-menu" v-if="sesion?.rol === 'estudiante'" @click="cerrarMenu">
      <li><router-link to="/estudiante"  active-class="activo"><span class="icon">🏠</span> Mi Inicio</router-link></li>
      <li><router-link to="/mi-semestre" active-class="activo"><span class="icon">📅</span> Mi Horario</router-link></li>
      <li><router-link to="/malla"       active-class="activo"><span class="icon">📋</span> Malla Curricular</router-link></li>
    </ul>

    <!-- Pie: nombre del usuario y boton de cerrar sesion -->
    <div class="sidebar-footer" v-if="sesion">
      <div class="sidebar-user">
        <div class="sidebar-user-dot" :class="'dot-' + sesion.rol"></div>
        <div>
          <div style="font-weight:600;font-size:0.8rem">{{ sesion.nombre }}</div>
          <div style="opacity:0.6;font-size:0.72rem;text-transform:capitalize">{{ sesion.rol }}</div>
        </div>
      </div>
      <button class="btn-logout" @click="salir">Cerrar sesion</button>
    </div>

  </nav>
</template>

<script>
import { cerrarSesion } from '../utils/storage.js'

export default {
  name: 'Sidebar',

  // La vista padre le pasa el objeto de sesion a este componente
  props: {
    sesion: { type: Object, default: null }
  },

  data() {
    return { menuAbierto: false }
  },

  watch: {
    // Si el usuario navega a otra pagina (por ejemplo con el boton "atras"
    // del navegador), cerramos el menu movil automaticamente
    '$route'() { this.cerrarMenu() }
  },

  methods: {
    cerrarMenu() { this.menuAbierto = false },

    salir() {
      if (!confirm('¿Seguro que deseas cerrar sesion?')) return
      // Borramos la sesion y mandamos al login usando el router de Vue
      cerrarSesion()
      this.cerrarMenu()
      this.$router.push('/')
    }
  }
}
</script>
