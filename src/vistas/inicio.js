// Vista: inicio con resumen y carga de datos de demostración.
import { hayDatos, hayEstadoCorrupto, listarDonantes, listarDonaciones, listarCertificados, obtenerEntidad } from '../datos/repositorios.js';
import { cargarDatosDemo } from '../datos/demo.js';
import { aviso, el } from './componentes.js';

export function mostrar(contenedor, { anunciar }) {
  pintar(contenedor, anunciar);
}

function pintar(contenedor, anunciar) {
  contenedor.replaceChildren();
  const entidad = obtenerEntidad();
  const zonaDemo = el('div', { id: 'zona-demo' });

  async function cargar() {
    const resultado = await cargarDatosDemo();
    if (!resultado.ok) {
      zonaDemo.replaceChildren(aviso('error', resultado.error));
      return;
    }
    pintar(contenedor, anunciar);
    contenedor.querySelector('#zona-demo').append(aviso('exito', 'Datos de demostración cargados. Son ficticios.'));
    anunciar('Datos de demostración cargados.');
    contenedor.querySelector('h1').focus();
  }

  function pedirConfirmacion() {
    const botonSi = el('button', { type: 'button', clase: 'boton', onClick: cargar }, 'Sí, reemplazar los datos');
    const botonNo = el('button', {
      type: 'button', clase: 'boton boton--secundario',
      onClick: () => { zonaDemo.replaceChildren(); botonDemo.focus(); },
    }, 'Cancelar');
    zonaDemo.replaceChildren(aviso('aviso',
      el('p', {}, 'Ya hay datos guardados. Cargar la demostración los reemplazará, incluidos los certificados emitidos.'),
      el('div', { clase: 'acciones' }, botonSi, botonNo)));
    botonNo.focus();
  }

  const botonDemo = el('button', {
    type: 'button', clase: 'boton',
    onClick: () => (hayDatos() ? pedirConfirmacion() : cargar()),
  }, 'Cargar datos de demostración');

  contenedor.append(
    el('h1', { tabindex: '-1' }, 'Donaciones y certificados fiscales'),
    el('p', {}, 'Registre las donaciones en dinero que recibe su entidad y emita certificados para que las personas donantes se deduzcan la donación en el IRPF.'),
  );

  if (hayEstadoCorrupto()) {
    contenedor.append(aviso('error', 'Los datos guardados en este navegador no se pueden leer. Se mostrarán vacíos hasta que guarde datos nuevos.'));
  }

  contenedor.append(
    el('h2', {}, 'Resumen'),
    el('ul', {},
      el('li', {}, entidad ? `Entidad: ${entidad.denominacion}${entidad.acogidaLey49 ? '' : ' (sin acogida a la Ley 49/2002)'}` : 'Entidad: sin completar'),
      el('li', {}, `Donantes: ${listarDonantes().length}`),
      el('li', {}, `Donaciones: ${listarDonaciones().length}`),
      el('li', {}, `Certificados emitidos: ${listarCertificados().length}`)),

    el('h2', {}, 'Cómo empezar'),
    el('ol', {},
      el('li', {}, el('a', { href: '#/entidad' }, 'Complete la ficha de la entidad'), ' y marque la acogida a la Ley 49/2002.'),
      el('li', {}, el('a', { href: '#/donantes/nuevo' }, 'Dé de alta a un donante'), '.'),
      el('li', {}, el('a', { href: '#/donaciones/nueva' }, 'Registre su donación'), '.'),
      el('li', {}, 'En el listado de donaciones, pulse «Ver certificado» e imprímalo.')),

    el('h2', {}, 'Datos de demostración'),
    aviso('info', el('p', {}, 'Todos los datos de ejemplo son ficticios y los NIF tienen una letra de control incorrecta a propósito, por lo que verá avisos sin que se bloquee nada.')),
    el('div', { clase: 'acciones' }, botonDemo),
    zonaDemo,
  );
}
