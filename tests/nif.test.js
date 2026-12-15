import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarNif, validarNif, evaluarNif } from '../src/validaciones/nif.js';

test('normaliza mayúsculas, espacios y guiones', () => {
  assert.equal(normalizarNif(' 12.345.678-z '), '12345678Z');
});

test('DNI con letra correcta', () => {
  const r = validarNif('12345678Z');
  assert.deepEqual([r.formatoValido, r.tipo, r.letraCorrecta], [true, 'dni', true]);
});

test('DNI con letra incorrecta: formato válido pero letra no cuadra', () => {
  const r = validarNif('12345678A');
  assert.deepEqual([r.formatoValido, r.tipo, r.letraCorrecta], [true, 'dni', false]);
});

test('NIE con letra correcta e incorrecta', () => {
  assert.equal(validarNif('X1234567L').letraCorrecta, true);
  assert.equal(validarNif('x1234567l').tipo, 'nie');
  assert.equal(validarNif('X1234567A').letraCorrecta, false);
  assert.equal(validarNif('X1234567A').formatoValido, true);
});

test('CIF con control correcto e incorrecto', () => {
  // CIF sintético (no corresponde a ninguna entidad): el control correcto es 4 (tipo A: número).
  assert.equal(validarNif('A12345674').letraCorrecta, true);
  const mal = validarNif('A12345675');
  assert.deepEqual([mal.formatoValido, mal.tipo, mal.letraCorrecta], [true, 'cif', false]);
  // Tipo Q (sintético): el control debe ser letra.
  assert.equal(validarNif('Q1234567D').letraCorrecta, true);
  assert.equal(validarNif('Q1234567').formatoValido, false);
});

test('formatos inválidos', () => {
  for (const texto of ['', '1234', '1234567Z', '123456789', 'ABCDEFGHI', 'X123456Z', '12345678ZZ', 'I12345678', null, undefined]) {
    assert.equal(validarNif(texto).formatoValido, false, `debería ser inválido: ${texto}`);
  }
});

test('evaluarNif: error si el formato es inválido', () => {
  assert.ok(evaluarNif('abc').error);
  assert.ok(evaluarNif('').error);
});

test('evaluarNif: solo aviso (sin error) si la letra no cuadra', () => {
  const r = evaluarNif('12345678A');
  assert.equal(r.error, undefined);
  assert.ok(r.aviso);
});

test('evaluarNif: sin error ni aviso si es correcto', () => {
  assert.deepEqual(evaluarNif('12345678Z'), {});
});
