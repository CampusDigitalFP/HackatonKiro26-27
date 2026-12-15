// Gráfico de barras en SVG. Complementa a la tabla accesible, que contiene los mismos datos.
import { etiquetaMes } from '../logica/estadisticas.js';
import { formatearImporte } from '../logica/formato.js';

const NS = 'http://www.w3.org/2000/svg';

function svg(etiqueta, atributos = {}, texto) {
  const nodo = document.createElementNS(NS, etiqueta);
  for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, String(valor));
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/** porMes: [{mes, totalCentimos}]. Devuelve un <svg role="img"> con título y descripción. */
export function graficoBarras(porMes) {
  const ancho = 640;
  const alto = 260;
  const margen = { arriba: 16, abajo: 56, izquierda: 8, derecha: 8 };
  const maximo = Math.max(...porMes.map((m) => m.totalCentimos), 1);
  const zona = alto - margen.arriba - margen.abajo;
  const paso = (ancho - margen.izquierda - margen.derecha) / porMes.length;
  const anchoBarra = paso * 0.6;

  const grafico = svg('svg', {
    viewBox: `0 0 ${ancho} ${alto}`, role: 'img', class: 'grafico', 'aria-labelledby': 'grafico-titulo grafico-desc', focusable: 'false',
  });
  grafico.append(
    svg('title', { id: 'grafico-titulo' }, 'Evolución de lo recaudado por meses'),
    svg('desc', { id: 'grafico-desc' }, 'Gráfico de barras con el total recaudado cada mes. Los mismos datos están en la tabla siguiente.'),
  );

  porMes.forEach((m, i) => {
    const altoBarra = Math.round((m.totalCentimos / maximo) * zona);
    const x = margen.izquierda + i * paso + (paso - anchoBarra) / 2;
    const y = margen.arriba + zona - altoBarra;
    const barra = svg('rect', { x, y, width: anchoBarra, height: Math.max(altoBarra, m.totalCentimos > 0 ? 2 : 0), class: 'grafico__barra' });
    barra.append(svg('title', {}, `${etiquetaMes(m.mes)}: ${formatearImporte(m.totalCentimos)}`));
    grafico.append(barra);
    const centro = x + anchoBarra / 2;
    // Etiqueta del mes girada para que quepan 12 meses a 320 px.
    grafico.append(svg('text', {
      x: centro, y: alto - margen.abajo + 14, 'text-anchor': 'end', class: 'grafico__etiqueta',
      transform: `rotate(-40 ${centro} ${alto - margen.abajo + 14})`,
    }, m.mes));
  });

  grafico.append(svg('line', {
    x1: margen.izquierda, x2: ancho - margen.derecha, y1: margen.arriba + zona, y2: margen.arriba + zona, class: 'grafico__eje',
  }));
  return grafico;
}
