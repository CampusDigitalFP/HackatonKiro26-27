// Vista: ficha de la entidad.
import { obtenerEntidad, guardarEntidad } from '../datos/repositorios.js';
import { validarEntidad, LOGO_DEMO } from '../validaciones/entidad.js';
import { evaluarNif } from '../validaciones/nif.js';
import { aplicarMensajes, aviso, campo, casilla, el, textoResumen } from './componentes.js';

export function mostrar(contenedor, { anunciar }) {
  const actual = obtenerEntidad() ?? {};

  const controles = {
    denominacion: campo({ id: 'denominacion', etiqueta: 'Denominación de la entidad', valor: actual.denominacion ?? '', maxlength: 200, autocomplete: 'organization' }),
    nif: campo({ id: 'nif', etiqueta: 'NIF de la entidad', valor: actual.nif ?? '', maxlength: 12, ayuda: 'Por ejemplo: G12345678', autocomplete: 'off' }),
    domicilio: campo({ id: 'domicilio', etiqueta: 'Domicilio', valor: actual.domicilio ?? '', maxlength: 200, autocomplete: 'street-address' }),
    finalidad: campo({
      id: 'finalidad', etiqueta: 'Finalidad de la entidad', tipo: 'textarea', valor: actual.finalidad ?? '', maxlength: 500,
      ayuda: 'Se usa como destino de la donación en el certificado.',
    }),
    mision: campo({
      id: 'mision', etiqueta: 'Misión (opcional)', tipo: 'textarea', valor: actual.mision ?? '', maxlength: 500, requerido: false,
      ayuda: 'Se muestra en la página pública de donaciones.',
    }),
    contacto: campo({
      id: 'contacto', etiqueta: 'Contacto (opcional)', valor: actual.contacto ?? '', maxlength: 200, requerido: false, autocomplete: 'off',
      ayuda: 'Correo o teléfono de la entidad. Por ejemplo: info@ejemplo.invalid',
    }),
    logo: casilla({
      id: 'logo', marcada: actual.logo === LOGO_DEMO,
      etiqueta: 'Usar el logotipo de demostración (ficticio) en la página pública',
    }),
    acogidaLey49: casilla({
      id: 'acogidaLey49', marcada: actual.acogidaLey49 === true,
      etiqueta: 'La entidad está acogida al régimen fiscal de la Ley 49/2002 (entidad beneficiaria del mecenazgo)',
    }),
  };

  // Aviso inmediato si la letra de control del NIF no cuadra.
  controles.nif.entrada.addEventListener('change', () => {
    const r = evaluarNif(controles.nif.valor());
    controles.nif.actualizar({ error: r.error, aviso: r.aviso });
  });

  const resumen = el('div', { id: 'resumen' });

  function alEnviar(evento) {
    evento.preventDefault();
    const datos = {
      denominacion: controles.denominacion.valor().trim(),
      nif: controles.nif.valor().trim().toUpperCase(),
      domicilio: controles.domicilio.valor().trim(),
      finalidad: controles.finalidad.valor().trim(),
      mision: controles.mision.valor().trim(),
      contacto: controles.contacto.valor().trim(),
      logo: controles.logo.valor() ? LOGO_DEMO : '',
      acogidaLey49: controles.acogidaLey49.valor(),
    };
    const { errores, avisos } = validarEntidad(datos);
    const primero = aplicarMensajes(controles, { errores, avisos });
    resumen.replaceChildren();
    if (primero) {
      resumen.append(aviso('error', textoResumen(errores)));
      primero.entrada.focus();
      return;
    }
    const resultado = guardarEntidad(datos);
    if (!resultado.ok) {
      resumen.append(aviso('error', resultado.error));
      return;
    }
    const mensaje = datos.acogidaLey49
      ? 'Ficha de la entidad guardada.'
      : 'Ficha guardada. Sin la acogida a la Ley 49/2002 no se podrán emitir certificados.';
    resumen.append(aviso(datos.acogidaLey49 ? 'exito' : 'aviso', mensaje));
    anunciar(mensaje);
  }

  contenedor.append(
    el('h1', {}, 'Ficha de la entidad'),
    el('p', {}, 'Estos datos aparecen en los certificados. Los campos marcados con * son obligatorios.'),
    resumen,
    el('form', { clase: 'formulario', novalidate: true, onSubmit: alEnviar },
      ...Object.values(controles).map((c) => c.contenedor),
      el('div', { clase: 'acciones' }, el('button', { type: 'submit', clase: 'boton' }, 'Guardar ficha'))),
  );
}
