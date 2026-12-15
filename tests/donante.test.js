import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarDonante } from '../src/validaciones/donante.js';

const donante = { tipo: 'fisica', nombre: 'Persona Ficticia Uno', nif: '12345678A', domicilio: 'Calle Inventada 2, Sevilla' };

test('donante: persona física y jurídica válidas, con aviso de NIF', () => {
  const fisica = validarDonante(donante);
  assert.deepEqual(fisica.errores, {});
  assert.ok(fisica.avisos.nif);
  assert.deepEqual(validarDonante({ ...donante, tipo: 'juridica', nombre: 'Empresa Ficticia SL (DEMO)', nif: 'B12345674' }).errores, {});
});

test('donante: campos obligatorios y tipo', () => {
  const { errores } = validarDonante({});
  for (const campo of ['tipo', 'nombre', 'nif', 'domicilio']) assert.ok(errores[campo], campo);
});

test('donante: tipo fuera de la lista es error', () => {
  assert.ok(validarDonante({ ...donante, tipo: 'otro' }).errores.tipo);
});

test('donante: NIF con formato inválido es error y no solo aviso', () => {
  const r = validarDonante({ ...donante, nif: '123' });
  assert.ok(r.errores.nif);
  assert.equal(r.avisos.nif, undefined);
});

test('donante: NIF con minúsculas, espacios y guiones se acepta', () => {
  assert.deepEqual(validarDonante({ ...donante, nif: '1234-5678 z' }).errores, {});
});

test('donante: longitud máxima de nombre y domicilio', () => {
  assert.ok(validarDonante({ ...donante, nombre: 'a'.repeat(201) }).errores.nombre);
  assert.ok(validarDonante({ ...donante, domicilio: 'a'.repeat(201) }).errores.domicilio);
});
