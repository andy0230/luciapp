// T7: Trazar y Dibuja conmigo. node tools/build.mjs && node tests/trazos.mjs
import { abrirApp, pasarPin, abrirSeccion, tocarActividad } from './base.mjs';

const { pagina, errores, cerrar } = await abrirApp();
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${!ok && detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const esperar = (ms = 400) => pagina.waitForTimeout(ms);
const abrir = async (n) => { await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, n); await esperar(700); };
/* Distancia en px del centro del punto verde a la línea del trazo que toca, y sus puntos en pantalla. */
const trazoActual = () => pagina.evaluate(() => {
  const svg = document.querySelector('.tz-hoja'), linea = svg.querySelector('.tz-guia'), ini = svg.querySelector('.tz-inicio');
  if (!linea) return null;
  const m = svg.getScreenCTM(), a = (x, y) => new DOMPoint(x, y).matrixTransform(m);
  const pts = linea.getAttribute('points').split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => a(x, y));
  const c = a(+ini.getAttribute('cx'), +ini.getAttribute('cy'));
  return { d: Math.hypot(c.x - pts[0].x, c.y - pts[0].y), pts: pts.map((p) => [p.x, p.y]) };
});
async function seguir(pts) {
  await pagina.mouse.move(...pts[0]); await pagina.mouse.down();
  for (const p of pts.slice(1)) await pagina.mouse.move(...p, { steps: 2 });
  await pagina.mouse.up();
}

await pasarPin(pagina);
console.log('Trazar');
await abrir('Trazar');
comprobar('empieza por líneas y curvas', await pagina.locator('[data-set="lineas"].sel').count() === 1);
const hoja = await pagina.locator('.tz-hoja').boundingBox();
comprobar('la hoja mide ≥ 650 px en 810×1080', hoja.width >= 650, hoja.width);
let t = await trazoActual();
await seguir([...t.pts].reverse().slice(0, 1).concat([t.pts.at(-1)]));
comprobar('empezar por el final no avanza', (await pagina.locator('.tz-guia').count()) === 1 && await pagina.locator('.tz-hecho').last().getAttribute('points') === '');

for (const [set, cuantos] of [['lineas', 7], ['abc', 27], ['num', 10]]) {
  await pagina.locator(`[data-set="${set}"]`).tap(); await esperar(500);
  let peorInicio = 0; const sinTerminar = [], vistos = [];
  for (let i = 0; i < cuantos; i++) {
    const ch = await pagina.locator('.tz-ch').textContent(); vistos.push(ch);
    let n = 0;
    while ((t = await trazoActual()) && n++ < 6) { peorInicio = Math.max(peorInicio, t.d); await seguir(t.pts); }
    if (await trazoActual()) sinTerminar.push(ch);
    await pagina.getByRole('button', { name: 'Siguiente' }).tap(); await esperar(60);
  }
  comprobar(`${set}: ${cuantos} distintos`, new Set(vistos).size === cuantos, vistos.join(''));
  comprobar(`${set}: el inicio está a 0 px del trazo`, peorInicio < 0.01, peorInicio);
  comprobar(`${set}: todos se completan siguiendo el camino`, sinTerminar.length === 0, sinTerminar);
}
await esperar(2000);
const antes = await pagina.locator('.tz-ch').textContent();
while ((t = await trazoActual())) await seguir(t.pts);
await esperar(2200);
comprobar('al terminar pasa solo al siguiente', await pagina.locator('.tz-ch').textContent() !== antes);

console.log('Dibuja conmigo');
await abrir('Dibuja conmigo');
const ids = await pagina.locator('[data-leccion]').evaluateAll((l) => l.map((b) => b.dataset.leccion));
comprobar('hay 12 lecciones', ids.join() === 'cara,sol,casa,flor,pez,gato,carro,arbol,mariposa,helado,cohete,barco', ids);
const galeria = () => pagina.evaluate(() => JSON.parse(localStorage.getItem('lucia_p0_galeria') || '[]').length);
const incompletas = [];
for (const id of ids) {
  const antesG = await galeria();
  await pagina.locator(`[data-leccion="${id}"]`).tap(); await pagina.locator('.tz-punteada').first().waitFor({ state: 'attached' }); await esperar(300);
  const h = await pagina.locator('.tz-hoja').boundingBox();
  await pagina.mouse.move(h.x + h.width * 0.3, h.y + h.height * 0.3); await pagina.mouse.down();
  await pagina.mouse.move(h.x + h.width * 0.7, h.y + h.height * 0.6, { steps: 4 }); await pagina.mouse.up();
  const listo = pagina.getByRole('button', { name: 'Listo, sigo' });
  for (let i = 0; i < 6 && await listo.isEnabled(); i++) { await listo.click(); await esperar(120); }
  await esperar(700);
  if (await listo.isEnabled() || await galeria() !== antesG + 1) incompletas.push(id);
  await pagina.getByRole('button', { name: 'Elegir otro dibujo' }).click(); await esperar(300);
  if (await pagina.locator('.salir-dibujo').count()) await pagina.locator('.salir-dibujo button', { hasText: /salir/i }).first().click();
  await pagina.locator('.crea-lecciones').waitFor();
}
comprobar('las 12 lecciones se completan y se cuelgan', incompletas.length === 0, incompletas);

console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
errores.slice(0, 5).forEach((e) => console.log('   ' + e));
await cerrar();
process.exit(fallos || errores.length ? 1 : 0);
