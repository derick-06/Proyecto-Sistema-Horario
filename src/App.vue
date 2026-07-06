<!-- ── App.vue ──
  Componente raiz de la aplicacion.
  Solo contiene el <router-view> que es el "hueco" donde Vue Router
  inyecta la vista correspondiente a la URL actual.
  El layout completo (sidebar + main) lo maneja cada vista individualmente.
-->
<template>
  <router-view />
</template>
