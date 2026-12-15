# Accesibilidad y diseño responsive

Cumplir **WCAG 2.1 nivel AA** en todas las pantallas. Estos criterios son obligatorios en cada vista nueva.

## Requisitos mínimos
- **Idioma**: `<html lang="es">` en todas las páginas.
- **Teclado**: todo se puede usar solo con teclado. Orden de tabulación lógico, sin trampas de foco. Los diálogos se cierran con `Esc` y devuelven el foco al elemento que los abrió.
- **Foco visible**: nunca usar `outline: none` sin una alternativa. El indicador debe tener contraste suficiente.
- **Contraste**: mínimo **4,5:1** para texto normal y 3:1 para texto grande y componentes de interfaz.
- **Formularios**: cada campo tiene un `<label>` asociado con `for`/`id`. Los errores se describen con texto, se asocian con `aria-describedby` y no dependen solo del color.
- **Imágenes**: todas llevan `alt` descriptivo. Las decorativas, `alt=""`.
- **Encabezados**: un único `<h1>` por página y jerarquía sin saltos (`h1` → `h2` → `h3`).
- **Estructura semántica**: usar `header`, `nav`, `main`, `footer`, `section`, `button`, `table` con `th scope`. No usar `div` clicables.
- **Mensajes dinámicos**: avisos de éxito o error en una región con `role="status"` o `role="alert"`.
- **Color**: no usar el color como única forma de transmitir información.
- **Enlace para saltar al contenido** al inicio de cada página.

## Responsive
- Funciona desde **320 px de ancho** hasta escritorio, **sin desplazamiento horizontal**.
- Enfoque mobile first con `meta viewport`. Medidas relativas (`rem`, `%`, `fr`), no anchos fijos.
- Las tablas anchas se adaptan en pantallas pequeñas (tarjetas apiladas o contenedor con scroll solo de la tabla).
- **Botones y controles táctiles de al menos 44 × 44 px**, con separación suficiente entre ellos.
- Texto base de al menos 16 px. Debe poder ampliarse al 200 % sin perder contenido.

## Impresión del certificado
- Hoja de estilos `@media print` que oculte navegación y botones y deje solo el certificado.
- Texto negro sobre fondo blanco, legible y sin cortes de página dentro del certificado.

## Extras que suman puntos
- Respetar `prefers-reduced-motion` y `prefers-contrast`.
- Modo de alto contraste.
- Lectura en voz alta con la voz del navegador.
- Lenguaje claro y lectura fácil.

## Comprobación antes de dar una pantalla por terminada
1. Se recorre entera con `Tab` y `Shift+Tab`, y se opera con `Enter`/`Espacio`.
2. El foco se ve en todo momento.
3. A 320 px no aparece scroll horizontal.
4. Las imágenes tienen `alt` y los campos tienen `label`.
5. Los contrastes cumplen 4,5:1.
