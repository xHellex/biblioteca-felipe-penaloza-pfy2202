/*
 * Las fechas de préstamo y devolución son días, sin hora: 'YYYY-MM-DD'. Como texto se comparan
 * en orden de calendario ('2030-12-10' < '2030-12-11').
 */

// En-CA da el formato YYYY-MM-DD; la zona horaria fija el día en Chile, sin importar la del equipo
const FORMATO_DIA_CHILE = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Santiago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/** El día de hoy en Chile, 'YYYY-MM-DD'. Recibe la hora "de ahora" (reloj inyectado): no lee la del sistema. */
export const hoyEnChile = (ahora) => FORMATO_DIA_CHILE.format(ahora)

/** Si el valor es una fecha 'YYYY-MM-DD' que existe en el calendario (sin 2030-02-30). */
export function esFechaIso(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false
  const [anio, mes, dia] = valor.split('-').map(Number)
  const fecha = new Date(Date.UTC(anio, mes - 1, dia))
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
}

/** Una fecha 'YYYY-MM-DD' movida n días (negativo: hacia atrás). Se calcula en UTC: sin horas, el cambio de horario no corre el día. */
export function sumarDias(fecha, dias) {
  const [anio, mes, dia] = fecha.split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10)
}
