# Estructura del proyecto

## Carpetas de primer nivel
```
index.html          Página principal (raíz)
src/                Código de la aplicación
data/               Datos ficticios de la demo
images/             Logotipos
docs/               Enunciado (reto.md) y documentación
tests/              Tests con node --test
.kiro/              Specs, steering, skills y hooks
```

## Organización de `src/`
Se separan cuatro responsabilidades. Cada una va en su carpeta.

```
src/
  datos/            Acceso a datos: lectura y escritura en localStorage, carga de datos de demo
  validaciones/     Funciones puras que validan NIF, importes, fechas y formularios
  logica/           Reglas de negocio puras: certificados, totales, formato de importes
  vistas/           Interfaz: construcción del DOM, eventos y navegación
  estilos/          CSS
  main.js           Punto de entrada que conecta las capas
```

## Reglas de dependencia
- `vistas` puede usar `logica`, `validaciones` y `datos`.
- `logica` puede usar `validaciones`.
- `validaciones` no depende de ninguna otra capa.
- `datos` no depende de `vistas` ni de `logica`.
- `logica` y `validaciones` **no usan** `document`, `window` ni `localStorage`.
- Las vistas no contienen reglas de negocio. Las delegan en `logica`.

## Datos de demo
- Los archivos de `data/` son JSON con datos **ficticios**.
- La capa `datos` los carga con rutas relativas y los guarda en `localStorage`.

## Convenciones de archivos
- Un módulo por responsabilidad. Nombres en minúsculas y en español (`donantes.js`, `certificado.js`).
- Cada archivo de `logica` o `validaciones` tiene su test en `tests/` con el mismo nombre (`certificado.test.js`).
- No crear carpetas ni archivos fuera de esta estructura sin una razón clara.
- No borrar ni sobrescribir el contenido existente de `.kiro/`. Ampliarlo.
