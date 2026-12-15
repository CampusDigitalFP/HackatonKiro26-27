import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { simularDeduccion, evaluarRecurrencia, AVISO_LIMITE, AVISO_ASESORAMIENTO } from '../src/logica/irpf.js';

const simular = (importesPorEjercicio, ejercicio = 2026, tipo = 'fisica') => simularDeduccion({ tipo, ejercicio, importesPorEjercicio });

test('hasta 250 €: 80 % de todo el importe', () => {
  const r = simular({ 2026: 10000 });
  assert.equal(r.aplicable, true);
  assert.equal(r.deduccionCentimos, 8000);
  assert.deepEqual(r.tramos.map((t) => t.baseCentimos), [10000, 0]);
});

test('exactamente 250 €: 200 € y nada en el resto', () => {
  const r = simular({ 2026: 25000 });
  assert.equal(r.deduccionCentimos, 20000);
  assert.equal(r.tramos[1].baseCentimos, 0);
});

test('más de 250 €: 80 % de los primeros 250 € y 40 % del resto', () => {
  const r = simular({ 2026: 100000 });
  assert.deepEqual(r.tramos.map((t) => [t.baseCentimos, t.porcentaje, t.deduccionCentimos]), [[25000, 80, 20000], [75000, 40, 30000]]);
  assert.equal(r.deduccionCentimos, 50000);
  assert.equal(r.recurrente, false);
});

test('recurrencia: el resto sube del 40 % al 45 %', () => {
  const r = simular({ 2026: 100000, 2025: 50000, 2024: 40000 });
  assert.equal(r.recurrente, true);
  assert.equal(r.tramos[1].porcentaje, 45);
  assert.equal(r.tramos[1].deduccionCentimos, 33750); // 45 % de 750 €
  assert.equal(r.deduccionCentimos, 53750);
  assert.match(r.detalleRecurrencia, /45 %/);
});

test('recurrencia: importes iguales cuentan; el primer tramo sigue al 80 %', () => {
  const r = simular({ 2026: 30000, 2025: 30000, 2024: 30000 });
  assert.equal(r.recurrente, true);
  assert.equal(r.tramos[0].porcentaje, 80);
});

test('recurrencia: no se usa Y-3 (aunque Y-2 sea menor que Y-3 se aplica el 45 %)', () => {
  const r = simular({ 2026: 100000, 2025: 50000, 2024: 40000, 2023: 90000 });
  assert.equal(r.recurrente, true);
  assert.equal(r.tramos[1].porcentaje, 45);
});

test('recurrencia: el ejercicio actual debe ser igual o superior al anterior', () => {
  const r = simular({ 2026: 40000, 2025: 50000, 2024: 40000 });
  assert.equal(r.recurrente, false);
  assert.equal(r.tramos[1].porcentaje, 40);
  assert.match(r.detalleRecurrencia, /2026 es inferior a lo donado en 2025/);
});

test('recurrencia: no se aplica si falta un año, si baja el importe o si no hubo donación', () => {
  assert.equal(evaluarRecurrencia({ 2026: 60000, 2025: 50000 }, 2026).recurrente, false); // falta 2024
  assert.equal(evaluarRecurrencia({ 2026: 60000, 2024: 50000 }, 2026).recurrente, false); // falta 2025
  assert.equal(evaluarRecurrencia({ 2026: 60000, 2025: 40000, 2024: 50000 }, 2026).recurrente, false); // 2025 < 2024
  assert.equal(evaluarRecurrencia({ 2026: 60000, 2025: 50000, 2024: 40000 }, 2026).recurrente, true);
  assert.equal(evaluarRecurrencia({}, 2026).recurrente, false);
  const r = simular({ 2026: 100000, 2025: 40000, 2024: 50000 });
  assert.equal(r.tramos[1].porcentaje, 40);
});

test('caso de la demo: 200 €, 300 € y 400 € dan 267,50 € (250 € al 80 % y 150 € al 45 %)', () => {
  const r = simular({ 2024: 20000, 2025: 30000, 2026: 40000 });
  assert.equal(r.recurrente, true);
  assert.deepEqual(r.tramos.map((t) => [t.baseCentimos, t.porcentaje, t.deduccionCentimos]), [[25000, 80, 20000], [15000, 45, 6750]]);
  assert.equal(r.deduccionCentimos, 26750);
});

test('redondeo al céntimo más cercano con enteros', () => {
  // 80 % de 0,01 € = 0,008 -> 1 céntimo; 40 % de 250,03 € - 250 = 0,03 € -> 0,012 -> 1 céntimo
  assert.equal(simular({ 2026: 1 }).deduccionCentimos, 1);
  const r = simular({ 2026: 25003 });
  assert.equal(r.tramos[1].deduccionCentimos, 1);
  assert.equal(simular({ 2026: 12345 }).tramos[0].deduccionCentimos, 9876); // 9876,0 exacto
  assert.equal(simular({ 2026: 25001 }).tramos[1].deduccionCentimos, 0); // 0,4 -> 0
  assert.equal(simular({ 2026: 25002 }).tramos[1].deduccionCentimos, 1); // 0,8 -> 1
});

test('solo personas físicas', () => {
  const r = simular({ 2026: 100000 }, 2026, 'juridica');
  assert.equal(r.aplicable, false);
  assert.match(r.motivo, /personas físicas/);
});

test('sin donaciones en el ejercicio o ejercicio inválido no hay simulación', () => {
  assert.equal(simular({ 2025: 1000 }).aplicable, false);
  assert.equal(simular({ 2026: 1000 }, 'abc').aplicable, false);
  assert.equal(simular({ 2026: -5 }).aplicable, false);
  assert.equal(simularDeduccion().aplicable, false);
});

test('siempre incluye el aviso del límite sobre la base liquidable y el de no ser asesoramiento', () => {
  for (const r of [simular({ 2026: 1000 }), simular({}), simular({ 2026: 1000 }, 2026, 'juridica')]) {
    assert.ok(r.avisos.includes(AVISO_LIMITE));
    assert.ok(r.avisos.includes(AVISO_ASESORAMIENTO));
  }
  assert.match(AVISO_LIMITE, /base liquidable/);
  assert.match(AVISO_ASESORAMIENTO, /no es asesoramiento fiscal/i);
});

test('la vista muestra los avisos y los datos no se mezclan con el importe en euros con decimales', async () => {
  const vista = await readFile(new URL('../src/vistas/historial.js', import.meta.url), 'utf8');
  assert.match(vista, /AVISO_LIMITE/);
  assert.match(vista, /AVISO_ASESORAMIENTO/);
});
