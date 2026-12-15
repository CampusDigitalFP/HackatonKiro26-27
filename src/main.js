// Punto de entrada: enrutador por hash y conexión de las vistas.
import { mostrar as inicio } from './vistas/inicio.js';
import { mostrar as entidad } from './vistas/entidad.js';
import { mostrar as donantes } from './vistas/donantes.js';
import { mostrar as donaciones } from './vistas/donaciones.js';
import { mostrar as certificado } from './vistas/certificado.js';
import { mostrar as panel } from './vistas/panel.js';
import { mostrar as historial } from './vistas/historial.js';
import { mostrar as modelo182 } from './vistas/modelo182.js';
import { mostrar as anuales } from './vistas/anuales.js';
import { mostrar as certificadoAnual } from './vistas/certificadoAnual.js';
import { anunciar, enfocarTitulo, establecerTitulo, marcarMenu } from './vistas/plantilla.js';
import { aviso, el } from './vistas/componentes.js';

const RUTAS = [
  { patron: /^\/?$/, seccion: 'inicio', titulo: 'Inicio', vista: inicio },
  { patron: /^\/entidad$/, seccion: 'entidad', titulo: 'Ficha de la entidad', vista: entidad },
  { patron: /^\/donantes$/, seccion: 'donantes', titulo: 'Donantes', vista: donantes },
  { patron: /^\/donantes\/nuevo$/, seccion: 'donantes', titulo: 'Nuevo donante', vista: donantes },
  { patron: /^\/donantes\/editar\/([^/]+)$/, seccion: 'donantes', titulo: 'Editar donante', vista: donantes },
  { patron: /^\/donantes\/historial\/([^/]+)$/, seccion: 'donantes', titulo: 'Historial del donante', vista: historial },
  { patron: /^\/donaciones$/, seccion: 'donaciones', titulo: 'Donaciones', vista: donaciones },
  { patron: /^\/donaciones\/nueva$/, seccion: 'donaciones', titulo: 'Nueva donación', vista: donaciones },
  { patron: /^\/anuales$/, seccion: 'anuales', titulo: 'Certificados anuales', vista: anuales },
  { patron: /^\/certificado-anual\/([^/]+)\/(\d{4})$/, seccion: 'anuales', titulo: 'Certificado anual', vista: certificadoAnual },
  { patron: /^\/modelo182$/, seccion: 'modelo182', titulo: 'Datos de apoyo del modelo 182', vista: modelo182 },
  { patron: /^\/panel$/, seccion: 'panel', titulo: 'Cuadro de mando', vista: panel },
  { patron: /^\/certificado\/([^/]+)$/, seccion: 'donaciones', titulo: 'Certificado de donación', vista: certificado },
];

const contenedor = document.getElementById('contenido');
let primeraCarga = true;

function navegar(ruta) {
  if (location.hash === `#${ruta}`) enrutar();
  else location.hash = ruta;
}

function enrutar() {
  const [camino, consulta = ''] = location.hash.replace(/^#/, '').split('?');
  const ruta = RUTAS.find((r) => r.patron.test(camino));
  contenedor.replaceChildren();

  if (!ruta) {
    contenedor.append(
      el('h1', {}, 'Página no encontrada'),
      aviso('error', 'La dirección no existe.'),
      el('p', {}, el('a', { href: '#/' }, 'Volver al inicio')),
    );
    establecerTitulo('Página no encontrada');
    marcarMenu('');
  } else {
    const parametros = camino.match(ruta.patron).slice(1).map(decodeURIComponent);
    try {
      ruta.vista(contenedor, { ruta: camino, parametros, consulta: new URLSearchParams(consulta), navegar, anunciar });
    } catch (error) {
      console.error('Error al mostrar la vista');
      contenedor.replaceChildren(
        el('h1', {}, 'Ha ocurrido un error'),
        aviso('error', 'No se ha podido mostrar esta página. Recargue e inténtelo de nuevo.'),
      );
    }
    establecerTitulo(ruta.titulo);
    marcarMenu(ruta.seccion);
  }

  if (!primeraCarga) {
    window.scrollTo(0, 0);
    enfocarTitulo(contenedor);
  }
  primeraCarga = false;
}

window.addEventListener('hashchange', enrutar);
enrutar();
