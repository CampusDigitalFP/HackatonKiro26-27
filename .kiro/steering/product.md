# Producto

## Qué es
Aplicación web para que una ONG o entidad social registre las **donaciones en dinero** que recibe y emita **certificados fiscales** válidos para que las personas donantes se deduzcan la donación en el IRPF.

## Contexto
Reto del Hackathon Kiro AWS × Campus Digital FP. El enunciado completo está en `docs/reto.md`.

## Usuarios
- **Personal de la ONG** (administración, tesorería): usa la app a diario, con poco tiempo y conocimientos técnicos variados.
- **Personas donantes**: no usan la app, pero reciben el certificado impreso o en PDF.

## Núcleo obligatorio (prioridad máxima)
1. Ficha de la entidad: denominación, NIF y acogida al régimen fiscal de la Ley 49/2002.
2. Alta de donantes: nombre y apellidos o razón social, NIF y domicilio fiscal.
3. Registro de donaciones en dinero: fecha, importe y forma de pago.
4. Certificado individual de una donación, imprimible, con el contenido del artículo 24 de la Ley 49/2002 (ver skill `certificado-fiscal`).

## Mejoras (solo si el núcleo funciona)
- Certificado anual que agrupe las donaciones de un ejercicio.
- Exportación a PDF.
- Donaciones periódicas e histórico por donante.

## Desafío
- Simulador de la deducción en el IRPF según la normativa vigente, con detección de donantes recurrentes.
- Exportación de datos para el modelo 182.

## Principios
- Completar el núcleo antes de empezar mejoras o desafío.
- Idioma de la interfaz, del código de dominio y de la documentación: **español**.
- Interfaz sencilla y clara, pensada para personas no expertas.
- La validez del certificado es el criterio de funcionalidad más importante.
- Todos los datos de la demo son ficticios.
