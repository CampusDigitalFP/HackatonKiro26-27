import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comprobarEmision, construirCertificado } from '../src/logica/certificado.js';
import { formatearImporte, formatearFecha } from '../src/logica/formato.js';

const entidad = {
  denominacion: 'Asociación Ejemplo Solidario (DEMO)',
  nif: 'G12345670',
  domicilio: 'Calle Inventada 1, 28000 Ciudad Ficticia',
  finalidad: 'Apoyo escolar a menores en riesgo de exclusión',
  acogidaLey49: true,
};
const donante = { id: 'd1', tipo: 'fisica', nombre: 'Persona Ficticia Uno', nif: '12345678A', domicilio: 'Calle Falsa 2, 41000 Ciudad Ficticia' };
const donacion = { id: 'x1', donanteId: 'd1', fecha: '2026-11-20', importeCentimos: 125000, formaPago: 'transferencia' };

test('se puede emitir con todos los datos, aunque la letra del NIF no cuadre', () => {
  const r = comprobarEmision({ entidad, donante, donacion });
  assert.deepEqual(r, { puede: true, motivos: [] });
});

test('no se emite si la entidad no está acogida a la Ley 49/2002', () => {
  const r = comprobarEmision({ entidad: { ...entidad, acogidaLey49: false }, donante, donacion });
  assert.equal(r.puede, false);
  assert.match(r.motivos.join(' '), /Ley 49\/2002/);
});

test('no se emite si falta algún dato de la entidad', () => {
  for (const campo of ['denominacion', 'nif', 'domicilio', 'finalidad']) {
    const r = comprobarEmision({ entidad: { ...entidad, [campo]: '' }, donante, donacion });
    assert.equal(r.puede, false, campo);
  }
});

test('no se emite si falta algún dato del donante o el NIF tiene formato inválido', () => {
  for (const campo of ['nombre', 'nif', 'domicilio']) {
    assert.equal(comprobarEmision({ entidad, donante: { ...donante, [campo]: '' }, donacion }).puede, false, campo);
  }
  assert.equal(comprobarEmision({ entidad, donante: { ...donante, nif: '123' }, donacion }).puede, false);
});

test('no se emite con importe 0, negativo o no entero, ni sin entidad, donante o donación', () => {
  for (const importeCentimos of [0, -100, 10.5, undefined]) {
    assert.equal(comprobarEmision({ entidad, donante, donacion: { ...donacion, importeCentimos } }).puede, false, String(importeCentimos));
  }
  assert.equal(comprobarEmision({ entidad: null, donante, donacion }).puede, false);
  assert.equal(comprobarEmision({ entidad, donante: undefined, donacion }).puede, false);
  assert.equal(comprobarEmision({ entidad, donante, donacion: null }).puede, false);
  assert.equal(comprobarEmision().puede, false);
});

test('el certificado contiene todos los elementos obligatorios', () => {
  const c = construirCertificado({ entidad, donante, donacion, numero: '2026-0001', fechaEmision: '2026-12-15' });

  // Número y fecha de emisión
  assert.equal(c.numero, '2026-0001');
  assert.equal(c.fechaEmision, '2026-12-15');
  // Datos y NIF del donante
  assert.deepEqual(c.donante, { nombre: donante.nombre, nif: donante.nif, domicilio: donante.domicilio });
  // Datos y NIF de la entidad
  assert.deepEqual(c.entidad, { denominacion: entidad.denominacion, nif: entidad.nif, domicilio: entidad.domicilio });
  // Mención del artículo 16 de la Ley 49/2002
  assert.equal(
    c.mencionMecenazgo,
    'La entidad Asociación Ejemplo Solidario (DEMO), con NIF G12345670, se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.',
  );
  // Fecha e importe de la donación
  assert.equal(c.fechaDonacion, '2026-11-20');
  assert.equal(formatearFecha(c.fechaDonacion), '20/11/2026');
  assert.equal(c.importeCentimos, 125000);
  assert.equal(formatearImporte(c.importeCentimos), '1.250,00 €');
  // Forma de pago
  assert.equal(c.formaPago, 'Transferencia bancaria');
  // Destino de la donación
  assert.equal(c.destino, entidad.finalidad);
  // Carácter irrevocable
  assert.match(c.textoIrrevocable, /irrevocable/);
  // Espacio para la firma
  assert.ok(c.firma.etiqueta.includes('Firma'));
});

test('el certificado no cambia si luego se edita el donante original', () => {
  const copia = { ...donante };
  const c = construirCertificado({ entidad, donante: copia, donacion, numero: '2026-0001', fechaEmision: '2026-12-15' });
  copia.nombre = 'Otro nombre';
  assert.equal(c.donante.nombre, 'Persona Ficticia Uno');
});
