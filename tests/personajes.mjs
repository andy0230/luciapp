// Taller de personajes: elegir, «Como yo», adornos, fondos, guardar, cancelar y datos dañados.
import { abrirApp, pasarPin } from './base.mjs';
let mal = 0; const ok = (c, t, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + t, c ? '' : JSON.stringify(x)); if (!c) mal++; };
const { pagina: p, errores, cerrar } = await abrirApp(); await pasarPin(p);
const pj = () => p.evaluate(() => JSON.parse(localStorage.getItem('lucia_perfiles'))[0].pj);
const poner = (v) => p.evaluate((v) => { const a = JSON.parse(localStorage.getItem('lucia_perfiles')); a[0].pj = v; localStorage.setItem('lucia_perfiles', JSON.stringify(a)); }, v);
const abrir = async () => { await p.locator('.cambiar-pj').first().tap(); await p.locator('.taller').waitFor(); };
const grupo = (t) => p.locator('.taller-grupo', { hasText: t }).tap();
const camino = (c) => p.locator(`.taller-camino[data-c="${c}"]`).tap();
const op = (t) => p.locator('.taller-op').and(p.getByRole('button', { name: t, exact: true })).tap();
const listo = async () => { await p.getByRole('button', { name: '¡Listo!' }).tap(); await p.waitForTimeout(400); };

await poner({ id: 'pirata', s: 'copa', m: '', g: 'm' }); await p.reload(); await p.waitForTimeout(900);
await abrir(); ok(await p.locator('.taller-nombre').textContent() === 'Pirata', 'un personaje de antes sigue igual');
await grupo('Animales'); await op('Perrito'); await p.getByRole('button', { name: 'Volver sin cambiar' }).tap();
ok((await pj()).id === 'pirata', 'volver no cambia nada', await pj());
await abrir(); await grupo('Animales'); await op('Zorro'); await camino('ad'); await op('Corona de flores'); await grupo('Fondo'); await op('Mar'); await listo();
let v = await pj(); ok(v.id === 'zorro' && v.s === 'coronaFlores' && v.f === 'mar', 'animal con adorno y fondo', v);
await abrir(); await camino('yo'); await op('Piel oscura'); await grupo('Peinado'); await op('Rizos'); await grupo('Ropa'); await op('Verde'); await listo();
v = await pj(); ok(v.id === 'yo' && v.x === '6.3.1.3.0' && v.f === 'mar', '«Como yo» se guarda', v);
await p.reload(); await p.waitForTimeout(900); ok(await p.locator('.perfilcard .pav svg').count() === 1 && (await pj()).x === '6.3.1.3.0', 'sigue al volver a abrir');
let n = 0, malas = [];
await abrir();
for (const c of ['pjs', 'yo', 'ad']) {
  await camino(c);
  for (let i = 0; i < await p.locator('.taller-grupo').count(); i++) {
    await p.locator('.taller-grupo').nth(i).tap();
    n += await p.locator('.taller-op').count();
    malas.push(...await p.evaluate(() => [...document.querySelectorAll('.taller button')].filter((b) => b.offsetParent && (b.offsetWidth < 64 || b.offsetHeight < 64)).map((b) => b.className + b.textContent)));
    const letra = await p.evaluate(() => [...document.querySelectorAll('.taller button span')].filter((s) => s.textContent.trim() && !s.children.length && parseFloat(getComputedStyle(s).fontSize) < 18).map((s) => s.textContent)); malas.push(...letra);
  }
}
ok(malas.length === 0, `botones de 64 px y letra de 18 px (${n} opciones)`, malas); ok(n > 110, 'todas las opciones se dibujan', n);
await p.getByRole('button', { name: 'Volver sin cambiar' }).tap();
for (const d of [{ id: 'yo', x: '<svg onload=alert(1)>', f: 'constructor' }, { id: 'yo', x: '99.99.99.99.99' }, { id: 'noexiste' }, { id: 'zorro', f: '"><img>' }]) { await poner(d); await p.reload(); await p.waitForTimeout(700); }
ok(await p.locator('.perfilcard .pav svg').count() === 1 && !(await p.content()).includes('onload=alert'), 'datos dañados no rompen ni inyectan nada');
ok(errores.length === 0, 'sin errores', errores);
await cerrar(); console.log(`${mal} fallos`); process.exit(mal ? 1 : 0);
