import { reemplazarTodo } from './repositorios.js';

// Ruta relativa al módulo: funciona igual en local y en GitHub Pages.
const URL_DEMO = new URL('../../data/demo.json', import.meta.url);

/** Carga data/demo.json y sustituye los datos actuales. Devuelve {ok, error?}. */
export async function cargarDatosDemo() {
  let datos;
  try {
    const respuesta = await fetch(URL_DEMO);
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    datos = await respuesta.json();
  } catch {
    return { ok: false, error: 'No se han podido cargar los datos de demostración.' };
  }
  return reemplazarTodo(datos);
}
