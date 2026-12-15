// Estadísticas agregadas del cuadro de mando. Sin DOM. No devuelve nombres, NIF ni domicilios.
import { normalizarNif } from '../validaciones/nif.js';

export const MAX_MESES = 12;

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** "2026-03" -> "marzo de 2026". */
export function etiquetaMes(mes) {
  const coincidencia = /^(\d{4})-(\d{2})$/.exec(String(mes ?? ''));
  if (!coincidencia || Number(coincidencia[2]) < 1 || Number(coincidencia[2]) > 12) return '';
  return `${MESES[Number(coincidencia[2]) - 1]} de ${coincidencia[1]}`;
}

function siguienteMes(mes) {
  const [anio, numero] = mes.split('-').map(Number);
  return numero === 12 ? `${anio + 1}-01` : `${anio}-${String(numero + 1).padStart(2, '0')}`;
}

function esDonacionValida(d) {
  return d && Number.isInteger(d.importeCentimos) && d.importeCentimos > 0 && /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha ?? ''));
}

/**
 * @returns {{totalCentimos:number, numeroDonaciones:number, numeroDonantes:number,
 *            porMes: {mes:string, totalCentimos:number, numeroDonaciones:number}[]}}
 * Los meses van del primero con donaciones al último (máximo los últimos MAX_MESES), con ceros intermedios.
 */
export function calcularEstadisticas(donaciones = [], donantes = []) {
  const validas = donaciones.filter(esDonacionValida);
  const porId = new Map(donantes.map((d) => [d.id, d]));

  // Donantes distintos por NIF normalizado (cada alta pública crea un registro nuevo).
  const claves = new Set();
  for (const d of validas) {
    const donante = porId.get(d.donanteId);
    claves.add(donante?.nif ? normalizarNif(donante.nif) : `id:${d.donanteId}`);
  }

  const totales = new Map();
  for (const d of validas) {
    const mes = d.fecha.slice(0, 7);
    const actual = totales.get(mes) ?? { totalCentimos: 0, numeroDonaciones: 0 };
    actual.totalCentimos += d.importeCentimos;
    actual.numeroDonaciones += 1;
    totales.set(mes, actual);
  }

  let porMes = [];
  if (totales.size > 0) {
    const ordenados = [...totales.keys()].sort();
    const ultimo = ordenados.at(-1);
    for (let mes = ordenados[0]; mes <= ultimo; mes = siguienteMes(mes)) {
      porMes.push({ mes, ...(totales.get(mes) ?? { totalCentimos: 0, numeroDonaciones: 0 }) });
    }
    porMes = porMes.slice(-MAX_MESES);
  }

  return {
    totalCentimos: validas.reduce((suma, d) => suma + d.importeCentimos, 0),
    numeroDonaciones: validas.length,
    numeroDonantes: claves.size,
    porMes,
  };
}
