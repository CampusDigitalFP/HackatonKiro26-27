import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarDonacion } from '../src/validaciones/donacion.js';

const HOY = '2026-12-15';
const valida = { donanteId: 'd1', fecha: '2026-12-01', importe: '50,00', formaPago: 'transferencia' };

test('donación válida', () => {
  const r = validarDonacion(valida, HOY);
  assert.deepEqual(r.errores, {});
  assert.equal(r.importeCentimos, 5000);
});

test('importe 0, negativo, vacío o con texto es error', () => {
  for (const importe of ['0', '0,00', '-5', '', 'abc']) {
    const r = validarDonacion({ ...valida, importe }, HOY);
    assert.ok(r.errores.importe, `debería fallar: "${importe}"`);
    assert.equal(r.importeCentimos, null);
  }
});

test('importe con más de 2 decimales es error', () => {
  assert.ok(validarDonacion({ ...valida, importe: '10,123' }, HOY).errores.importe);
});

test('importe con coma o punto', () => {
  assert.equal(validarDonacion({ ...valida, importe: '12,5' }, HOY).importeCentimos, 1250);
  assert.equal(validarDonacion({ ...valida, importe: '12.5' }, HOY).importeCentimos, 1250);
  assert.equal(validarDonacion({ ...valida, importe: '0,01' }, HOY).importeCentimos, 1);
});

test('fecha futura es error; hoy y pasado son válidos', () => {
  assert.ok(validarDonacion({ ...valida, fecha: '2026-12-16' }, HOY).errores.fecha);
  assert.equal(validarDonacion({ ...valida, fecha: HOY }, HOY).errores.fecha, undefined);
  assert.equal(validarDonacion({ ...valida, fecha: '2020-02-29' }, HOY).errores.fecha, undefined);
});

test('fecha inexistente o con formato incorrecto es error', () => {
  for (const fecha of ['', '2026-02-30', '15/12/2026', '2026-13-01']) {
    assert.ok(validarDonacion({ ...valida, fecha }, HOY).errores.fecha, `debería fallar: "${fecha}"`);
  }
});

test('donante y forma de pago obligatorios y de lista cerrada', () => {
  assert.ok(validarDonacion({ ...valida, donanteId: '' }, HOY).errores.donanteId);
  assert.ok(validarDonacion({ ...valida, formaPago: 'bitcoin' }, HOY).errores.formaPago);
  assert.ok(validarDonacion({ ...valida, formaPago: 'toString' }, HOY).errores.formaPago);
});
