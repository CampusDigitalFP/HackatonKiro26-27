// Simulador orientativo de la deducción por donativos en el IRPF. Sin DOM. No es asesoramiento fiscal.

export const LIMITE_PRIMER_TRAMO_CENTIMOS = 25000; // 250 €
export const PORCENTAJE_PRIMER_TRAMO = 80;
export const PORCENTAJE_RESTO = 40;
export const PORCENTAJE_RESTO_RECURRENTE = 45;

export const AVISO_LIMITE =
  'La base de las deducciones por donativos tiene un límite: no puede superar el 10 % de la base liquidable del contribuyente. Este simulador no conoce su base liquidable y no aplica ese límite.';
export const AVISO_ASESORAMIENTO =
  'Resultado orientativo y simplificado. No es asesoramiento fiscal ni sustituye al cálculo de la Agencia Tributaria. Consulte la normativa vigente o a un profesional.';

/** Importe de un año (céntimos); 0 si no hay donaciones. */
function importeDe(importes, anio) {
  const valor = importes?.[anio];
  return Number.isInteger(valor) && valor > 0 ? valor : 0;
}

/**
 * Regla de reiteración vigente desde 2024: se aplica el 45 % si se donó a la entidad en los dos años
 * anteriores (Y-1 e Y-2 con importe mayor que 0) y además importe(Y) >= importe(Y-1) e
 * importe(Y-1) >= importe(Y-2). No se usa Y-3.
 */
export function evaluarRecurrencia(importes, ejercicio) {
  const a0 = importeDe(importes, ejercicio);
  const a1 = importeDe(importes, ejercicio - 1);
  const a2 = importeDe(importes, ejercicio - 2);
  if (a1 === 0 || a2 === 0) {
    return { recurrente: false, detalle: `No hay donaciones en ${a1 === 0 ? ejercicio - 1 : ejercicio - 2}, por lo que no se aplica el 45 %.` };
  }
  if (a0 < a1) {
    return { recurrente: false, detalle: `Lo donado en ${ejercicio} es inferior a lo donado en ${ejercicio - 1}, por lo que no se aplica el 45 %.` };
  }
  if (a1 < a2) {
    return { recurrente: false, detalle: `Lo donado en ${ejercicio - 1} es inferior a lo donado en ${ejercicio - 2}, por lo que no se aplica el 45 %.` };
  }
  return {
    recurrente: true,
    detalle: `Se donó a la entidad en ${ejercicio - 2}, ${ejercicio - 1} y ${ejercicio}, cada año por un importe igual o superior al del anterior, por lo que el tramo restante pasa del 40 % al 45 %.`,
  };
}

/** Porcentaje en céntimos enteros, redondeado al céntimo más cercano. */
function porcentaje(base, tanto) {
  return Math.floor((base * tanto + 50) / 100);
}

/**
 * @param {{tipo: 'fisica'|'juridica', ejercicio: number, importesPorEjercicio: Record<number, number>}} datos
 *   importesPorEjercicio: total donado a la entidad por año natural, en céntimos.
 */
export function simularDeduccion({ tipo, ejercicio, importesPorEjercicio = {} } = {}) {
  const avisos = [AVISO_LIMITE, AVISO_ASESORAMIENTO];
  const anio = Number(ejercicio);
  if (tipo !== 'fisica') {
    return { aplicable: false, motivo: 'El simulador es solo para personas físicas (IRPF).', avisos };
  }
  if (!Number.isInteger(anio)) {
    return { aplicable: false, motivo: 'El ejercicio no es válido.', avisos };
  }
  const base = importeDe(importesPorEjercicio, anio);
  if (base === 0) {
    return { aplicable: false, motivo: `No hay donaciones en ${anio}.`, avisos };
  }

  const { recurrente, detalle } = evaluarRecurrencia(importesPorEjercicio, anio);
  const primeraBase = Math.min(base, LIMITE_PRIMER_TRAMO_CENTIMOS);
  const restoBase = base - primeraBase;
  const porcentajeResto = recurrente ? PORCENTAJE_RESTO_RECURRENTE : PORCENTAJE_RESTO;

  const tramos = [
    { etiqueta: 'Primeros 250 €', baseCentimos: primeraBase, porcentaje: PORCENTAJE_PRIMER_TRAMO, deduccionCentimos: porcentaje(primeraBase, PORCENTAJE_PRIMER_TRAMO) },
    { etiqueta: 'Resto', baseCentimos: restoBase, porcentaje: porcentajeResto, deduccionCentimos: porcentaje(restoBase, porcentajeResto) },
  ];
  return {
    aplicable: true,
    ejercicio: anio,
    baseCentimos: base,
    tramos,
    recurrente,
    detalleRecurrencia: detalle,
    deduccionCentimos: tramos.reduce((suma, t) => suma + t.deduccionCentimos, 0),
    avisos,
  };
}
