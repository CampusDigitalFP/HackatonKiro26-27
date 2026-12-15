# Tareas: núcleo de donaciones

Tiempo total: 50 minutos. Orden pensado para tener primero lo imprescindible (recorrido entidad → donante → donación → certificado → imprimir) y dejar al final los tests de la tarea 3 y el README.

- [x] 1. Preparar proyecto y servidor local (3 min)
  - Crear `package.json` con scripts `start` (servidor) y `test` (`node --test`).
  - Crear `servidor.js` con `node:http`, sin dependencias, que sirva solo archivos del proyecto y bloquee `..`.
  - _Requisitos: R13.1, R13.2, R13.3_

- [x] 2. Validaciones de NIF y formato (6 min)
  - Crear `src/validaciones/nif.js` (formato obligatorio, letra de control como aviso) y `src/logica/formato.js` (importe, fecha, enmascarar NIF, escapar texto).
  - Tests: `tests/nif.test.js`, `tests/formato.test.js`.
  - _Requisitos: R5.1, R5.2, R5.3, R5.5, R5.6, R10.1, R11.5_

- [x] 3. Validaciones de entidad, donante y donación (5 min)
  - Crear `src/validaciones/entidad.js`, `donante.js` y `donacion.js` con errores y avisos por campo. Importe mayor que 0, máximo 2 decimales, fecha no futura, forma de pago de lista cerrada, longitudes máximas.
  - Los tests de esta tarea se escriben al final (tarea 11).
  - _Requisitos: R1.2, R1.3, R2.3, R2.4, R2.6, R3.2, R6.1, R6.2, R6.3, R6.4_

- [x] 4. Lógica del certificado y numeración (6 min)
  - Crear `src/logica/certificado.js` (`comprobarEmision`, `construirCertificado` con los elementos del art. 24 y la mención del art. 16 con denominación y NIF de la entidad), `numeracion.js` y `consentimiento.js`.
  - Tests: `tests/certificado.test.js`, `tests/numeracion.test.js`. Comprobar cada elemento obligatorio, el texto exacto de la mención y los casos de no emisión.
  - _Requisitos: R7.1 a R7.9, R8.1, R8.2, R8.3, R8.4, R8.5, R11.6_

- [x] 5. Capa de datos y datos de demostración (5 min)
  - Crear `src/datos/almacen.js` y `repositorios.js` (entidad, donantes, donaciones, certificados) con lectura segura de `localStorage`.
  - Crear `data/demo.json` y `src/datos/demo.js`. Datos claramente ficticios, NIF con letra de control incorrecta, entidad acogida a la Ley 49/2002.
  - _Requisitos: R9.2, R9.3, R9.4, R9.5, R9.6, R11.7_

- [x] 6. Estructura de página, estilos accesibles y legales (6 min)
  - Crear `index.html` (`lang="es"`, enlace para saltar al contenido), `src/main.js` con enrutador por hash, `src/vistas/plantilla.js`, `componentes.js` y `src/estilos/base.css` y `formularios.css`.
  - Crear `aviso-legal.html` y `privacidad.html` marcados como orientativos y enlazados en el pie de todas las páginas.
  - _Requisitos: R11.1, R11.2, R12.1, R12.2, R12.3, R12.4, R12.5, R12.6_

- [x] 7. Vista de la ficha de la entidad (3 min)
  - Crear `src/vistas/entidad.js`: formulario con denominación, NIF, domicilio, finalidad y casilla de acogida desmarcada por defecto. Errores por campo y aviso de NIF.
  - _Requisitos: R1.1, R1.2, R1.3, R1.4, R1.5, R1.6, R5.4_

- [x] 8. Vistas de donantes: alta, edición y listado (7 min)
  - Crear `src/vistas/donantes.js`: tipo física o jurídica con campo según tipo, información básica de protección de datos, casilla de consentimiento sin marcar que bloquea el guardado, fecha y versión aceptadas, listado con NIF oculto y acciones Editar y Registrar donación.
  - _Requisitos: R2.1, R2.2, R2.3, R2.5, R3.1, R3.3, R3.5, R4.1, R4.2, R4.3, R4.4, R10.1, R10.2, R10.3, R11.3, R11.4, R11.6, R11.7_

- [x] 9. Vistas de donaciones y certificado imprimible (7 min)
  - Crear `src/vistas/donaciones.js` (formulario y listado con importe formateado y acción Ver certificado).
  - Crear `src/vistas/certificado.js` e `impresion.css`: muestra motivos si no se puede emitir, emite y guarda la primera vez, reutiliza número y datos después, y ofrece Imprimir con firma y sello.
  - _Requisitos: R6.5, R6.6, R6.7, R7.1 a R7.11, R8.1, R8.2, R8.5, R8.6, R3.4_

- [x] 10. Inicio, botón de demo y revisión final (4 min)
  - Crear `src/vistas/inicio.js` con "Cargar datos de demostración" (confirmación si hay datos y aviso de que son ficticios).
  - Revisar con 320 px, teclado, impresión y `node --test`.
  - _Requisitos: R9.1, R9.6, R9.7, R12.1, R12.4, R13.1, R13.2, R13.3_

- [x] 11. Tests de la tarea 3 (al final)
  - Crear `tests/entidad.test.js`, `tests/donante.test.js` y `tests/donacion.test.js` para las validaciones de entidad, donante y donación.
  - _Requisitos: R1.2, R1.3, R2.3, R2.4, R2.6, R3.2, R6.1, R6.2, R6.3, R6.4_

- [x] 12. README (al final)
  - Escribir el README con arranque (`npm start`, `node --test`), lista de comprobación de accesibilidad y responsive.
  - _Requisitos: R13.4_

## Trazabilidad de requisitos

| Requisito | Tareas |
|---|---|
| R1 Ficha de la entidad | 3, 7, 11 |
| R2 Alta de donantes | 3, 8, 11 |
| R3 Edición de donantes | 3, 8, 9, 11 |
| R4 Listado de donantes | 8 |
| R5 Validación del NIF | 2, 7 |
| R6 Registro de donaciones | 3, 9, 11 |
| R7 Certificado individual | 4, 9 |
| R8 Condiciones de emisión | 4, 9 |
| R9 Datos de demostración | 5, 10 |
| R10 NIF parcialmente oculto | 2, 8 |
| R11 Protección de datos | 2, 4, 5, 6, 8 |
| R12 Accesibilidad y responsive | 6, 10 |
| R13 Puesta en marcha y pruebas | 1, 10, 12 |
