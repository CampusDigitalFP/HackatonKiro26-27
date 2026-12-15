import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  filasModelo182, generarCsv182, escaparCeldaCsv, centimosAEuros, AVISO_182, CABECERA_CSV,
} from '../src/logica/modelo182.js';

const entidad = { denominacion: 'Asociación Ejemplo (DEMO)', nif: 'g-12345670', domicilio: 'Calle 1', finalidad: 'Ayuda', acogidaLey49: true };
const donantes = [
  { id: 'a', tipo: 'fisica', nombre: 'Persona Ficticia Uno', nif: '12345678A', domicilio: 'Calle Falsa 2' },
  { id: 'a2', tipo: 'fisica', nombre: 'Persona Ficticia Uno', nif: '12345678a', domicilio: 'Calle Falsa 2' },
  { id: 'b', tipo: 'juridica', nombre: 'Empresa; "Ficticia" SL', nif: 'B12345670', domicilio: 'Polígono 4' },
  { id: 'c', tipo: 'fisica', nombre: '=HYPERLINK("http://x.invalid")', nif: 'X1234567A', domicilio: '+cmd' },
];
const donaciones = [
  { id: '1', donanteId: 'a', fecha: '2026-03-15', importeCentimos: 5000 },
  { id: '2', donanteId: 'a2', fecha: '2026-09-10', importeCentimos: 12550 },
  { id: '3', donanteId: 'a', fecha: '2025-05-01', importeCentimos: 3000 },
  { id: '4', donanteId: 'a', fecha: '2024-05-01', importeCentimos: 3000 },
  { id: '5', donanteId: 'a', fecha: '2023-05-01', importeCentimos: 3000 },
  { id: '6', donanteId: 'b', fecha: '2026-10-05', importeCentimos: 125000 },
  { id: '7', donanteId: 'c', fecha: '2025-10-05', importeCentimos: 100 },
  { id: '8', donanteId: 'zzz', fecha: '2026-10-05', importeCentimos: 100 }, // donante inexistente
];

test('una fila por persona (NIF normalizado) con importes y número de donaciones del ejercicio', () => {
  const filas = filasModelo182({ donantes, donaciones, ejercicio: 2026 });
  assert.equal(filas.length, 2);
  const a = filas.find((f) => f.nif === '12345678A');
  assert.equal(a.importeCentimos, 17550);
  assert.equal(a.numeroDonaciones, 2);
  assert.equal(a.naturaleza, 'F');
  assert.equal(filas.find((f) => f.nif === 'B12345670').naturaleza, 'J');
  assert.equal(filasModelo182({ donantes, donaciones, ejercicio: 2020 }).length, 0);
});

test('recurrencia por persona según la regla del simulador', () => {
  const filas = filasModelo182({ donantes, donaciones, ejercicio: 2026 });
  assert.equal(filas.find((f) => f.nif === '12345678A').recurrente, true); // 2025, 2024, 2023: 3000 cada año
  assert.equal(filas.find((f) => f.nif === 'B12345670').recurrente, false);
});

test('el CSV lleva BOM, aviso de que no es el fichero oficial, cabecera y filas con CRLF', () => {
  const csv = generarCsv182({ entidad, donantes, donaciones, ejercicio: 2026 });
  assert.ok(csv.startsWith('\uFEFF'));
  const lineas = csv.slice(1).split('\r\n');
  assert.equal(lineas.at(-1), '');
  assert.equal(lineas[0], AVISO_182);
  assert.match(lineas[0], /No es el fichero oficial de la Agencia Tributaria/);
  assert.equal(lineas[1], CABECERA_CSV.join(';'));
  assert.equal(lineas.length, 5); // aviso + cabecera + 2 filas + final vacío
  assert.equal(lineas[2], 'G12345670;2026;12345678A;F;Persona Ficticia Uno;Calle Falsa 2;A;175,50;2;SI');
});

test('escape de comillas y separadores y protección frente a fórmulas', () => {
  assert.equal(escaparCeldaCsv('Empresa; "Ficticia" SL'), '"Empresa; ""Ficticia"" SL"');
  assert.equal(escaparCeldaCsv('=1+1'), "'=1+1");
  assert.equal(escaparCeldaCsv('+cmd'), "'+cmd");
  assert.equal(escaparCeldaCsv('-1'), "'-1");
  assert.equal(escaparCeldaCsv('@SUMA'), "'@SUMA");
  assert.equal(escaparCeldaCsv('normal'), 'normal');
  assert.equal(escaparCeldaCsv(undefined), '');
  const csv = generarCsv182({ entidad, donantes, donaciones: [{ id: 'x', donanteId: 'c', fecha: '2026-01-01', importeCentimos: 100 }], ejercicio: 2026 });
  const fila = csv.split('\r\n')[2];
  assert.ok(fila.includes(`"'=HYPERLINK(""http://x.invalid"")"`));
  assert.ok(fila.includes(";'+cmd;"));
  assert.ok(!/(^|;)[=+@]/.test(fila));
});

test('importes en euros con coma decimal y sin separador de miles', () => {
  assert.equal(centimosAEuros(125000), '1250,00');
  assert.equal(centimosAEuros(5), '0,05');
  assert.equal(centimosAEuros(12550), '125,50');
});

test('sin donaciones del ejercicio solo salen aviso y cabecera', () => {
  const csv = generarCsv182({ entidad, donantes, donaciones, ejercicio: 1999 });
  assert.equal(csv.slice(1).split('\r\n').length, 3);
});
