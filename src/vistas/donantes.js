// Vista: alta, edición y listado de donantes.
import { listarDonantes, obtenerDonante, guardarDonante } from '../datos/repositorios.js';
import { validarDonante } from '../validaciones/donante.js';
import { evaluarNif } from '../validaciones/nif.js';
import { enmascararNif, formatearFecha, hoyIso } from '../logica/formato.js';
import { registrarConsentimiento, VERSION_POLITICA } from '../logica/consentimiento.js';
import { aplicarMensajes, aviso, campo, casilla, el, grupoRadio, tabla, textoResumen } from './componentes.js';

const NOMBRE_TIPO = { fisica: 'Persona física', juridica: 'Persona jurídica' };

export function mostrar(contenedor, contexto) {
  const { ruta, parametros } = contexto;
  if (ruta === '/donantes/nuevo') return mostrarFormulario(contenedor, contexto, null);
  if (ruta.startsWith('/donantes/editar/')) {
    const donante = obtenerDonante(parametros[0]);
    if (!donante) {
      contenedor.append(
        el('h1', {}, 'Donante no encontrado'),
        aviso('error', 'No existe el donante que intenta editar.'),
        el('p', {}, el('a', { href: '#/donantes' }, 'Volver al listado de donantes')),
      );
      return undefined;
    }
    return mostrarFormulario(contenedor, contexto, donante);
  }
  return mostrarListado(contenedor, contexto);
}

function mostrarListado(contenedor, { consulta }) {
  const donantes = listarDonantes();
  contenedor.append(el('h1', {}, 'Donantes'));
  if (consulta.get('guardado') === '1') contenedor.append(aviso('exito', 'Donante guardado.'));

  contenedor.append(el('div', { clase: 'acciones' }, el('a', { href: '#/donantes/nuevo', clase: 'boton' }, 'Añadir donante')));

  if (donantes.length === 0) {
    contenedor.append(aviso('info', el('p', {}, 'Todavía no hay donantes. Añada el primero o cargue los datos de demostración desde el inicio.')));
    return;
  }

  const filas = donantes.map((d) => [
    d.nombre,
    NOMBRE_TIPO[d.tipo] ?? '',
    enmascararNif(d.nif),
    d.domicilio,
    el('span', { clase: 'celda-acciones' },
      el('a', { href: `#/donantes/editar/${encodeURIComponent(d.id)}`, clase: 'boton boton--secundario' },
        'Editar', el('span', { clase: 'solo-lectores' }, ` ${d.nombre}`)),
      el('a', { href: `#/donaciones/nueva?donante=${encodeURIComponent(d.id)}`, clase: 'boton boton--secundario' },
        'Registrar donación', el('span', { clase: 'solo-lectores' }, ` de ${d.nombre}`)),
      el('a', { href: `#/donantes/historial/${encodeURIComponent(d.id)}`, clase: 'boton boton--secundario' },
        'Historial', el('span', { clase: 'solo-lectores' }, ` de ${d.nombre}`))),
  ]);

  contenedor.append(tabla({
    descripcion: 'Listado de donantes',
    columnas: [{ titulo: 'Nombre o razón social' }, { titulo: 'Tipo' }, { titulo: 'NIF' }, { titulo: 'Domicilio fiscal' }, { titulo: 'Acciones', acciones: true }],
    filas,
  }));
}

export function bloqueInformacion() {
  return el('section', { clase: 'info-proteccion', 'aria-labelledby': 'info-titulo' },
    el('h2', { id: 'info-titulo' }, 'Información básica sobre protección de datos'),
    el('p', {}, el('strong', {}, 'Responsable: '), 'la entidad indicada en su ficha.'),
    el('p', {}, el('strong', {}, 'Finalidad: '), 'registrar las donaciones y emitir el certificado fiscal.'),
    el('p', {}, el('strong', {}, 'Base legal: '), 'consentimiento de la persona donante.'),
    el('p', {}, el('strong', {}, 'Derechos: '), 'acceso, rectificación, supresión, oposición, limitación y portabilidad.'),
    el('p', {}, 'Más información en la ', el('a', { href: './privacidad.html' }, 'política de privacidad'), ' (texto orientativo).'));
}

