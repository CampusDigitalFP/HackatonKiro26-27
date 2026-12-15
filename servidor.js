// Servidor estático mínimo, sin dependencias. Solo sirve archivos de la carpeta del proyecto.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(fileURLToPath(new URL('.', import.meta.url)));
const PUERTO = Number(process.env.PORT) || 3000;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// Carpetas y archivos que no se deben servir.
const BLOQUEADOS = ['.git', '.kiro', 'node_modules', 'tests'];

function resolverRuta(urlPeticion) {
  let ruta;
  try {
    ruta = decodeURIComponent(new URL(urlPeticion, 'http://localhost').pathname);
  } catch {
    return null;
  }
  if (ruta.includes('\0')) return null;
  if (ruta.endsWith('/')) ruta += 'index.html';
  const absoluta = resolve(join(RAIZ, normalize(ruta)));
  if (absoluta !== RAIZ && !absoluta.startsWith(RAIZ + sep)) return null;
  const relativa = absoluta.slice(RAIZ.length + 1).split(sep);
  if (relativa.some((parte) => BLOQUEADOS.includes(parte))) return null;
  return absoluta;
}

const servidor = createServer(async (peticion, respuesta) => {
  if (peticion.method !== 'GET' && peticion.method !== 'HEAD') {
    respuesta.writeHead(405, { Allow: 'GET, HEAD' }).end('Método no permitido');
    return;
  }
  const archivo = resolverRuta(peticion.url ?? '/');
  if (!archivo) {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
    return;
  }
  try {
    const contenido = await readFile(archivo);
    respuesta.writeHead(200, {
      'Content-Type': TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    });
    respuesta.end(peticion.method === 'HEAD' ? undefined : contenido);
  } catch {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('No encontrado');
  }
});

servidor.listen(PUERTO, () => {
  console.log(`Aplicación disponible en http://localhost:${PUERTO}/`);
});
