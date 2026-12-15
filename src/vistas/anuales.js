// Vista: certificados anuales por donante y ejercicio.
import { listarDonantes, listarDonaciones, listarCertificadosAnuales } from '../datos/repositorios.js';
import { resumenAnual } from '../logica/historial.js';
import { enmascararNif, formatearImporte } from '../logica/formato.js';
import { aviso, el, tabla } from './componentes.js';

export function mostrar(contenedor) {
  const filas = resumenAnual(listarDonantes(), listarDonaciones());
  const emitidos = new Set(listarCertificadosAnuales().map((c) => `${c.clave}|${c.ejercicio}`));

  contenedor.append(
    el('h1', {}, 'Certificados anuales'),
    el('p', {}, 'Agrupan todas las donaciones de una persona en un ejercicio (año natural). Se emite una sola vez por persona y ejercicio.'),
  );

  if (filas.length === 0) {
    contenedor.append(aviso('info', el('p', {}, 'Todavía no hay donaciones. Registre alguna o cargue los datos de demostración desde el inicio.')));
    return;
  }

  contenedor.append(tabla({
    descripcion: 'Donaciones agrupadas por persona y ejercicio',
    columnas: [
      { titulo: 'Ejercicio' }, { titulo: 'Donante' }, { titulo: 'NIF' }, { titulo: 'Donaciones', numerica: true },
      { titulo: 'Importe', numerica: true }, { titulo: 'Acciones', acciones: true },
    ],
    filas: filas.map((f) => [
      String(f.ejercicio),
      f.nombre,
      enmascararNif(f.nif),
      String(f.numeroDonaciones),
      formatearImporte(f.totalCentimos),
      el('a', { href: `#/certificado-anual/${encodeURIComponent(f.donanteId)}/${f.ejercicio}`, clase: 'boton boton--secundario' },
        emitidos.has(`${f.clave}|${f.ejercicio}`) ? 'Ver certificado anual' : 'Emitir certificado anual',
        el('span', { clase: 'solo-lectores' }, ` de ${f.nombre} del ejercicio ${f.ejercicio}`)),
    ]),
  }));
}
