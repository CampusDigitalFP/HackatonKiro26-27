// Vista: histórico de un donante y donaciones periódicas simuladas.
import {
  obtenerDonante, listarDonantes, listarDonaciones, listarPeriodicas, listarCertificadosAnuales,
  guardarPeriodica, cancelarPeriodica, guardarDonaciones,
} from '../datos/repositorios.js';
import { claveDonante, donacionesDeDonante, registrosDeDonante, totalesPorEjercicio } from '../logica/historial.js';
import { cobrosPendientes, donacionesDePeriodica, FRECUENCIAS, MAX_COBROS } from '../logica/periodicas.js';
import { enmascararNif, formatearFecha, formatearImporte, hoyIso } from '../logica/formato.js';
import {
  simularDeduccion, AVISO_LIMITE, AVISO_ASESORAMIENTO, PORCENTAJE_PRIMER_TRAMO, PORCENTAJE_RESTO, PORCENTAJE_RESTO_RECURRENTE,
} from '../logica/irpf.js';
import { validarPeriodica } from '../validaciones/periodica.js';
import { FORMAS_PAGO } from '../validaciones/donacion.js';
import { aplicarMensajes, aviso, campo, el, tabla, textoResumen } from './componentes.js';

const AVISO_SIMULADA = 'Simulación: no se cobra nada. Los cobros se generan como donaciones de ejemplo al pulsar el botón.';

export function mostrar(contenedor, contexto) {
  const donante = obtenerDonante(contexto.parametros[0]);
  if (!donante) {
    contenedor.append(
      el('h1', {}, 'Donante no encontrado'),
      aviso('error', 'No existe el donante solicitado.'),
      el('p', {}, el('a', { href: '#/donantes' }, 'Volver al listado de donantes')),
    );
    return;
  }
  pintar(contenedor, contexto, donante, null);
}

function pintar(contenedor, contexto, donante, mensaje) {
  contenedor.replaceChildren();
  const donantes = listarDonantes();
  const donaciones = donacionesDeDonante(donante, donantes, listarDonaciones());
  const totales = totalesPorEjercicio(donaciones);
  const ejercicios = Object.keys(totales).map(Number).sort((a, b) => b - a);
  const emitidos = new Set(listarCertificadosAnuales().map((c) => `${c.clave}|${c.ejercicio}`));
  const clave = claveDonante(donante);

  const refrescar = (texto, tipo = 'exito') => {
    pintar(contenedor, contexto, donante, { texto, tipo });
    contexto.anunciar(texto);
    contenedor.querySelector('h1')?.focus();
  };

  contenedor.append(
    el('h1', { tabindex: '-1' }, `Historial de ${donante.nombre}`),
    el('p', {}, `NIF: ${enmascararNif(donante.nif)}`),
    mensaje ? aviso(mensaje.tipo, el('p', {}, mensaje.texto)) : null,
    el('div', { clase: 'acciones' }, el('a', { href: '#/donantes', clase: 'boton boton--secundario' }, 'Volver a los donantes')),
  );

  // Totales por ejercicio
  contenedor.append(el('h2', {}, 'Totales por ejercicio'));
  if (ejercicios.length === 0) {
    contenedor.append(aviso('info', el('p', {}, 'Este donante todavía no tiene donaciones.')));
  } else {
    contenedor.append(tabla({
      descripcion: 'Total donado por ejercicio',
      columnas: [{ titulo: 'Ejercicio' }, { titulo: 'Donaciones', numerica: true }, { titulo: 'Importe', numerica: true }, { titulo: 'Acciones', acciones: true }],
      filas: ejercicios.map((anio) => [
        String(anio),
        String(donaciones.filter((d) => d.fecha.startsWith(`${anio}-`)).length),
        formatearImporte(totales[anio]),
        el('a', { href: `#/certificado-anual/${encodeURIComponent(donante.id)}/${anio}`, clase: 'boton boton--secundario' },
          emitidos.has(`${clave}|${anio}`) ? 'Ver certificado anual' : 'Emitir certificado anual',
          el('span', { clase: 'solo-lectores' }, ` del ejercicio ${anio}`)),
      ]),
    }));
  }

  // Histórico de donaciones
  contenedor.append(el('h2', {}, 'Donaciones'));
  if (donaciones.length > 0) {
    contenedor.append(tabla({
      descripcion: 'Histórico de donaciones',
      columnas: [{ titulo: 'Fecha' }, { titulo: 'Importe', numerica: true }, { titulo: 'Forma de pago' }, { titulo: 'Origen' }, { titulo: 'Acciones', acciones: true }],
      filas: donaciones.map((d) => [
        formatearFecha(d.fecha),
        formatearImporte(d.importeCentimos),
        FORMAS_PAGO[d.formaPago] ?? '',
        d.periodicaId ? 'Periódica (simulada)' : 'Puntual',
        el('a', { href: `#/certificado/${encodeURIComponent(d.id)}`, clase: 'boton boton--secundario' },
          'Ver certificado', el('span', { clase: 'solo-lectores' }, ` de la donación del ${formatearFecha(d.fecha)}`)),
      ]),
    }));
  }

  contenedor.append(seccionSimulador(donante, totales, ejercicios));
  contenedor.append(...seccionPeriodicas(donante, donantes, refrescar));
}

