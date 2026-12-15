import { test } from 'node:test';
import assert from 'node:assert/strict';
import { siguienteNumero } from '../src/logica/numeracion.js';
import { registrarConsentimiento, VERSION_POLITICA } from '../src/logica/consentimiento.js';

test('primer número del año', () => {
  assert.equal(siguienteNumero([], 2026), '2026-0001');
  assert.equal(siguienteNumero(undefined, 2026), '2026-0001');
});

test('correlativo dentro del año y reinicio al cambiar de año', () => {
  const emitidos = [{ numero: '2026-0001' }, { numero: '2026-0007' }, { numero: '2025-0099' }];
  assert.equal(siguienteNumero(emitidos, 2026), '2026-0008');
  assert.equal(siguienteNumero(emitidos, 2027), '2027-0001');
});

test('registro de consentimiento con fecha y versión', () => {
  assert.deepEqual(registrarConsentimiento('2026-12-15'), { fecha: '2026-12-15', version: VERSION_POLITICA });
});
