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

/* Primer arranque: crea el PIN, deja el tiempo sin límite y dificultad «reto» (para ver todos los juegos),
   crea el primer jugador y queda en Inicio. */
export async function pasarPin(pagina) {
  await teclearPin(pagina);
  await pagina.getByText('Repite el PIN').waitFor();
  await pagina.waitForTimeout(800);
  await teclearPin(pagina);
  await pagina.locator('#ipEmpezar').waitFor();
  await pagina.locator('.ip-tiempos [data-min="0"]').tap();
  await pagina.locator('#ipEmpezar').tap();
  const nombre = pagina.locator('.asist-form input');
  if (await nombre.count()) {
    await nombre.fill(NOMBRE);
    await pagina.locator('.asist-form').getByRole('button', { name: 'Guardar' }).tap();
  } else {
    await pagina.locator('.perfilcard').first().tap();
  }
  await pagina.locator('.mundos').waitFor();
  await ponerDificultad(pagina, 'reto');
}

/* La dificultad se elige en la configuración de papá, que sale al recargar. */
async function ponerDificultad(pagina, valor) {
  await pagina.reload();
  await teclearPin(pagina);
  const texto = { facil: 'Fácil', normal: 'Normal', reto: 'Reto' }[valor];
  await pagina.locator('.ip-perfil').first().getByRole('radio', { name: texto }).tap();
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.perfilcard').first().tap();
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
  await pagina.locator(`#app button.act[aria-label="${nombre}"]`).first().tap();
}
