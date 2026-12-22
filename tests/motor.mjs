/* Motor de dibujo (T3), probado solo, sin la app: deshacer, guardar y cargar, pinceles, palma, giro,
   límite de trazos y fluidez con la CPU 4 veces más lenta.
   node tests/motor.mjs */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'js');
const navegador = await chromium.launch();
const pagina = await (await navegador.newContext({ viewport: { width: 810, height: 1080 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
const errores = [];
pagina.on('pageerror', (e) => errores.push(e.message));
await pagina.setContent('<meta name="viewport" content="width=device-width"><body style="margin:0"><canvas id="c" style="display:block;width:100vw;height:88vh"></canvas>');
for (const f of ['06-svg-propios.js', '69-motor-dibujo.js']) await pagina.addScriptTag({ content: readFileSync(join(src, f), 'utf8') });
await pagina.addScriptTag({ content: `
  window.errores = []; function registrarError(d, e) { errores.push(d + ' ' + e); }
  var cv = document.getElementById('c'), motor = crearMotor(cv);
  var PINCELES = ['pincel', 'crayon', 'marcador', 'aerosol', 'arcoiris', 'sello', 'borrador'];
  function ev(tipo, x, y, extra) { cv.dispatchEvent(new PointerEvent(tipo, Object.assign({ clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', buttons: 1, bubbles: true, cancelable: true }, extra))); }
  function trazo(x, y, dx, dy, extra) { ev('pointerdown', x, y, extra); for (var i = 1; i <= 10; i++) ev('pointermove', x + dx * i / 10, y + dy * i / 10 + Math.sin(i) * 8, extra); ev('pointerup', x + dx, y + dy, extra); }
  function px() { return cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; }
  function manchados() { var d = px(), n = 0; for (var i = 0; i < d.length; i += 4) if (d[i] < 250 || d[i + 1] < 250 || d[i + 2] < 250) n++; return n; }
  function distintos(a, b) { var n = 0; for (var i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 2 || Math.abs(a[i + 1] - b[i + 1]) > 2 || Math.abs(a[i + 2] - b[i + 2]) > 2) n++; return n; }
  function en(x, y) { var d = cv.getContext('2d').getImageData(Math.round(x * 2), Math.round(y * 2), 1, 1).data; return [d[0], d[1], d[2]]; }
  function treinta() { for (var i = 0; i < 30; i++) { motor.pincel(PINCELES[i % 7]); motor.color(['#ff4d4d', '#4d8bff', '#4cc26b'][i % 3]); motor.tamano(10 + i % 3 * 8); trazo(60 + (i % 6) * 110, 60 + Math.floor(i / 6) * 160, 120, 90); } }
` });
const run = (fn, a) => pagina.evaluate(fn, a);
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}

await pagina.waitForTimeout(300);
await run(() => new Promise((ok) => motorSello('⭐', ok)));

console.log('Deshacer y rehacer');
let r = await run(() => { treinta(); const n = manchados(), foto = px(); let veces = 0; while (motor.deshacer()) veces++; const blanco = manchados(); while (motor.rehacer()); return { n, veces, blanco, dif: distintos(foto, px()) }; });
comprobar('30 trazos dejan tinta', r.n > 20000);
comprobar('deshacer 30 deja la hoja blanca', r.veces === 30 && r.blanco === 0, { veces: r.veces, pixeles: r.blanco });
comprobar('rehacer 30 da la misma imagen', r.dif === 0, r.dif);

console.log('Guardar y cargar');
r = await run(async () => { const foto = px(), e = JSON.stringify(motor.estado()); motor.limpiar(); const vacio = manchados(); const ok = await motor.cargar(JSON.parse(e)); return { ok, vacio, dif: distintos(foto, px()), kb: Math.round(e.length / 1024) }; });
comprobar('limpiar deja la hoja blanca', r.vacio === 0);
comprobar('cargar(estado()) da la misma imagen', r.ok && r.dif === 0, { distintos: r.dif, kb: r.kb });
r = await run(() => { motor.pincel('pincel'); trazo(100, 700, 100, 0); const foto = px(); motor.limpiar(); motor.deshacer(); return distintos(foto, px()); });
comprobar('limpiar se puede deshacer', r === 0, r);

console.log('Pinceles');
r = await run(async () => {
  const sin = async () => { await motor.cargar({ v: 1, lado: 1200, trazos: [] }); };
  await sin(); motor.pincel('marcador'); motor.color('#4d8bff'); motor.tamano(30);
  trazo(200, 200, 300, 0); const una = en(350, 200);
  await sin(); ev('pointerdown', 200, 200); for (let v = 0; v < 6; v++) { ev('pointermove', 500, 200); ev('pointermove', 200, 200); } ev('pointerup', 200, 200); const ida = en(350, 200);
  trazo(350, 100, 0, 200); const cruce = en(350, 200);
  await sin(); motor.pincel('pincel'); trazo(200, 300, 300, 0); const antes = manchados(); motor.pincel('borrador'); trazo(200, 300, 300, 0); const despues = manchados();
  await sin(); motor.pincel('sello', '⭐'); motor.tamano(20); trazo(200, 400, 300, 0); const sello = manchados();
  return { una, ida, cruce, antes, despues, sello };
});
comprobar('el marcador es semitransparente', r.una[0] > 100 && r.una[0] < 220, r.una);
comprobar('no se acumula dentro del mismo trazo', Math.abs(r.ida[0] - r.una[0]) <= 8, r.ida);
comprobar('dos trazos cruzados sí se suman', r.cruce[0] < r.ida[0] - 15, r.cruce);
comprobar('el borrador quita la tinta', r.despues < r.antes * 0.1, [r.antes, r.despues]);
comprobar('el sello estampa la ilustración', r.sello > 3000);

console.log('Palma, lápiz y giro');
r = await run(async () => {
  await motor.cargar({ v: 1, lado: 1200, trazos: [] }); motor.pincel('pincel'); motor.color('#ff4d4d'); motor.tamano(14);
  ev('pointerdown', 200, 300); ev('pointerdown', 600, 600, { pointerId: 2 }); ev('pointermove', 300, 300); ev('pointermove', 620, 640, { pointerId: 2 }); ev('pointerup', 620, 640, { pointerId: 2 }); ev('pointerup', 300, 300);
  const medio = en(400, 450), palma = en(600, 600), dedo = en(250, 300);
  ev('pointerdown', 700, 700, { pointerId: 3 }); ev('pointerdown', 100, 500, { pointerId: 4, pointerType: 'pen' }); ev('pointermove', 650, 700, { pointerId: 3 }); ev('pointermove', 250, 500, { pointerId: 4, pointerType: 'pen' }); ev('pointerup', 250, 500, { pointerId: 4, pointerType: 'pen' });
  return { medio, palma, dedo, lapiz: en(175, 500), mano: en(660, 700) };
});
comprobar('la palma no raya ni marca', r.medio[1] > 250 && r.palma[1] > 250 && r.dedo[1] < 100);
comprobar('el lápiz manda sobre la mano apoyada', r.lapiz[1] < 100 && r.mano[1] > 250);
await run(() => { motor.limpiar(); trazo(200, 400, 400, 0); window.antesGiro = manchados(); });
await pagina.setViewportSize({ width: 1080, height: 810 }); await pagina.waitForTimeout(300);
r = await run(() => { const n = manchados(); const p = [900, 100]; ev('pointerdown', ...p); ev('pointerup', ...p); return { antes: antesGiro, n, punto: en(...p) }; });
comprobar('al girar no se deforma', Math.abs(r.n - r.antes) / r.antes < 0.06, [r.antes, r.n]);
comprobar('tras girar, la tinta queda bajo el dedo', r.punto[1] < 100, r.punto);
await pagina.setViewportSize({ width: 810, height: 1080 }); await pagina.waitForTimeout(300);

r = await run(() => { motor.limpiar(); trazo(100, 900, 500, 0); const n = manchados(); motor.limpiar(); window.antesLimpiar = n; return n; });
await pagina.setViewportSize({ width: 1080, height: 600 }); await pagina.waitForTimeout(300);
r = await run(() => { motor.deshacer(); return { antes: antesLimpiar, despues: manchados() }; });
comprobar('tras girar, deshacer «limpiar» muestra el dibujo entero', r.despues > r.antes * 0.6, r);
await pagina.setViewportSize({ width: 810, height: 1080 }); await pagina.waitForTimeout(300);

console.log('Muchos trazos');
r = await run(async () => {
  await motor.cargar({ v: 1, lado: 1200, trazos: [] }); motor.pincel('pincel'); motor.tamano(8);
  for (let i = 0; i < 450; i++) trazo(30 + (i % 25) * 30, 30 + Math.floor(i / 25) * 45, 20, 20);
  const e = motor.estado(), foto = px(); await motor.cargar(JSON.parse(JSON.stringify(e)));
  return { trazos: e.trazos.length, base: !!e.base, dif: distintos(foto, px()), total: manchados(), primero: en(40, 40) };
});
comprobar('no pasa de 400 trazos y los viejos quedan en la imagen', r.trazos <= 400 && r.base && r.primero[1] < 200, r);
comprobar('guardar y cargar con imagen fundida', r.dif < r.total * 0.02, [r.dif, r.total]);

console.log('Redibujo por zonas');
r = await run(async () => {
  const malos = [], cuadro = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  for (const id of PINCELES) {
    await motor.cargar({ v: 1, lado: 1200, trazos: [] }); motor.pincel('pincel'); motor.tamano(20); trazo(100, 300, 600, 100);
    motor.pincel(id); motor.tamano(26); ev('pointerdown', 150, 150);
    for (let i = 1; i <= 25; i++) { ev('pointermove', 150 + i * 20, 150 + 200 * Math.sin(i / 3) + i * 8); await cuadro(); }
    const vivo = px();
    ev('pointerup', 650, 400);
    const quieto = px(); motor.deshacer(); motor.rehacer();
    if (distintos(quieto, px())) malos.push(id + ' al repetir');
    if (distintos(vivo, quieto) > 6000) malos.push(id + ' en vivo ' + distintos(vivo, quieto));
  }
  return malos;
});
comprobar('lo que se ve al trazar es lo que queda', r.length === 0, r);

console.log('Fluidez con CPU x4');
const cdp = await pagina.context().newCDPSession(pagina);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
for (const p of ['pincel', 'crayon', 'marcador', 'aerosol', 'arcoiris', 'sello', 'borrador']) {
  const fps = await run(async (id) => {
    motor.pincel(id); motor.tamano(26);
    ev('pointerdown', 100, 150);
    const cuadros = 90, t0 = await new Promise((ok) => requestAnimationFrame(ok)); let t = t0;
    for (let i = 1; i <= cuadros; i++) {
      for (let j = 0; j < 4; j++) { const a = (i * 4 + j) / 25; ev('pointermove', 405 + Math.cos(a) * 280, 400 + Math.sin(a * 1.3) * 250); }
      t = await new Promise((ok) => requestAnimationFrame(ok));
    }
    ev('pointerup', 405, 400);
    return Math.round(cuadros / ((t - t0) / 1000));
  }, p);
  comprobar(p, fps >= 30, fps + ' cuadros/s');
}

errores.push(...await run(() => window.errores.filter((e) => !e.startsWith('motor:captura'))));
await navegador.close();
if (errores.length) console.log(errores.slice(0, 5).join('\n'));
console.log(`\n${fallos} fallos, ${errores.length} errores`);
process.exit(fallos || errores.length ? 1 : 0);