function seccionSimulador(donante, totales, ejercicios) {
  const seccion = el('section', { 'aria-labelledby': 'simulador-irpf' }, el('h2', { id: 'simulador-irpf' }, 'Simulador orientativo del IRPF'));

  if (donante.tipo !== 'fisica') {
    seccion.append(aviso('info', el('p', {}, 'El simulador es solo para personas físicas (IRPF). Este donante es una persona jurídica.')));
    return seccion;
  }
  seccion.append(
    aviso('aviso', el('p', {}, AVISO_LIMITE), el('p', {}, AVISO_ASESORAMIENTO)),
    el('p', {}, `Deducción por donativos: ${PORCENTAJE_PRIMER_TRAMO} % de los primeros 250 € del total anual y ${PORCENTAJE_RESTO} % del resto (${PORCENTAJE_RESTO_RECURRENTE} % si hay reiteración en los dos años anteriores).`),
  );
  if (ejercicios.length === 0) {
    seccion.append(aviso('info', el('p', {}, 'Sin donaciones no hay nada que simular.')));
    return seccion;
  }

  const selector = campo({
    id: 'sim-ejercicio', etiqueta: 'Ejercicio', tipo: 'select', valor: String(ejercicios[0]),
    opciones: ejercicios.map((anio) => ({ valor: String(anio), etiqueta: String(anio) })),
  });
  const resultado = el('div', { id: 'resultado-simulacion', role: 'status', 'aria-live': 'polite' });

  function simular(evento) {
    evento.preventDefault();
    const r = simularDeduccion({ tipo: donante.tipo, ejercicio: Number(selector.valor()), importesPorEjercicio: totales });
    resultado.replaceChildren();
    if (!r.aplicable) {
      resultado.append(aviso('info', el('p', {}, r.motivo)));
      return;
    }
    resultado.append(
      el('h3', {}, `Resultado del ejercicio ${r.ejercicio}`),
      el('p', {}, `Total donado: ${formatearImporte(r.baseCentimos)}`),
      tabla({
        descripcion: 'Desglose de la deducción por tramos',
        columnas: [{ titulo: 'Tramo' }, { titulo: 'Base', numerica: true }, { titulo: 'Porcentaje', numerica: true }, { titulo: 'Deducción', numerica: true }],
        filas: r.tramos.map((t) => [t.etiqueta, formatearImporte(t.baseCentimos), `${t.porcentaje} %`, formatearImporte(t.deduccionCentimos)]),
      }),
      el('p', {}, el('strong', {}, `Deducción estimada: ${formatearImporte(r.deduccionCentimos)}`)),
      el('p', {}, r.detalleRecurrencia),
    );
  }

  seccion.append(el('form', { clase: 'formulario', novalidate: true, onSubmit: simular },
    selector.contenedor,
    el('div', { clase: 'acciones' }, el('button', { type: 'submit', clase: 'boton' }, 'Simular deducción'))),
  resultado);
  return seccion;
}

