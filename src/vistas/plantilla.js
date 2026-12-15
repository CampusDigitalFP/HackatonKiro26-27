// Utilidades de la página: título, anuncios para lectores de pantalla y foco.
const TITULO_BASE = 'Donaciones y certificados';

export function establecerTitulo(titulo) {
  document.title = titulo ? `${titulo} · ${TITULO_BASE}` : TITULO_BASE;
}

/** Anuncia un mensaje a tecnologías de apoyo mediante la región role="status". */
export function anunciar(mensaje) {
  const region = document.getElementById('anuncios');
  if (!region) return;
  region.textContent = '';
  // Pequeño retardo para que se vuelva a anunciar aunque el texto sea el mismo.
  setTimeout(() => {
    region.textContent = mensaje;
  }, 50);
}

/** Marca el enlace de navegación de la sección activa. */
export function marcarMenu(seccion) {
  for (const enlace of document.querySelectorAll('.menu a')) {
    if (enlace.dataset.ruta === seccion) enlace.setAttribute('aria-current', 'page');
    else enlace.removeAttribute('aria-current');
  }
}

/** Lleva el foco al encabezado principal de la vista. */
export function enfocarTitulo(contenedor) {
  const h1 = contenedor.querySelector('h1');
  if (h1) {
    h1.setAttribute('tabindex', '-1');
    h1.focus({ preventScroll: false });
  }
}
