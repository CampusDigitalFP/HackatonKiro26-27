// Reglas de la donación desde la página pública. Sin DOM ni localStorage.
import { validarEntidad } from '../validaciones/entidad.js';
import { validarDonante } from '../validaciones/donante.js';
import { validarDonacion } from '../validaciones/donacion.js';
import { registrarConsentimiento } from './consentimiento.js';

/** Formas de pago ofrecidas en la página pública (el pago es simulado). */
export const FORMAS_PAGO_PUBLICAS = ['tarjeta', 'bizum', 'transferencia'];

/** ¿Puede mostrarse el formulario de donación? Devuelve {disponible, motivo}. */
export function comprobarPagina(entidad) {
  if (!entidad) return { disponible: false, motivo: 'La entidad todavía no ha completado su ficha.' };
  if (Object.keys(validarEntidad(entidad).errores).length > 0) {
    return { disponible: false, motivo: 'La ficha de la entidad está incompleta.' };
  }
  if (entidad.acogidaLey49 !== true) {
    return { disponible: false, motivo: 'La entidad no está acogida al régimen fiscal de la Ley 49/2002, por lo que no puede emitir certificados.' };
  }
  return { disponible: true, motivo: '' };
}

/**
 * Valida el alta del donante y la donación sin guardar nada.
 * @param {{tipo, nombre, nif, domicilio, importe, formaPago, consentimiento: boolean}} datos
 * @param {string} hoy fecha ISO de hoy
 */
export function prepararDonacion(datos = {}, hoy) {
  const donante = {
    tipo: datos.tipo,
    nombre: String(datos.nombre ?? '').trim(),
    nif: String(datos.nif ?? '').trim().toUpperCase(),
    domicilio: String(datos.domicilio ?? '').trim(),
  };
  const { errores, avisos } = validarDonante(donante);

  if (datos.consentimiento !== true) {
    errores.consentimiento = 'Debe aceptar el consentimiento para poder donar.';
  }

  const resultado = validarDonacion(
    { donanteId: 'pendiente', fecha: hoy, importe: datos.importe, formaPago: datos.formaPago },
    hoy,
  );
  const { donanteId: _omitido, fecha: _fecha, ...erroresDonacion } = resultado.errores;
  Object.assign(errores, erroresDonacion);
  if (datos.formaPago && !FORMAS_PAGO_PUBLICAS.includes(datos.formaPago)) {
    errores.formaPago = 'Elija una forma de pago de la lista.';
  }

  const valido = Object.keys(errores).length === 0;
  return {
    errores,
    avisos,
    donante: valido ? { ...donante, consentimiento: registrarConsentimiento(hoy) } : null,
    donacion: valido ? { fecha: hoy, importeCentimos: resultado.importeCentimos, formaPago: datos.formaPago } : null,
  };
}
