# Requisitos: núcleo de donaciones

## Introducción
Aplicación web para que una ONG registre donaciones en dinero y emita certificados fiscales para la deducción en el IRPF. Esta spec cubre **solo el núcleo obligatorio** de `docs/reto.md`. Mejoras y desafío quedan fuera.

Se aplican los steering `product`, `tech`, `structure`, `accesibilidad` y `seguridad-datos`, y la skill `certificado-fiscal`.

## Glosario
- **Entidad**: la ONG que recibe las donaciones y emite los certificados. Solo hay una.
- **Donante**: persona física o jurídica que realiza donaciones.
- **Donación**: aportación en dinero de un donante a la entidad.
- **Certificado**: documento imprimible que justifica una donación según el art. 24 de la Ley 49/2002.
- **Aviso de NIF**: mensaje visible que no impide guardar.

## Requisitos

### R1. Ficha de la entidad
**Historia:** Como persona de la ONG, quiero registrar los datos de la entidad para que aparezcan en los certificados.

Criterios de aceptación:
1. La ficha tiene los campos denominación, NIF, domicilio, finalidad y una casilla "acogida al régimen fiscal de la Ley 49/2002".
2. Todos los campos de texto son obligatorios. Al guardar con alguno vacío, la app muestra un error por campo y no guarda.
3. El NIF de la entidad cumple R5.
4. La casilla de acogida a la Ley 49/2002 está desmarcada por defecto.
5. Los datos se guardan y se muestran al volver a abrir la ficha.
6. El texto de la finalidad se usa como destino de la donación en el certificado (R7).

### R2. Alta de donantes
**Historia:** Como persona de la ONG, quiero dar de alta donantes para asociarles donaciones.

Criterios de aceptación:
1. El formulario pide el tipo de donante (persona física o jurídica).
2. Si es persona física, pide nombre y apellidos. Si es jurídica, pide razón social. Solo se muestra el campo que corresponde al tipo.
3. Pide también NIF y domicilio fiscal. Todos los campos son obligatorios.
4. Si falta algún dato, la app muestra un error por campo y no guarda.
5. Al guardar, el donante aparece en el listado (R4).
6. Los textos tienen una longitud máxima y se rechazan los que la superan.

### R3. Edición de donantes
**Historia:** Como persona de la ONG, quiero corregir los datos de un donante.

Criterios de aceptación:
1. Desde el listado se puede abrir un donante en el formulario con sus datos cargados.
2. Se aplican las mismas validaciones que en el alta (R2 y R5).
3. Al guardar, el listado muestra los datos actualizados.
4. Los certificados ya emitidos conservan los datos del donante con los que se emitieron (R8.5).
5. Cancelar la edición no cambia ningún dato.

### R4. Listado de donantes
**Historia:** Como persona de la ONG, quiero ver los donantes registrados.

Criterios de aceptación:
1. El listado muestra nombre o razón social, tipo, NIF parcialmente oculto (R10) y domicilio fiscal.
2. Cada fila ofrece las acciones "Editar" y "Registrar donación".
3. Si no hay donantes, se muestra un mensaje que lo indica y un acceso al alta.
4. En pantallas de 320 px el listado se ve sin desplazamiento horizontal de la página.

### R5. Validación del NIF
**Historia:** Como persona de la ONG, quiero que se compruebe el NIF sin que los datos ficticios de la demo me bloqueen.

Criterios de aceptación:
1. El formato del NIF es obligatorio. Se aceptan DNI (8 dígitos y letra), NIE (X, Y o Z, 7 dígitos y letra) y CIF (letra, 7 dígitos y carácter de control).
2. Si el formato no es válido, la app muestra un error y no guarda.
3. Si el formato es válido pero la letra o el carácter de control no coincide, la app muestra un aviso visible y **permite guardar**.
4. El aviso se anuncia a tecnologías de apoyo y no depende solo del color.
5. La comprobación acepta mayúsculas y minúsculas, y elimina espacios y guiones antes de validar.
6. Se aplica al NIF de la entidad y al de los donantes.

### R6. Registro de donaciones
**Historia:** Como persona de la ONG, quiero registrar una donación en dinero de un donante.

Criterios de aceptación:
1. El formulario pide donante, fecha, importe y forma de pago. Todos son obligatorios.
2. El importe debe ser mayor que 0 y tener como máximo dos decimales. Se admite coma o punto decimal.
3. La fecha no puede ser posterior al día actual. Si lo es, la app muestra un error y no guarda.
4. La forma de pago se elige de una lista cerrada: transferencia, efectivo, tarjeta, domiciliación y Bizum.
5. El donante se elige de entre los donantes existentes. Si no hay ninguno, se indica y se ofrece el alta.
6. Al guardar, la donación aparece en el listado de donaciones con fecha, donante, importe formateado (`1.250,00 €`) y forma de pago.
7. Cada fila del listado ofrece la acción "Ver certificado".

### R7. Certificado individual
**Historia:** Como persona de la ONG, quiero emitir el certificado de una donación para entregarlo al donante.

