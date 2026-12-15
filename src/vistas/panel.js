// Vista: cuadro de mando con datos agregados (sin nombres ni NIF).
import { listarDonaciones, listarDonantes } from '../datos/repositorios.js';
import { calcularEstadisticas, etiquetaMes } from '../logica/estadisticas.js';
import { formatearImporte } from '../logica/formato.js';
import { aviso, el, tabla } from './componentes.js';
import { graficoBarras } from './grafico.js';

export function mostrar(contenedor) {
  const e = calcularEstadisticas(listarDonaciones(), listarDonantes());
  contenedor.append(el('h1', {}, 'Cuadro de mando'));

  if (e.numeroDonaciones === 0) {
    contenedor.append(
      aviso('info', el('p', {}, 'Todavía no hay donaciones. Cuando haya, aquí verá los totales y su evolución.')),
      el('div', { clase: 'acciones' }, el('a', { href: '#/', clase: 'boton' }, 'Ir al inicio')),
    );
    return;
  }

  contenedor.append(
    el('p', {}, 'Datos agregados: no incluyen nombres ni NIF.'),
    el('h2', {}, 'Resumen'),
    el('dl', { clase: 'indicadores' },
      indicador('Total recaudado', formatearImporte(e.totalCentimos)),
      indicador('Número de donaciones', String(e.numeroDonaciones)),
      indicador('Número de donantes', String(e.numeroDonantes))),
    el('h2', {}, 'Evolución por meses'),
    el('div', { clase: 'grafico-contenedor' }, graficoBarras(e.porMes)),
    el('p', { clase: 'campo__ayuda' }, `Se muestran los últimos ${e.porMes.length} meses con actividad, incluidos los meses sin donaciones.`),
    tabla({
      descripcion: 'Total recaudado y número de donaciones por mes',
      columnas: [{ titulo: 'Mes' }, { titulo: 'Donaciones', numerica: true }, { titulo: 'Importe', numerica: true }],
      filas: e.porMes.map((m) => [etiquetaMes(m.mes), String(m.numeroDonaciones), formatearImporte(m.totalCentimos)]),
    }),
  );
}

function indicador(titulo, valor) {
  return el('div', { clase: 'indicador' }, el('dt', {}, titulo), el('dd', {}, valor));
}
