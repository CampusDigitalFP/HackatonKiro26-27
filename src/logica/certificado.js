// Reglas del certificado de donación (Ley 49/2002, art. 24). Sin DOM.
import { validarEntidad } from '../validaciones/entidad.js';
import { validarDonante } from '../validaciones/donante.js';
import { FORMAS_PAGO } from '../validaciones/donacion.js';

/** Mención expresa del artículo 16 de la Ley 49/2002, con la denominación y el NIF de la entidad. */
export function construirMencionMecenazgo({ denominacion, nif }) {
  return `La entidad ${denominacion}, con NIF ${nif}, se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.`;
}

export const TEXTO_IRREVOCABLE =
  'La donación tiene carácter irrevocable, sin perjuicio de lo dispuesto en las normas imperativas civiles que regulan la revocación de donaciones.';

const ETIQUETAS_ENTIDAD = {
  denominacion: 'denominación de la entidad',
  nif: 'NIF de la entidad',
  domicilio: 'domicilio de la entidad',
  finalidad: 'finalidad de la entidad (destino de la donación)',
};
const ETIQUETAS_DONANTE = {
  tipo: 'tipo de donante',
  nombre: 'nombre o razón social del donante',
  nif: 'NIF del donante',
  domicilio: 'domicilio fiscal del donante',
};

/**
 * Comprueba si se puede emitir el certificado.
 * El aviso de letra de control del NIF no impide emitir; un formato de NIF inválido sí.
 * @returns {{puede: boolean, motivos: string[]}}
 */
export function comprobarEmision({ entidad, donante, donacion } = {}) {
  const motivos = comprobarDatosBase({ entidad, donante });

  if (!donacion) {
    motivos.push('No se encuentra la donación.');
  } else {
    motivos.push(...motivosDonacion(donacion));
  }

  return { puede: motivos.length === 0, motivos };
}

function motivosDonacion(donacion) {
  const motivos = [];
  if (!Number.isInteger(donacion.importeCentimos) || donacion.importeCentimos <= 0) {
    motivos.push('El importe de la donación debe ser mayor que 0.');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(donacion.fecha ?? ''))) {
    motivos.push('Falta la fecha de la donación.');
  }
  if (!Object.hasOwn(FORMAS_PAGO, donacion.formaPago)) {
    motivos.push('Falta la forma de pago de la donación.');
  }
  return motivos;
}

/** Motivos por los que no se puede emitir cualquier certificado por datos de la entidad o del donante. */
export function comprobarDatosBase({ entidad, donante } = {}) {
  const motivos = [];

  if (!entidad) {
    motivos.push('Falta la ficha de la entidad.');
  } else {
    if (entidad.acogidaLey49 !== true) {
      motivos.push('La entidad no está acogida al régimen fiscal de la Ley 49/2002.');
    }
    for (const campo of Object.keys(validarEntidad(entidad).errores)) {
      motivos.push(`Falta o no es válido: ${ETIQUETAS_ENTIDAD[campo] ?? campo}.`);
    }
  }

  if (!donante) {
    motivos.push('No se encuentra el donante de la donación.');
  } else {
    for (const campo of Object.keys(validarDonante(donante).errores)) {
      motivos.push(`Falta o no es válido: ${ETIQUETAS_DONANTE[campo] ?? campo}.`);
    }
  }

  return motivos;
}

export { motivosDonacion };

/**
 * Construye el contenido del certificado. No comprueba la emisión: usar antes comprobarEmision.
 * Los valores son texto plano; la vista debe mostrarlos con textContent.
 */
export function construirCertificado({ entidad, donante, donacion, numero, fechaEmision }) {
  return {
    numero,
    fechaEmision,
    donante: { nombre: donante.nombre, nif: donante.nif, domicilio: donante.domicilio },
    entidad: { denominacion: entidad.denominacion, nif: entidad.nif, domicilio: entidad.domicilio },
    mencionMecenazgo: construirMencionMecenazgo(entidad),
    fechaDonacion: donacion.fecha,
    importeCentimos: donacion.importeCentimos,
    formaPago: FORMAS_PAGO[donacion.formaPago],
    destino: entidad.finalidad,
    textoIrrevocable: TEXTO_IRREVOCABLE,
    firma: { etiqueta: 'Firma y sello de la entidad', responsable: entidad.denominacion },
  };
}
