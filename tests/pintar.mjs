/* Ningún dibujo se pierde ni se deforme (T1): giro, palma, lápiz, ratón, recarga y descanso.
   node tools/build.mjs && node tests/pintar.mjs */
import { abrirApp, pasarPin, abrirSeccion, tocarActividad, teclearPin } from './base.mjs';

const VERTICAL = { width: 810, height: 1080 }, HORIZONTAL = { width: 1080, height: 810 };
const { pagina, errores, cerrar } = await abrirApp();
await pagina.addInitScript(() => {
  window.__dicho = [];
  const hablar = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = (u) => { window.__dicho.push(u.text); hablar(u); };
});
const cdp = await pagina.context().newCDPSession(pagina);
let fallos = 0;

function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${!ok && detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const esperar = (ms = 300) => pagina.waitForTimeout(ms);
const toque = (type, puntos) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map(([x, y, id]) => ({ x, y, id })) });
async function dedo(a, b) {
  await toque('touchStart', [[...a, 1]]);
  for (let i = 1; i <= 8; i++) await toque('touchMove', [[a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8, 1]]);
  await toque('touchEnd', []);
}
/* Punto de la pantalla a una fracción (fx,fy) del lienzo. */
async function en(fx, fy) {
  const r = await pagina.locator('#app .lienzo-wrap > canvas').boundingBox();
  return [Math.round(r.x + r.width * fx), Math.round(r.y + r.height * fy)];
}
/* Color del lienzo bajo un punto de la pantalla: 'blanco' o '#rrggbb'. */
const color = ([x, y]) => pagina.locator('#app .lienzo-wrap > canvas').evaluate((cv, p) => {
  const r = cv.getBoundingClientRect(), e = cv.width / cv.clientWidth;
  const d = cv.getContext('2d').getImageData(Math.round((p[0] - r.x - cv.clientLeft) * e), Math.round((p[1] - r.y - cv.clientTop) * e), 1, 1).data;
  return d[0] > 250 && d[1] > 250 && d[2] > 250 ? 'blanco' : '#' + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, '0')).join('');
}, [x, y]);
const ROJO = '#ff4d4d';
/* Distancia (px) entre el punto tocado y el centro de la tinta, medida en cruz. */
async function desvio([x, y]) {
  let peor = 0;
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const tinta = [];
    for (let i = -30; i <= 30; i++) if (await color([x + dx * i, y + dy * i]) !== 'blanco') tinta.push(i);
    if (!tinta.length) return 999;
    peor = Math.max(peor, Math.abs((tinta[0] + tinta[tinta.length - 1]) / 2));
  }
  return peor;
}
/* Cuántos píxeles de pantalla tienen tinta del color dado. */
const contar = (hex) => pagina.locator('#app .lienzo-wrap > canvas').evaluate((cv, h) => {
  const rgb = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i] === rgb[0] && d[i + 1] === rgb[1] && d[i + 2] === rgb[2]) n++;
  return Math.round(n / (cv.width / cv.clientWidth) ** 2);
}, hex);
async function mantenerBorrador() {
  const r = await pagina.locator('[data-util="borrador"]').boundingBox();
  await toque('touchStart', [[r.x + r.width / 2, r.y + r.height / 2, 9]]);
  await esperar(1300);
  await toque('touchEnd', []);
  await esperar();
}
async function abrirCrear(nombre) {
  await abrirSeccion(pagina, 'crear');
  await tocarActividad(pagina, nombre);
  await esperar(500);
}
async function recargar() {
  await esperar(1300);   // el borrador se guarda 1 s después de soltar
  await pagina.reload();
  await teclearPin(pagina);
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.perfilcard').first().tap();
  await pagina.locator('.mundos').waitFor();
}

