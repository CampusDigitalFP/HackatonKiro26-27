import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularEstadisticas, etiquetaMes, MAX_MESES } from '../src/logica/estadisticas.js';

const donantes = [
  { id: 'a', nombre: 'Nombre Secreto', nif: '12345678A', domicilio: 'Calle Privada 1' },
  { id: 'b', nombre: 'Nombre Secreto', nif: '12345678a', domicilio: 'Calle Privada 1' }, // mismo NIF, otro registro
  { id: 'c', nombre: 'Otra Persona', nif: 'B12345670', domicilio: 'Calle Privada 2' },
];
const donaciones = [
  { id: '1', donanteId: 'a', fecha: '2026-01-10', importeCentimos: 1000 },
  { id: '2', donanteId: 'b', fecha: '2026-01-20', importeCentimos: 2550 },
  { id: '3', donanteId: 'c', fecha: '2026-03-05', importeCentimos: 5000 },
];

test('totales, número de donaciones y donantes distintos por NIF', () => {
  const e = calcularEstadisticas(donaciones, donantes);
  assert.equal(e.totalCentimos, 8550);
  assert.equal(e.numeroDonaciones, 3);
  assert.equal(e.numeroDonantes, 2);
});

test('evolución por meses con meses intermedios a cero', () => {
  const { porMes } = calcularEstadisticas(donaciones, donantes);
  assert.deepEqual(porMes, [
    { mes: '2026-01', totalCentimos: 3550, numeroDonaciones: 2 },
    { mes: '2026-02', totalCentimos: 0, numeroDonaciones: 0 },
    { mes: '2026-03', totalCentimos: 5000, numeroDonaciones: 1 },
  ]);
});

test('cruza el cambio de año y limita a los últimos 12 meses', () => {
  const muchas = [
    { id: 'x', donanteId: 'a', fecha: '2025-01-15', importeCentimos: 100 },
    { id: 'y', donanteId: 'a', fecha: '2026-03-15', importeCentimos: 200 },
  ];
  const e = calcularEstadisticas(muchas, donantes);
  assert.equal(e.porMes.length, MAX_MESES);
  assert.equal(e.porMes.at(-1).mes, '2026-03');
  assert.equal(e.porMes[0].mes, '2025-04');
  assert.equal(e.totalCentimos, 300);
  const dic = calcularEstadisticas([
    { id: 'p', donanteId: 'a', fecha: '2025-12-31', importeCentimos: 100 },
    { id: 'q', donanteId: 'a', fecha: '2026-01-01', importeCentimos: 100 },
  ], donantes);
  assert.deepEqual(dic.porMes.map((m) => m.mes), ['2025-12', '2026-01']);
});

test('sin donaciones o con datos inválidos no hay meses ni totales', () => {
  assert.deepEqual(calcularEstadisticas(), { totalCentimos: 0, numeroDonaciones: 0, numeroDonantes: 0, porMes: [] });
  const e = calcularEstadisticas([{ donanteId: 'a', fecha: 'mal', importeCentimos: 100 }, { donanteId: 'a', fecha: '2026-01-01', importeCentimos: -5 }, null], donantes);
  assert.equal(e.numeroDonaciones, 0);
});

test('el resultado no contiene nombres, NIF ni domicilios', () => {
  const texto = JSON.stringify(calcularEstadisticas(donaciones, donantes));
  for (const prohibido of ['Nombre Secreto', 'Otra Persona', '12345678', 'B12345670', 'Calle Privada']) {
    assert.ok(!texto.includes(prohibido), prohibido);
  }
});

test('etiqueta de mes en español', () => {
  assert.equal(etiquetaMes('2026-03'), 'marzo de 2026');
  assert.equal(etiquetaMes('2026-12'), 'diciembre de 2026');
  assert.equal(etiquetaMes('2026-13'), '');
  assert.equal(etiquetaMes(undefined), '');
});
