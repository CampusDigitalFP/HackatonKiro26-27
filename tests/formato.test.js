import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatearImporte,
  parsearImporte,
  formatearFecha,
  hoyIso,
  enmascararNif,
  escaparHtml,
} from '../src/logica/formato.js';

test('formatearImporte en euros', () => {
  assert.equal(formatearImporte(125000), '1.250,00 €');
  assert.equal(formatearImporte(5), '0,05 €');
  assert.equal(formatearImporte(10050), '100,50 €');
});

test('parsearImporte admite coma y punto', () => {
  assert.equal(parsearImporte('50'), 5000);
  assert.equal(parsearImporte('50,5'), 5050);
  assert.equal(parsearImporte('50.25'), 5025);
  assert.equal(parsearImporte('1.250,50'), 125050);
  assert.equal(parsearImporte(' 10 € '), 1000);
});

test('parsearImporte rechaza valores no válidos', () => {
  for (const texto of ['', 'abc', '1,234', '10.123', '-5', '1e3', '5,', null]) {
    assert.equal(parsearImporte(texto), null, `debería rechazar: ${texto}`);
  }
});

test('formatearFecha e hoyIso', () => {
  assert.equal(formatearFecha('2026-12-15'), '15/12/2026');
  assert.equal(formatearFecha('basura'), '');
  assert.equal(hoyIso(new Date(2026, 0, 5)), '2026-01-05');
});

test('enmascararNif', () => {
  assert.equal(enmascararNif('12345678Z'), '1234****Z');
  assert.equal(enmascararNif('b-12345678'), 'B123****8');
  assert.equal(enmascararNif('123'), '***');
});

test('escaparHtml neutraliza etiquetas y comillas', () => {
  assert.equal(escaparHtml('<img src=x onerror="a()">'), '&lt;img src=x onerror=&quot;a()&quot;&gt;');
  assert.equal(escaparHtml("O'Brien & Co"), 'O&#39;Brien &amp; Co');
});