try {
  await pasarPin(pagina);

  console.log('Pintar');
  await abrirCrear('Pintar');
  await dedo(await en(0.3, 0.5), await en(0.7, 0.5));
  const area0 = await contar(ROJO);
  comprobar('pinta con el dedo', await color(await en(0.5, 0.5)) === ROJO);
  await pagina.setViewportSize(HORIZONTAL); await esperar();
  const area1 = await contar(ROJO);
  comprobar('al girar, el dibujo sigue sin deformarse', Math.abs(area1 - area0) / area0 < 0.06, { area0, area1 });
  for (const f of [[0.2, 0.2], [0.8, 0.8]]) {
    const p = await en(...f);
    await dedo(p, p);
    const d = await desvio(p);
    comprobar(`tras girar, tinta a ≤ 3 px del dedo (${f})`, d <= 3, d);
  }
  for (let i = 0; i < 3; i++) { await pagina.setViewportSize(VERTICAL); await esperar(150); await pagina.setViewportSize(HORIZONTAL); await esperar(150); }
  await pagina.setViewportSize(VERTICAL); await esperar();
  comprobar('tras varios giros no se encoge', await contar(ROJO) >= area0 * 0.9 && await color(await en(0.32, 0.5)) !== undefined, { area0, ahora: await contar(ROJO) });

  await mantenerBorrador();
  comprobar('mantener el borrador 1 s limpia la hoja', await contar(ROJO) === 0);
  await pagina.getByRole('button', { name: 'Deshacer' }).tap(); await esperar();
  comprobar('y deshacer recupera el dibujo', await contar(ROJO) > area0 * 0.9);
  await mantenerBorrador();
  await pagina.locator('[data-util="pincel"]').tap();
  const a = await en(0.25, 0.3), palma = await en(0.75, 0.7);
  await toque('touchStart', [[...a, 1]]);
  await toque('touchStart', [[...a, 1], [...palma, 2]]);
  for (let i = 1; i <= 8; i++) await toque('touchMove', [[a[0] + i * 8, a[1], 1], [palma[0], palma[1] + i * 3, 2]]);
  await toque('touchEnd', []);
  comprobar('con la palma apoyada, el punto medio sigue blanco', await color(await en(0.5, 0.5)) === 'blanco');
  comprobar('la palma no deja marca', await color(palma) === 'blanco');
  comprobar('el dedo sí pintó', await color([a[0] + 40, a[1]]) === ROJO);

  // lápiz: aunque la mano esté apoyada primero, el lápiz dibuja
  const mano = await en(0.8, 0.85), l1 = await en(0.2, 0.75), l2 = await en(0.5, 0.75);
  await toque('touchStart', [[...mano, 7]]);
  const lapiz = (type, [x, y]) => cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'pen' });
  await lapiz('mousePressed', l1);
  await toque('touchMove', [[mano[0] - 60, mano[1], 7]]);
  await lapiz('mouseMoved', l2);
  await lapiz('mouseReleased', l2);
  await toque('touchEnd', []);
  comprobar('el lápiz dibuja con la mano apoyada', await color(await en(0.35, 0.75)) === ROJO);
  comprobar('la mano no raya mientras dibuja el lápiz', await color([mano[0] - 40, mano[1]]) === 'blanco');

  await recargar();
  await abrirCrear('Pintar');
  comprobar('tras recargar, el dibujo reaparece', await color([a[0] + 40, a[1]]) === ROJO && await color(await en(0.35, 0.75)) === ROJO);

  console.log('PC (ratón y ventana)');
  await pagina.setViewportSize({ width: 1366, height: 768 }); await esperar();
  const r1 = await en(0.6, 0.12);
  await pagina.mouse.move(...r1); await pagina.mouse.down(); await pagina.mouse.up();
  comprobar('el clic pinta donde está el puntero', await desvio(r1) <= 3, await desvio(r1));
  await pagina.setViewportSize({ width: 1000, height: 700 }); await esperar();
  const r2 = await en(0.7, 0.3);
  await pagina.mouse.move(...r2); await pagina.mouse.down(); await pagina.mouse.up();
  comprobar('tras cambiar la ventana, sigue en el puntero', await desvio(r2) <= 3, await desvio(r2));
  const antes = await contar(ROJO);
  const r3 = await en(0.5, 0.15);
  await pagina.mouse.click(...r3, { button: 'right' });
  comprobar('el clic derecho no pinta', await contar(ROJO) === antes);
  await pagina.setViewportSize(VERTICAL); await esperar();

  console.log('Descanso');
  await pagina.evaluate(() => {
    const hoy = new Date(), f = [hoy.getFullYear(), String(hoy.getMonth() + 1).padStart(2, '0'), String(hoy.getDate()).padStart(2, '0')].join('-');
    localStorage.setItem('lucia_p0_limite', '10');
    localStorage.setItem('__f', f);
  });
  await abrirSeccion(pagina, 'inicio');
  await pagina.locator('.binf-av').tap();   // volver a elegir jugador carga el límite
  await pagina.evaluate(() => localStorage.removeItem('lucia_p0_sesiones'));
  await pagina.evaluate(() => localStorage.setItem('lucia_p0_extra', JSON.stringify({ fecha: localStorage.getItem('__f'), base: -9.75 })));
  await pagina.locator('.perfilcard').first().tap();
  await abrirCrear('Pintar');
  const d1 = await en(0.2, 0.9);
  await dedo(d1, [d1[0] + 60, d1[1]]);
  const antesDescanso = await contar(ROJO);
  await pagina.locator('.descanso').waitFor({ timeout: 20000 });
  comprobar('avisa que guardó el dibujo', await pagina.evaluate(() => window.__dicho.some((t) => t.includes('Guardé tu dibujo'))),
    await pagina.evaluate(() => window.__dicho.slice(-3)));
  await pagina.evaluate(() => { localStorage.removeItem('lucia_p0_descanso'); localStorage.setItem('lucia_p0_limite', '0'); localStorage.removeItem('__f'); });
  await recargar();
  await abrirCrear('Pintar');
  // el lienzo cambia de alto sin el cronómetro, así que se compara la tinta y no la posición en pantalla
  const despues = await contar(ROJO);
  comprobar('tras el descanso, el dibujo reaparece', antesDescanso > 500 && Math.abs(despues - antesDescanso) / antesDescanso < 0.05, { antesDescanso, despues });
  await pagina.getByRole('button', { name: 'Listo, colgar mi dibujo' }).tap();
  await pagina.locator('.libre-marco img').waitFor();
  comprobar('«Listo» cuelga el dibujo', await pagina.evaluate(() => JSON.parse(localStorage.getItem('lucia_p0_galeria')).length === 1));
  await esperar(3200);
  await abrirCrear('Pintar');
  comprobar('ya guardado en la exposición, la hoja empieza en blanco', await contar(ROJO) === 0);

  console.log('Dibuja conmigo');
  const abrirCara = async () => { await abrirCrear('Dibuja conmigo'); await pagina.locator('[data-leccion="cara"]').tap(); await esperar(700); };
  await abrirCara();
  await pagina.getByRole('button', { name: 'Color rojo', exact: true }).tap(); await esperar();
  const c1 = await en(0.3, 0.3);
  await dedo(c1, [c1[0] + 80, c1[1]]);
  const conmigo = await contar(ROJO);
  await esperar(900);
  await pagina.getByRole('button', { name: 'Listo, sigo' }).tap();
  await esperar();
  comprobar('avanza al paso 2', (await pagina.locator('.crea-banner').innerText()).includes('dos ojos'));
  await recargar();
  await abrirCara();
  const vuelto = await contar(ROJO), paso = await pagina.locator('.crea-banner').innerText();
  comprobar('vuelven el dibujo y el paso', conmigo > 500 && Math.abs(vuelto - conmigo) / conmigo < 0.05 && paso.includes('dos ojos'), { conmigo, vuelto, paso });

  console.log('Trazar');
  await abrirCrear('Trazar');
  await pagina.getByRole('button', { name: 'Siguiente' }).tap(); await esperar(900);
  const huella = () => pagina.locator('.tz-huella').evaluateAll((l) => l.map((p) => p.getAttribute('points')));
  const hoja = await pagina.locator('.tz-hoja').boundingBox();
  const t1 = [hoja.x + hoja.width * 0.1, hoja.y + hoja.height * 0.15];
  await dedo(t1, [t1[0] + 60, t1[1]]);
  const hecha = await huella();
  await pagina.setViewportSize(HORIZONTAL); await esperar();
  await pagina.setViewportSize(VERTICAL); await esperar();
  comprobar('al girar y volver, el trazo sigue donde se hizo', hecha.length === 1 && JSON.stringify(await huella()) === JSON.stringify(hecha) && hecha[0].startsWith('10,15 '), hecha);
  await recargar();
  await abrirCrear('Trazar');
  comprobar('tras recargar, vuelve el trazo', JSON.stringify(await huella()) === JSON.stringify(hecha), await huella());

  console.log('Colorear');
  await abrirCrear('Colorear');
  await pagina.locator('[data-fig="gato"]').tap();
  await pagina.getByRole('button', { name: 'Pincel Rayas' }).tap();
  const regiones = pagina.locator('.col-svg .col-fig .region');
  const punto = await pagina.locator('.col-svg').evaluate((svg) => {   // un punto libre de la cabeza o el cuerpo
    const r = svg.getBoundingClientRect();
    for (let y = r.height * 0.75; y > 0; y -= 7) for (let x = r.width * 0.5; x < r.width; x += 7) {
      const t = document.elementFromPoint(r.x + x, r.y + y); if (t && t.classList.contains('region')) return [r.x + x, r.y + y];
    }
  });
  await pagina.touchscreen.tap(...punto); await esperar(900);
  await pagina.getByRole('button', { name: 'Stickers para decorar' }).tap();
  await pagina.locator('.col-cajon-s').first().tap();
  const caja = await pagina.locator('.col-svg').boundingBox();
  await pagina.touchscreen.tap(caja.x + caja.width * 0.15, caja.y + caja.height * 0.15);
  const estado = () => regiones.evaluateAll((rs) => rs.map((r) => r.getAttribute('data-p') || ''));
  const pintado = await estado();
  comprobar('pinta una región', pintado.some((p) => p.startsWith('url(#cp-rayas')), pintado);
  await recargar();
  await abrirCrear('Colorear');
  await pagina.locator('[data-fig="gato"]').tap(); await esperar(600);
  comprobar('tras recargar, vuelven los colores', JSON.stringify(await estado()) === JSON.stringify(pintado), await estado());
  comprobar('el patrón se ve (su definición existe)', await pagina.evaluate(() => !!document.querySelector('#col-defs [id^="cp-rayas"]')));
  comprobar('vuelve el sticker', await pagina.locator('.col-sticker').count() === 1);
  const guardados = () => pagina.evaluate(() => JSON.parse(localStorage.getItem('lucia_p0_galeria') || '[]').length);
  const antesGuardar = await guardados();
  await pagina.getByRole('button', { name: 'Guardar en mi exposición' }).tap(); await esperar(1500);
  comprobar('guarda el dibujo coloreado en la exposición', await guardados() === antesGuardar + 1);
  await pagina.getByRole('button', { name: 'Elegir otro dibujo' }).tap();
  const salir = pagina.locator('.salir-dibujo').getByRole('button', { name: 'Salir' });
  if (await salir.count()) await salir.tap();
  await pagina.locator('[data-fig="gato"]').tap(); await esperar(600);
  comprobar('al salir y volver, siguen los colores', JSON.stringify(await estado()) === JSON.stringify(pintado));
} catch (e) {
  fallos++;
  console.log('  ✗ ' + e.message.split('\n').slice(0, 4).join(' '));
} finally {
  await cerrar();
}

if (errores.length) console.log(errores.join('\n'));
console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
process.exit(fallos || errores.length ? 1 : 0);
