// Funciones de formato y escape. Sin DOM ni localStorage.

const FORMATO_EUROS = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: 'always',
});

/** Céntimos enteros a texto en euros. Ej.: 125000 -> "1.250,00 €". */
export function formatearImporte(centimos) {
  return FORMATO_EUROS.format(Number(centimos) / 100).replace(/\u00a0/g, ' ');
}

/**
 * Texto de importe a céntimos enteros. Admite coma o punto decimal y máximo 2 decimales.
 * Devuelve null si no es un importe válido (no comprueba que sea mayor que 0).
 */
export function parsearImporte(texto) {
  if (typeof texto === 'number') {
    if (!Number.isFinite(texto)) return null;
    texto = String(texto);
  }
  let limpio = String(texto ?? '').trim().replace(/\s|€/g, '');
  if (limpio === '') return null;
  // "1.250,50" (punto de miles y coma decimal) -> "1250.50". Sin coma, el punto es decimal.
  if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(limpio)) {
    limpio = limpio.replace(/\./g, '').replace(',', '.');
  } else {
    limpio = limpio.replace(',', '.');
  }
  if (!/^\d+(\.\d{1,2})?$/.test(limpio)) return null;
  const [enteros, decimales = ''] = limpio.split('.');
  return Number(enteros) * 100 + Number(decimales.padEnd(2, '0'));
}

/** "2026-12-15" -> "15/12/2026". */
export function formatearFecha(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso ?? ''))) return '';
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}

/** Fecha local de hoy en formato ISO AAAA-MM-DD. */
export function hoyIso(fecha = new Date()) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** "12345678Z" -> "1234****Z". Para listados. */
export function enmascararNif(nif) {
  const limpio = String(nif ?? '').toUpperCase().replace(/[\s.\-]/g, '');
  if (limpio.length < 6) return '*'.repeat(limpio.length);
  return `${limpio.slice(0, 4)}${'*'.repeat(limpio.length - 5)}${limpio.slice(-1)}`;
}

/** Escapa caracteres especiales de HTML. Úsese solo si no se puede usar textContent. */
export function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
