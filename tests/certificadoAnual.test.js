import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comprobarEmisionAnual, construirCertificadoAnual, donacionesPosteriores } from '../src/logica/certificadoAnual.js';
import {
  claveDonante, registrosDeDonante, donacionesDeDonante, donacionesDelEjercicio, totalesPorEjercicio, resumenAnual,
} from '../src/logica/historial.js';
import { siguienteNumero } from '../src/logica/numeracion.js';
import { normalizarEstado, estadoVacio } from '../src/datos/almacen.js';

const HOY = '2026-12-15';
const entidad = { denominacion: 'Asociación Ejemplo Solidario (DEMO)', nif: 'G12345670', domicilio: 'Calle Inventada 1', finalidad: 'Apoyo escolar', acogidaLey49: true };
const d1 = { id: 'd1', tipo: 'fisica', nombre: 'Persona Ficticia Uno', nif: '12345678A', domicilio: 'Calle Falsa 2' };
const d1bis = { ...d1, id: 'd1b', nif: '12345678-a' }; // mismo NIF, otro registro
const d2 = { id: 'd2', tipo: 'fisica', nombre: 'Persona Ficticia Dos', nif: '23456789A', domicilio: 'Calle Falsa 3' };
const donantes = [d1, d1bis, d2];
const donaciones = [
  { id: 'a', donanteId: 'd1', fecha: '2026-03-15', importeCentimos: 5000, formaPago: 'transferencia' },
  { id: 'b', donanteId: 'd1b', fecha: '2026-09-10', importeCentimos: 12550, formaPago: 'tarjeta' },
  { id: 'c', donanteId: 'd1', fecha: '2025-05-01', importeCentimos: 3000, formaPago: 'bizum' },
  { id: 'd', donanteId: 'd2', fecha: '2026-05-02', importeCentimos: 2000, formaPago: 'bizum' },
];

test('agrupa por NIF normalizado aunque haya varios registros del donante', () => {
  assert.equal(claveDonante(d1), claveDonante(d1bis));
  assert.notEqual(claveDonante(d1), claveDonante(d2));
  assert.equal(registrosDeDonante(d1, donantes).length, 2);
  const suyas = donacionesDeDonante(d1, donantes, donaciones);
  assert.deepEqual(suyas.map((d) => d.id), ['b', 'a', 'c']);
  assert.deepEqual(totalesPorEjercicio(suyas), { 2025: 3000, 2026: 17550 });
});

test('donaciones del ejercicio: solo ese año y en orden cronológico', () => {
  const suyas = donacionesDeDonante(d1, donantes, donaciones);
  assert.deepEqual(donacionesDelEjercicio(suyas, 2026).map((d) => d.id), ['a', 'b']);
  assert.deepEqual(donacionesDelEjercicio(suyas, 2024), []);
});

test('resumen anual: una fila por persona y ejercicio', () => {
  const filas = resumenAnual(donantes, donaciones);
  assert.equal(filas.length, 3);
  const f = filas.find((x) => x.ejercicio === 2026 && x.clave === claveDonante(d1));
  assert.equal(f.numeroDonaciones, 2);
  assert.equal(f.totalCentimos, 17550);
  assert.equal(f.donanteId, 'd1b'); // el registro más reciente
});

test('se puede emitir el anual y contiene todos los elementos', () => {
  const suyas = donacionesDeDonante(d1, donantes, donaciones);
  assert.deepEqual(comprobarEmisionAnual({ entidad, donante: d1, donaciones: suyas, ejercicio: 2026, hoy: HOY }), { puede: true, motivos: [] });
  const c = construirCertificadoAnual({ entidad, donante: d1, donaciones: suyas, ejercicio: 2026, numero: '2026-0001', fechaEmision: HOY });
  assert.equal(c.numero, '2026-0001');
  assert.equal(c.fechaEmision, HOY);
  assert.equal(c.ejercicio, 2026);
  assert.deepEqual(c.donante, { nombre: d1.nombre, nif: d1.nif, domicilio: d1.domicilio });
  assert.deepEqual(c.entidad, { denominacion: entidad.denominacion, nif: entidad.nif, domicilio: entidad.domicilio });
  assert.equal(
    c.mencionMecenazgo,
    'La entidad Asociación Ejemplo Solidario (DEMO), con NIF G12345670, se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.',
  );
  assert.deepEqual(c.donaciones, [
    { fecha: '2026-03-15', importeCentimos: 5000, formaPago: 'Transferencia bancaria' },
    { fecha: '2026-09-10', importeCentimos: 12550, formaPago: 'Tarjeta' },
  ]);
  assert.equal(c.totalCentimos, 17550);
  assert.equal(c.destino, entidad.finalidad);
  assert.match(c.textoIrrevocable, /irrevocable/);
  assert.ok(c.firma.etiqueta.includes('Firma'));
});

