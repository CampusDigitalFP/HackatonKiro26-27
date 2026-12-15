// Datos de apoyo para el modelo 182 en CSV. Sin DOM. NO es el fichero oficial de la Agencia Tributaria.
import { claveDonante, donacionesDelEjercicio, totalesPorEjercicio } from './historial.js';
import { evaluarRecurrencia } from './irpf.js';
import { normalizarNif } from '../validaciones/nif.js';

export const AVISO_182 =
  'Datos de apoyo para preparar el modelo 182. No es el fichero oficial de la Agencia Tributaria y no puede presentarse tal cual.';
export const AVISO_DATOS_PERSONALES =
  'El archivo contiene datos personales (NIF, nombre y domicilio). Guárdelo y compártalo con las medidas de seguridad adecuadas.';

export const CABECERA_CSV = [
  'nif_entidad', 'ejercicio', 'nif_donante', 'naturaleza', 'nombre_o_razon_social', 'domicilio_fiscal',
  'clave', 'importe_euros', 'numero_donaciones', 'recurrente',
];

/** Clave de donativo con derecho a deducción (Ley 49/2002). */
export const CLAVE_DONATIVO = 'A';

/** 125000 -> "1250,00" (sin separador de miles, coma decimal). */
export function centimosAEuros(centimos) {
  const c = Math.abs(Number(centimos));
  return `${Math.floor(c / 100)},${String(c % 100).padStart(2, '0')}`;
}

/**
 * Celda CSV con `;` como separador. Entrecomilla si hace falta y neutraliza las fórmulas
 * (celdas que empiezan por = + - @ tabulador o retorno) anteponiendo una comilla simple.
 */
export function escaparCeldaCsv(valor) {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return /[;"\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

/**
 * Una fila por persona (NIF normalizado) con donaciones en el ejercicio.
 * @returns {{nif, naturaleza, nombre, domicilio, importeCentimos, numeroDonaciones, recurrente}[]}
 */
export function filasModelo182({ donantes = [], donaciones = [], ejercicio } = {}) {
  const porId = new Map(donantes.map((d) => [d.id, d]));
  const personas = new Map(); // clave -> { registros, donaciones }
  for (const donacion of donaciones) {
    const donante = porId.get(donacion.donanteId);
    if (!donante) continue;
    const clave = claveDonante(donante);
    const persona = personas.get(clave) ?? { donaciones: [], donante };
    persona.donaciones.push(donacion);
    personas.set(clave, persona);
  }

  const filas = [];
  for (const persona of personas.values()) {
    const delEjercicio = donacionesDelEjercicio(persona.donaciones, ejercicio);
    if (delEjercicio.length === 0) continue;
    // Datos del registro de donante usado en la última donación del ejercicio.
    const ultima = delEjercicio.at(-1);
    const donante = porId.get(ultima.donanteId);
    filas.push({
      nif: normalizarNif(donante.nif),
      naturaleza: donante.tipo === 'juridica' ? 'J' : 'F',
      nombre: donante.nombre,
      domicilio: donante.domicilio,
      importeCentimos: delEjercicio.reduce((suma, d) => suma + d.importeCentimos, 0),
      numeroDonaciones: delEjercicio.length,
      recurrente: evaluarRecurrencia(totalesPorEjercicio(persona.donaciones), Number(ejercicio)).recurrente,
    });
  }
  return filas.sort((a, b) => a.nif.localeCompare(b.nif));
}

/** CSV completo: BOM UTF-8, aviso en la primera fila, cabecera y una fila por donante. */
export function generarCsv182({ entidad, donantes, donaciones, ejercicio }) {
  const nifEntidad = normalizarNif(entidad?.nif);
  const lineas = [escaparCeldaCsv(AVISO_182), CABECERA_CSV.join(';')];
  for (const f of filasModelo182({ donantes, donaciones, ejercicio })) {
    lineas.push([
      nifEntidad, ejercicio, f.nif, f.naturaleza, f.nombre, f.domicilio, CLAVE_DONATIVO,
      centimosAEuros(f.importeCentimos), f.numeroDonaciones, f.recurrente ? 'SI' : 'NO',
    ].map(escaparCeldaCsv).join(';'));
  }
  return `\uFEFF${lineas.join('\r\n')}\r\n`;
}
