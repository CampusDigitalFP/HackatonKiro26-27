# Tecnología

## Stack
- **HTML, CSS y JavaScript puro** con **módulos ES** (`<script type="module">`).
- **Sin dependencias** en la aplicación y **sin backend**.
- **Datos en `localStorage`**, accedidos solo desde la capa de datos.
- Sin frameworks, sin bundlers, sin transpiladores.

## Servidor local
- Servidor estático mínimo en Node (solo módulos nativos como `node:http`, `node:fs` y `node:path`), sin paquetes externos.
- Se arranca con `npm start`.
- Solo sirve archivos del proyecto. Debe impedir salir de la carpeta raíz con rutas como `../`.

## Tests
- Se ejecutan con `node --test`, el runner nativo de Node. Sin librerías de test.
- Los tests viven en `tests/` y se nombran `*.test.js`.
- Deben cubrir validaciones (NIF, importes, fechas) y lógica (certificados, totales).
- La lógica y las validaciones no tocan el DOM ni `localStorage`, para poder probarlas en Node.

## Compatibilidad con GitHub Pages
- Usar **rutas relativas** en HTML, CSS, imports y `fetch` (`./src/...`, `../datos/...`). Nunca rutas que empiecen por `/`.
- No asumir que la app se sirve desde la raíz del dominio.
- Incluir la extensión `.js` en todos los imports de módulos.
- `index.html` en la raíz del repositorio.

## Convenciones de código
- `const` por defecto, `let` solo si hace falta, nunca `var`.
- Funciones pequeñas con una sola responsabilidad.
- Nombres de dominio en español (`donante`, `donacion`, `certificado`). Comentarios en español.
- Importes en **céntimos (enteros)** para evitar errores de coma flotante. Formatear con `Intl.NumberFormat('es-ES')`.
- Fechas en formato ISO (`AAAA-MM-DD`) al guardar. Formatear en `es-ES` al mostrar.
