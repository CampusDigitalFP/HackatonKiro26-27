// Vista pública: página de donaciones generada con los datos de la entidad.
// No muestra listados ni datos de otros donantes.
import { obtenerEntidad, guardarDonante, guardarDonacion } from '../datos/repositorios.js';
import { comprobarPagina, prepararDonacion, FORMAS_PAGO_PUBLICAS } from '../logica/donacionPublica.js';
import { hoyIso } from '../logica/formato.js';
import { FORMAS_PAGO } from '../validaciones/donacion.js';
import { evaluarNif } from '../validaciones/nif.js';
import { LOGO_DEMO } from '../validaciones/entidad.js';
import { aplicarMensajes, aviso, campo, casilla, el, grupoRadio, textoResumen } from './componentes.js';
import { bloqueInformacion } from './donantes.js';
import { mostrarCertificado } from './certificado.js';

const AVISO_PAGO_SIMULADO = 'Pago simulado: es un prototipo. No se pide ningún dato de tarjeta ni de cuenta y no se realiza ningún cargo.';

/** Pinta la cabecera pública y el contenido en main. */
export function mostrar(contenedor, { cabecera, anunciar }) {
  const entidad = obtenerEntidad();
  pintarCabecera(cabecera, entidad);

  const { disponible, motivo } = comprobarPagina(entidad);
  if (!disponible) {
    contenedor.replaceChildren(
      el('h1', { tabindex: '-1' }, 'Página de donaciones no disponible'),
      aviso('info', el('p', {}, motivo), el('p', {}, 'Vuelva a intentarlo más tarde.')),
    );
    return;
  }
  pintarFormulario(contenedor, entidad, anunciar);
}

function pintarCabecera(cabecera, entidad) {
  const nombre = entidad?.denominacion ?? 'Donaciones';
  cabecera.replaceChildren(
    entidad?.logo === LOGO_DEMO
      ? el('img', { clase: 'cabecera__logo', src: LOGO_DEMO, alt: `Logotipo de ${nombre}`, width: 48, height: 48 })
      : null,
    el('p', { clase: 'cabecera__titulo' }, nombre),
  );
  document.title = `Donar a ${nombre}`;
}

function bloqueEntidad(entidad) {
  return el('section', { clase: 'info-entidad', 'aria-labelledby': 'quienes-somos' },
    el('h2', { id: 'quienes-somos' }, 'Quiénes somos'),
    entidad.mision ? el('p', {}, el('strong', {}, 'Misión: '), entidad.mision) : null,
    el('p', {}, el('strong', {}, 'A qué se destina tu donación: '), entidad.finalidad),
    el('p', {}, el('strong', {}, 'Entidad: '), `${entidad.denominacion}, NIF ${entidad.nif}.`),
    entidad.contacto ? el('p', {}, el('strong', {}, 'Contacto: '), entidad.contacto) : null);
}

