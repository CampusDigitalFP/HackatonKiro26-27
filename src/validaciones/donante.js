import { evaluarNif } from './nif.js';
import { MAX_TEXTO } from './entidad.js';

export const TIPOS_DONANTE = ['fisica', 'juridica'];

/** Valida un donante. Devuelve errores y avisos por campo. */
export function validarDonante(donante = {}) {
  const errores = {};
  const avisos = {};

  if (!TIPOS_DONANTE.includes(donante.tipo)) {
    errores.tipo = 'Elija si es persona física o jurídica.';
  }

  const nombre = String(donante.nombre ?? '').trim();
  const etiqueta = donante.tipo === 'juridica' ? 'la razón social' : 'el nombre y apellidos';
  if (nombre === '') errores.nombre = `Indique ${etiqueta}.`;
  else if (nombre.length > MAX_TEXTO) errores.nombre = `No puede superar ${MAX_TEXTO} caracteres.`;

  const domicilio = String(donante.domicilio ?? '').trim();
  if (domicilio === '') errores.domicilio = 'Indique el domicilio fiscal.';
  else if (domicilio.length > MAX_TEXTO) errores.domicilio = `No puede superar ${MAX_TEXTO} caracteres.`;

  const nif = evaluarNif(donante.nif);
  if (nif.error) errores.nif = nif.error;
  else if (nif.aviso) avisos.nif = nif.aviso;

  return { errores, avisos };
}
