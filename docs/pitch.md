# Guion de pitch (3 minutos)

Prototipo de donaciones y certificados fiscales para ONG. Hackathon Kiro AWS × Campus Digital FP. Todos los datos de la demo son ficticios.

## 0:00 – 0:30 · A quién ayuda
- Al personal de administración y tesorería de una ONG pequeña, con poco tiempo y conocimientos técnicos variados.
- A las personas donantes, que necesitan un certificado válido para deducirse la donación en el IRPF.

> «Una ONG vive de donaciones pequeñas y repetidas. Cada una acaba en una hoja de cálculo, y cada año hay que preparar a mano los certificados.»

## 0:30 – 1:00 · Qué problema resuelve
- Registrar donaciones en dinero y emitir el certificado con el contenido que exige el artículo 24 de la Ley 49/2002: datos y NIF de donante y entidad, mención del artículo 16, fecha e importe, destino, carácter irrevocable, número y firma.
- Evita certificados inválidos: no se emite si la entidad no está acogida a la Ley 49/2002, si faltan datos o si el importe no es mayor que 0.
- El certificado emitido no cambia aunque se edite después al donante.

## 1:00 – 1:50 · Demo en directo (en vivo y en el móvil)
1. **Inicio:** «Cargar datos de demostración».
2. **Entidad → donante → donación → certificado → imprimir:** el recorrido completo, con teclado y a 320 px.
3. **Página pública (`donar.html`):** la persona se registra con el consentimiento sin marcar, dona con **pago simulado** y ve su certificado al terminar.
4. **Panel:** total, número de donaciones y de donantes, y evolución por meses, con gráfico y tabla accesible. Solo datos agregados.
5. **Mejoras:** certificado anual, historial con donaciones periódicas simuladas, simulador orientativo del IRPF (con sus avisos) y CSV de apoyo al modelo 182, que no es el fichero oficial.

## 1:50 – 2:30 · Cómo se ha construido con Kiro
- **Spec driven:** tres specs (`nucleo-donaciones`, `recorrido-donante`, `mejoras`) con requisitos, diseño y tareas, y trazabilidad de cada requisito a su tarea.
- **Steering:** producto, tecnología, estructura, accesibilidad y seguridad de datos. Se aplican solos en cada pantalla.
- **Skill `certificado-fiscal`:** el contenido legal del certificado vive en un solo sitio y los tests comprueban cada elemento.
- **Hook:** al guardar lógica o validaciones, Kiro crea o actualiza su test y ejecuta `node --test`.
- Resultado: JavaScript puro, sin dependencias ni backend, con más de 100 tests, rutas relativas y datos en el navegador.

## 2:30 – 3:00 · Impacto
- Pasar de preparar certificados a mano a emitirlos en segundos, con el contenido legal completo y sin errores de importe.
- Menos carga administrativa para la ONG y menos fricción para la persona donante, que recibe su certificado al terminar.
- Accesible (WCAG 2.1 AA, desde 320 px) y respetuoso con los datos (consentimiento, NIF parcialmente oculto, todo local).
- **Límites que decimos con claridad:** es un prototipo sin inicio de sesión, el pago es simulado, los textos legales son orientativos y el simulador del IRPF no es asesoramiento fiscal. El siguiente paso sería autenticación, servidor y revisión jurídica.

## Si preguntan
- **¿Por qué no hay login?** Es un prototipo; está indicado en el README. La parte pública no ofrece listados de donantes.
- **¿Por qué se acepta un NIF con letra incorrecta?** Para que los NIF ficticios de la demo no bloqueen; se muestra un aviso visible.
- **¿Qué regla usa el 45 %?** La vigente desde 2024: se donó en los dos años anteriores y cada año por un importe igual o superior al anterior.
