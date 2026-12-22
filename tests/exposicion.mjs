/* Mi exposición (T5): tamaño grande, dibujos anteriores, ver y pasar, seguir pintando, compartir,
   borrar, respaldo y límite.  node tools/build.mjs && node tests/exposicion.mjs [carpeta para capturas] */
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirApp, pasarPin, teclearPin, abrirSeccion, tocarActividad } from './base.mjs';

const capturas = process.argv[2];
const { pagina, errores, cerrar } = await abrirApp();
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${!ok && detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const esperar = (ms = 350) => pagina.waitForTimeout(ms);
const foto = async (n) => { if (capturas) await pagina.screenshot({ path: `${capturas}/${n}.png` }); };
const lista = () => pagina.evaluate(() => JSON.parse(localStorage.getItem('lucia_p0_galeria') || '[]'));
const grandes = () => pagina.evaluate(() => new Promise((ok) => {
  const rq = indexedDB.open('lucia_galeria', 1);
  rq.onupgradeneeded = () => rq.result.createObjectStore('obras');
  rq.onsuccess = () => {
    const st = rq.result.transaction('obras').objectStore('obras'), k = st.getAllKeys(), v = st.getAll();
    v.onsuccess = () => Promise.all(v.result.map((u, i) => new Promise((listo) => { const im = new Image(); im.onload = () => listo([k.result[i], im.width, im.height]); im.src = u; }))).then((r) => ok(Object.fromEntries(r.map((x) => [x[0], [x[1], x[2]]]))));
  };
}));
async function trazo(fy) {
  const r = await pagina.locator('.libre-hoja').boundingBox();
  await pagina.mouse.move(r.x + r.width * 0.2, r.y + r.height * fy); await pagina.mouse.down();
  await pagina.mouse.move(r.x + r.width * 0.8, r.y + r.height * fy, { steps: 6 }); await pagina.mouse.up();
}
const colorEn = (fx, fy) => pagina.locator('.libre-hoja > canvas').evaluate((c, p) =>
  Array.from(c.getContext('2d').getImageData(Math.round(c.width * p[0]), Math.round(c.height * p[1]), 1, 1).data).slice(0, 3), [fx, fy]);
const oscuro = (c) => c[1] < 140;
async function entrar() {
  await pagina.reload();
  await teclearPin(pagina);
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.perfilcard').first().tap();
  await pagina.locator('.mundos').waitFor();
}
async function abrir(nombre) { await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, nombre); await esperar(700); }
const salirSiPregunta = async () => { const s = pagina.locator('.salir-dibujo').getByRole('button', { name: 'Salir' }); if (await s.count()) await s.tap(); };
async function colgar() {
  await pagina.getByRole('button', { name: 'Listo, colgar mi dibujo' }).tap();
  await pagina.locator('.libre-marco img').waitFor();
  await pagina.locator('.libre-pared').waitFor({ state: 'detached' });
}
async function pinAdultos() { await pagina.getByRole('button', { name: 'Para adultos: compartir o borrar' }).tap(); await teclearPin(pagina); await pagina.locator('.ver-opciones').waitFor(); }

