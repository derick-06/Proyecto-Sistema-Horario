<template>
  <div class="tabla-horario-contenedor">
    <div class="tabla-horario-wrap solo-desktop">
      <table class="tabla-horario">
        <colgroup>
          <col class="hora-col" />
          <col v-for="dia in DIAS" :key="dia" />
        </colgroup>

        <thead>
          <tr>
            <th class="hora-col">Hora</th>
            <th v-for="dia in DIAS" :key="dia">{{ dia }}</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="hora in HORAS" :key="hora">
            <td class="hora-label">{{ hora }}</td>

            <td v-for="dia in DIAS" :key="dia">
              <div
                v-if="claseParaCelda(dia, hora)"
                class="celda-clase"
                :style="estiloCelda(claseParaCelda(dia, hora))"
                :class="{ 'celda-clickeable': clickeable }"
                @click="clickeable && $emit('celda-click', claseParaCelda(dia, hora))"
              >
                <div class="mat-nombre">{{ materiaNombre(claseParaCelda(dia, hora).materiaId) }}</div>
                <div class="mat-detalle">{{ detalleCelda(claseParaCelda(dia, hora)) }}</div>
                <div class="mat-horas">{{ claseParaCelda(dia, hora).horaInicio }} - {{ claseParaCelda(dia, hora).horaFin }}</div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="horario-cards solo-mobile">
      <div v-for="dia in DIAS" :key="dia" class="dia-card">
        <div class="dia-card-hdr">{{ dia }} ({{ clasesPorDia(dia).length }})</div>
        <div class="dia-card-body">
          <div v-for="clase in clasesPorDia(dia)" :key="clase.id" class="clase-item" :style="estiloCelda(clase)">
            <div class="clase-item-hora">{{ clase.horaInicio }} - {{ clase.horaFin }}</div>
            <div class="mat-nombre">{{ materiaNombre(clase.materiaId) }}</div>
            <div class="mat-detalle">{{ detalleCelda(clase) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { DIAS, HORAS, COLORES, findById, normalizeId } from '../utils/storage.js'

export default {
  name: 'TablaHorario',
  props: {
    // listas inyectadas desde la vista (normalmente vienen de storage.js):
    // - `horarios`: array de objetos { id, dia, horaInicio, horaFin, materiaId, aulaId, docenteId }
    // - `materias`, `aulas`, `docentes`: lookup arrays para mostrar nombres
    horarios:   { type: Array, default: () => [] },
    materias:   { type: Array, default: () => [] },
    aulas:      { type: Array, default: () => [] },
    docentes:   { type: Array, default: () => [] },
    // Si true, la celda de clase será clickeable y emitirá el evento `celda-click`.
    clickeable: { type: Boolean, default: false },
    // Color opcional para vistas de solo lectura; no altera el dato guardado.
    colorFijo: { type: Object, default: null }
  },
  emits: ['celda-click'],
  data() {
    return { DIAS, HORAS }
  },
  computed: {
    // Mapas precalculados para acceder a clases por día sin recorrer
    // toda la lista en cada fila.
    horariosPorDia() {
      const map = {}
      ;(this.horarios || []).forEach(h => {
        const d = h.dia || '??'
        if (!map[d]) map[d] = []
        map[d].push(h)
      })
      // Orden simple por hora de inicio en formato HH:MM.
      Object.keys(map).forEach(d => map[d].sort((a,b) => a.horaInicio.localeCompare(b.horaInicio)))
      return map
    }
  },
  methods: {
    normalizeId(value) {
      return normalizeId(value)
    },
    /*
      claseParaCelda(dia, hora)

      Determina la clase que se pinta en cada celda horaria.
      En este enfoque visual no usamos rowspan: cada hora es una
      celda independiente y la misma clase se repite en todos los
      bloques de hora que ocupa.

      - Una clase de 07:00 a 10:00 se pinta en 07:00, 08:00, 09:00 y 10:00.
      - Si una clase empieza exactamente en la hora actual, la
        priorizamos porque esa hora pertenece al nuevo bloque.
    */
    claseParaCelda(dia, hora) {
      const current = String(hora).trim()
      const list = this.horariosPorDia[dia] || []

      // Priorizar la clase que comienza justo en esta hora.
      const exactStart = list.find(clase => String(clase.horaInicio).trim() === current)
      if (exactStart) return exactStart

      // Si no hay inicio exacto, devolver la clase cuyo rango incluya
      // la hora actual de forma visual (inicio <= hora <= fin).
      return list.find(clase => {
        const inicio = String(clase.horaInicio).trim()
        const fin = String(clase.horaFin).trim()
        return inicio < current && current <= fin
      }) || null
    },

    clasesPorDia(dia) {
      return (this.horariosPorDia[dia] || []).slice()
    },

    materiaNombre(materiaId) {
      const idNum = this.normalizeId(materiaId)
      return findById(this.materias, idNum)?.nombre || '-'
    },

    aulaNombre(aulaId) {
      const idNum = this.normalizeId(aulaId)
      return findById(this.aulas, idNum)?.nombre || '-'
    },

    docenteNombre(docenteId) {
      const idNum = this.normalizeId(docenteId)
      return findById(this.docentes, idNum)?.nombre || '-'
    },

    detalleCelda(clase) {
      if (!clase) return ''
      return `${this.docenteNombre(clase.docenteId)} · ${this.aulaNombre(clase.aulaId)}`
    },

    estiloCelda(clase) {
      if (!clase) return {}
      if (this.colorFijo) return { background: this.colorFijo.bg, color: this.colorFijo.text }
      const idStr = clase.materiaId == null ? '' : clase.materiaId.toString()
      const hash = Array.from(idStr).reduce((s, ch) => s + ch.charCodeAt(0), 0)
      const c = COLORES[hash % COLORES.length]
      return { background: c.bg, color: c.text }
    }
  }
}
</script>

<style scoped>
.tabla-horario-wrap { overflow-x:auto; background:#fff; border-radius:6px; box-shadow:var(--shadow); border:1px solid var(--border); }
.tabla-horario { width:100%; border-collapse:collapse; table-layout:fixed; min-width:700px; }
.tabla-horario th.hora-col, .tabla-horario td.hora-label { width:80px; }
.tabla-horario th:not(.hora-col) { width:calc((100% - 80px) / 6); }
.tabla-horario th { background:#003366; color:#fff; padding:12px 8px; text-align:center; font-size:0.8rem; font-weight:600; }
.tabla-horario th.hora-col { width:80px; background:#002244; }
.tabla-horario td { padding:6px; border:1px solid var(--border); vertical-align:top; min-height:52px; min-width:120px; box-sizing:border-box; }
.tabla-horario td.hora-label { text-align:center; font-size:0.75rem; color:var(--muted); font-weight:600; background:#f8fafc; width:80px; }
.celda-clase { border-radius:4px; padding:6px; font-size:0.72rem; height:100%; overflow:hidden; }
.celda-clase .mat-nombre { font-weight:700; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.celda-clase .mat-detalle { opacity:0.75; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.clase-item { border-radius:6px; padding:8px; margin:6px 0; }
.dia-card { margin-bottom:12px; }
.dia-card-hdr { font-weight:700; padding:6px 8px; background:#f3f4f6; }
</style>
