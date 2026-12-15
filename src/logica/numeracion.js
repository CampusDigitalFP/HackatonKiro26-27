/**
 * Siguiente número de certificado con formato AAAA-NNNN (correlativo por año de emisión).
 * @param {{numero: string}[]} certificados certificados ya emitidos
 * @param {number|string} anio año de emisión
 */
export function siguienteNumero(certificados, anio) {
  const prefijo = `${anio}-`;
  let maximo = 0;
  for (const { numero } of certificados ?? []) {
    if (typeof numero === 'string' && numero.startsWith(prefijo)) {
      const n = Number(numero.slice(prefijo.length));
      if (Number.isInteger(n) && n > maximo) maximo = n;
    }
  }
  return `${prefijo}${String(maximo + 1).padStart(4, '0')}`;
}