try {
  await pasarPin(pagina);
  // un dibujo de la versión anterior: miniatura cuadrada de 240 px, sin versión grande
  const viejo = await pagina.evaluate(() => {
    const c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, 240, 240); x.fillStyle = '#4cc26b'; x.fillRect(60, 60, 120, 120);
    const url = c.toDataURL('image/png');
    localStorage.setItem('lucia_p0_galeria', JSON.stringify([{ id: 1000, url }]));
    return url;
  });
  await entrar();

  console.log('Guardar en grande');
  await abrir('Pintar');
  await trazo(0.3);
  await colgar();
  let l = await lista(), g = await grandes();
  const nuevo = l[1], medida = g['p0:' + nuevo.id] || [0, 0];
  comprobar('el dibujo anterior sigue igual', l[0].url === viejo && l.length === 2);
  comprobar('lado mayor ≥ 1200 px', Math.max(...medida) >= 1200, medida);
  comprobar('con su proporción', Math.abs(medida[0] / medida[1] - nuevo.w / nuevo.h) < 0.01, { medida, nuevo: [nuevo.w, nuevo.h] });
  const mini = await pagina.evaluate((u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok([i.width, i.height]); i.src = u; }), nuevo.url);
  comprobar('miniatura de 320 px', Math.max(...mini) === 320 && nuevo.url.length < 60000, { mini, chars: nuevo.url.length });

  console.log('Ver y pasar');
  await abrir('Mi exposición');
  comprobar('se ven los dos', await pagina.locator('.galeria-item').count() === 2);
  await foto('expo');
  await pagina.locator('.galeria-item').first().tap(); await esperar(500);
  const ancho = () => pagina.locator('.ver-lienzo img').evaluate((i) => Math.max(i.naturalWidth, i.naturalHeight));
  comprobar('se abre en grande (≥ 1200 px)', await ancho() >= 1200, await ancho());
  const cortados = await pagina.locator('.ver-obra button:visible').evaluateAll((bs) => bs.filter((b) => {
    const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return !b.contains(t) || r.width < 64 || r.height < 64;
  }).map((b) => b.getAttribute('aria-label')));
  comprobar('botones enteros y de 64 px', !cortados.length, cortados);
  await foto('expo-ver');
  const cdp = await pagina.context().newCDPSession(pagina);
  const dedo = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: 500, id: 1 }] });
  await dedo('touchStart', 600); await dedo('touchMove', 400); await dedo('touchMove', 250); await dedo('touchEnd'); await esperar();
  comprobar('pasar con el dedo muestra el anterior', await pagina.locator('.ver-lienzo img').getAttribute('src') === viejo);
  await pagina.getByRole('button', { name: 'Dibujo anterior' }).tap(); await esperar();
  comprobar('la flecha vuelve', await ancho() >= 1200);
  await pagina.getByRole('button', { name: 'Cerrar' }).tap();

  console.log('Seguir pintando');
  await abrir('Pintar');
  await trazo(0.8);          // dibujo a medias en la hoja nueva
  await esperar(1300);
  await abrir('Mi exposición'); await salirSiPregunta();
  await pagina.locator('.galeria-item').first().tap();
  await pagina.getByRole('button', { name: 'Seguir pintando' }).tap(); await salirSiPregunta(); await esperar(900);
  comprobar('el dibujo guardado está en la hoja', oscuro(await colorEn(0.5, 0.3)), await colorEn(0.5, 0.3));
  comprobar('sin mezclarse con el que estaba a medias', !oscuro(await colorEn(0.5, 0.8)));
  await trazo(0.55); await esperar(1300);
  await colgar();
  l = await lista();
  comprobar('se cuelga como dibujo nuevo y el original queda', l.length === 3 && l[1].url === nuevo.url && l[2].url !== nuevo.url, l.length);
  await abrir('Pintar');
  comprobar('el dibujo a medias sigue en la hoja nueva', oscuro(await colorEn(0.5, 0.8)) && !oscuro(await colorEn(0.5, 0.55)));

  console.log('Adultos');
  await abrir('Mi exposición'); await salirSiPregunta();
  await pagina.locator('.galeria-item').first().tap();
  await pagina.getByRole('button', { name: 'Para adultos: compartir o borrar' }).tap();
  comprobar('pide el PIN', await pagina.locator('.puerta').isVisible());
  await teclearPin(pagina); await pagina.locator('.ver-opciones').waitFor();
  await pagina.evaluate(() => { navigator.canShare = () => true; navigator.share = (d) => { window.__compartido = d.files.map((f) => [f.name, f.type, f.size]); return Promise.resolve(); }; });
  await pagina.getByRole('button', { name: 'Guardar o compartir' }).tap();
  const comp = await pagina.evaluate(() => window.__compartido);
  comprobar('comparte el archivo', comp && comp[0][1] === 'image/jpeg' && comp[0][2] > 5000, comp);
  await pagina.evaluate(() => { navigator.canShare = undefined; });
  const [bajada] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: 'Guardar o compartir' }).tap()]);
  comprobar('sin compartir, descarga', /^dibujo-.*\.jpg$/.test(bajada.suggestedFilename()), bajada.suggestedFilename());
  const borrado = (await lista())[2].id;
  await pagina.getByRole('button', { name: 'Borrar dibujo' }).tap();
  await pagina.getByRole('button', { name: 'Borrar', exact: true }).tap(); await esperar(500);
  comprobar('borra la miniatura y la versión grande', (await lista()).length === 2 && !((await grandes())['p0:' + borrado]));

  console.log('Respaldo');
  await pagina.reload();
  await teclearPin(pagina);
  await pagina.getByRole('button', { name: 'Abrir panel completo' }).tap();
  await pagina.locator('.tabs-adulto .tab-a', { hasText: 'Datos' }).tap();
  await pagina.getByRole('button', { name: 'Exportar progreso' }).tap();
  comprobar('pregunta si incluir los dibujos', await pagina.getByRole('button', { name: 'Sí, incluirlos' }).isVisible());
  const [d1] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: 'Sí, incluirlos' }).tap()]);
  const con = await readFile(await d1.path(), 'utf8');
  await pagina.getByRole('button', { name: 'Exportar progreso' }).tap();
  const [d2] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: 'Solo miniaturas' }).tap()]);
  const sin = JSON.parse(await readFile(await d2.path(), 'utf8'));
  comprobar('con dibujos grandes', Object.keys(JSON.parse(con).dibujos || {}).length === 1);
  comprobar('o solo miniaturas', !sin.dibujos && JSON.parse(sin.datos.lucia_p0_galeria).length === 2);
  await pagina.evaluate(() => new Promise((ok) => { const rq = indexedDB.open('lucia_galeria', 1); rq.onsuccess = () => { const t = rq.result.transaction('obras', 'readwrite'); t.objectStore('obras').clear(); t.oncomplete = () => ok(); }; }));
  const archivo = join(tmpdir(), 'respaldo-prueba.json');
  await writeFile(archivo, con);
  await pagina.locator('input[type=file]').setInputFiles(archivo);
  await pagina.getByRole('button', { name: 'Importar', exact: true }).tap(); await esperar(900);
  l = await lista(); g = await grandes();
  comprobar('importar recupera la versión grande', Object.keys(g).length === 1 && Math.max(...Object.values(g)[0]) >= 1200, g);
  comprobar('y conserva tamaño y marca de cada dibujo', l.length === 2 && l[1].hd === true && l[1].w > 0, l.map((x) => [x.hd, x.w]));

  console.log('Límite');
  await pagina.evaluate(() => { const l = JSON.parse(localStorage.getItem('lucia_p0_galeria'));
    const tpl = l[0]; const c = document.createElement('canvas'); c.width = c.height = 8; const url = c.toDataURL('image/png');
    localStorage.setItem('lucia_p0_galeria', JSON.stringify(Array.from({ length: 100 }, (_, i) => ({ id: 2000 + i, url })))); });
  await entrar(); await abrir('Pintar'); await trazo(0.4);
  await pagina.getByRole('button', { name: 'Listo, colgar mi dibujo' }).tap(); await esperar(900);
  comprobar('con 100 dibujos no entra otro ni se borra ninguno', (await lista()).length === 100 && !(await pagina.locator('.libre-marco').count()));
} catch (e) {
  fallos++;
  console.log('  ✗ ' + e.message.split('\n').slice(0, 4).join(' '));
} finally {
  await cerrar();
}

if (errores.length) console.log(errores.join('\n'));
console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
process.exit(fallos || errores.length ? 1 : 0);
