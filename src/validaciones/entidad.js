import { evaluarNif } from './nif.js';

export const MAX_TEXTO = 200;
export const MAX_FINALIDAD = 500;
export const MAX_MISION = 500;
export const MAX_CONTACTO = 200;
/** Único logotipo admitido: evita rutas o URL escritas por el usuario. */
export const LOGO_DEMO = './images/logo-demo.svg';

function textoOpcional(valor, maximo, nombre, errores, campo) {
  const texto = String(valor ?? '').trim();
  if (texto.length > maximo) errores[campo] = `${nombre[0].toUpperCase()}${nombre.slice(1)} no puede superar ${maximo} caracteres.`;
}

function textoObligatorio(valor, maximo, nombre, errores, campo) {
  const texto = String(valor ?? '').trim();
  if (texto === '') errores[campo] = `Indique ${nombre}.`;
  else if (texto.length > maximo) errores[campo] = `${nombre[0].toUpperCase()}${nombre.slice(1)} no puede superar ${maximo} caracteres.`;
}

/** Valida la ficha de la entidad. Devuelve errores y avisos por campo. */
export function validarEntidad(entidad = {}) {
  const errores = {};
  const avisos = {};
  textoObligatorio(entidad.denominacion, MAX_TEXTO, 'la denominación', errores, 'denominacion');
  textoObligatorio(entidad.domicilio, MAX_TEXTO, 'el domicilio', errores, 'domicilio');
  textoObligatorio(entidad.finalidad, MAX_FINALIDAD, 'la finalidad', errores, 'finalidad');

  textoOpcional(entidad.mision, MAX_MISION, 'la misión', errores, 'mision');
  textoOpcional(entidad.contacto, MAX_CONTACTO, 'el contacto', errores, 'contacto');
  const logo = entidad.logo ?? '';
  if (logo !== '' && logo !== LOGO_DEMO) errores.logo = 'El logotipo no es válido.';

  const nif = evaluarNif(entidad.nif);
  if (nif.error) errores.nif = nif.error;
  else if (nif.aviso) avisos.nif = nif.aviso;
  return { errores, avisos };
}
