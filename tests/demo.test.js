import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validarNif } from '../src/validaciones/nif.js';
import { validarEntidad } from '../src/validaciones/entidad.js';
import { validarDonante } from '../src/validaciones/donante.js';
import { validarDonacion } from '../src/validaciones/donacion.js';
import { comprobarEmision } from '../src/logica/certificado.js';
import { simularDeduccion } from '../src/logica/irpf.js';
import { totalesPorEjercicio } from '../src/logica/historial.js';
import { formatearImporte } from '../src/logica/formato.js';
import { normalizarEstado, leerEstado, guardarEstado, CLAVE_ALMACEN } from '../src/datos/almacen.js';

const demo = JSON.parse(await readFile(new URL('../data/demo.json', import.meta.url), 'utf8'));
const HOY = '2026-12-15';

test('demo: NIF con formato válido y letra de control incorrecta', () => {
  for (const { nif } of [demo.entidad, ...demo.donantes]) {
    const r = validarNif(nif);
    assert.equal(r.formatoValido, true, nif);
    assert.equal(r.letraCorrecta, false, nif);
  }
});

test('demo: datos coherentes y certificables', () => {
  assert.deepEqual(validarEntidad(demo.entidad).errores, {});
  assert.equal(demo.entidad.acogidaLey49, true);
  for (const donante of demo.donantes) {
    assert.deepEqual(validarDonante(donante).errores, {}, donante.id);
    assert.match(donante.nombre, /DEMO/);
  }
  for (const donacion of demo.donaciones) {
    const donante = demo.donantes.find((d) => d.id === donacion.donanteId);
    assert.ok(donante, donacion.id);
    assert.ok(donacion.fecha <= HOY, donacion.id);
    assert.deepEqual(validarDonacion({ ...donacion, importe: donacion.importeCentimos / 100 }, HOY).errores, {});
    assert.equal(comprobarEmision({ entidad: demo.entidad, donante, donacion }).puede, true, donacion.id);
  }
});

test('demo: Persona Ficticia Uno suma 200 € (2024), 300 € (2025) y 400 € (2026) y su simulación de 2026 da 267,50 €', () => {
  const donaciones = demo.donaciones.filter((d) => d.donanteId === 'demo-donante-1');
  const totales = totalesPorEjercicio(donaciones);
  assert.deepEqual(totales, { 2024: 20000, 2025: 30000, 2026: 40000 });
  const r = simularDeduccion({ tipo: 'fisica', ejercicio: 2026, importesPorEjercicio: totales });
  assert.equal(r.recurrente, true);
  assert.deepEqual(r.tramos.map((t) => [t.baseCentimos, t.porcentaje, t.deduccionCentimos]), [[25000, 80, 20000], [15000, 45, 6750]]);
  assert.equal(r.deduccionCentimos, 26750);
  assert.equal(formatearImporte(r.deduccionCentimos), '267,50 €');
});

test('almacén: estado corrupto o con forma inesperada se trata como vacío', () => {
  const crear = (valor) => ({ getItem: () => valor, setItem() {} });
  assert.equal(leerEstado(crear('{no es json')).corrupto, true);
  assert.equal(leerEstado(crear('[]')).corrupto, true);
  assert.equal(leerEstado(crear('{"donantes":"x"}')).corrupto, true);
  assert.equal(leerEstado(crear(null)).corrupto, false);
  assert.equal(normalizarEstado(demo)?.donantes.length, 5);
});

test('almacén: guardar y leer, y error si el almacenamiento falla', () => {
  const memoria = new Map();
  const storage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v) };
  assert.equal(guardarEstado(demo, storage).ok, true);
  assert.ok(memoria.has(CLAVE_ALMACEN));
  assert.equal(leerEstado(storage).estado.donaciones.length, 8);
  const lleno = { setItem() { throw new Error('cuota'); } };
  assert.equal(guardarEstado(demo, lleno).ok, false);
});
