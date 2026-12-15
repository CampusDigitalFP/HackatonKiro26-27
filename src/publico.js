// Punto de entrada de la página pública de donaciones (donar.html).
import { mostrar } from './vistas/donar.js';
import { anunciar } from './vistas/plantilla.js';

mostrar(document.getElementById('contenido'), {
  cabecera: document.getElementById('cabecera-entidad'),
  anunciar,
});
