// Repositorios de entidad, donantes, donaciones y certificados sobre el almacén local.
import { leerEstado, guardarEstado, estadoVacio, normalizarEstado } from './almacen.js';

function nuevoId() {
  return globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function modificar(cambio) {
  const { estado } = leerEstado();
  cambio(estado);
  return guardarEstado(estado);
}

export function hayEstadoCorrupto() {
  return leerEstado().corrupto;
}

export function hayDatos() {
  const { estado } = leerEstado();
  return Boolean(estado.entidad) || estado.donantes.length > 0 || estado.donaciones.length > 0;
}

// Entidad
export function obtenerEntidad() {
  return leerEstado().estado.entidad;
}
export function guardarEntidad(entidad) {
  return modificar((estado) => {
    estado.entidad = entidad;
  });
}

// Donantes
export function listarDonantes() {
  return leerEstado().estado.donantes;
}
export function obtenerDonante(id) {
  return listarDonantes().find((d) => d.id === id) ?? null;
}
/** Crea (sin id) o actualiza (con id) un donante. Devuelve {ok, donante}. */
export function guardarDonante(donante) {
  const guardado = { ...donante, id: donante.id ?? nuevoId() };
  const resultado = modificar((estado) => {
    const indice = estado.donantes.findIndex((d) => d.id === guardado.id);
    if (indice >= 0) estado.donantes[indice] = guardado;
    else estado.donantes.push(guardado);
  });
  return { ...resultado, donante: guardado };
}

// Donaciones
export function listarDonaciones() {
  return leerEstado().estado.donaciones;
}
export function obtenerDonacion(id) {
  return listarDonaciones().find((d) => d.id === id) ?? null;
}
export function guardarDonacion(donacion) {
  const guardada = { ...donacion, id: donacion.id ?? nuevoId() };
  const resultado = modificar((estado) => {
    estado.donaciones.push(guardada);
  });
  return { ...resultado, donacion: guardada };
}

// Certificados emitidos
export function listarCertificados() {
  return leerEstado().estado.certificados;
}
export function obtenerCertificadoDeDonacion(donacionId) {
  return listarCertificados().find((c) => c.donacionId === donacionId) ?? null;
}
// Donaciones periódicas simuladas
export function listarPeriodicas() {
  return leerEstado().estado.periodicas;
}
export function guardarPeriodica(periodica) {
  const guardada = { ...periodica, id: periodica.id ?? nuevoId(), activa: periodica.activa !== false };
  const resultado = modificar((estado) => {
    estado.periodicas.push(guardada);
  });
  return { ...resultado, periodica: guardada };
}
export function cancelarPeriodica(id) {
  return modificar((estado) => {
    const periodica = estado.periodicas.find((p) => p.id === id);
    if (periodica) periodica.activa = false;
  });
}
/** Añade varias donaciones de una vez (cobros simulados). Devuelve {ok, donaciones}. */
export function guardarDonaciones(lista) {
  const nuevas = lista.map((d) => ({ ...d, id: d.id ?? nuevoId() }));
  const resultado = modificar((estado) => {
    estado.donaciones.push(...nuevas);
  });
  return { ...resultado, donaciones: nuevas };
}

// Certificados anuales (uno por persona y ejercicio)
export function listarCertificadosAnuales() {
  return leerEstado().estado.certificadosAnuales;
}
export function obtenerCertificadoAnual(clave, ejercicio) {
  return listarCertificadosAnuales().find((c) => c.clave === clave && c.ejercicio === Number(ejercicio)) ?? null;
}
export function guardarCertificadoAnual(certificado) {
  const guardado = { ...certificado, id: certificado.id ?? nuevoId() };
  const resultado = modificar((estado) => {
    estado.certificadosAnuales.push(guardado);
  });
  return { ...resultado, certificado: guardado };
}

export function guardarCertificado(certificado) {
  const guardado = { ...certificado, id: certificado.id ?? nuevoId() };
  const resultado = modificar((estado) => {
    estado.certificados.push(guardado);
  });
  return { ...resultado, certificado: guardado };
}

/** Sustituye todos los datos (usado por la carga de demostración). */
export function reemplazarTodo(datos) {
  const estado = normalizarEstado({ ...estadoVacio(), ...datos, certificados: [], certificadosAnuales: [], periodicas: [] });
  if (!estado) return { ok: false, error: 'Los datos de demostración no tienen un formato válido.' };
  return guardarEstado(estado);
}