function pintarFormulario(contenedor, entidad, anunciar) {
  const controles = {
    tipo: grupoRadio({
      id: 'tipo', etiqueta: 'Tipo de donante', valor: '',
      opciones: [{ valor: 'fisica', etiqueta: 'Persona física' }, { valor: 'juridica', etiqueta: 'Persona jurídica (empresa o entidad)' }],
      onCambio: (tipo) => ajustarNombre(tipo),
    }),
    nombre: campo({ id: 'nombre', etiqueta: 'Nombre y apellidos', maxlength: 200, autocomplete: 'name' }),
    nif: campo({ id: 'nif', etiqueta: 'NIF', maxlength: 12, ayuda: 'DNI, NIE o CIF. Se usa en el certificado fiscal.', autocomplete: 'off' }),
    domicilio: campo({ id: 'domicilio', etiqueta: 'Domicilio fiscal', maxlength: 200, autocomplete: 'street-address' }),
    importe: campo({ id: 'importe', etiqueta: 'Importe (euros)', inputmode: 'decimal', autocomplete: 'off', ayuda: 'Mayor que 0, con hasta 2 decimales. Por ejemplo: 25,00' }),
    formaPago: campo({
      id: 'formaPago', etiqueta: 'Forma de pago', tipo: 'select', valor: '', ayuda: AVISO_PAGO_SIMULADO,
      opciones: [{ valor: '', etiqueta: 'Seleccione una forma de pago' }, ...FORMAS_PAGO_PUBLICAS.map((v) => ({ valor: v, etiqueta: FORMAS_PAGO[v] }))],
    }),
  };

  function ajustarNombre(tipo) {
    const etiqueta = controles.nombre.contenedor.querySelector('label');
    etiqueta.replaceChildren(tipo === 'juridica' ? 'Razón social' : 'Nombre y apellidos', el('span', { clase: 'obligatorio', 'aria-hidden': 'true' }, ' *'));
  }

  controles.nif.entrada.addEventListener('change', () => {
    const r = evaluarNif(controles.nif.valor());
    controles.nif.actualizar({ error: r.error, aviso: r.aviso });
  });

  const consentimiento = casilla({
    id: 'consentimiento',
    etiqueta: ['He leído la información sobre protección de datos y consiento el tratamiento de mis datos para emitir mi certificado. ',
      el('a', { href: './privacidad.html' }, 'Política de privacidad')],
  });

  const resumen = el('div', { id: 'resumen' });

  function alEnviar(evento) {
    evento.preventDefault();
    const datos = {
      tipo: controles.tipo.valor(),
      nombre: controles.nombre.valor(),
      nif: controles.nif.valor(),
      domicilio: controles.domicilio.valor(),
      importe: controles.importe.valor(),
      formaPago: controles.formaPago.valor(),
      consentimiento: consentimiento.valor(),
    };
    const { errores, avisos, donante, donacion } = prepararDonacion(datos, hoyIso());
    const primero = aplicarMensajes({ ...controles, consentimiento }, { errores, avisos });
    resumen.replaceChildren();
    if (primero) {
      resumen.append(aviso('error', textoResumen(errores)));
      primero.entrada.focus();
      return;
    }

    const guardadoDonante = guardarDonante(donante);
    if (!guardadoDonante.ok) {
      resumen.append(aviso('error', guardadoDonante.error));
      return;
    }
    const guardadaDonacion = guardarDonacion({ ...donacion, donanteId: guardadoDonante.donante.id });
    if (!guardadaDonacion.ok) {
      resumen.append(aviso('error', guardadaDonacion.error));
      return;
    }
    terminar(contenedor, guardadaDonacion.donacion.id, anunciar);
  }

  contenedor.replaceChildren(
    el('h1', { tabindex: '-1' }, `Dona a ${entidad.denominacion}`),
    bloqueEntidad(entidad),
    el('h2', {}, 'Haz tu donación'),
    aviso('aviso', el('p', {}, AVISO_PAGO_SIMULADO)),
    el('p', {}, 'Los campos marcados con * son obligatorios. Al terminar verás tu certificado fiscal.'),
    resumen,
    el('form', { clase: 'formulario', novalidate: true, onSubmit: alEnviar },
      controles.tipo.contenedor, controles.nombre.contenedor, controles.nif.contenedor, controles.domicilio.contenedor,
      controles.importe.contenedor, controles.formaPago.contenedor,
      bloqueInformacion(),
      consentimiento.contenedor,
      el('div', { clase: 'acciones' }, el('button', { type: 'submit', clase: 'boton' }, 'Donar (pago simulado)'))),
  );
}

function terminar(contenedor, donacionId, anunciar) {
  contenedor.replaceChildren(
    el('div', { clase: 'no-imprimir' },
      aviso('exito', el('p', {}, '¡Gracias por tu donación! Pago simulado completado: no se ha realizado ningún cargo.'))),
  );
  mostrarCertificado(contenedor, donacionId, {
    anunciar,
    publico: true,
    volver: { href: './donar.html', texto: 'Hacer otra donación' },
  });
  anunciar('Donación registrada. Se muestra su certificado.');
  const titulo = contenedor.querySelector('h1');
  if (titulo) {
    titulo.setAttribute('tabindex', '-1');
    titulo.focus();
  }
  window.scrollTo(0, 0);
}
