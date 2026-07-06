// ── vite.config.js ──
// Configuracion de Vite para el proyecto
// "base" con './' es importante para que los archivos funcionen en GitHub Pages

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  // base relativo para que funcione correctamente cuando se publica en GitHub Pages
  base: '/Proyecto-Sistema-Horario/'
})
