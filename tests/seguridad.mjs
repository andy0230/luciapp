/* Seguridad de la zona de adultos, pellizco y diagnóstico (T2).
   node tools/build.mjs && node tests/seguridad.mjs */
import { readFile } from 'node:fs/promises';
import { abrirApp, pasarPin, teclearPin } from './base.mjs';

const { pagina, errores, cerrar } = await abrirApp();
await pagina.clock.install();
await pagina.reload();
let fallos = 0;
function comprobar(nombre, ok, detalle) {
  if (!ok) fallos++;
  console.log(`  ${ok ? '✓' : '✗'} ${nombre}${!ok && detalle !== undefined ? ' — ' + JSON.stringify(detalle) : ''}`);
}
const leer = (k) => pagina.evaluate((c) => localStorage.getItem(c), k);
const hayPin = async () => !!JSON.parse(await leer('lucia_ajustes')).pin;
const pellizcoBloqueado = () => pagina.evaluate(() => {
  const g = new Event('gesturestart', { cancelable: true, bubbles: true });
  const dedo = (id) => new Touch({ identifier: id, target: document.body, clientX: 100 * id, clientY: 100 });
  const t = new TouchEvent('touchmove', { cancelable: true, bubbles: true, touches: [dedo(1), dedo(2)] });
  document.body.dispatchEvent(g); document.body.dispatchEvent(t);
  return [g.defaultPrevented, t.defaultPrevented];
});
async function panel() {
  await pagina.reload();
  await pagina.locator('#btnPapas').tap();
  await teclearPin(pagina);
  await pagina.locator('.tabs-adulto').waitFor();
}

try {
  await pasarPin(pagina);

  console.log('Pellizco');
  comprobar('bloqueado en las pantallas del niño', (await pellizcoBloqueado()).every(Boolean));
  await panel();
  comprobar('permitido en la zona de papás', (await pellizcoBloqueado()).every((x) => !x));

  console.log('Diagnóstico');
  await pagina.evaluate(() => window.dispatchEvent(new ErrorEvent('error', { message: 'PRUEBA_DIAGNOSTICO' })));
  await pagina.locator('.tabs-adulto .tab-a', { hasText: 'Datos' }).tap();
  await pagina.getByRole('button', { name: 'Ver diagnóstico' }).tap();
  comprobar('el error aparece en «Ver diagnóstico»', (await pagina.locator('.diag').innerText()).includes('PRUEBA_DIAGNOSTICO'));

  console.log('Respaldo');
  await pagina.evaluate(() => localStorage.setItem('lucia_seg', JSON.stringify({ f: 1, n: 0, h: 0 })));
  comprobar('antes de exportar hay PIN y bloqueo guardados', await hayPin() && !!(await leer('lucia_seg')));
  const [descarga] = await Promise.all([pagina.waitForEvent('download'), pagina.getByRole('button', { name: 'Exportar progreso' }).tap()]);
  const texto = await readFile(await descarga.path(), 'utf8');
  const datos = JSON.parse(texto).datos;
  comprobar('el respaldo no incluye el PIN', !('pin' in JSON.parse(datos.lucia_ajustes)) && !/p2\$\d+\$/.test(texto));
  comprobar('el respaldo no incluye el bloqueo', !('lucia_seg' in datos));
  comprobar('el respaldo sí incluye al jugador', datos.lucia_perfiles.includes('Mateo'));

  console.log('Restablecer PIN');
  await pagina.reload();
  await pagina.locator('#btnPapas').tap();
  await pagina.locator('.puerta').getByRole('button', { name: '¿Olvidaste el PIN?' }).tap();
  const tarjeta = pagina.locator('.puerta-card');
  comprobar('ya no muestra ninguna frase para copiar', !(await tarjeta.innerText()).includes('BORRAR PIN'));
  const cuenta = async () => (await pagina.locator('.puerta-cuenta').innerText()).match(/(\d+) × (\d+)/).slice(1).map(Number);
  const [a, b] = await cuenta();
  comprobar('pide dos cifras por una', a >= 10 && a <= 99 && b >= 2 && b <= 9, [a, b]);
  const respuesta = tarjeta.locator('input'), boton = tarjeta.locator('.btn-adulto.primario');
  await respuesta.fill(String(a * b + 1));
  await boton.tap();
  const [c, d] = await cuenta();
  comprobar('al fallar, cambia la cuenta y el PIN sigue', (c !== a || d !== b) && await hayPin(), [a, b, c, d]);
  await respuesta.fill(String(c * d));
  await boton.tap();
  comprobar('al acertar, todavía hay que esperar', await boton.isDisabled() && await hayPin());
  await pagina.clock.fastForward(30000);
  comprobar('a los 30 s sigue esperando', await boton.isDisabled() && await hayPin());
  await pagina.clock.fastForward(31000);
  await pagina.getByText('Ya puedes crear un PIN nuevo.').waitFor();
  await boton.tap();
  comprobar('pasados 60 s se puede crear un PIN nuevo', await pagina.getByText('Crea un PIN para adultos').isVisible() && !(await hayPin()));
  comprobar('los datos siguen ahí', (await leer('lucia_perfiles')).includes('Mateo'));
} catch (e) {
  fallos++;
  console.log('  ✗ ' + e.message.split('\n').slice(0, 4).join(' '));
} finally {
  await cerrar();
}

if (errores.length) console.log(errores.join('\n'));
console.log(`\n${fallos} fallos, ${errores.length} errores de página o consola`);
process.exit(fallos || errores.length ? 1 : 0);
