// T6: Colorear. node tools/build.mjs && node tests/colorear.mjs
import { abrirApp, pasarPin, abrirSeccion, tocarActividad } from './base.mjs';

const { pagina, errores, cerrar } = await abrirApp();
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${!ok && detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const esperar = (ms = 400) => pagina.waitForTimeout(ms);
const cdp = await pagina.context().newCDPSession(pagina);
const toque = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y]) => ({ x, y, id: 1 })) });
async function dedo(a, b) {
  await toque('touchStart', [a]);
  for (let i = 1; i <= 10; i++) await toque('touchMove', [[a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10]]);
  await toque('touchEnd', []);
}
const caja = (i) => pagina.locator(`.col-svg [data-i="${i}"]`).boundingBox();
const relleno = (i) => pagina.locator(`.col-svg [data-i="${i}"]`).getAttribute('data-p');
/* Cuántos puntos con tinta hay en la capa del dedo, dentro y fuera de una zona. */
const tintaEn = (i) => pagina.evaluate((i) => {
  const c = document.querySelector('.col-tinta'), r = c.getBoundingClientRect(), z = document.querySelector(`.col-svg [data-i="${i}"]`);
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, esc = c.width / r.width, m = z.getScreenCTM().inverse();
  let dentro = 0, fuera = 0;
  for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) {
    if (d[(y * c.width + x) * 4 + 3] < 200) continue;
    const q = new DOMPoint(r.x + x / esc, r.y + y / esc).matrixTransform(m);
    if (z.isPointInFill(q)) dentro++; else fuera++;
  }
  return { dentro, fuera };
}, i);

await pasarPin(pagina);
await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, 'Colorear');

console.log('galería');
const grupos = await pagina.locator('.col-grupo-t').allTextContents();
comprobar('grupos Animales, Transporte, Naturaleza y Fantasía', grupos.join() === 'Animales,Transporte,Naturaleza,Fantasía', grupos);
const minis = await pagina.locator('.col-mini').count();
comprobar('están los 38 dibujos, sin repetir', minis === 38 && new Set(await pagina.locator('.col-mini').evaluateAll((l) => l.map((b) => b.dataset.fig))).size === 38, minis);

console.log('pantalla');
await pagina.locator('[data-fig="gato"]').tap(); await esperar(700);
const hoja = await pagina.locator('.col-pila').boundingBox();
comprobar('el lienzo mide ≥ 650 px en 810×1080', hoja.width >= 650 && hoja.height >= 650, hoja);

console.log('tocar');
let ojo = await caja(10);
await pagina.touchscreen.tap(ojo.x - 15, ojo.y + ojo.height / 2); await esperar();
comprobar('un toque a 15 px del ojo del gato lo pinta', await relleno(10) !== null, { cabeza: await relleno(7) });
comprobar('y no pinta la cabeza', await relleno(7) === null);
const h = await pagina.locator('.col-pila').boundingBox();
const cola = await caja(0);
await pagina.touchscreen.tap(cola.x + cola.width + 12, cola.y + cola.height / 2); await esperar();
comprobar('un toque fuera, cerca de la cola, la pinta', await relleno(0) !== null);
await pagina.touchscreen.tap(h.x + 12, h.y + 12); await esperar();
comprobar('un toque lejos de todo no pinta nada', await pagina.locator('.col-svg [data-p]').count() === 2);

console.log('pintar con el dedo');
await pagina.getByRole('button', { name: 'Pintar con el dedo' }).tap(); await esperar();
const cuerpo = await caja(1);
const ini = [cuerpo.x + 18, cuerpo.y + cuerpo.height * 0.5];
await dedo(ini, [h.x + 10, ini[1]]); await dedo(ini, [ini[0] + 30, h.y + h.height - 8]); await esperar();
let t = await tintaEn(1);
comprobar('pinta dentro de la zona donde empezó', t.dentro > 20, t);
comprobar('y no se sale de ella', t.fuera <= t.dentro * 0.03 + 3, t);
await pagina.getByRole('button', { name: 'Deshacer' }).tap(); await pagina.getByRole('button', { name: 'Deshacer' }).tap(); await esperar();
comprobar('deshacer quita lo pintado con el dedo', (await tintaEn(1)).dentro === 0);
await dedo(ini, [ini[0] + 40, ini[1] + 10]); await esperar();
await pagina.getByRole('button', { name: 'Tocar para rellenar' }).tap();
await pagina.getByRole('button', { name: 'Color Azul', exact: true }).tap().catch(() => pagina.locator('.col-color').nth(5).tap());
const otra = await caja(1);
await pagina.touchscreen.tap(otra.x + 18, otra.y + otra.height * 0.5); await esperar();
comprobar('rellenar una zona pintada a dedo quita la tinta', (await tintaEn(1)).dentro === 0 && await relleno(1) !== null);
await pagina.getByRole('button', { name: 'Deshacer' }).tap(); await esperar();
comprobar('y deshacer la devuelve', (await tintaEn(1)).dentro > 20 && !(await relleno(1)), [await tintaEn(1), await relleno(1)]);

