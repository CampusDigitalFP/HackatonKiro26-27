# Donaciones y certificados fiscales

**Proyecto creado para el Hackathon Kiro AWS × Campus Digital FP**

<p>
  <img src="images/aws-logo.png" alt="Logotipo de AWS" width="112" height="67">
  &nbsp;&nbsp;
  <img src="images/cfp-logo.png" alt="Logotipo de Campus Digital FP" width="72" height="72">
  &nbsp;&nbsp;
  <img src="images/apser-logo.png" alt="Logotipo de Apser" width="168" height="44">
</p>

Prototipo web para que una ONG registre donaciones en dinero y emita certificados para la deducción en el IRPF (artículo 24 de la Ley 49/2002). Hackathon Kiro AWS × Campus Digital FP. El enunciado está en [`docs/reto.md`](docs/reto.md).

HTML, CSS y JavaScript puro con módulos ES. Sin dependencias ni backend. Los datos se guardan en `localStorage`. **Todos los datos de la demo son ficticios.**

## Arrancar la aplicación

Requisito: Node.js 20 o superior.

```
npm start
```

Abre http://localhost:3000/. Para usar otro puerto: `$env:PORT=8080; npm start` (PowerShell).

## Probar el flujo completo

1. En **Inicio**, pulse **Cargar datos de demostración** (o rellene todo a mano en los pasos 2 a 4).
2. **Entidad**: complete la ficha y marque la acogida a la Ley 49/2002.
3. **Donantes**: añada un donante (persona física o jurídica). Hay que marcar el consentimiento.
4. **Donaciones**: registre una donación (no admite fechas futuras ni importes menores o iguales a 0).
5. En el listado de donaciones, pulse **Ver certificado** e **Imprimir certificado**.

Con la entidad sin marcar la acogida a la Ley 49/2002, o con datos incompletos, la app no emite el certificado y explica el motivo. La letra de control del NIF solo genera un aviso, porque la demo usa NIF ficticios.

## Página pública y cuadro de mando

- **Página pública:** http://localhost:3000/donar.html. Se genera con la ficha de la entidad (logo, misión, finalidad y contacto). La persona se registra (consentimiento sin marcar), elige importe y forma de pago y dona. Al terminar ve su certificado y lo imprime o lo guarda como PDF con la impresión del navegador. Solo está disponible si la ficha está completa y acogida a la Ley 49/2002.
- **Pago simulado:** no se piden datos de tarjeta ni de cuenta y no se cobra nada. Así se indica en pantalla.
- **Cuadro de mando:** `#/panel` en la aplicación de administración. Muestra solo datos agregados (total, número de donaciones y de donantes, y evolución por meses) con gráfico y tabla.
- La página pública no ofrece listados de donantes, donaciones ni certificados. Cada alta pública crea un donante nuevo; el cuadro de mando cuenta NIF distintos.

> **Prototipo sin inicio de sesión.** La separación entre la parte pública y la administración es solo de interfaz: cualquier persona con acceso al mismo navegador puede abrir la administración, y los datos están en `localStorage`. Antes de un uso real haría falta autenticación, un servidor y una pasarela de pago.

## Mejoras

- **Certificado anual** (`#/anuales`): agrupa por persona (NIF) las donaciones de un ejercicio. Se emite una vez por persona y ejercicio, con número y copia de los datos, y se imprime o guarda como PDF desde el navegador. Si después hay donaciones nuevas del mismo ejercicio, avisa de que no están incluidas.
- **Histórico y donaciones periódicas** (`Historial` en el listado de donantes): totales por ejercicio, donaciones y alta de periódicas mensuales o anuales. **Son simuladas**: no se cobra nada; el botón «Generar cobros simulados pendientes» crea las donaciones vencidas sin duplicarlas (máximo 120 por vez).
- **Simulador orientativo del IRPF** (en el historial, solo personas físicas): 80 % de los primeros 250 € del total anual y 40 % del resto, o 45 % si se donó a la entidad en los dos años anteriores (Y-1 e Y-2 mayores que 0) y además importe(Y) ≥ importe(Y-1) e importe(Y-1) ≥ importe(Y-2), regla vigente desde 2024 (no se usa Y-3). Avisa de que existe un límite del 10 % de la base liquidable, que no se aplica, y de que **no es asesoramiento fiscal**.
- **Exportación CSV para el modelo 182** (`#/modelo182`): datos de apoyo por donante y ejercicio (separador `;`, UTF-8). **No es el fichero oficial de la Agencia Tributaria**; la primera fila del archivo lo indica. Contiene datos personales completos: trátelo con cuidado.

