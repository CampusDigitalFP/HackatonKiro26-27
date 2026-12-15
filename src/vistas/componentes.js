// Componentes de interfaz. Todo el texto se inserta con textContent (nunca innerHTML).

const PROPIEDADES = new Set(['value', 'checked', 'disabled', 'selected']);

/** Crea un elemento. props: clase, texto, onXxx (eventos), value/checked/disabled/selected, o atributos. */
export function el(etiqueta, props = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props)) {
    if (valor === undefined || valor === null || valor === false) continue;
    if (clave === 'clase') nodo.className = valor;
    else if (clave === 'texto') nodo.textContent = valor;
    else if (clave.startsWith('on') && typeof valor === 'function') nodo.addEventListener(clave.slice(2).toLowerCase(), valor);
    else if (PROPIEDADES.has(clave)) nodo[clave] = valor;
    else nodo.setAttribute(clave, valor === true ? '' : String(valor));
  }
  anadirHijos(nodo, hijos);
  return nodo;
}

function anadirHijos(nodo, hijos) {
  for (const hijo of hijos.flat(Infinity)) {
    if (hijo === null || hijo === undefined || hijo === false) continue;
    nodo.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }
}

/** Bloque de aviso. tipo: info | aviso | error | exito. */
export function aviso(tipo, ...hijos) {
  const rol = tipo === 'error' ? 'alert' : null;
  return el('div', { clase: `aviso aviso--${tipo}`, role: rol }, ...hijos);
}

function etiquetaConMarca(texto, requerido) {
  return requerido ? [texto, el('span', { clase: 'obligatorio', 'aria-hidden': 'true' }, ' *')] : [texto];
}

function enlazarMensajes(entrada, id, ayuda) {
  const ids = [];
  if (ayuda) ids.push(`${id}-ayuda`);
  ids.push(`${id}-error`, `${id}-aviso`);
  entrada.setAttribute('aria-describedby', ids.join(' '));
}

function crearMensajes(id) {
  const error = el('p', { clase: 'campo__error', id: `${id}-error` });
  const avisoCampo = el('p', { clase: 'campo__aviso', id: `${id}-aviso`, role: 'status' });
  return { error, avisoCampo };
}

function actualizador(entrada, error, avisoCampo) {
  return ({ error: textoError = '', aviso: textoAviso = '' } = {}) => {
    error.textContent = textoError;
    avisoCampo.textContent = textoAviso;
    if (textoError) entrada.setAttribute('aria-invalid', 'true');
    else entrada.removeAttribute('aria-invalid');
  };
}

/**
 * Campo de formulario con etiqueta, ayuda y mensajes.
 * opts: id, etiqueta, tipo (text|date|select|textarea), valor, ayuda, requerido, opciones [{valor, etiqueta}],
 *       maxlength, autocomplete, max, inputmode
 */
export function campo(opts) {
  const { id, etiqueta, tipo = 'text', valor = '', ayuda, requerido = true, opciones = [], ...resto } = opts;
  let entrada;
  if (tipo === 'select') {
    entrada = el('select', { id, name: id, required: requerido },
      opciones.map((o) => el('option', { value: o.valor, selected: o.valor === valor }, o.etiqueta)));
  } else if (tipo === 'textarea') {
    entrada = el('textarea', { id, name: id, rows: 4, required: requerido, ...resto }, valor);
  } else {
    entrada = el('input', { id, name: id, type: tipo, value: valor, required: requerido, ...resto });
  }
  entrada.removeAttribute('required'); // la validación la hace la app para mostrar mensajes propios
  enlazarMensajes(entrada, id, ayuda);
  const { error, avisoCampo } = crearMensajes(id);
  const contenedor = el('div', { clase: 'campo' },
    el('label', { for: id }, ...etiquetaConMarca(etiqueta, requerido)),
    ayuda ? el('p', { clase: 'campo__ayuda', id: `${id}-ayuda` }, ayuda) : null,
    entrada, error, avisoCampo);
  return { contenedor, entrada, actualizar: actualizador(entrada, error, avisoCampo), valor: () => entrada.value };
}