function mostrarFormulario(contenedor, { navegar, anunciar }, existente) {
  const editando = Boolean(existente);
  const tipoInicial = existente?.tipo ?? '';

  const controles = {
    tipo: grupoRadio({
      id: 'tipo', etiqueta: 'Tipo de donante', valor: tipoInicial,
      opciones: [{ valor: 'fisica', etiqueta: 'Persona física' }, { valor: 'juridica', etiqueta: 'Persona jurídica (empresa o entidad)' }],
      onCambio: (tipo) => ajustarNombre(tipo),
    }),
    nombre: campo({ id: 'nombre', etiqueta: 'Nombre y apellidos', valor: existente?.nombre ?? '', maxlength: 200, autocomplete: 'off' }),
    nif: campo({ id: 'nif', etiqueta: 'NIF', valor: existente?.nif ?? '', maxlength: 12, ayuda: 'DNI, NIE o CIF. Por ejemplo: 12345678Z', autocomplete: 'off' }),
    domicilio: campo({ id: 'domicilio', etiqueta: 'Domicilio fiscal', valor: existente?.domicilio ?? '', maxlength: 200, autocomplete: 'off' }),
  };

  function ajustarNombre(tipo) {
    const etiqueta = controles.nombre.contenedor.querySelector('label');
    const texto = tipo === 'juridica' ? 'Razón social' : 'Nombre y apellidos';
    etiqueta.replaceChildren(texto, el('span', { clase: 'obligatorio', 'aria-hidden': 'true' }, ' *'));
  }
  ajustarNombre(tipoInicial);

  controles.nif.entrada.addEventListener('change', () => {
    const r = evaluarNif(controles.nif.valor());
    controles.nif.actualizar({ error: r.error, aviso: r.aviso });
  });

  // El consentimiento solo se pide si el donante aún no lo ha dado.
  const consentimientoPrevio = existente?.consentimiento ?? null;
  const consentimiento = consentimientoPrevio
    ? null
    : casilla({
      id: 'consentimiento',
      etiqueta: ['He leído la información sobre protección de datos y consiento el tratamiento de mis datos para emitir certificados. ',
        el('a', { href: './privacidad.html' }, 'Política de privacidad')],
    });

  const resumen = el('div', { id: 'resumen' });

  function alEnviar(evento) {
    evento.preventDefault();
    const datos = {
      tipo: controles.tipo.valor(),
      nombre: controles.nombre.valor().trim(),
      nif: controles.nif.valor().trim().toUpperCase(),
      domicilio: controles.domicilio.valor().trim(),
    };
    const { errores, avisos } = validarDonante(datos);
    if (consentimiento && !consentimiento.valor()) errores.consentimiento = 'Debe aceptar el consentimiento para guardar al donante.';

    const todos = consentimiento ? { ...controles, consentimiento } : controles;
    const primero = aplicarMensajes(todos, { errores, avisos });
    resumen.replaceChildren();
    if (primero) {
      resumen.append(aviso('error', textoResumen(errores)));
      primero.entrada.focus();
      return;
    }

    const donante = {
      ...(existente ?? {}),
      ...datos,
      consentimiento: consentimientoPrevio ?? registrarConsentimiento(hoyIso()),
    };
    const resultado = guardarDonante(donante);
    if (!resultado.ok) {
      resumen.append(aviso('error', resultado.error));
      return;
    }
    anunciar('Donante guardado.');
    navegar('/donantes?guardado=1');
  }

  contenedor.append(
    el('h1', {}, editando ? 'Editar donante' : 'Nuevo donante'),
    el('p', {}, 'Los campos marcados con * son obligatorios.'),
    resumen,
    el('form', { clase: 'formulario', novalidate: true, onSubmit: alEnviar },
      controles.tipo.contenedor, controles.nombre.contenedor, controles.nif.contenedor, controles.domicilio.contenedor,
      bloqueInformacion(),
      consentimiento
        ? consentimiento.contenedor
        : aviso('info', el('p', {}, `Consentimiento registrado el ${formatearFecha(consentimientoPrevio.fecha)} (versión ${consentimientoPrevio.version} de la política; vigente: ${VERSION_POLITICA}).`)),
      el('div', { clase: 'acciones' },
        el('button', { type: 'submit', clase: 'boton' }, editando ? 'Guardar cambios' : 'Guardar donante'),
        el('a', { href: '#/donantes', clase: 'boton boton--secundario' }, 'Cancelar'))),
  );
}