test('no se emite sin donaciones, con ejercicio futuro o con datos incompletos', () => {
  const suyas = donacionesDeDonante(d1, donantes, donaciones);
  const base = { entidad, donante: d1, donaciones: suyas, hoy: HOY };
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 2024 }).puede, false);
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 2027 }).puede, false);
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 'abc' }).puede, false);
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 2026, entidad: { ...entidad, acogidaLey49: false } }).puede, false);
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 2026, donante: { ...d1, domicilio: '' } }).puede, false);
  assert.equal(comprobarEmisionAnual({ ...base, ejercicio: 2026, entidad: null }).puede, false);
  assert.equal(comprobarEmisionAnual().puede, false);
});

test('un importe no válido en el ejercicio impide emitir (se ignora en el resumen)', () => {
  const mala = [{ id: 'z', donanteId: 'd1', fecha: '2026-01-01', importeCentimos: 100, formaPago: 'cheque' }];
  assert.equal(comprobarEmisionAnual({ entidad, donante: d1, donaciones: mala, ejercicio: 2026, hoy: HOY }).puede, false);
  assert.deepEqual(totalesPorEjercicio([{ fecha: '2026-01-01', importeCentimos: -5 }, { fecha: 'mal', importeCentimos: 5 }]), {});
});

test('el aviso de NIF no impide emitir el anual', () => {
  const suyas = donacionesDeDonante(d1, donantes, donaciones); // NIF con letra incorrecta
  assert.equal(comprobarEmisionAnual({ entidad, donante: d1, donaciones: suyas, ejercicio: 2026, hoy: HOY }).puede, true);
});

test('numeración propia del anual y detección de donaciones posteriores', () => {
  assert.equal(siguienteNumero([], 2026), '2026-0001');
  assert.equal(siguienteNumero([{ numero: '2026-0001' }], 2026), '2026-0002');
  const suyas = donacionesDeDonante(d1, donantes, donaciones);
  const emitido = { ejercicio: 2026, datos: { donaciones: donacionesDelEjercicio(suyas, 2026) } };
  assert.equal(donacionesPosteriores(emitido, suyas), false);
  const nueva = [...suyas, { id: 'n', donanteId: 'd1', fecha: '2026-12-01', importeCentimos: 100, formaPago: 'bizum' }];
  assert.equal(donacionesPosteriores(emitido, nueva), true);
});

test('el certificado anual no cambia si luego se edita el donante original', () => {
  const copia = { ...d1 };
  const c = construirCertificadoAnual({ entidad, donante: copia, donaciones: donaciones.filter((d) => d.donanteId === 'd1'), ejercicio: 2026, numero: '2026-0001', fechaEmision: HOY });
  copia.nombre = 'Otro nombre';
  assert.equal(c.donante.nombre, 'Persona Ficticia Uno');
});

test('almacén: las colecciones nuevas son opcionales en datos antiguos y se conservan', () => {
  const antiguo = normalizarEstado({ entidad: null, donantes: [], donaciones: [], certificados: [] });
  assert.deepEqual(antiguo, estadoVacio());
  assert.equal(normalizarEstado({ certificadosAnuales: 'x' }), null);
  assert.equal(normalizarEstado({ certificadosAnuales: [{ id: '1' }] }).certificadosAnuales.length, 1);
});
