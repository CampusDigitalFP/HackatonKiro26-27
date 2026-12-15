// Agrupación de donaciones por donante (NIF normalizado) y ejercicio. Sin DOM.
import { normalizarNif } from '../validaciones/nif.js';

/** Clave estable de una persona donante: su NIF normalizado (o su id si no tiene). */
export function claveDonante(donante) {
  const nif = normalizarNif(donante?.nif);
  return nif !== '' ? nif : `id:${donante?.id}`;
}

/** Registros de donante que corresponden a la misma persona (mismo NIF). */
export function registrosDeDonante(donante, donantes = []) {
  const clave = claveDonante(donante);
  return donantes.filter((d) => claveDonante(d) === clave);
}

/** Año (número) de una fecha ISO, o null. */
export function anioDe(fecha) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(fecha ?? '')) ? Number(String(fecha).slice(0, 4)) : null;
}

function esDonacionContable(d) {
  return d && Number.isInteger(d.importeCentimos) && d.importeCentimos > 0 && anioDe(d.fecha) !== null;
}

/** Donaciones de la persona (todos sus registros), de la más reciente a la más antigua. */
export function donacionesDeDonante(donante, donantes = [], donaciones = []) {
  const ids = new Set(registrosDeDonante(donante, donantes).map((d) => d.id));
  ids.add(donante?.id);
  return donaciones
    .filter((d) => esDonacionContable(d) && ids.has(d.donanteId))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || String(a.id).localeCompare(String(b.id)));
}

export function donacionesDelEjercicio(donaciones = [], ejercicio) {
  return donaciones
    .filter((d) => esDonacionContable(d) && anioDe(d.fecha) === Number(ejercicio))
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || String(a.id).localeCompare(String(b.id)));
}

/** Importe total (céntimos) por ejercicio: { 2025: 12000, 2026: 5000 }. */
export function totalesPorEjercicio(donaciones = []) {
  const totales = {};
  for (const d of donaciones.filter(esDonacionContable)) {
    const anio = anioDe(d.fecha);
    totales[anio] = (totales[anio] ?? 0) + d.importeCentimos;
  }
  return totales;
}

/**
 * Una fila por persona y ejercicio con donaciones.
 * @returns {{clave, ejercicio, donanteId, nombre, nif, numeroDonaciones, totalCentimos}[]}
 * `donanteId` es el registro más reciente de esa persona.
 */
export function resumenAnual(donantes = [], donaciones = []) {
  const porId = new Map(donantes.map((d) => [d.id, d]));
  const filas = new Map();
  for (const d of donaciones.filter(esDonacionContable)) {
    const donante = porId.get(d.donanteId);
    if (!donante) continue;
    const ejercicio = anioDe(d.fecha);
    const clave = claveDonante(donante);
    const id = `${clave}|${ejercicio}`;
    const fila = filas.get(id) ?? {
      clave, ejercicio, donanteId: donante.id, nombre: donante.nombre, nif: donante.nif, numeroDonaciones: 0, totalCentimos: 0, ultima: '',
    };
    fila.numeroDonaciones += 1;
    fila.totalCentimos += d.importeCentimos;
    if (d.fecha >= fila.ultima) {
      fila.ultima = d.fecha;
      fila.donanteId = donante.id;
      fila.nombre = donante.nombre;
      fila.nif = donante.nif;
    }
    filas.set(id, fila);
  }
  return [...filas.values()]
    .map(({ ultima: _ultima, ...resto }) => resto)
    .sort((a, b) => b.ejercicio - a.ejercicio || a.nombre.localeCompare(b.nombre, 'es'));
}
