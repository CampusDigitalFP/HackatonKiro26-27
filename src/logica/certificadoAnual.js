// Certificado anual: agrupa las donaciones de un ejercicio. Sin DOM.
import { comprobarDatosBase, construirMencionMecenazgo, motivosDonacion, TEXTO_IRREVOCABLE } from './certificado.js';
import { FORMAS_PAGO } from '../validaciones/donacion.js';
import { donacionesDelEjercicio } from './historial.js';

/**
 * Comprueba si se puede emitir el certificado anual.
 * @param {{entidad, donante, donaciones: object[], ejercicio: number, hoy: string}} datos
 *   donaciones: todas las de la persona; se filtran por ejercicio.
 */
export function comprobarEmisionAnual({ entidad, donante, donaciones = [], ejercicio, hoy } = {}) {
  const motivos = comprobarDatosBase({ entidad, donante });
  const anioActual = Number(String(hoy ?? '').slice(0, 4));

  if (!Number.isInteger(Number(ejercicio)) || Number(ejercicio) < 1900) {
    motivos.push('El ejercicio no es válido.');
  } else if (anioActual && Number(ejercicio) > anioActual) {
    motivos.push('No se puede certificar un ejercicio futuro.');
  }

  const delEjercicio = donacionesDelEjercicio(donaciones, ejercicio);
  if (delEjercicio.length === 0) {
    motivos.push('No hay donaciones en ese ejercicio.');
  }
  for (const donacion of delEjercicio) motivos.push(...motivosDonacion(donacion));
  return { puede: motivos.length === 0, motivos: [...new Set(motivos)] };
}

/** Contenido del certificado anual. Usar antes comprobarEmisionAnual. */
export function construirCertificadoAnual({ entidad, donante, donaciones = [], ejercicio, numero, fechaEmision }) {
  const lista = donacionesDelEjercicio(donaciones, ejercicio).map((d) => ({
    fecha: d.fecha,
    importeCentimos: d.importeCentimos,
    formaPago: FORMAS_PAGO[d.formaPago],
  }));
  return {
    numero,
    fechaEmision,
    ejercicio: Number(ejercicio),
    donante: { nombre: donante.nombre, nif: donante.nif, domicilio: donante.domicilio },
    entidad: { denominacion: entidad.denominacion, nif: entidad.nif, domicilio: entidad.domicilio },
    mencionMecenazgo: construirMencionMecenazgo(entidad),
    donaciones: lista,
    totalCentimos: lista.reduce((suma, d) => suma + d.importeCentimos, 0),
    destino: entidad.finalidad,
    textoIrrevocable: TEXTO_IRREVOCABLE,
    firma: { etiqueta: 'Firma y sello de la entidad', responsable: entidad.denominacion },
  };
}

/** ¿Hay donaciones del ejercicio que no estaban en el certificado ya emitido? */
export function donacionesPosteriores(emitido, donacionesActuales = []) {
  const actuales = donacionesDelEjercicio(donacionesActuales, emitido.ejercicio);
  const total = actuales.reduce((suma, d) => suma + d.importeCentimos, 0);
  return actuales.length !== emitido.datos.donaciones.length || total !== emitido.datos.donaciones.reduce((s, d) => s + d.importeCentimos, 0);
}