console.log('salir y volver');
const antes = { ojo: await relleno(10), tinta: (await tintaEn(1)).dentro };
await pagina.getByRole('button', { name: 'Elegir otro dibujo' }).tap(); await esperar(600);
if (await pagina.locator('.salir-dibujo').count()) await pagina.locator('.salir-dibujo button', { hasText: /salir/i }).first().tap();
await esperar(900);
const mini = pagina.locator('[data-fig="gato"]');
if (process.env.FOTOS) await pagina.screenshot({ path: process.env.FOTOS + '/galeria.png' });
comprobar('la galería muestra el gato a medias, con sus colores',
  /medias/.test(await mini.getAttribute('class')) && await mini.locator('img').count() === 1 &&
  await mini.locator('.region').evaluateAll((r) => r.some((x) => /rgb|url/.test(x.style.fill) && !/255, 255, 255/.test(x.style.fill))));
await pagina.reload();
for (const d of '1234') await pagina.locator(`.puerta .pin-tecla[aria-label="${d}"]`).tap();
await pagina.locator('#ipEmpezar').tap(); await pagina.locator('.perfilcard').first().tap(); await pagina.locator('.mundos').waitFor();
await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, 'Colorear');
await pagina.locator('[data-fig="gato"]').tap(); await esperar(1200);
comprobar('tras recargar conserva los colores', await relleno(10) === antes.ojo, await relleno(10));
comprobar('y lo pintado con el dedo', Math.abs((await tintaEn(1)).dentro - antes.tinta) <= antes.tinta * 0.1, [antes.tinta, await tintaEn(1)]);

console.log('terminar');
const faltan = await pagina.evaluate(() => [...document.querySelectorAll('.col-svg [data-i]')]
  .filter((r) => !r.dataset.p).map((r) => [r.dataset.i, Math.min(r.getBoundingClientRect().width, r.getBoundingClientRect().height)]));
for (const [i, lado] of faltan) {
  if (lado < 44) continue;
  await pagina.evaluate((i) => {
    const z = document.querySelector(`.col-svg [data-i="${i}"]`), b = z.getBoundingClientRect();
    for (let y = b.y + 3; y < b.bottom; y += 5) for (let x = b.x + 3; x < b.right; x += 5)
      if (document.elementsFromPoint(x, y).find((e) => e.hasAttribute('data-i')) === z) {
        window.__p = [x, y]; return;
      }
  }, i);
  const [x, y] = await pagina.evaluate(() => window.__p);
  // Junto a una zona pequeña, el primer toque puede pintar esa: se insiste.
  for (let n = 0; n < 4 && !(await relleno(i)); n++) { await pagina.touchscreen.tap(x, y); await esperar(150); }
  if (await pagina.locator('.col-fiesta').count()) break;
}
await pagina.locator('.col-fiesta').waitFor({ timeout: 8000 }).catch(() => {});
comprobar('termina aunque queden zonas de menos de 44 px', await pagina.locator('.col-fiesta').count() === 1,
  await pagina.evaluate(() => [...document.querySelectorAll('.col-svg [data-i]')].filter((r) => !r.dataset.p).map((r) => r.dataset.i)));

if (process.env.FOTO) await pagina.screenshot({ path: process.env.FOTO });
console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
errores.slice(0, 5).forEach((e) => console.log('   ' + e));
await cerrar();
process.exit(fallos || errores.length ? 1 : 0);
