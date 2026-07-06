// ── main.js ──
// Punto de entrada de la aplicacion Vue
// Aqui montamos Vue, registramos el router y cargamos los datos iniciales

import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { inicializarDatos } from './utils/datosIniciales.js'
import './style.css'

// Cargamos los datos de prueba antes de montar la app
// Si ya existen en localStorage, esta funcion no hace nada
inicializarDatos()

// Creamos la aplicacion Vue, le enchufamos el router y la montamos en el div#app del index.html
createApp(App).use(router).mount('#app')
