# Requisitos: recorrido del donante

## Introducción
Amplía el núcleo (`nucleo-donaciones`) con una página pública para donar y un cuadro de mando. Reutiliza validaciones, lógica y repositorios del núcleo. Se aplican los steering `accesibilidad`, `seguridad-datos`, `tech` y `structure`, y la skill `certificado-fiscal`.

Es un **prototipo sin inicio de sesión**: la parte de administración y la pública comparten navegador y `localStorage`.

## Requisitos

### R1. Ficha ampliada de la entidad
1. La ficha añade logo, misión y contacto. Misión (máx. 500) y contacto (máx. 200) son opcionales.
2. El logo es una casilla "Usar el logotipo de demostración" que guarda la ruta fija `./images/logo-demo.svg`. No se admiten rutas ni URL escritas por el usuario.
3. Existe `images/logo-demo.svg`, ficticio, con texto alternativo en todos los usos.
4. Los datos existentes sin estos campos siguen siendo válidos.

### R2. Página pública de donaciones
1. `donar.html` se genera con los datos de la entidad: logo, denominación, misión, finalidad y contacto.
2. No muestra navegación de administración, listados ni datos de otros donantes.
3. Si no hay ficha de entidad válida y acogida a la Ley 49/2002, indica que la página no está disponible y no muestra el formulario.
4. Incluye enlaces a aviso legal y privacidad, salto al contenido y cumple `accesibilidad.md`.

### R3. Registro y donación
1. El formulario pide tipo, nombre o razón social, NIF y domicilio fiscal (mismas validaciones que el núcleo), importe y forma de pago.
2. La casilla de consentimiento está sin marcar y sin ella no se guarda. Se guardan fecha y versión.
3. El importe y la fecha (hoy) usan `validarDonacion`. Formas de pago ofrecidas: tarjeta, Bizum y transferencia.
4. El pago es **simulado**: se indica en pantalla antes y después de donar. No se piden datos de tarjeta ni de cuenta.
5. El aviso de NIF no impide donar.

### R4. Certificado al terminar
1. Al donar, se muestra el certificado de esa donación, emitido con las reglas del núcleo (número, copia de datos, mención del art. 16).
2. Se puede imprimir o guardar como PDF con la impresión del navegador. Al imprimir solo se ve el certificado.
3. La parte pública solo muestra el certificado de la donación recién hecha, sin enlaces a otros.

### R5. Cuadro de mando
1. Pantalla `#/panel` de administración con total recaudado, número de donaciones, número de donantes y evolución por meses.
2. Solo datos agregados: sin nombres, NIF ni domicilios.
3. La evolución se ofrece como gráfico de barras SVG con título y descripción, y como tabla accesible con los mismos datos.
4. El número de donantes cuenta NIF distintos entre quienes han donado.
5. Sin donaciones, se muestra un mensaje y no el gráfico.

### R6. Documentación y pruebas
1. El README indica que es un prototipo sin inicio de sesión y que la separación entre parte pública y administración es solo de interfaz.
2. Hay tests de la lógica de estadísticas, de la validación de la ficha ampliada y del servicio de donación pública.
3. `node --test` sigue pasando con los tests del núcleo.
