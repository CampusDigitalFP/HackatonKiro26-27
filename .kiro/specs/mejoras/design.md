# Diseño: mejoras

## Módulos nuevos (todos sin DOM salvo `vistas/`)
```
src/logica/historial.js        agrupar por NIF, donaciones y totales por ejercicio
src/logica/certificadoAnual.js comprobar y construir el certificado anual
src/logica/periodicas.js       fechas de cobro y donaciones simuladas
src/logica/irpf.js             simulador orientativo
src/logica/modelo182.js        filas y CSV de apoyo
src/validaciones/periodica.js  validar donación periódica (reutiliza validarDonacion)
src/vistas/anuales.js  certificadoAnual.js  historial.js  modelo182.js
```
Cambios: `almacen.js` (nuevas colecciones `certificadosAnuales` y `periodicas`), `repositorios.js`, `logica/certificado.js` (se extrae la comprobación de datos de entidad y donante para reutilizarla), `main.js`, `index.html` y listados de donantes y donaciones.

## Datos
```js
certificadosAnuales: [{ id, clave /* nif normalizado */, ejercicio, numero, fechaEmision, datos: { entidad, donante, donaciones: [...] } }]
periodicas: [{ id, donanteId, importeCentimos, formaPago, frecuencia: 'mensual'|'anual', fechaInicio, activa }]
donaciones: [{ ..., periodicaId? }]   // las generadas por una periódica llevan periodicaId
```
Los datos antiguos sin estas colecciones se leen como listas vacías.

## Decisiones
| Decisión | Motivo |
|---|---|
| Agrupar por NIF normalizado | La parte pública crea un donante nuevo en cada alta; un mismo NIF puede tener varios registros. |
| Certificado anual congelado | Mismo criterio que el individual (R8.5 y R8.6 del núcleo). |
| Numeración propia del anual | Serie `AAAA-NNNN` independiente, con `siguienteNumero` sobre `certificadosAnuales`. |
| Cobros periódicos por botón | Es una simulación sin servidor ni tareas programadas. Sin duplicados: se comprueba `periodicaId` y fecha. |
| Regla de reiteración vigente desde 2024 | Y ≥ Y-1 e Y-1 ≥ Y-2, con Y-1 e Y-2 mayores que 0. Compara tres ejercicios consecutivos y no usa Y-3. Se avisa en pantalla de que el resultado es orientativo. |
| Desglose en céntimos enteros | Evita errores de coma flotante. |
| CSV con aviso en la primera fila | El aviso viaja con el archivo y no se confunde con el fichero oficial. |

## Seguridad y accesibilidad
Texto de usuario con `textContent`. CSV con protección frente a inyección de fórmulas. Tablas con `th scope`, formularios con etiquetas, avisos con `role`, y se cumple `accesibilidad.md`.

## Fuera de alcance
Cobros reales, tareas programadas, fichero oficial del modelo 182, cálculo del límite sobre la base liquidable.