function seccionPeriodicas(donante, donantes, refrescar) {
  const hoy = hoyIso();
  const ids = new Set(registrosDeDonante(donante, donantes).map((d) => d.id));
  const periodicas = listarPeriodicas().filter((p) => ids.has(p.donanteId));
  const todasDonaciones = listarDonaciones();

  const pendientesDe = (p) => cobrosPendientes(p, todasDonaciones, hoy);
  const totalPendientes = periodicas.reduce((suma, p) => suma + pendientesDe(p).length, 0);

  function generar() {
    const nuevas = periodicas.flatMap((p) => donacionesDePeriodica(p, pendientesDe(p)));
    if (nuevas.length === 0) return refrescar('No hay cobros simulados pendientes.', 'info');
    const r = guardarDonaciones(nuevas);
    if (!r.ok) return refrescar(r.error, 'error');
    return refrescar(`Se han generado ${nuevas.length} cobro${nuevas.length === 1 ? '' : 's'} simulado${nuevas.length === 1 ? '' : 's'}.`);
  }

  function cancelar(p) {
    const r = cancelarPeriodica(p.id);
    refrescar(r.ok ? 'Donación periódica cancelada.' : r.error, r.ok ? 'exito' : 'error');
  }

  const bloque = [
    el('h2', {}, 'Donaciones periódicas (simuladas)'),
    aviso('aviso', el('p', {}, AVISO_SIMULADA)),
  ];

  if (periodicas.length === 0) {
    bloque.push(el('p', {}, 'No hay donaciones periódicas.'));
  } else {
    bloque.push(tabla({
      descripcion: 'Donaciones periódicas simuladas',
      columnas: [{ titulo: 'Frecuencia' }, { titulo: 'Importe', numerica: true }, { titulo: 'Forma de pago' }, { titulo: 'Inicio' }, { titulo: 'Estado' }, { titulo: 'Pendientes', numerica: true }, { titulo: 'Acciones', acciones: true }],
      filas: periodicas.map((p) => [
        FRECUENCIAS[p.frecuencia] ?? '',
        formatearImporte(p.importeCentimos),
        FORMAS_PAGO[p.formaPago] ?? '',
        formatearFecha(p.fechaInicio),
        p.activa ? 'Activa' : 'Cancelada',
        String(pendientesDe(p).length),
        p.activa
          ? el('button', { type: 'button', clase: 'boton boton--secundario', onClick: () => cancelar(p) },
            'Cancelar', el('span', { clase: 'solo-lectores' }, ` la donación periódica ${FRECUENCIAS[p.frecuencia]?.toLowerCase() ?? ''} de ${formatearImporte(p.importeCentimos)}`))
          : '',
      ]),
    }));
    bloque.push(el('div', { clase: 'acciones' },
      el('button', { type: 'button', clase: 'boton', onClick: generar }, 'Generar cobros simulados pendientes')),
    el('p', { clase: 'campo__ayuda' }, `Pendientes ahora: ${totalPendientes}. Se generan como máximo ${MAX_COBROS} por periódica cada vez.`));
  }

  bloque.push(formularioPeriodica(donante, refrescar));
  return bloque;
}

function formularioPeriodica(donante, refrescar) {
  const controles = {
    importe: campo({ id: 'p-importe', etiqueta: 'Importe de cada cobro (euros)', inputmode: 'decimal', autocomplete: 'off', ayuda: 'Mayor que 0, con hasta 2 decimales. Por ejemplo: 10,00' }),
    frecuencia: campo({
      id: 'p-frecuencia', etiqueta: 'Frecuencia', tipo: 'select', valor: '',
      opciones: [{ valor: '', etiqueta: 'Seleccione la frecuencia' }, ...Object.entries(FRECUENCIAS).map(([valor, etiqueta]) => ({ valor, etiqueta }))],
    }),
    formaPago: campo({
      id: 'p-formaPago', etiqueta: 'Forma de pago', tipo: 'select', valor: '',
      opciones: [{ valor: '', etiqueta: 'Seleccione una forma de pago' }, ...Object.entries(FORMAS_PAGO).map(([valor, etiqueta]) => ({ valor, etiqueta }))],
    }),
    fechaInicio: campo({ id: 'p-fechaInicio', etiqueta: 'Fecha del primer cobro', tipo: 'date', valor: hoyIso(), max: hoyIso(), ayuda: 'No puede ser posterior a hoy.' }),
  };
  const resumen = el('div', { id: 'resumen-periodica' });

  function alEnviar(evento) {
    evento.preventDefault();
    const datos = {
      donanteId: donante.id,
      importe: controles.importe.valor(),
      frecuencia: controles.frecuencia.valor(),
      formaPago: controles.formaPago.valor(),
      fechaInicio: controles.fechaInicio.valor(),
    };
    const { errores, importeCentimos } = validarPeriodica(datos, hoyIso());
    const mapa = { importe: controles.importe, frecuencia: controles.frecuencia, formaPago: controles.formaPago, fechaInicio: controles.fechaInicio };
    const primero = aplicarMensajes(mapa, { errores });
    resumen.replaceChildren();
    if (primero) {
      resumen.append(aviso('error', textoResumen(errores)));
      primero.entrada.focus();
      return;
    }
    const r = guardarPeriodica({
      donanteId: donante.id, importeCentimos, formaPago: datos.formaPago, frecuencia: datos.frecuencia, fechaInicio: datos.fechaInicio, activa: true,
    });
    if (!r.ok) {
      resumen.append(aviso('error', r.error));
      return;
    }
    refrescar('Donación periódica creada. Pulse «Generar cobros simulados pendientes» para crear los cobros vencidos.');
  }

  return el('section', { 'aria-labelledby': 'nueva-periodica' },
    el('h3', { id: 'nueva-periodica' }, 'Nueva donación periódica'),
    el('p', {}, 'Los campos marcados con * son obligatorios.'),
    resumen,
    el('form', { clase: 'formulario', novalidate: true, onSubmit: alEnviar },
      ...Object.values(controles).map((c) => c.contenedor),
      el('div', { clase: 'acciones' }, el('button', { type: 'submit', clase: 'boton' }, 'Crear donación periódica'))));
}
