/* Base común de las pruebas: servidor local, iPad táctil, paso del PIN y navegación.
   Necesita Playwright instalado (no es dependencia de la app). */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, dirname, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml', '.png': 'image/png' };
export const PIN = '1234';
export const NOMBRE = 'Mateo';

export function servir() {
  const srv = createServer(async (req, res) => {
    try {
      let ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (ruta.endsWith('/')) ruta += 'index.html';
      const archivo = normalize(join(raiz, ruta));
      if (!archivo.startsWith(raiz + sep)) throw new Error('fuera');
      const datos = await readFile(archivo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(archivo)] || 'application/octet-stream' });
      res.end(datos);
    } catch { res.writeHead(404); res.end('no'); }
  });
  return new Promise((ok) => srv.listen(0, '127.0.0.1', () =>
    ok({ url: `http://127.0.0.1:${srv.address().port}/`, cerrar: () => srv.close() })));
}

/* Abre la app en un iPad emulado (vertical, con toque). `errores` acumula fallos de página y de consola. */
export async function abrirApp() {
  const servidor = await servir();
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ viewport: { width: 810, height: 1080 }, hasTouch: true, isMobile: true,
    locale: 'es-CO', serviceWorkers: 'block', reducedMotion: 'reduce' });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(8000);
  const errores = [];
  pagina.on('pageerror', (e) => errores.push('pageerror: ' + e.message));
  pagina.on('console', (m) => { if (m.type() === 'error') errores.push('consola: ' + m.text()); });
  await pagina.goto(servidor.url);
  const cerrar = async () => { await navegador.close(); servidor.cerrar(); };
  return { pagina, errores, cerrar };
}

export async function teclearPin(pagina, pin = PIN) {
  for (const d of pin) await pagina.locator(`.puerta .pin-tecla[aria-label="${d}"]`).tap();
}

/* Desde «¿Quién va a jugar?»: toca el jugador, escribe el PIN y deja abiertos sus ajustes. */
export async function elegirJugador(pagina, i = 0) {
  await pagina.locator('.perfilcard').nth(i).tap();
  await teclearPin(pagina);
  await pagina.locator('#ipEmpezar').waitFor();
}
export async function entrar(pagina, i = 0) {
  await elegirJugador(pagina, i);
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.mundos').waitFor();
}

/* Primer arranque: crea el PIN y el primer jugador, sin límite de tiempo y en dificultad «reto»
   (para ver todos los juegos), y queda en Inicio. */
export async function pasarPin(pagina) {
  await teclearPin(pagina);
  await pagina.getByText('Repite el PIN').waitFor();
  await pagina.waitForTimeout(800);
  await teclearPin(pagina);
  const nombre = pagina.locator('.asist-form input');
  await nombre.fill(NOMBRE);
  await pagina.locator('.asist-form').getByRole('button', { name: 'Guardar' }).tap();
  await pagina.locator('.ip-tiempos [data-min="0"]').tap();
  await pagina.getByRole('radio', { name: 'Reto' }).tap();
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.mundos').waitFor();
}

/* Va a una sección desde cualquier pantalla usando el menú de arriba. */
export async function abrirSeccion(pagina, clave) {
  // Pintar esconde la barra de arriba: primero se vuelve a Crear
  const volver = pagina.locator('.libre-volver');
  if (await volver.count()) {
    await volver.tap();
    const si = pagina.locator('.salir-dibujo').getByRole('button', { name: 'Salir' });
    if (await si.count()) await si.tap();
    await volver.waitFor({ state: 'detached' });
  }
  await pagina.locator('#btnMenu').tap();
  await pagina.locator(`#menuNav .menu-${clave}`).tap();
  // si había un dibujo sin guardar, confirma la salida
  const salir = pagina.locator('.salir-dibujo').getByRole('button', { name: 'Salir' });
  if (await salir.count()) await salir.tap();
}

/* Toca la tarjeta de actividad con ese nombre. */
export async function tocarActividad(pagina, nombre) {
  const tarjeta = pagina.locator(`#app button.act[aria-label="${nombre}"]`).first();
  await tarjeta.waitFor({ state: 'attached' });
  if (await tarjeta.isHidden()) {
    const n = await pagina.locator('#app .pag-punto').count();
    for (let i = 0; i < n && await tarjeta.isHidden(); i++) await pagina.locator('#app .pag-punto').nth(i).tap();
  }
  await tarjeta.tap();
}
