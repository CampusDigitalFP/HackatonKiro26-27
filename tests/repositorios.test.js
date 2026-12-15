import { test } from 'node:test';
import assert from 'node:assert/strict';

// localStorage simulado en memoria (la capa de datos lo busca en globalThis).
const memoria = new Map();
globalThis.localStorage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, String(v)) };

const repos = await import('../src/datos/repositorios.js');
const { cobrosPendientes, donacionesDePeriodica } = await import('../src/logica/periodicas.js');

test('periódicas: crear, generar cobros sin duplicar y cancelar', () => {
  memoria.clear();
  const { donante } = repos.guardarDonante({ tipo: 'fisica', nombre: 'Persona Ficticia', nif: '12345678A', domicilio: 'Calle Falsa 1' });
  const { periodica } = repos.guardarPeriodica({ donanteId: donante.id, importeCentimos: 1000, formaPago: 'tarjeta', frecuencia: 'mensual', fechaInicio: '2026-10-15' });
  assert.equal(periodica.activa, true);

  const hoy = '2026-12-15';
  const nuevas = donacionesDePeriodica(periodica, cobrosPendientes(periodica, repos.listarDonaciones(), hoy));
  assert.equal(repos.guardarDonaciones(nuevas).ok, true);
  assert.equal(repos.listarDonaciones().length, 3);
  assert.ok(repos.listarDonaciones().every((d) => d.id && d.periodicaId === periodica.id));

  // Segunda ejecución: no hay nada pendiente
  assert.deepEqual(cobrosPendientes(periodica, repos.listarDonaciones(), hoy), []);

  assert.equal(repos.cancelarPeriodica(periodica.id).ok, true);
  assert.equal(repos.listarPeriodicas()[0].activa, false);
  assert.deepEqual(cobrosPendientes(repos.listarPeriodicas()[0], repos.listarDonaciones(), '2027-12-15'), []);
});

test('certificados anuales: se guardan y se recuperan por persona y ejercicio', () => {
  memoria.clear();
  const r = repos.guardarCertificadoAnual({ clave: '12345678A', ejercicio: 2026, numero: '2026-0001', fechaEmision: '2026-12-15', datos: {} });
  assert.equal(r.ok, true);
  assert.equal(repos.obtenerCertificadoAnual('12345678A', '2026').numero, '2026-0001');
  assert.equal(repos.obtenerCertificadoAnual('12345678A', 2025), null);
  assert.equal(repos.obtenerCertificadoAnual('otro', 2026), null);
});

test('reemplazarTodo (demo) vacía certificados y periódicas', () => {
  memoria.clear();
  repos.guardarPeriodica({ donanteId: 'x', importeCentimos: 1, formaPago: 'bizum', frecuencia: 'anual', fechaInicio: '2026-01-01' });
  repos.guardarCertificadoAnual({ clave: 'a', ejercicio: 2026, numero: '2026-0001' });
  assert.equal(repos.reemplazarTodo({ entidad: null, donantes: [], donaciones: [] }).ok, true);
  assert.deepEqual([repos.listarPeriodicas(), repos.listarCertificadosAnuales()], [[], []]);
});
