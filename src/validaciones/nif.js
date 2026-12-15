// Validación de NIF/NIE/CIF. Función pura, sin DOM.
const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const LETRAS_CIF = 'JABCDEFGHI';
// Tipos de entidad cuyo control es siempre letra o siempre número.
const CIF_SOLO_LETRA = 'KPQRSNW';
const CIF_SOLO_NUMERO = 'ABEH';

/** Pasa a mayúsculas y elimina espacios, guiones y puntos. */
export function normalizarNif(texto) {
  return String(texto ?? '').toUpperCase().replace(/[\s.\-]/g, '');
}

function letraDni(numero) {
  return LETRAS_DNI[numero % 23];
}

function controlCif(cuerpo) {
  // cuerpo: 7 dígitos
  let suma = 0;
  for (let i = 0; i < 7; i++) {
    const digito = Number(cuerpo[i]);
    if (i % 2 === 0) {
      const doble = digito * 2;
      suma += Math.floor(doble / 10) + (doble % 10);
    } else {
      suma += digito;
    }
  }
  const numero = (10 - (suma % 10)) % 10;
  return { numero: String(numero), letra: LETRAS_CIF[numero] };
}

/**
 * Valida un NIF.
 * @returns {{formatoValido: boolean, tipo: 'dni'|'nie'|'cif'|null, letraCorrecta: boolean, normalizado: string}}
 *  formatoValido=false es un error. formatoValido=true y letraCorrecta=false es solo un aviso.
 */
export function validarNif(texto) {
  const nif = normalizarNif(texto);
  const resultado = { formatoValido: false, tipo: null, letraCorrecta: false, normalizado: nif };

  if (/^\d{8}[A-Z]$/.test(nif)) {
    resultado.formatoValido = true;
    resultado.tipo = 'dni';
    resultado.letraCorrecta = letraDni(Number(nif.slice(0, 8))) === nif[8];
  } else if (/^[XYZ]\d{7}[A-Z]$/.test(nif)) {
    resultado.formatoValido = true;
    resultado.tipo = 'nie';
    const numero = Number('XYZ'.indexOf(nif[0]) + nif.slice(1, 8));
    resultado.letraCorrecta = letraDni(numero) === nif[8];
  } else if (/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(nif)) {
    resultado.formatoValido = true;
    resultado.tipo = 'cif';
    const { numero, letra } = controlCif(nif.slice(1, 8));
    const control = nif[8];
    const tipoEntidad = nif[0];
    if (CIF_SOLO_LETRA.includes(tipoEntidad)) {
      resultado.letraCorrecta = control === letra;
    } else if (CIF_SOLO_NUMERO.includes(tipoEntidad)) {
      resultado.letraCorrecta = control === numero;
    } else {
      resultado.letraCorrecta = control === numero || control === letra;
    }
  }
  return resultado;
}

/**
 * Comprueba un NIF y devuelve el mensaje de error o de aviso que corresponda.
 * @returns {{error?: string, aviso?: string}}
 */
export function evaluarNif(texto) {
  const nif = normalizarNif(texto);
  if (nif === '') return { error: 'Indique el NIF.' };
  const resultado = validarNif(nif);
  if (!resultado.formatoValido) {
    return { error: 'El formato del NIF no es válido. Ejemplos: 12345678Z, X1234567L, B12345674.' };
  }
  if (!resultado.letraCorrecta) {
    return { aviso: 'La letra o el dígito de control del NIF no coincide. Puede guardar igualmente, pero revise el dato.' };
  }
  return {};
}
