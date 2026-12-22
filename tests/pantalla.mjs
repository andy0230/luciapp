/* Pantalla de Pintar (T4): tamaño de la hoja, botones enteros y de 64 px, fondos, stickers y cronómetro.
   node tools/build.mjs && node tests/pantalla.mjs [carpeta para capturas] */
import { abrirApp, pasarPin, abrirSeccion, tocarActividad } from './base.mjs';

const capturas = process.argv[2];
const { pagina, errores, cerrar } = await abrirApp();
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const esperar = (ms = 350) => pagina.waitForTimeout(ms);
const medir = () => pagina.evaluate(() => {
  const W = innerWidth, H = innerHeight, h = document.querySelector('.libre-hoja').getBoundingClientRect();
  const botones = [...document.querySelectorAll('.libre button')].filter((b) => b.offsetParent);
  const cortados = botones.filter((b) => {
    const r = b.getBoundingClientRect();
    const fuera = r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5;
    // tapado o recortado por un contenedor: en sus cuatro lados debe tocarse el propio botón
    const tapado = [[0.5, 0.12], [0.5, 0.88], [0.12, 0.5], [0.88, 0.5]].some(([x, y]) => {
      const t = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
      return !t || !(b === t || b.contains(t));
    });
    return fuera || tapado;
  }).map((b) => b.getAttribute('aria-label'));
  const chicos = botones.filter((b) => b.offsetWidth < 64 || b.offsetHeight < 64).map((b) => b.getAttribute('aria-label') + ' ' + b.offsetWidth + 'x' + b.offsetHeight);
  return { porcentaje: Math.round(h.width * h.height / (W * H) * 100), alto: Math.round(h.height), botones: botones.length, cortados, chicos };
});

try {
  await pasarPin(pagina);
  await abrirSeccion(pagina, 'crear');
  await tocarActividad(pagina, 'Pintar');
  await esperar(600);
  for (const [w, h, minimo] of [[810, 1080, { porcentaje: 62 }], [1080, 810, { porcentaje: 55 }], [844, 390, { alto: 250 }],
    [1024, 768, { porcentaje: 55 }], [768, 1024, { porcentaje: 60 }], [1366, 650, { porcentaje: 50 }], [390, 844, { alto: 250 }], [667, 375, { alto: 250 }]]) {
    await pagina.setViewportSize({ width: w, height: h }); await esperar();
    const m = await medir();
    const ok = m.porcentaje >= (minimo.porcentaje || 0) && m.alto >= (minimo.alto || 0);
    console.log(`${w}×${h}`);
    comprobar(`hoja ${m.porcentaje} % y ${m.alto} px de alto`, ok, ok ? undefined : minimo);
    comprobar(`${m.botones} botones enteros`, !m.cortados.length, m.cortados.length ? m.cortados : undefined);
    comprobar('todos de 64 px o más', !m.chicos.length, m.chicos.length ? m.chicos : undefined);
    if (capturas) await pagina.screenshot({ path: `${capturas}/pintar-${w}x${h}.png` });
  }
  await pagina.setViewportSize({ width: 810, height: 1080 }); await esperar();

  console.log('Detalles');
  comprobar('sin banner, pestañas ni barra de arriba', await pagina.evaluate(() =>
    !document.querySelector('#app .tabs, #app .crea-cab') && !document.querySelector('#btnMenu').offsetParent));
  const color = () => pagina.locator('.libre-hoja > canvas').evaluate((c) => Array.from(c.getContext('2d').getImageData(20, 20, 1, 1).data).slice(0, 3));
  await pagina.getByRole('button', { name: 'Fondo: noche' }).tap(); await esperar();
  comprobar('el fondo noche se ve', (await color())[2] < 140, await color());
  await pagina.getByRole('button', { name: 'Stickers', exact: true }).tap();
  await pagina.locator('.col-cajon-s').first().tap(); await esperar();
  const tintaAntes = await pagina.locator('.libre-hoja > canvas').screenshot();
  const r = await pagina.locator('.libre-hoja').boundingBox();
  await pagina.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); await esperar();
  comprobar('el sticker se estampa', !tintaAntes.equals(await pagina.locator('.libre-hoja > canvas').screenshot()));
  comprobar('al pintar, los fondos se quitan', !(await pagina.locator('.libre-fondos').isVisible()));
  if (capturas) await pagina.screenshot({ path: `${capturas}/pintar-sticker.png` });
  await esperar(1200);
  await pagina.getByRole('button', { name: 'Volver' }).tap();
  const salir = pagina.locator('.salir-dibujo').getByRole('button', { name: 'Salir' });
  if (await salir.count()) await salir.tap();
  await esperar();
  comprobar('al salir vuelve la barra de arriba', await pagina.locator('#btnMenu').isVisible());
  await tocarActividad(pagina, 'Pintar'); await esperar(700);
  comprobar('vuelven el dibujo y el fondo', (await color())[2] < 140 && !(await pagina.locator('.libre-fondos').isVisible()));
  await pagina.getByRole('button', { name: 'Listo, colgar mi dibujo' }).tap(); await esperar(900);
  if (capturas) await pagina.screenshot({ path: `${capturas}/pintar-listo.png` });

  console.log('Dibujo a medias de la versión anterior');
  await pagina.getByRole('button', { name: 'Seguir pintando' }).waitFor({ state: 'detached' });
  await pagina.getByRole('button', { name: 'Volver' }).tap();
  if (await salir.count()) await salir.tap();
  await pagina.evaluate(() => new Promise((ok) => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 200;
    const x = c.getContext('2d'); x.fillStyle = '#4d8bff'; x.fillRect(0, 0, 200, 200);
    const rq = indexedDB.open('lucia_borradores', 1);
    rq.onsuccess = () => { const t = rq.result.transaction('b', 'readwrite');
      t.objectStore('b').put({ x: -50, y: -50, w: 100, h: 100, img: c.toDataURL('image/png'), extra: null }, 'p0:dibujar'); t.oncomplete = () => ok(); };
  }));
  await pagina.reload();   // sin la copia en memoria
  for (const d of '1234') await pagina.locator(`.puerta .pin-tecla[aria-label="${d}"]`).tap();
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.perfilcard').first().tap();
  await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, 'Pintar'); await esperar(900);
  const centro = await pagina.locator('.libre-hoja > canvas').evaluate((c) => Array.from(c.getContext('2d').getImageData(c.width / 2, c.height / 2, 1, 1).data).slice(0, 3));
  comprobar('aparece en la hoja nueva', centro[2] > 240 && centro[0] < 90, centro);

  console.log('Cronómetro');
  await pagina.reload();
  for (const d of '1234') await pagina.locator(`.puerta .pin-tecla[aria-label="${d}"]`).tap();
  await pagina.locator('.ip-tiempos [data-min]:not([data-min="0"])').first().tap();
  await pagina.locator('#ipEmpezar').tap();
  await pagina.locator('.perfilcard').first().tap();
  await abrirSeccion(pagina, 'crear'); await tocarActividad(pagina, 'Pintar'); await esperar(1500);
  const crono = await pagina.locator('.crono').boundingBox();
  comprobar('es una línea de 6 px', !!crono && Math.round(crono.height) === 6, crono && crono.height);
  if (capturas) await pagina.screenshot({ path: `${capturas}/pintar-crono.png` });
} catch (e) {
  fallos++;
  console.log('  ✗ ' + e.message.split('\n').slice(0, 4).join(' '));
} finally {
  await cerrar();
}

if (errores.length) console.log(errores.join('\n'));
console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
process.exit(fallos || errores.length ? 1 : 0);
