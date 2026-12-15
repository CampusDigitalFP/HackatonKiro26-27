import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarEntidad, LOGO_DEMO } from '../src/validaciones/entidad.js';

const entidad = { denominacion: 'Asociación Ejemplo (DEMO)', nif: 'G12345678', domicilio: 'Calle Falsa 1, Madrid', finalidad: 'Ayuda social' };

test('entidad: campos obligatorios', () => {
  const { errores } = validarEntidad({});
  for (const campo of ['denominacion', 'nif', 'domicilio', 'finalidad']) assert.ok(errores[campo], campo);
});

test('entidad: NIF con control incorrecto solo da aviso', () => {
  const r = validarEntidad({ ...entidad, nif: '12345678A' });
  assert.deepEqual(r.errores, {});
  assert.ok(r.avisos.nif);
});

test('entidad: NIF con formato inválido es error', () => {
  assert.ok(validarEntidad({ ...entidad, nif: 'xx' }).errores.nif);
});

test('entidad: misión, contacto y logo son opcionales, y los datos antiguos siguen siendo válidos', () => {
  assert.deepEqual(validarEntidad(entidad).errores, {});
  const ampliada = { ...entidad, mision: 'Ayudar', contacto: 'info@ejemplo.invalid', logo: LOGO_DEMO };
  assert.deepEqual(validarEntidad(ampliada).errores, {});
});

test('entidad: límites de misión y contacto, y solo se admite el logo de demostración', () => {
  assert.ok(validarEntidad({ ...entidad, mision: 'a'.repeat(501) }).errores.mision);
  assert.ok(validarEntidad({ ...entidad, contacto: 'a'.repeat(201) }).errores.contacto);
  for (const logo of ['https://sitio-externo.invalid/logo.svg', '../secreto.svg', 'javascript:alert(1)']) {
    assert.ok(validarEntidad({ ...entidad, logo }).errores.logo, logo);
  }
});

test('entidad: longitud máxima', () => {
  assert.ok(validarEntidad({ ...entidad, denominacion: 'a'.repeat(201) }).errores.denominacion);
});
