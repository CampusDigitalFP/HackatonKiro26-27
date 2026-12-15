# Diseño: núcleo de donaciones

## Visión general
SPA de una sola página (`index.html`) con navegación por hash (`#/entidad`, `#/donantes`, `#/donaciones`, `#/certificado/<id>`), JavaScript puro con módulos ES y datos en `localStorage`. Sin dependencias ni backend. Separación en capas según `structure.md`.

```
index.html ──► src/main.js ──► vistas ──► logica ──► validaciones
                                  └────► datos (localStorage / data/*.json)
```

## Estructura de archivos
```
index.html
aviso-legal.html
privacidad.html
package.json                 scripts: start, test
servidor.js                  servidor estático mínimo (node:http)
src/
  main.js                    arranque y enrutador por hash
  datos/
    almacen.js               leer/guardar en localStorage con comprobación de formato
    repositorios.js          entidad, donantes, donaciones, certificados
    demo.js                  carga de data/demo.json
  validaciones/
    nif.js                   formato y letra de control
    entidad.js               validar ficha de la entidad
    donante.js               validar donante
    donacion.js              validar donación (importe, fecha, forma de pago)
  logica/
    formato.js               importes en euros, fechas, enmascarar NIF, escapar texto
    certificado.js           comprobar emisión y construir certificado
    numeracion.js            número AAAA-NNNN
    consentimiento.js        versión de política y registro de aceptación
  vistas/
    plantilla.js             cabecera, pie con enlaces legales, aviso de demo
    entidad.js  donantes.js  donaciones.js  certificado.js  inicio.js
    componentes.js           campo de formulario, errores, avisos, tabla
  estilos/
    base.css  formularios.css  impresion.css
data/
  demo.json                  datos ficticios
tests/
  nif.test.js  entidad.test.js  donante.test.js  donacion.test.js
  formato.test.js  certificado.test.js  numeracion.test.js
```
La carpeta `tests/` y las páginas legales en la raíz son los únicos añadidos respecto a `structure.md`.

## Modelo de datos (localStorage)
Clave única `ong-donaciones-v1` con un JSON:

```js
{
  entidad: { denominacion, nif, domicilio, finalidad, acogidaLey49: boolean } | null,
  donantes: [{
    id, tipo: 'fisica' | 'juridica',
    nombre,            // nombre y apellidos o razón social
    nif, domicilio,
    consentimiento: { fecha: 'AAAA-MM-DD', version: '1.0' }
  }],
  donaciones: [{ id, donanteId, fecha: 'AAAA-MM-DD', importeCentimos: int, formaPago }],
  certificados: [{
    id, donacionId, numero: 'AAAA-NNNN', fechaEmision: 'AAAA-MM-DD',
    datos: { entidad, donante, donacion }      // copia con los datos de la emisión
  }]
}
```
- Los importes se guardan en **céntimos enteros**.
- Los ids se generan con `crypto.randomUUID()`.
- Formas de pago: `transferencia`, `efectivo`, `tarjeta`, `domiciliacion`, `bizum`.
- Al leer, `almacen.js` valida la estructura. Si el JSON está corrupto, devuelve un estado vacío y avisa sin romper la app (R11.7, `seguridad-datos.md`).

## Componentes y reglas

### Validaciones (`src/validaciones/`, funciones puras)
- `nif.js`
  - `normalizarNif(texto)`: mayúsculas, sin espacios ni guiones.
  - `validarNif(texto)` devuelve `{ formatoValido, tipo, letraCorrecta }` con `tipo` en `dni | nie | cif`.
  - DNI: `^\d{8}[A-Z]$`. Letra = `TRWAGMYFPDXBNJZSQVHLCKE[número % 23]`.
  - NIE: `^[XYZ]\d{7}[A-Z]$`. Se sustituye X/Y/Z por 0/1/2 y se aplica la regla del DNI.
  - CIF: `^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$`. Se calcula el dígito de control. Algunas letras de entidad exigen letra y otras número, y se aceptan ambos.
  - Resultado: formato inválido es error. Formato válido con control incorrecto es aviso (R5).
- `entidad.js`, `donante.js`, `donacion.js` devuelven `{ errores: {campo: mensaje}, avisos: {campo: mensaje} }`.
- `donacion.js`: importe > 0 con máximo 2 decimales, fecha válida y no posterior a hoy. La fecha de hoy se recibe por parámetro para poder probar.

### Lógica (`src/logica/`, sin DOM)
- `formato.js`: `formatearImporte(centimos)` con `Intl.NumberFormat('es-ES', {style:'currency', currency:'EUR'})`, `parsearImporte(texto)` a céntimos, `formatearFecha(iso)`, `enmascararNif(nif)` (`12345678Z` → `1234****Z`), `escaparHtml(texto)`.
- `certificado.js`
  - `comprobarEmision({entidad, donante, donacion})` devuelve `{ puede: boolean, motivos: string[] }`. Motivos: entidad no acogida, datos obligatorios de la entidad o del donante ausentes, importe no mayor que 0. El aviso de letra de NIF **no** es motivo.
  - `construirCertificado({entidad, donante, donacion, numero, fechaEmision})` devuelve un objeto con todos los campos del contenido (R7). Es independiente del DOM.