Criterios de aceptación:
1. El certificado incluye número y fecha de emisión.
2. Incluye nombre o razón social, NIF y domicilio fiscal del donante.
3. Incluye denominación, NIF y domicilio de la entidad.
4. Incluye la mención expresa: "La entidad [denominación], con NIF [NIF], se encuentra incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre."
5. Incluye la fecha y el importe de la donación en euros.
6. Incluye el destino de la donación, tomado de la finalidad de la entidad.
7. Incluye el carácter irrevocable de la donación, sin perjuicio de las normas imperativas civiles que regulan la revocación.
8. Incluye un espacio para la firma o el sello de la entidad.
9. Incluye la forma de pago.
10. Tiene versión imprimible: al imprimir solo se ve el certificado, en negro sobre blanco.
11. Los datos que escribió el usuario se escapan antes de mostrarse (R11.5).

### R8. Condiciones de emisión
**Historia:** Como persona de la ONG, quiero que la app no emita certificados inválidos.

Criterios de aceptación:
1. Si la entidad no tiene marcada la acogida a la Ley 49/2002, no se emite certificado y se explica el motivo con un acceso a la ficha de la entidad.
2. Si falta algún dato obligatorio de la entidad o del donante, no se emite y se indica qué datos faltan.
3. Si el importe no es mayor que 0, no se emite.
4. El aviso de NIF (R5.3) **no** impide emitir.
5. Al emitir por primera vez, se asigna un número único con formato `AAAA-NNNN` (año de emisión y correlativo) y se guarda la fecha de emisión junto con una copia de los datos del donante y de la entidad.
6. Al volver a abrir el certificado de la misma donación se muestran el mismo número, la misma fecha y los mismos datos.

### R9. Datos de demostración
**Historia:** Como persona que presenta la demo, quiero cargar datos de ejemplo con un botón.

Criterios de aceptación:
1. Hay un botón "Cargar datos de demostración" visible desde la pantalla principal.
2. Carga una entidad, varios donantes (personas físicas y jurídicas) y varias donaciones desde `data/`.
3. Los datos son claramente ficticios (por ejemplo, "Asociación Ejemplo Solidario (DEMO)", "Persona Ficticia Uno") y los NIF tienen **letra de control incorrecta**.
4. Los datos de demo cumplen el formato del NIF y activan el aviso de R5.3.
5. La entidad de demo está acogida a la Ley 49/2002 para poder emitir certificados.
6. Si ya hay datos, la app pide confirmación antes de reemplazarlos.
7. La app indica que son datos ficticios.

### R10. NIF parcialmente oculto
**Historia:** Como persona de la ONG, quiero que los listados no muestren el NIF completo.

Criterios de aceptación:
1. En los listados de donantes y donaciones el NIF se muestra parcialmente oculto, por ejemplo `1234****A`.
2. El NIF completo solo se ve en el formulario de edición y en el certificado.
3. El enmascarado también oculta el NIF a lectores de pantalla (el texto visible es el parcial).

### R11. Protección de datos y avisos legales
**Historia:** Como persona de la ONG, quiero que la app cumpla con la protección de datos.

Criterios de aceptación:
1. Cada página incluye enlaces a "Aviso legal" y "Política de privacidad".
2. Ambos textos indican que son **orientativos** y que deben revisarse antes de un uso real.
3. El formulario de donantes muestra información básica de protección de datos: responsable, finalidad, base legal, derechos y enlace a la política de privacidad.
4. El formulario de donantes incluye una casilla de consentimiento **sin marcar**. Sin marcarla no se guarda el donante.
5. Todo texto escrito por el usuario se escapa antes de mostrarse. Se usa `textContent` y no `innerHTML` con datos de usuario.
6. Al guardar un donante se registran la fecha y la versión de la política aceptada.
7. Solo se piden y guardan los datos necesarios. Los datos se guardan en `localStorage` y no se envían a ningún servidor.

### R12. Accesibilidad y diseño responsive
**Historia:** Como persona usuaria, quiero usar la app con teclado, lector de pantalla y móvil.

Criterios de aceptación:
1. Se cumplen los criterios de `.kiro/steering/accesibilidad.md` en todas las pantallas.
2. Todos los formularios tienen etiquetas, errores asociados al campo y un resumen o aviso anunciado a tecnologías de apoyo.
3. Todo se puede usar con teclado y el foco es visible.
4. La app se ve sin desplazamiento horizontal desde 320 px. Los botones miden al menos 44 px.
5. Todas las páginas tienen `lang="es"`, un único `h1` y encabezados ordenados.
6. Hay un enlace para saltar al contenido.

### R13. Puesta en marcha y pruebas
**Historia:** Como persona del jurado, quiero arrancar la app fácilmente.

Criterios de aceptación:
1. `npm start` arranca un servidor local sin dependencias externas.
2. `node --test` ejecuta las pruebas de validaciones y lógica.
3. Todas las rutas son relativas para funcionar en GitHub Pages.
4. El README explica cómo arrancar la app e incluye las listas de comprobación de accesibilidad y responsive.
