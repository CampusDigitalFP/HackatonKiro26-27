// Vista: exportación CSV de datos de apoyo para el modelo 182.
import { obtenerEntidad, listarDonantes, listarDonaciones } from '../datos/repositorios.js';
import { filasModelo182, generarCsv182, centimosAEuros, AVISO_182, AVISO_DATOS_PERSONALES } from '../logica/modelo182.js';
import { anioDe } from '../logica/historial.js';
import { enmascararNif } from '../logica/formato.js';
import { validarEntidad } from '../validaciones/entidad.js';
import { aviso, campo, el, tabla } from './componentes.js';

export function mostrar(contenedor) {
  const entidad = obtenerEntidad();
  const donantes = listarDonantes();
  const donaciones = listarDonaciones();
  const anios = [...new Set(donaciones.map((d) => anioDe(d.fecha)).filter((a) => a !== null))].sort((a, b) => b - a);

  contenedor.append(
    el('h1', {}, 'Datos de apoyo para el modelo 182'),
    aviso('aviso', el('p', {}, AVISO_182), el('p', {}, AVISO_DATOS_PERSONALES)),
  );

  if (!entidad) {
    contenedor.append(
      aviso('info', el('p', {}, 'Complete primero la ficha de la entidad: su NIF se incluye en el archivo.')),
      el('div', { clase: 'acciones' }, el('a', { href: '#/entidad', clase: 'boton' }, 'Ir a la ficha de la entidad')),
    );
    return;
  }
  const faltas = Object.values(validarEntidad(entidad).errores);
  if (faltas.length > 0) {
    contenedor.append(aviso('error', el('p', {}, 'La ficha de la entidad no está completa:'), el('ul', {}, faltas.map((m) => el('li', {}, m)))),
      el('div', { clase: 'acciones' }, el('a', { href: '#/entidad', clase: 'boton' }, 'Revisar la ficha de la entidad')));
    return;
  }
  if (anios.length === 0) {
    contenedor.append(aviso('info', el('p', {}, 'Todavía no hay donaciones que exportar.')));
    return;
  }

  const selector = campo({
    id: 'ejercicio', etiqueta: 'Ejercicio', tipo: 'select', valor: String(anios[0]),
    opciones: anios.map((a) => ({ valor: String(a), etiqueta: String(a) })),
  });
  const vista = el('div', { id: 'vista-previa', 'aria-live': 'polite' });

  function pintarVista() {
    const ejercicio = Number(selector.valor());
    const filas = filasModelo182({ donantes, donaciones, ejercicio });
    vista.replaceChildren(
      el('h2', {}, `Vista previa del ejercicio ${ejercicio}`),
      el('p', {}, 'En esta vista el NIF aparece parcialmente oculto; el archivo lleva el NIF completo.'),
      tabla({
        descripcion: `Donantes con donaciones en ${ejercicio}`,
        columnas: [
          { titulo: 'NIF' }, { titulo: 'Naturaleza' }, { titulo: 'Nombre o razón social' }, { titulo: 'Donaciones', numerica: true },
          { titulo: 'Importe', numerica: true }, { titulo: 'Recurrente' },
        ],
        filas: filas.map((f) => [enmascararNif(f.nif), f.naturaleza, f.nombre, String(f.numeroDonaciones), `${centimosAEuros(f.importeCentimos)} €`, f.recurrente ? 'Sí' : 'No']),
      }),
    );
  }

  function descargar(evento) {
    evento.preventDefault();
    const ejercicio = Number(selector.valor());
    const csv = generarCsv182({ entidad, donantes, donaciones, ejercicio });
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const enlace = el('a', { href: url, download: `apoyo-modelo-182-${ejercicio}.csv` });
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  selector.entrada.addEventListener('change', pintarVista);
  contenedor.append(
    el('form', { clase: 'formulario', novalidate: true, onSubmit: descargar },
      selector.contenedor,
      el('div', { clase: 'acciones' }, el('button', { type: 'submit', clase: 'boton' }, 'Descargar CSV'))),
    vista,
  );
  pintarVista();
}
