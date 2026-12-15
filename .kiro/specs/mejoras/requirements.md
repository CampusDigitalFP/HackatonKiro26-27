# Requisitos: mejoras

## Introducción
Cuatro mejoras sobre el núcleo y el recorrido del donante, implementadas en este orden y probadas una a una. Reutilizan validaciones, lógica y repositorios existentes. Se aplican los steering `accesibilidad`, `seguridad-datos`, `tech` y `structure`. Prototipo sin inicio de sesión.

## Requisitos

### R1. Certificado anual
1. Se agrupan las donaciones de un ejercicio (año natural) por NIF normalizado del donante, aunque haya varios registros del mismo donante.
2. Pantalla `#/anuales` con una fila por donante y ejercicio (nombre, NIF oculto, nº de donaciones, total) y acción "Ver certificado anual".
3. El certificado incluye número, fecha de emisión, ejercicio, datos del donante y de la entidad, la mención del art. 16 (misma frase que el certificado individual), cada donación (fecha, importe, forma de pago), total en euros, destino, carácter irrevocable y espacio para firma.
4. Aplica las condiciones de emisión del certificado individual (entidad acogida a la Ley 49/2002, datos completos, importes mayores que 0) y no se emite si el ejercicio no tiene donaciones.
5. Se emite una sola vez por donante y ejercicio, con número `AAAA-NNNN` propio y copia de los datos. Al reabrirlo se muestra igual. Si después hay donaciones nuevas en ese ejercicio, se avisa de que no están incluidas.
6. Imprimible con la impresión del navegador, solo el certificado, en negro sobre blanco.

### R2. Histórico y donaciones periódicas simuladas
1. Pantalla `#/donantes/historial/<id>` con todas las donaciones del donante (por NIF), totales por ejercicio y enlaces a los certificados. Se accede desde el listado de donantes.
2. Se puede crear una donación periódica (mensual o anual) con importe, forma de pago y fecha de inicio no posterior a hoy, con las validaciones del núcleo.
3. Es **simulada**: no se cobra nada y se indica en pantalla. El botón "Generar cobros simulados pendientes" crea las donaciones vencidas hasta hoy, sin duplicar las ya generadas, con un máximo de 120 por ejecución.
4. En fechas de fin de mes se usa el último día del mes (por ejemplo, 31 de enero pasa a 28 o 29 de febrero).
5. Se puede cancelar una periódica y deja de generar cobros. Las donaciones periódicas se identifican en los listados.

### R3. Simulador orientativo del IRPF
1. Solo para personas físicas. Para personas jurídicas se explica que no está disponible.
2. Base de la deducción: total donado en el ejercicio. 80 % de los primeros 250 € y 40 % del resto.
3. El 40 % pasa a 45 % (regla vigente desde 2024) si el donante donó a la entidad en los dos años anteriores (Y-1 e Y-2 con importe mayor que 0) y además importe(Y) ≥ importe(Y-1) e importe(Y-1) ≥ importe(Y-2). No se usa Y-3.
4. Muestra el desglose por tramos, el porcentaje aplicado, el motivo de la recurrencia y la deducción total.
5. Avisa de que existe un límite sobre la base liquidable (10 % de la base liquidable del contribuyente, que el simulador no conoce) y de que no es asesoramiento fiscal.
6. Importes en céntimos enteros, con redondeo al céntimo más cercano.

### R4. Exportación CSV de apoyo al modelo 182
1. Pantalla `#/modelo182` con selector de ejercicio y botón de descarga.
2. Una fila por donante (NIF normalizado) con: NIF de la entidad, ejercicio, NIF, naturaleza (F o J), nombre o razón social, domicilio fiscal, clave A, importe en euros, nº de donaciones y recurrente (SI o NO).
3. Se indica en pantalla y en la primera fila del archivo que **no es el fichero oficial de la Agencia Tributaria**.
4. Separador `;`, UTF-8 con BOM, saltos CRLF, comillas escapadas y protección frente a fórmulas (celdas que empiezan por `=`, `+`, `-`, `@`).
5. Advierte de que el archivo contiene datos personales.

### R5. Calidad
1. Cada mejora tiene tests de su lógica y `node --test` sigue pasando con los del núcleo.
2. El README documenta las mejoras y sus avisos.