- `numeracion.js`: `siguienteNumero(certificados, anio)` devuelve `AAAA-NNNN` con correlativo de cuatro dígitos por año.
- `consentimiento.js`: `VERSION_POLITICA = '1.0'` y `registrarConsentimiento(hoy)`.

### Vistas (`src/vistas/`)
- Cada vista exporta `mostrar(contenedor, contexto)`. Construye el DOM con `createElement` y `textContent`. No usa `innerHTML` con datos de usuario.
- `plantilla.js`: `<header>` con navegación, `<main id="contenido">`, `<footer>` con enlaces a Aviso legal y Privacidad, y enlace "Saltar al contenido".
- `componentes.js`: campo de formulario con `label`, ayuda y error (`aria-describedby`, `aria-invalid`). Región `role="status"` para avisos y `role="alert"` para errores. Al enviar con errores, el foco va al primer campo con error.
- `donantes.js`: listado y formulario. Muestra el bloque de información básica de protección de datos y la casilla de consentimiento. El campo "razón social" o "nombre y apellidos" cambia según el tipo.
- `donaciones.js`: listado y formulario de alta.
- `certificado.js`: si `comprobarEmision` falla, muestra los motivos y un enlace a la ficha. Si pasa, busca el certificado ya emitido. Si no existe, lo emite y lo guarda (R8.5, R8.6). Incluye botón "Imprimir" con `window.print()`.
- `inicio.js`: resumen y botón "Cargar datos de demostración" con confirmación si ya hay datos.

### Datos de demostración (`data/demo.json`)
- Entidad: "Asociación Ejemplo Solidario (DEMO)", acogida a la Ley 49/2002.
- Donantes ficticios, personas físicas y jurídicas, con NIF de formato válido y letra de control incorrecta.
- Varias donaciones con fechas pasadas y distintas formas de pago.
- Se carga con `fetch('./data/demo.json')` (ruta relativa).

### Certificado imprimible
- `impresion.css` con `@media print`: oculta cabecera, navegación, pie y botones. Texto negro sobre blanco. `break-inside: avoid` en el certificado.
- Estructura: `<article>` con `<h1>` "Certificado de donación", datos del donante y de la entidad en una lista de definiciones (`dl`), mención del artículo 16, fecha e importe, destino, carácter irrevocable, forma de pago, lugar y fecha de emisión, y un recuadro para firma y sello.

### Texto legal del certificado
Se toma de la skill `certificado-fiscal`, con esta mención (la genera `construirMencionMecenazgo` en `src/logica/certificado.js`): "La entidad [denominación], con NIF [NIF], se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre."

## Manejo de errores
- Validación en formularios: error por campo y mensaje general anunciado. No se guarda.
- Aviso de NIF: se muestra tras el campo con `role="status"`. El guardado continúa.
- Almacenamiento corrupto o lleno: mensaje claro y la app sigue funcionando.
- Fallo al cargar `data/demo.json`: mensaje de error sin pérdida de datos.
- Certificado no emitible: pantalla con motivos y acciones para resolverlos.

## Accesibilidad y responsive
- Se aplica `accesibilidad.md`. Mobile first, desde 320 px sin scroll horizontal, controles de al menos 44 px.
- Listados como tabla con `th scope`. En pantallas estrechas cada fila se apila como tarjeta con etiquetas visibles.
- Contraste mínimo de 4,5:1 en la paleta definida en `base.css` con variables CSS.

## Pruebas (`node --test`)
- `nif`: DNI, NIE y CIF con formato válido, letra correcta, letra incorrecta (aviso) y formato inválido (error).
- `donacion`: importe 0, negativo, con tres decimales, coma y punto, fecha futura, fecha de hoy y fecha pasada.
- `certificado`: emisión posible, entidad no acogida, datos faltantes, importe no válido, y presencia de cada elemento obligatorio en el certificado construido.
- `numeracion`: primer número del año, correlativo y cambio de año.
- `formato`: importe en euros, enmascarado de NIF y escape de HTML.

## Decisiones
| Decisión | Motivo |
|---|---|
| Hash routing en una sola página | Funciona en GitHub Pages sin configuración de servidor. |
| Importes en céntimos | Evita errores de coma flotante. |
| Copia de datos en el certificado emitido | Un certificado no cambia si se edita después el donante (R3.4, R8.6). |
| Aviso de NIF sin bloqueo | La demo usa NIF ficticios con letra incorrecta. |
| Una sola entidad | El reto describe una ONG. Se evita complejidad. |
| Páginas legales en la raíz | Enlaces relativos simples desde cualquier página. |

## Fuera de alcance
Certificado anual, exportación a PDF, donaciones periódicas, histórico por donante, simulador IRPF, modelo 182, borrado y exportación de datos del donante, y registro de versiones aceptadas más allá de la fecha y versión del donante.
