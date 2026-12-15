// Donaciones periódicas simuladas. Sin DOM. No se cobra nada: solo se generan registros de donación.

import { FRECUENCIAS } from '../validaciones/periodica.js';

export { FRECUENCIAS };
export const MAX_COBROS = 120;
const LIMITE_ITERACIONES = 1200;

function ultimoDiaDelMes(anio, mes) {
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate(); // mes de 1 a 12
}

function iso(anio, mes, dia) {
  return `${String(anio).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

/**
 * Fechas de cobro desde la fecha de inicio hasta hoy (ambas incluidas), en orden.
 * Se calculan siempre desde el día de inicio, y si el mes no tiene ese día se usa el último
 * (31 de enero -> 28 o 29 de febrero -> 31 de marzo).
 */
export function fechasDeCobro(fechaInicio, frecuencia, hoy) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fechaInicio ?? '')) || !Object.hasOwn(FRECUENCIAS, frecuencia)) return [];
  const [anio, mes, dia] = fechaInicio.split('-').map(Number);
  const fechas = [];
  for (let i = 0; i < LIMITE_ITERACIONES; i++) {
    const totalMeses = (mes - 1) + (frecuencia === 'mensual' ? i : i * 12);
    const anioCobro = anio + Math.floor(totalMeses / 12);
    const mesCobro = (totalMeses % 12) + 1;
    const fecha = iso(anioCobro, mesCobro, Math.min(dia, ultimoDiaDelMes(anioCobro, mesCobro)));
    if (fecha > hoy) break;
    fechas.push(fecha);
  }
  return fechas;
}

/** Fechas vencidas que todavía no tienen donación generada (como máximo `max`, las más antiguas primero). */
export function cobrosPendientes(periodica, donaciones = [], hoy, max = MAX_COBROS) {
  if (!periodica || periodica.activa === false) return [];
  const hechas = new Set(donaciones.filter((d) => d.periodicaId === periodica.id).map((d) => d.fecha));
  return fechasDeCobro(periodica.fechaInicio, periodica.frecuencia, hoy).filter((f) => !hechas.has(f)).slice(0, max);
}

/** Donaciones simuladas para las fechas indicadas. */
export function donacionesDePeriodica(periodica, fechas) {
  return fechas.map((fecha) => ({
    donanteId: periodica.donanteId,
    fecha,
    importeCentimos: periodica.importeCentimos,
    formaPago: periodica.formaPago,
    periodicaId: periodica.id,
  }));
}
