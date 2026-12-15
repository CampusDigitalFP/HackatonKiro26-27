import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { comprobarPagina, prepararDonacion, FORMAS_PAGO_PUBLICAS } from '../src/logica/donacionPublica.js';

const HOY = '2026-12-15';
const entidad = { denominacion: 'Asociación Ejemplo (DEMO)', nif: 'G12345670', domicilio: 'Calle Inventada 1', finalidad: 'Apoyo escolar', acogidaLey49: true };
const datos = {
  tipo: 'fisica', nombre: 'Persona Ficticia', nif: '12345678a', domicilio: 'Calle Falsa 2',
  importe: '25,50', formaPago: 'bizum', consentimiento: true,
};

test('página disponible solo con ficha válida y acogida a la Ley 49/2002', () => {
  assert.equal(comprobarPagina(entidad).disponible, true);
  assert.equal(comprobarPagina(null).disponible, false);
  assert.equal(comprobarPagina({ ...entidad, acogidaLey49: false }).disponible, false);
  assert.equal(comprobarPagina({ ...entidad, nif: '' }).disponible, false);
});

test('donación válida: devuelve donante con consentimiento y donación en céntimos', () => {
  const r = prepararDonacion(datos, HOY);
  assert.deepEqual(r.errores, {});
  assert.equal(r.donante.nif, '12345678A');
  assert.deepEqual(r.donante.consentimiento, { fecha: HOY, version: '1.0' });
  assert.deepEqual(r.donacion, { fecha: HOY, importeCentimos: 2550, formaPago: 'bizum' });
});

test('sin consentimiento no se puede donar', () => {
  for (const consentimiento of [false, undefined, 'true']) {
    const r = prepararDonacion({ ...datos, consentimiento }, HOY);
    assert.ok(r.errores.consentimiento);
    assert.equal(r.donante, null);
  }
});

test('mismas validaciones que el núcleo: NIF, importe y campos obligatorios', () => {
  assert.ok(prepararDonacion({ ...datos, nif: '123' }, HOY).errores.nif);
  assert.ok(prepararDonacion({ ...datos, importe: '0' }, HOY).errores.importe);
  assert.ok(prepararDonacion({ ...datos, importe: '1,234' }, HOY).errores.importe);
  const vacio = prepararDonacion({}, HOY).errores;
  for (const campo of ['tipo', 'nombre', 'nif', 'domicilio', 'importe', 'formaPago', 'consentimiento']) assert.ok(vacio[campo], campo);
  assert.equal(vacio.donanteId, undefined);
  assert.equal(vacio.fecha, undefined);
});

test('letra de control incorrecta es solo aviso y deja donar', () => {
  const r = prepararDonacion({ ...datos, nif: '12345678A' }, HOY);
  assert.deepEqual(r.errores, {});
  assert.ok(r.avisos.nif);
  assert.ok(r.donante);
});

test('solo formas de pago de la lista pública (sin datos de pago)', () => {
  assert.deepEqual(FORMAS_PAGO_PUBLICAS, ['tarjeta', 'bizum', 'transferencia']);
  assert.ok(prepararDonacion({ ...datos, formaPago: 'efectivo' }, HOY).errores.formaPago);
  assert.ok(prepararDonacion({ ...datos, formaPago: 'bitcoin' }, HOY).errores.formaPago);
});

test('la parte pública no lista donantes, donaciones ni certificados', async () => {
  for (const ruta of ['../src/vistas/donar.js', '../src/publico.js', '../donar.html']) {
    const texto = await readFile(new URL(ruta, import.meta.url), 'utf8');
    assert.ok(!/listarDonantes|listarDonaciones|listarCertificados|obtenerDonante\b/.test(texto), ruta);
    assert.ok(!/href="#\/(donantes|donaciones|entidad|panel)/.test(texto), ruta);
  }
});

test('la parte pública no pide datos de tarjeta ni de cuenta', async () => {
  const texto = await readFile(new URL('../src/vistas/donar.js', import.meta.url), 'utf8');
  assert.ok(!/cvv|iban|n[úu]mero de tarjeta|caducidad/i.test(texto.replace(/ningún dato de tarjeta ni de cuenta/, '')));
});
