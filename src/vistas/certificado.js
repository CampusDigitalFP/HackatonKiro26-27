// Vista: certificado individual de una donación (imprimible).
import {
  obtenerDonacion, obtenerDonante, obtenerEntidad, obtenerCertificadoDeDonacion, listarCertificados, guardarCertificado,
} from '../datos/repositorios.js';
import { comprobarEmision, construirCertificado } from '../logica/certificado.js';
import { siguienteNumero } from '../logica/numeracion.js';
import { formatearFecha, formatearImporte, hoyIso } from '../logica/formato.js';
import { validarNif } from '../validaciones/nif.js';
import { aviso, el } from './componentes.js';

const VOLVER_ADMIN = { href: '#/donaciones', texto: 'Volver a las donaciones' };

export function mostrar(contenedor, { parametros, anunciar }) {
  mostrarCertificado(contenedor, parametros[0], { anunciar });
}

/**
 * Muestra (y emite si hace falta) el certificado de una donación.
 * opciones: anunciar, publico (sin enlaces de administración), volver {href, texto}.
 */
export function mostrarCertificado(contenedor, donacionId, { anunciar = () => {}, publico = false, volver = VOLVER_ADMIN } = {}) {
  const donacion = obtenerDonacion(donacionId);
  if (!donacion) {
    contenedor.append(
      el('h1', {}, 'Certificado no disponible'),
      aviso('error', 'No existe la donación solicitada.'),
      el('p', {}, el('a', { href: volver.href }, volver.texto)),
    );
    return;
  }

  const emitido = obtenerCertificadoDeDonacion(donacion.id);
  if (emitido) {
    pintarCertificado(contenedor, emitido, false, volver);
    return;
  }

  const entidad = obtenerEntidad();
  const donante = obtenerDonante(donacion.donanteId);
  const { puede, motivos } = comprobarEmision({ entidad, donante, donacion });
  if (!puede) {
    pintarMotivos(contenedor, motivos, donante, publico ? null : true, volver);
    return;
  }

  const registro = {
    donacionId: donacion.id,
    numero: siguienteNumero(listarCertificados(), hoyIso().slice(0, 4)),
    fechaEmision: hoyIso(),
    // Copia de los datos usados: el certificado no cambia aunque luego se editen.
    datos: { entidad: { ...entidad }, donante: { ...donante }, donacion: { ...donacion } },
  };
  const resultado = guardarCertificado(registro);
  if (!resultado.ok) {
    contenedor.append(el('h1', {}, 'No se ha podido emitir'), aviso('error', resultado.error));
    return;
  }
  anunciar(`Certificado ${registro.numero} emitido.`);
  pintarCertificado(contenedor, registro, true, volver);
}

function pintarMotivos(contenedor, motivos, donante, admin, volver) {
  contenedor.append(
    el('h1', {}, 'No se puede emitir el certificado'),
    aviso('error', el('p', {}, 'Falta lo siguiente para poder emitirlo:'), el('ul', {}, motivos.map((m) => el('li', {}, m)))),
    el('div', { clase: 'acciones' },
      admin ? el('a', { href: '#/entidad', clase: 'boton' }, 'Revisar la ficha de la entidad') : null,
      admin && donante ? el('a', { href: `#/donantes/editar/${encodeURIComponent(donante.id)}`, clase: 'boton boton--secundario' }, 'Revisar el donante') : null,
      el('a', { href: volver.href, clase: 'boton boton--secundario' }, volver.texto)),
  );
}

function fila(termino, descripcion) {
  return [el('dt', {}, termino), el('dd', {}, descripcion)];
}

function pintarCertificado(contenedor, registro, recienEmitido, volver) {
  const c = construirCertificado({ ...registro.datos, numero: registro.numero, fechaEmision: registro.fechaEmision });

  const avisosNif = [];
  if (!validarNif(c.entidad.nif).letraCorrecta) avisosNif.push('el NIF de la entidad');
  if (!validarNif(c.donante.nif).letraCorrecta) avisosNif.push('el NIF del donante');

  contenedor.append(
    el('div', { clase: 'no-imprimir' },
      recienEmitido ? aviso('exito', `Certificado ${c.numero} emitido.`) : null,
      avisosNif.length
        ? aviso('aviso', el('p', {}, `Revise ${avisosNif.join(' y ')}: la letra o el dígito de control no coincide (esperable en datos ficticios).`))
        : null,
      el('div', { clase: 'acciones' },
        el('button', { type: 'button', clase: 'boton', onClick: () => window.print() }, 'Imprimir certificado'),
        el('a', { href: volver.href, clase: 'boton boton--secundario' }, volver.texto))),

    el('article', { clase: 'certificado', 'aria-labelledby': 'titulo-certificado' },
      el('h1', { id: 'titulo-certificado' }, 'Certificado de donación'),
      el('p', { clase: 'certificado__referencia' },
        el('strong', {}, `Número: ${c.numero}`), ' · ', `Fecha de emisión: ${formatearFecha(c.fechaEmision)}`),

      el('h2', {}, 'Entidad donataria'),
      el('dl', {}, ...fila('Denominación', c.entidad.denominacion), ...fila('NIF', c.entidad.nif), ...fila('Domicilio', c.entidad.domicilio)),

      el('h2', {}, 'Persona donante'),
      el('dl', {}, ...fila('Nombre o razón social', c.donante.nombre), ...fila('NIF', c.donante.nif), ...fila('Domicilio fiscal', c.donante.domicilio)),

      el('h2', {}, 'Donación'),
      el('dl', {}, ...fila('Fecha', formatearFecha(c.fechaDonacion)), ...fila('Importe', formatearImporte(c.importeCentimos)), ...fila('Forma de pago', c.formaPago)),

      el('h2', {}, 'Certificación'),
      el('p', {}, `${c.entidad.denominacion}, con NIF ${c.entidad.nif}, certifica que ${c.donante.nombre}, con NIF ${c.donante.nif} y domicilio fiscal en ${c.donante.domicilio}, ha realizado el ${formatearFecha(c.fechaDonacion)} una donación dineraria de ${formatearImporte(c.importeCentimos)}, mediante ${c.formaPago.toLowerCase()}.`),
      el('p', {}, c.mencionMecenazgo),
      el('p', {}, el('strong', {}, 'Destino de la donación: '), c.destino),
      el('p', {}, c.textoIrrevocable),

      el('div', { clase: 'certificado__firma' },
        el('p', {}, c.firma.etiqueta),
        el('div', { clase: 'certificado__espacio-firma', 'aria-hidden': 'true' }),
        el('p', {}, c.firma.responsable))),
  );
}
