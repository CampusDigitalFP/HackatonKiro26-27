// Acceso a localStorage. Es la única capa que lo toca.
export const CLAVE_ALMACEN = 'ong-donaciones-v1';

export function estadoVacio() {
  return { entidad: null, donantes: [], donaciones: [], certificados: [], certificadosAnuales: [], periodicas: [] };
}

function esObjeto(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

/** Devuelve un estado con la forma correcta o null si el contenido no es fiable. */
export function normalizarEstado(bruto) {
  if (!esObjeto(bruto)) return null;
  const {
    entidad = null, donantes = [], donaciones = [], certificados = [], certificadosAnuales = [], periodicas = [],
  } = bruto;
  if (entidad !== null && !esObjeto(entidad)) return null;
  const listas = [donantes, donaciones, certificados, certificadosAnuales, periodicas];
  if (!listas.every(Array.isArray)) return null;
  if (!listas.flat().every(esObjeto)) return null;
  return { entidad, donantes, donaciones, certificados, certificadosAnuales, periodicas };
}

function obtenerStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Lee el estado. Si no hay datos o están corruptos devuelve un estado vacío. */
export function leerEstado(storage = obtenerStorage()) {
  if (!storage) return { estado: estadoVacio(), corrupto: false };
  let texto;
  try {
    texto = storage.getItem(CLAVE_ALMACEN);
  } catch {
    return { estado: estadoVacio(), corrupto: false };
  }
  if (texto === null) return { estado: estadoVacio(), corrupto: false };
  try {
    const estado = normalizarEstado(JSON.parse(texto));
    if (estado) return { estado, corrupto: false };
  } catch {
    // JSON no válido: se trata como corrupto
  }
  return { estado: estadoVacio(), corrupto: true };
}

/** Guarda el estado. Devuelve {ok} o {ok:false, error}. */
export function guardarEstado(estado, storage = obtenerStorage()) {
  if (!storage) return { ok: false, error: 'El navegador no permite guardar datos locales.' };
  try {
    storage.setItem(CLAVE_ALMACEN, JSON.stringify(estado));
    return { ok: true };
  } catch {
    return { ok: false, error: 'No se han podido guardar los datos (almacenamiento lleno o bloqueado).' };
  }
}
