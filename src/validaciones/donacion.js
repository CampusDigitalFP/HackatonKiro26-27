import { parsearImporte } from '../logica/formato.js';

export const FORMAS_PAGO = {
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  domiciliacion: 'Domiciliación bancaria',
  bizum: 'Bizum',
};

function fechaIsoValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(texto ?? ''))) return false;
  const [a, m, d] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(a, m - 1, d));
  return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d;
}

/**
 * Valida una donación.
 * @param {{donanteId, fecha, importe, formaPago}} donacion  importe como texto o número en euros
 * @param {string} hoy fecha de hoy en ISO (se recibe por parámetro para poder probarla)
 * @returns {{errores: object, avisos: object, importeCentimos: number|null}}
 */
export function validarDonacion(donacion = {}, hoy) {
  const errores = {};

  if (!donacion.donanteId) errores.donanteId = 'Elija un donante.';

  if (!fechaIsoValida(donacion.fecha)) errores.fecha = 'Indique una fecha válida.';
  else if (donacion.fecha > hoy) errores.fecha = 'La fecha no puede ser posterior a hoy.';

  const importeCentimos = parsearImporte(donacion.importe);
  if (String(donacion.importe ?? '').trim() === '') errores.importe = 'Indique el importe.';
  else if (importeCentimos === null) errores.importe = 'El importe no es válido. Use números con hasta 2 decimales, por ejemplo 50,00.';
  else if (importeCentimos <= 0) errores.importe = 'El importe debe ser mayor que 0.';

  if (!Object.hasOwn(FORMAS_PAGO, donacion.formaPago)) errores.formaPago = 'Elija una forma de pago.';

  return { errores, avisos: {}, importeCentimos: errores.importe ? null : importeCentimos };
}
