import { validarDonacion } from './donacion.js';

export const FRECUENCIAS = { mensual: 'Mensual', anual: 'Anual' };

/**
 * Valida una donación periódica. Reutiliza validarDonacion (importe, forma de pago y fecha de inicio,
 * que no puede ser posterior a hoy).
 * @param {{donanteId, importe, formaPago, frecuencia, fechaInicio}} datos
 */
export function validarPeriodica(datos = {}, hoy) {
  const base = validarDonacion(
    { donanteId: datos.donanteId, fecha: datos.fechaInicio, importe: datos.importe, formaPago: datos.formaPago },
    hoy,
  );
  const errores = { ...base.errores };
  if (errores.fecha) {
    errores.fechaInicio = errores.fecha.replace('La fecha', 'La fecha de inicio');
    delete errores.fecha;
  }
  if (!Object.hasOwn(FRECUENCIAS, datos.frecuencia)) errores.frecuencia = 'Elija la frecuencia: mensual o anual.';
  return { errores, avisos: {}, importeCentimos: base.importeCentimos };
}
