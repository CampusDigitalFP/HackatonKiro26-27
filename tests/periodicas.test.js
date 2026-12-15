import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fechasDeCobro, cobrosPendientes, donacionesDePeriodica, MAX_COBROS } from '../src/logica/periodicas.js';
import { validarPeriodica } from '../src/validaciones/periodica.js';

const HOY = '2026-12-15';

test('mensual: del inicio a hoy, ambos incluidos, y ninguna fecha futura', () => {
  assert.deepEqual(fechasDeCobro('2026-10-15', 'mensual', HOY), ['2026-10-15', '2026-11-15', '2026-12-15']);
  assert.deepEqual(fechasDeCobro('2026-10-16', 'mensual', HOY), ['2026-10-16', '2026-11-16']);
  assert.deepEqual(fechasDeCobro('2026-12-16', 'mensual', HOY), []);
});

test('mensual: el día 31 usa el último día de los meses cortos y vuelve al 31', () => {
  assert.deepEqual(fechasDeCobro('2026-01-31', 'mensual', '2026-04-30'), ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30']);
  assert.deepEqual(fechasDeCobro('2024-01-31', 'mensual', '2024-03-31'), ['2024-01-31', '2024-02-29', '2024-03-31']);
});

test('mensual: cruza el cambio de año', () => {
  assert.deepEqual(fechasDeCobro('2025-11-10', 'mensual', '2026-02-10'), ['2025-11-10', '2025-12-10', '2026-01-10', '2026-02-10']);
});

test('anual: una fecha por año y 29 de febrero en años no bisiestos', () => {
  assert.deepEqual(fechasDeCobro('2024-03-10', 'anual', HOY), ['2024-03-10', '2025-03-10', '2026-03-10']);
  assert.deepEqual(fechasDeCobro('2024-02-29', 'anual', '2026-12-31'), ['2024-02-29', '2025-02-28', '2026-02-28']);
});

test('datos inválidos no generan fechas', () => {
  assert.deepEqual(fechasDeCobro('mal', 'mensual', HOY), []);
  assert.deepEqual(fechasDeCobro('2026-01-01', 'semanal', HOY), []);
  assert.deepEqual(fechasDeCobro(undefined, undefined, HOY), []);
});

test('pendientes: no duplica cobros ya generados ni genera si está cancelada', () => {
  const p = { id: 'p1', donanteId: 'd1', importeCentimos: 1000, formaPago: 'tarjeta', frecuencia: 'mensual', fechaInicio: '2026-10-15', activa: true };
  assert.equal(cobrosPendientes(p, [], HOY).length, 3);
  const hechas = [{ periodicaId: 'p1', fecha: '2026-10-15' }, { periodicaId: 'otra', fecha: '2026-11-15' }];
  assert.deepEqual(cobrosPendientes(p, hechas, HOY), ['2026-11-15', '2026-12-15']);
  assert.deepEqual(cobrosPendientes({ ...p, activa: false }, [], HOY), []);
  assert.deepEqual(cobrosPendientes(null, [], HOY), []);
});

test('pendientes: máximo de 120 por ejecución, las más antiguas primero', () => {
  const p = { id: 'p1', frecuencia: 'mensual', fechaInicio: '2005-01-01', activa: true };
  const pendientes = cobrosPendientes(p, [], HOY);
  assert.equal(pendientes.length, MAX_COBROS);
  assert.equal(pendientes[0], '2005-01-01');
});

test('las donaciones generadas llevan el id de la periódica', () => {
  const p = { id: 'p1', donanteId: 'd1', importeCentimos: 1000, formaPago: 'bizum' };
  assert.deepEqual(donacionesDePeriodica(p, ['2026-11-15']), [
    { donanteId: 'd1', fecha: '2026-11-15', importeCentimos: 1000, formaPago: 'bizum', periodicaId: 'p1' },
  ]);
});

test('validar periódica: válida', () => {
  const r = validarPeriodica({ donanteId: 'd1', importe: '10,50', formaPago: 'domiciliacion', frecuencia: 'anual', fechaInicio: '2026-01-01' }, HOY);
  assert.deepEqual(r.errores, {});
  assert.equal(r.importeCentimos, 1050);
});

test('validar periódica: errores de importe, frecuencia, forma de pago y fecha de inicio', () => {
  const base = { donanteId: 'd1', importe: '10', formaPago: 'bizum', frecuencia: 'mensual', fechaInicio: '2026-01-01' };
  assert.ok(validarPeriodica({ ...base, importe: '0' }, HOY).errores.importe);
  assert.ok(validarPeriodica({ ...base, importe: '1,234' }, HOY).errores.importe);
  assert.ok(validarPeriodica({ ...base, frecuencia: 'semanal' }, HOY).errores.frecuencia);
  assert.ok(validarPeriodica({ ...base, formaPago: '' }, HOY).errores.formaPago);
  assert.ok(validarPeriodica({ ...base, fechaInicio: '2026-12-16' }, HOY).errores.fechaInicio);
  assert.ok(validarPeriodica({ ...base, fechaInicio: '' }, HOY).errores.fechaInicio);
  assert.ok(validarPeriodica({ ...base, donanteId: '' }, HOY).errores.donanteId);
  assert.equal(validarPeriodica({ ...base, fechaInicio: '' }, HOY).errores.fecha, undefined);
});
