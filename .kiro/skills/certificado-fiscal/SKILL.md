---
name: certificado-fiscal
description: Contenido obligatorio del certificado de donación en dinero según el artículo 24 de la Ley 49/2002. Úsala al generar, validar o probar certificados fiscales de donaciones.
---

# Certificado de donación (Ley 49/2002, art. 24)

Un certificado de donación es válido para la deducción en el IRPF solo si incluye todo el contenido siguiente. La app solo trata donaciones **en dinero**.

## Contenido obligatorio
1. **Datos del donante**: nombre y apellidos o razón social, **NIF** y domicilio fiscal.
2. **Datos de la entidad donataria**: denominación, **NIF** y domicilio.
3. **Mención expresa** de que la entidad está incluida entre las **entidades beneficiarias del mecenazgo**, a los efectos del título III de la Ley 49/2002.
4. **Fecha e importe** de la donación, en euros.
5. **Destino** que la entidad dará a lo donado, en cumplimiento de su finalidad específica.
6. **Carácter irrevocable** de la donación, sin perjuicio de lo dispuesto en las normas imperativas civiles que regulan la revocación de donaciones.

## Requisitos adicionales para la app
- Número o referencia único del certificado y fecha de emisión.
- Forma de pago de la donación.
- Lugar y fecha de emisión y espacio para firma o sello de la entidad.
- Solo se emite si la entidad tiene marcada la **acogida al régimen fiscal de la Ley 49/2002**. Si no, la app lo impide y explica el motivo.
- No se emite si faltan datos obligatorios del donante o de la entidad, ni con importe menor o igual a cero. Se informa de qué falta.
- Importe con formato español (por ejemplo `1.250,00 €`) y, si es posible, también en letra.
- Versión **imprimible** con estilos `@media print`.

## Texto de referencia
> La entidad **{denominación}**, con NIF **{nif entidad}**, certifica que **{donante}**, con NIF **{nif donante}** y domicilio fiscal en **{domicilio}**, ha realizado el **{fecha}** una donación dineraria de **{importe} €**, mediante **{forma de pago}**.
>
> La entidad **{denominación}**, con NIF **{nif entidad}**, se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre.
>
> El donativo se destinará al cumplimiento de la finalidad específica de la entidad: **{destino}**.
>
> La donación tiene carácter **irrevocable**, sin perjuicio de lo dispuesto en las normas imperativas civiles que regulan la revocación de donaciones.

## Cómo aplicar esta skill
- La construcción del certificado va en `src/logica/` como función pura, sin DOM.
- Los tests en `tests/` comprueban que **cada uno de los seis elementos** aparece en el certificado y que se rechazan los casos incompletos.
- Los datos del donante y de la entidad se escapan antes de mostrarse (ver `seguridad-datos.md`).
- El certificado impreso cumple `accesibilidad.md`.

## Fuente y aviso
- Ley 49/2002, art. 24 (justificación de los donativos).
- Revisar el texto con asesoría fiscal antes de un uso real. En la demo se indica que es orientativo.
