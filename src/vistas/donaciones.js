// Vista: alta y listado de donaciones.
import { listarDonantes, listarDonaciones, obtenerDonante, guardarDonacion } from '../datos/repositorios.js';
import { validarDonacion, FORMAS_PAGO } from '../validaciones/donacion.js';
import { enmascararNif, formatearFecha, formatearImporte, hoyIso } from '../logica/formato.js';
import { aplicarMensajes, aviso, campo, el, tabla, textoResumen } from './componentes.js';

export function mostrar(contenedor, contexto) {
  if (contexto.ruta === '/donaciones/nueva') return mostrarFormulario(contenedor, contexto);
  return mostrarListado(contenedor, contexto);
}

function mostrarListado(contenedor, { consulta }) {
  const donaciones = [...listarDonaciones()].sort((a, b) => b.fecha.localeCompare(a.fecha));
  contenedor.append(el('h1', {}, 'Donaciones'));
  if (consulta.get('guardada') === '1') contenedor.append(aviso('exito', 'Donación registrada.'));

  contenedor.append(el('div', { clase: 'acciones' }, el('a', { href: '#/donaciones/nueva', clase: 'boton' }, 'Registrar donación')));

  if (donaciones.length === 0) {
    contenedor.append(aviso('info', el('p', {}, 'Todavía no hay donaciones registradas.')));
    return;
  }

  const filas = donaciones.map((d) => {
    const donante = obtenerDonante(d.donanteId);
    return [
      formatearFecha(d.fecha),
      donante ? donante.nombre : 'Donante no disponible',
      donante ? enmascararNif(donante.nif) : '',
      formatearImporte(d.importeCentimos),
      `${FORMAS_PAGO[d.formaPago] ?? ''}${d.periodicaId ? ' (periódica simulada)' : ''}`,
      el('a', { href: `#/certificado/${encodeURIComponent(d.id)}`, clase: 'boton boton--secundario' },
        'Ver certificado', el('span', { clase: 'solo-lectores' }, ` de la donación del ${formatearFecha(d.fecha)}${donante ? ` de ${donante.nombre}` : ''}`)),
    ];
  });

  contenedor.append(tabla({
    descripcion: 'Listado de donaciones',
    columnas: [
      { titulo: 'Fecha' }, { titulo: 'Donante' }, { titulo: 'NIF' },
      { titulo: 'Importe', numerica: true }, { titulo: 'Forma de pago' }, { titulo: 'Acciones', acciones: true },
    ],
    filas,
  }));
}

function mostrarFormulario(contenedor, { consulta, navegar, anunciar }) {
  const donantes = listarDonantes();
  contenedor.append(el('h1', {}, 'Registrar donación'));

  if (donantes.length === 0) {
    contenedor.append(
      aviso('info', el('p', {}, 'Para registrar una donación primero hay que dar de alta un donante.')),
      el('div', { clase: 'acciones' }, el('a', { href: '#/donantes/nuevo', clase: 'boton' }, 'Añadir donante')),
    );
    return;
  }

  const donanteInicial = donantes.some((d) => d.id === consulta.get('donante')) ? consulta.get('donante') : '';
  const hoy = hoyIso();

  const controles = {
    donanteId: campo({
      id: 'donanteId', etiqueta: 'Donante', tipo: 'select', valor: donanteInicial,
      opciones: [{ valor: '', etiqueta: 'Seleccione un donante' }, ...donantes.map((d) => ({ valor: d.id, etiqueta: `${d.nombre} (${enmascararNif(d.nif)})` }))],
    }),
    fecha: campo({ id: 'fecha', etiqueta: 'Fecha de la donación', tipo: 'date', valor: hoy, max: hoy, ayuda: 'No puede ser posterior a hoy.' }),
    importe: campo({ id: 'importe', etiqueta: 'Importe (euros)', valor: '', inputmode: 'decimal', autocomplete: 'off', ayuda: 'Mayor que 0, con hasta 2 decimales. Por ejemplo: 50,00' }),
    formaPago: campo({
      id: 'formaPago', etiqueta: 'Forma de pago', tipo: 'select', valor: '',
      opciones: [{ valor: '', etiqueta: 'Seleccione una forma de pago' }, ...Object.entries(FORMAS_PAGO).map(([valor, etiqueta]) => ({ valor, etiqueta }))],
    }),
  };

  const resumen = el('div', { id: 'resumen' });

  function alEnviar(evento) {
    evento.preventDefault();
    const datos = {
      donanteId: controles.donanteId.valor(),
      fecha: controles.fecha.valor(),
      importe: controles.importe.valor(),
      formaPago: controles.formaPago.valor(),
    };
    const { errores, avisos, importeCentimos } = validarDonacion(datos, hoyIso());
    const primero = aplicarMensajes(controles, { errores, avisos });
    resumen.replaceChildren();
    if (primero) {
      resumen.append(aviso('error', textoResumen(errores)));
      primero.entrada.focus();
      return;
    }
    const resultado = guardarDonacion({ donanteId: datos.donanteId, fecha: datos.fecha, importeCentimos, formaPago: datos.formaPago });
    if (!resultado.ok) {
      resumen.append(aviso('error', resultado.error));
      return;
    }
    anunciar('Donación registrada.');
    navegar('/donaciones?guardada=1');
  }

  contenedor.append(
    el('p', {}, 'Los campos marcados con * son obligatorios.'),
    resumen,
    el('form', { clase: 'formulario', novalidate: true, onSubmit: alEnviar },
      ...Object.values(controles).map((c) => c.contenedor),
      el('div', { clase: 'acciones' },
        el('button', { type: 'submit', clase: 'boton' }, 'Guardar donación'),
        el('a', { href: '#/donaciones', clase: 'boton boton--secundario' }, 'Cancelar'))),
  );
}
