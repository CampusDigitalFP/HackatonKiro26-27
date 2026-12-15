# Diseño: recorrido del donante

## Visión general
```
donar.html ──► src/publico.js ──► vistas/donar.js ──► logica/donacionPublica.js ──► validaciones (núcleo)
                                        └──► vistas/certificado.js (reutilizado)  └──► datos/repositorios.js
index.html ──► main.js ──► vistas/panel.js ──► logica/estadisticas.js
```

## Cambios y módulos nuevos
- `images/logo-demo.svg`: logotipo ficticio.
- `src/validaciones/entidad.js`: añade `mision` (opcional, 500), `contacto` (opcional, 200) y `logo` (vacío o exactamente `LOGO_DEMO`).
- `src/vistas/entidad.js`: campos misión, contacto y casilla del logotipo.
- `src/logica/donacionPublica.js` (sin DOM): `FORMAS_PAGO_PUBLICAS`, `comprobarPagina(entidad)` (¿está disponible?) y `prepararDonacion(datos, hoy)` que valida donante, consentimiento y donación y devuelve `{ errores, avisos, donante, donacion }` sin guardar.
- `src/logica/estadisticas.js` (sin DOM): `calcularEstadisticas(donaciones, donantes)` y `etiquetaMes('2026-03')`.
- `src/vistas/donar.js`: página pública. Guarda donante y donación con los repositorios y muestra el certificado.
- `src/vistas/certificado.js`: se extrae `mostrarCertificado(contenedor, donacionId, opciones)` para reutilizarlo con `publico: true` (sin enlaces a administración).
- `src/vistas/panel.js` y `src/vistas/grafico.js`: cuadro de mando y gráfico SVG.
- `donar.html` + `src/publico.js`: entrada de la parte pública, con cabecera propia sin menú de administración. Reutiliza `base.css`, `formularios.css` e `impresion.css`.

## Decisiones
| Decisión | Motivo |
|---|---|
| Página pública separada (`donar.html`) | No carga el enrutador de administración ni su menú. Rutas relativas para GitHub Pages. |
| Logo con ruta fija, no URL libre | Evita cargar recursos externos y rutas manipuladas. |
| Cada alta pública crea un donante nuevo | Reutilizar uno existente por NIF permitiría a cualquiera ver o modificar datos ajenos sin inicio de sesión. El panel cuenta NIF distintos. |
| Certificado solo de la donación recién hecha (en memoria) | La parte pública no navega por certificados ni listados. |
| Pago simulado | No se manejan datos de tarjeta ni de cuenta. |
| Gráfico SVG propio con tabla | Sin dependencias. La tabla da el acceso equivalente al gráfico. |

## Gráfico y estadísticas
- Meses desde el primero con donaciones hasta el último, con los intermedios a cero, y como máximo los 12 últimos.
- Barras con color y valor en la tabla; el gráfico lleva `role="img"` con `<title>` y `<desc>`.

## Fuera de alcance
Inicio de sesión, pasarela de pago real, recuperación del certificado desde la parte pública tras recargar.