## Tests

```
npm test
```

Equivale a `node --test`. Cubre NIF, importes y fechas, validaciones de formularios, contenido del certificado, numeración y datos de demo.

## Estructura

```
index.html            Página principal
aviso-legal.html      Aviso legal (orientativo)
privacidad.html       Política de privacidad (orientativa)
servidor.js           Servidor estático mínimo (npm start)
src/datos/            localStorage y carga de la demo
src/validaciones/     NIF, entidad, donante y donación
src/logica/           Formato, certificado, numeración y consentimiento
donar.html            Página pública de donaciones (pago simulado)
src/publico.js        Punto de entrada de la página pública
src/vistas/           Pantallas y componentes (incluye panel y gráfico)
src/estilos/          CSS (base, formularios, impresión)
data/demo.json        Datos ficticios de la demostración
images/               Logotipos
docs/                 Enunciado y documentación
tests/                Tests con node --test
.kiro/                Specs, steering, skills y hooks
```

Las rutas son relativas, por lo que también funciona en GitHub Pages.

## Desarrollo con Kiro

- Spec: [`.kiro/specs/nucleo-donaciones/`](.kiro/specs/nucleo-donaciones/) (requisitos, diseño y tareas).
- Steering: [`.kiro/steering/`](.kiro/steering/) (producto, tecnología, estructura, accesibilidad y seguridad de datos).
- Skill: [`.kiro/skills/certificado-fiscal/`](.kiro/skills/certificado-fiscal/SKILL.md).
- Hook: [`.kiro/hooks/`](.kiro/hooks/) (crea o actualiza tests al guardar lógica o validaciones).

## Lista de comprobación de accesibilidad (WCAG 2.1 AA)

- [ ] `lang="es"` en todas las páginas y un único `h1` por vista.
- [ ] Todo se puede usar solo con teclado (`Tab`, `Shift+Tab`, `Enter`, `Espacio`).
- [ ] El foco se ve en todos los controles.
- [ ] Enlace «Saltar al contenido» al inicio de cada página.
- [ ] Todos los campos tienen `label`; los errores se asocian al campo y se anuncian.
- [ ] Contraste mínimo de 4,5:1 en textos.
- [ ] Imágenes con texto alternativo (la app no usa imágenes de contenido).
- [ ] Encabezados ordenados y tablas con `th scope`.
- [ ] Los avisos de éxito, error y NIF se anuncian a lectores de pantalla.
- [ ] Botones y enlaces de acción de al menos 44 px.

## Lista de comprobación de diseño responsive

- [ ] A 320 px de ancho no hay desplazamiento horizontal.
- [ ] Los listados se apilan como tarjetas en pantallas pequeñas.
- [ ] Los formularios son de una columna y usables con el pulgar.
- [ ] El texto se puede ampliar al 200 % sin perder contenido.
- [ ] El certificado se ve bien en móvil y al imprimir (solo se imprime el certificado).

## Protección de datos

- Aviso legal y política de privacidad enlazados en todas las páginas, marcados como orientativos.
- Información básica y casilla de consentimiento sin marcar en el formulario de donantes. Se guardan la fecha y la versión aceptadas.
- NIF parcialmente oculto en los listados.
- Solo se guardan los datos necesarios, en el navegador. Todo texto escrito por el usuario se muestra con `textContent`.
- No hay secretos ni claves en el repositorio.

## Fuera de alcance

Certificado anual, exportación a PDF, donaciones periódicas, simulador de IRPF y modelo 182.