/** Grupo de botones de radio dentro de un fieldset. opciones: [{valor, etiqueta}]. */
export function grupoRadio({ id, etiqueta, opciones, valor = '', ayuda, onCambio }) {
  const radios = opciones.map((o, i) => {
    const idRadio = `${id}-${i}`;
    const radio = el('input', { type: 'radio', id: idRadio, name: id, value: o.valor, checked: o.valor === valor });
    if (onCambio) radio.addEventListener('change', () => onCambio(radio.value));
    return { radio, fila: el('div', { clase: 'opcion' }, radio, el('label', { for: idRadio }, o.etiqueta)) };
  });
  const { error, avisoCampo } = crearMensajes(id);
  const contenedor = el('fieldset', { clase: 'campo', id, 'aria-describedby': `${ayuda ? `${id}-ayuda ` : ''}${id}-error` },
    el('legend', {}, ...etiquetaConMarca(etiqueta, true)),
    ayuda ? el('p', { clase: 'campo__ayuda', id: `${id}-ayuda` }, ayuda) : null,
    radios.map((r) => r.fila), error, avisoCampo);
  const entrada = radios[0].radio;
  const actualizar = ({ error: textoError = '' } = {}) => {
    error.textContent = textoError;
    if (textoError) contenedor.setAttribute('aria-invalid', 'true');
    else contenedor.removeAttribute('aria-invalid');
  };
  const valorActual = () => radios.find((r) => r.radio.checked)?.radio.value ?? '';
  return { contenedor, entrada, actualizar, valor: valorActual };
}

/** Casilla con etiqueta (puede contener enlaces). */
export function casilla({ id, etiqueta, marcada = false }) {
  const entrada = el('input', { type: 'checkbox', id, name: id, checked: marcada });
  const { error, avisoCampo } = crearMensajes(id);
  entrada.setAttribute('aria-describedby', `${id}-error`);
  const contenedor = el('div', { clase: 'campo' },
    el('div', { clase: 'opcion' }, entrada, el('label', { for: id }, etiqueta)), error, avisoCampo);
  return { contenedor, entrada, actualizar: actualizador(entrada, error, avisoCampo), valor: () => entrada.checked };
}

/**
 * Aplica errores y avisos a un conjunto de controles { nombre: control }.
 * Devuelve el primer control con error (para llevarle el foco) o null.
 */
export function aplicarMensajes(controles, { errores = {}, avisos = {} } = {}) {
  let primero = null;
  for (const [nombre, control] of Object.entries(controles)) {
    control.actualizar({ error: errores[nombre], aviso: avisos[nombre] });
    if (errores[nombre] && !primero) primero = control;
  }
  return primero;
}

/** Texto de resumen cuando hay errores en un formulario. */
export function textoResumen(errores) {
  const n = Object.keys(errores).length;
  return n === 1 ? 'Hay 1 campo con error. Revíselo.' : `Hay ${n} campos con errores. Revíselos.`;
}

/** Tabla accesible. columnas: [{titulo, numerica?}]. filas: arrays de celdas (texto o nodos). */
export function tabla({ descripcion, columnas, filas }) {
  return el('table', { clase: 'tabla' },
    el('caption', { clase: 'solo-lectores' }, descripcion),
    el('thead', {}, el('tr', {}, columnas.map((c) => el('th', { scope: 'col', clase: c.numerica ? 'numerica' : null }, c.titulo)))),
    el('tbody', {}, filas.map((fila) =>
      el('tr', {}, fila.map((celda, i) => el('td', {
        'data-etiqueta': columnas[i].titulo,
        clase: columnas[i].acciones ? 'celda-acciones' : null,
      }, celda))))));
}
