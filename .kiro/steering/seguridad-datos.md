# Seguridad y protección de datos

Marco: **RGPD, LOPDGDD y LSSI**. Los textos legales son orientativos y así se indica en la app.

## Datos
- **Solo datos ficticios.** Nombres, NIF, domicilios e importes de la demo son inventados. Nunca datos personales ni NIF reales.
- Los NIF de ejemplo deben ser sintéticos, con formato válido pero sin corresponder a personas reales. Usar el prefijo o marca de "demo" cuando convenga.
- **Minimización**: pedir y guardar solo lo necesario para el certificado (nombre o razón social, NIF, domicilio fiscal, fecha, importe, forma de pago). Nada de teléfono, fecha de nacimiento ni otros datos innecesarios.
- Todo se guarda en el navegador (`localStorage`). No enviar datos a servidores ni a servicios de terceros.

## Cumplimiento visible
- Enlaces a **aviso legal** y **política de privacidad** en todas las páginas.
- Formularios con **información básica de protección de datos** (responsable, finalidad, derechos).
- **Casilla de consentimiento sin marcar** por defecto, que impide guardar si no se acepta.
- Extras: registrar la versión de la política aceptada, permitir consultar, exportar y borrar los datos de un donante, y ocultar parcialmente el NIF en listados (por ejemplo `1234****A`).

## Código seguro
- **Sin secretos en el código ni en el repositorio**: sin contraseñas, claves de API ni tokens. No hay `.env` versionado.
- **Escapar todo lo que escriba el usuario** antes de mostrarlo. Usar `textContent` y `setAttribute`. Evitar `innerHTML` con datos del usuario. Si hace falta, usar una función única de escape en `src/logica/`.
- Prohibido `eval`, `new Function` y `document.write`.
- **Validar la entrada** en la capa `validaciones` antes de guardar: NIF/CIF/NIE, importes positivos, fechas válidas, longitudes máximas.
- Al leer de `localStorage`, tratar los datos como no fiables: comprobar el formato y manejar JSON corrupto sin romper la app.
- El servidor local solo sirve archivos de la carpeta del proyecto y no permite salir de ella con `..`.
- No registrar datos personales en la consola.
