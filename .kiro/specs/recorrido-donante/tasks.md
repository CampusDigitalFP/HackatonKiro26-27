# Tareas: recorrido del donante

- [x] 1. Ficha ampliada de la entidad y logo
  - `images/logo-demo.svg`, campos logo, misión y contacto en validación y vista, datos de demo y tests de validación.
  - _Requisitos: R1_

- [x] 2. Página pública generada con los datos de la entidad
  - `donar.html`, `src/publico.js`, `src/vistas/donar.js` (cabecera de la entidad), `comprobarPagina`. Sin enlaces de administración.
  - _Requisitos: R2_

- [x] 3. Registro y donación con pago simulado
  - `src/logica/donacionPublica.js` y formulario en `donar.html` con consentimiento sin marcar, validaciones del núcleo y aviso de pago simulado. Tests.
  - _Requisitos: R3_

- [x] 4. Certificado al terminar
  - Extraer `mostrarCertificado` y reutilizarlo en la parte pública con impresión o PDF del navegador.
  - _Requisitos: R4_

- [x] 5. Cuadro de mando, README y comprobación final
  - `estadisticas.js`, `panel.js`, `grafico.js`, ruta `#/panel` y tests. README con la nota de prototipo sin inicio de sesión. Ejecutar `node --test`.
  - _Requisitos: R5, R6_
