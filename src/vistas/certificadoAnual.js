// Vista: certificado anual de un donante (imprimible).
import {
  obtenerDonante, obtenerEntidad, listarDonantes, listarDonaciones, obtenerCertificadoAnual, listarCertificadosAnuales, guardarCertificadoAnual,
} from '../datos/repositorios.js';
import { comprobarEmisionAnual, construirCertificadoAnual, donacionesPosteriores } from '../logica/certificadoAnual.js';
import { claveDonante, donacionesDeDonante, donacionesDelEjercicio } from '../logica/historial.js';
import { siguienteNumero } from '../logica/numeracion.js';
import { formatearFecha, formatearImporte, hoyIso } from '../logica/formato.js';
import { validarNif } from '../validaciones/nif.js';
import { aviso, el, tabla } from './componentes.js';

const VOLVER = { href: '#/anuales', texto: 'Volver a los certificados anuales' };

export function mostrar(contenedor, { parametros, anunciar }) {
  const [donanteId, ejercicioTexto] = parametros;
  const ejercicio = Number(ejercicioTexto);
  const donante = obtenerDonante(donanteId);
  if (!donante || !Number.isInteger(ejercicio)) {
    contenedor.append(
      el('h1', {}, 'Certificado anual no disponible'),
      aviso('error', 'No existe el donante o el ejercicio solicitado.'),
      el('p', {}, el('a', { href: VOLVER.href }, VOLVER.texto)),
    );
    return;
  }

  const clave = claveDonante(donante);
  const donaciones = donacionesDeDonante(donante, listarDonantes(), listarDonaciones());

  const emitido = obtenerCertificadoAnual(clave, ejercicio);
  if (emitido) {
    pintar(contenedor, emitido, { nuevo: false, desfasado: donacionesPosteriores(emitido, donaciones) });
    return;
  }

  const entidad = obtenerEntidad();
  const hoy = hoyIso();
  const { puede, motivos } = comprobarEmisionAnual({ entidad, donante, donaciones, ejercicio, hoy });
  if (!puede) {
    contenedor.append(
      el('h1', {}, 'No se puede emitir el certificado anual'),
      aviso('error', el('p', {}, 'Falta lo siguiente para poder emitirlo:'), el('ul', {}, motivos.map((m) => el('li', {}, m)))),
      el('div', { clase: 'acciones' },
        el('a', { href: '#/entidad', clase: 'boton' }, 'Revisar la ficha de la entidad'),
        el('a', { href: `#/donantes/editar/${encodeURIComponent(donante.id)}`, clase: 'boton boton--secundario' }, 'Revisar el donante'),
        el('a', { href: VOLVER.href, clase: 'boton boton--secundario' }, VOLVER.texto)),
    );
    return;
  }

  const registro = {
    clave,
    ejercicio,
    numero: siguienteNumero(listarCertificadosAnuales(), hoy.slice(0, 4)),
    fechaEmision: hoy,
    // Copia de los datos usados: el certificado no cambia aunque luego se editen.
    datos: { entidad: { ...entidad }, donante: { ...donante }, donaciones: donacionesDelEjercicio(donaciones, ejercicio).map((d) => ({ ...d })) },
  };
  const resultado = guardarCertificadoAnual(registro);
  if (!resultado.ok) {
    contenedor.append(el('h1', {}, 'No se ha podido emitir'), aviso('error', resultado.error));
    return;
  }
  anunciar(`Certificado anual ${registro.numero} emitido.`);
  pintar(contenedor, registro, { nuevo: true, desfasado: false });
}

function fila(termino, descripcion) {
  return [el('dt', {}, termino), el('dd', {}, descripcion)];
}

function pintar(contenedor, registro, { nuevo, desfasado }) {
  const c = construirCertificadoAnual({
    entidad: registro.datos.entidad,
    donante: registro.datos.donante,
    donaciones: registro.datos.donaciones,
    ejercicio: registro.ejercicio,
    numero: registro.numero,
    fechaEmision: registro.fechaEmision,
  });

  const avisosNif = [];
  if (!validarNif(c.entidad.nif).letraCorrecta) avisosNif.push('el NIF de la entidad');
  if (!validarNif(c.donante.nif).letraCorrecta) avisosNif.push('el NIF del donante');

  contenedor.append(
    el('div', { clase: 'no-imprimir' },
      nuevo ? aviso('exito', `Certificado anual ${c.numero} emitido.`) : null,
      desfasado
        ? aviso('aviso', el('p', {}, `Hay donaciones de ${c.ejercicio} posteriores a la emisión que no figuran en este certificado.`))
        : null,
      avisosNif.length
        ? aviso('aviso', el('p', {}, `Revise ${avisosNif.join(' y ')}: la letra o el dígito de control no coincide (esperable en datos ficticios).`))
        : null,
      el('div', { clase: 'acciones' },
        el('button', { type: 'button', clase: 'boton', onClick: () => window.print() }, 'Imprimir certificado'),
        el('a', { href: VOLVER.href, clase: 'boton boton--secundario' }, VOLVER.texto))),

    el('article', { clase: 'certificado', 'aria-labelledby': 'titulo-certificado' },
      el('h1', { id: 'titulo-certificado' }, `Certificado anual de donaciones ${c.ejercicio}`),
      el('p', { clase: 'certificado__referencia' },
        el('strong', {}, `Número: ${c.numero}`), ' · ', `Fecha de emisión: ${formatearFecha(c.fechaEmision)}`),

      el('h2', {}, 'Entidad donataria'),
      el('dl', {}, ...fila('Denominación', c.entidad.denominacion), ...fila('NIF', c.entidad.nif), ...fila('Domicilio', c.entidad.domicilio)),

      el('h2', {}, 'Persona donante'),
      el('dl', {}, ...fila('Nombre o razón social', c.donante.nombre), ...fila('NIF', c.donante.nif), ...fila('Domicilio fiscal', c.donante.domicilio)),

      el('h2', {}, `Donaciones del ejercicio ${c.ejercicio}`),
      tabla({
        descripcion: `Donaciones del ejercicio ${c.ejercicio}`,
        columnas: [{ titulo: 'Fecha' }, { titulo: 'Forma de pago' }, { titulo: 'Importe', numerica: true }],
        filas: c.donaciones.map((d) => [formatearFecha(d.fecha), d.formaPago, formatearImporte(d.importeCentimos)]),
      }),
      el('p', {}, el('strong', {}, `Total del ejercicio ${c.ejercicio}: ${formatearImporte(c.totalCentimos)}`)),

      el('h2', {}, 'Certificación'),
      el('p', {}, `${c.entidad.denominacion}, con NIF ${c.entidad.nif}, certifica que ${c.donante.nombre}, con NIF ${c.donante.nif} y domicilio fiscal en ${c.donante.domicilio}, ha realizado durante el ejercicio ${c.ejercicio} ${c.donaciones.length === 1 ? 'una donación dineraria' : `${c.donaciones.length} donaciones dinerarias`} por un importe total de ${formatearImporte(c.totalCentimos)}, detalladas en este certificado.`),
      el('p', {}, c.mencionMecenazgo),
      el('p', {}, el('strong', {}, 'Destino de las donaciones: '), c.destino),
      el('p', {}, c.textoIrrevocable),

      el('div', { clase: 'certificado__firma' },
        el('p', {}, c.firma.etiqueta),
        el('div', { clase: 'certificado__espacio-firma', 'aria-hidden': 'true' }),
        el('p', {}, c.firma.responsable))),
  );
}
