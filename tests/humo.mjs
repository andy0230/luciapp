/* Prueba de humo: abre cada sección y cada uno de los 17 juegos sin errores de página.
   node tools/build.mjs && node tests/humo.mjs */
import { abrirApp, pasarPin, abrirSeccion, tocarActividad, teclearPin } from './base.mjs';

const DESTACADOS = ['Escondidas', 'Dale de comer', '¡A vestirse!', 'Baño de burbujas', 'Memoria', 'Música'];
const MAS = ['Busca el animal', 'Burbujas', 'Contar', 'Encaja la forma', 'Rompecabezas', '¿Dónde va?',
  '¿Cómo se siente?', 'Ordena la historia', '¿Qué sigue?', 'Igual o diferente', 'Sigue la instrucción'];

const inicioT = Date.now();
const { pagina, errores, cerrar } = await abrirApp();
/* Con un jugador llamado Mateo: nada visible ni hablado dice «Lucía» ni va en femenino fijo.
   Se exceptúan el nombre de la app y el dibujo para colorear de Lucía. */
await pagina.addInitScript(() => {
  window.__dicho = [];
  const hablar = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = (u) => { window.__dicho.push(u.text); hablar(u); };
});
await pagina.reload();
const PROHIBIDO = /Luc[ií]a(?! · Aprende)|juntas|Bienvenida al|Amiguita|tu amiga/i;
const textoPantalla = () => pagina.evaluate(() => {
  const copia = document.body.cloneNode(true);
  copia.querySelectorAll('script, style, [data-fig="lucia"]').forEach((n) => n.remove());
  const etiquetas = [...copia.querySelectorAll('[aria-label], [alt], [title]')]
    .map((n) => [n.getAttribute('aria-label'), n.getAttribute('alt'), n.getAttribute('title')].join(' '));
  const dicho = (window.__dicho || []).splice(0);
  return [copia.textContent, ...etiquetas, ...dicho].join('\n');
});
const fallos = [];
let hechas = 0;

async function paso(nombre, fn) {
  const antes = errores.length;
  try {
    await fn();
    await pagina.waitForTimeout(400);
    if (errores.length > antes) throw new Error(errores.slice(antes).join(' | '));
    const mal = (await textoPantalla()).match(new RegExp('.{0,40}(' + PROHIBIDO.source + ').{0,20}', 'i'));
    if (mal) throw new Error('texto con nombre o género fijo: «' + mal[0] + '»');
    hechas++;
    console.log('  ✓ ' + nombre);
  } catch (e) {
    fallos.push(nombre);
    console.log('  ✗ ' + nombre + ' — ' + e.message.split('\n')[0]);
  }
}
const ver = (sel) => pagina.locator(sel).first().waitFor();

try {
  await paso('PIN, primer jugador e Inicio', () => pasarPin(pagina));

  await paso('Descubrir', async () => { await abrirSeccion(pagina, 'descubrir'); await ver('#app .actividades'); });
  const temas = await pagina.locator('#app button.act').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')));
  for (const t of temas) {
    await paso('Descubrir › ' + t, async () => {
      await abrirSeccion(pagina, 'descubrir');
      await tocarActividad(pagina, t);
      await pagina.locator('#app .actividades').waitFor({ state: 'detached' });
      await ver('#app button');
    });
  }

  await paso('Jugar', async () => { await abrirSeccion(pagina, 'jugar'); await ver('#app .jugar-menu'); });
  await paso('Jugar › Camino de retos', async () => {
    await tocarActividad(pagina, 'Camino de retos');
    await pagina.locator('#app .jugar-menu').waitFor({ state: 'detached' });
    await ver('#app button');
  });
  for (const [lista, mas] of [[DESTACADOS, false], [MAS, true]]) {
    for (const juego of lista) {
      await paso('Juego › ' + juego, async () => {
        await abrirSeccion(pagina, 'jugar');
        if (mas) await tocarActividad(pagina, 'Más juegos');
        await tocarActividad(pagina, juego);
        await ver('#app .intro-juego');
        await pagina.locator('#app .intro-go').tap();
        await pagina.locator('#app .intro-juego').waitFor({ state: 'detached' });
        await ver('.hud.visible');
        await ver('#app button, #app canvas');
      });
    }
  }

  const CREAR = [['Pintar', '#app .libre-hoja > canvas'], ['Colorear', '#app .pintar[data-modo="colorear"]'],
    ['Dibuja conmigo', '#app .crea-lecciones'], ['Trazar', '#app .tz-hoja'], ['Mi exposición', '#app .pintar-galeria']];
  for (const [nombre, señal] of CREAR) {
    await paso('Crear › ' + nombre, async () => {
      await abrirSeccion(pagina, 'crear');
      await tocarActividad(pagina, nombre);
      await ver(señal);
    });
  }

  await paso('English', async () => { await abrirSeccion(pagina, 'ingles'); await ver('#app .en-menu'); });
  const secciones = await pagina.locator('#app .en-menu button.act').evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-label')));
  for (const s of secciones) {
    await paso('English › ' + s, async () => {
      await abrirSeccion(pagina, 'ingles');
      await tocarActividad(pagina, s);
      await pagina.locator('#app .en-menu').waitFor({ state: 'detached' });
      await ver('#app button');
    });
  }

  await paso('Mi colección', async () => { await abrirSeccion(pagina, 'coleccion'); await ver('#app *'); });
  for (const [i, nombre] of ['Un cuento', 'Música suave', 'Respira con la luna'].entries()) {
    await paso('Buenas noches › ' + nombre, async () => {
      await abrirSeccion(pagina, 'inicio');
      await abrirSeccion(pagina, 'noche');
      await pagina.locator('#app .noche-op').nth(i).tap();
      await pagina.locator('#app .noche-menu').waitFor({ state: 'detached' });
    });
  }

  await paso('Papás › panel', async () => {
    await pagina.reload();
    await teclearPin(pagina);
    await pagina.getByRole('button', { name: 'Abrir panel completo' }).tap();
    await pagina.locator('#ipEmpezar').waitFor({ state: 'detached' });
    await ver('#app button');
  });
  const pestañas = await pagina.locator('#app .tabs-adulto .tab-a').count();
  for (let i = 0; i < pestañas; i++) {
    const b = pagina.locator('#app .tabs-adulto .tab-a').nth(i);
    await paso('Papás › ' + (await b.innerText()).trim(), () => b.tap());
  }
  await paso('Papás › Diagnóstico', async () => {
    await pagina.locator('#app .tabs-adulto .tab-a', { hasText: 'Datos' }).tap();
    await pagina.getByRole('button', { name: 'Ver diagnóstico' }).tap();
    await ver('.diag > *');
    console.log('    errores registrados: ' + (await pagina.locator('.diag').innerText()).replace(/\n/g, '\n      '));
  });
} finally {
  await cerrar();
}

const seg = ((Date.now() - inicioT) / 1000).toFixed(0);
console.log(`\n${hechas} pasos bien, ${fallos.length} con fallo, ${errores.length} errores de página o consola, ${seg} s`);
process.exit(fallos.length || errores.length ? 1 : 0);
