// Cuenta y sincronización contra una nube simulada en memoria (no sale de este equipo).
import { abrirApp, pasarPin, teclearPin } from './base.mjs';
const nube = { perfiles: [], progreso: [], consent: [], llamadas: [] }; let id = 0, mal = 0, forzar = 0;
const ok = (c, t, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + t, c ? '' : JSON.stringify(x)); if (!c) mal++; };
async function servir(route) {
  const r = route.request(), u = new URL(r.url()), m = r.method(), b = r.postData() ? JSON.parse(r.postData()) : null;
  nube.llamadas.push(m + ' ' + u.pathname);
  const json = (s, d) => route.fulfill({ status: s, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' }, contentType: 'application/json', body: d === null ? '' : JSON.stringify(d) });
  if (m === 'OPTIONS') return json(200, null);
  if (u.pathname.startsWith('/auth/v1/token')) return b.password === 'clave-buena-1' || b.refresh_token ? json(200, { access_token: 't', refresh_token: 'r', expires_in: 3600, user: { id: 'u1', email: 'adulto@example.com' } }) : json(400, { error_code: 'invalid_credentials' });
  if (u.pathname.startsWith('/auth/v1/signup')) return json(200, { id: 'u1' });
  if (u.pathname.startsWith('/auth/v1/logout')) return json(204, null);
  if (u.pathname.startsWith('/functions/v1/borrar-cuenta')) { nube.perfiles = []; nube.progreso = []; return json(200, { ok: true }); }
  const tabla = u.pathname.split('/').pop(), q = [...u.searchParams].filter(([k]) => !['select', 'order', 'limit'].includes(k));
  const lista = tabla === 'consentimientos' ? nube.consent : nube[tabla];
  const cumple = (f) => q.every(([k, v]) => k === 'user_id' || String(f[k]) === v.replace(/^eq\./, ''));
  if (m === 'GET') return json(200, lista.filter(cumple));
  if (m === 'POST') { if (tabla === 'progreso' && lista.some((f) => f.perfil_id === b.perfil_id && f.clave === b.clave)) return json(409, { code: '23505' }); const f = { ...b }; if (tabla === 'perfiles') f.id = 'p' + (++id); if (tabla === 'progreso') f.revision = 1; lista.push(f); return json(201, [f]); }
  if (m === 'PATCH') { if (forzar && tabla === 'progreso') { forzar--; return json(200, []); } const fs = lista.filter(cumple); fs.forEach((f) => { Object.assign(f, b); if (tabla === 'progreso') f.revision++; }); return json(200, fs); }
  if (m === 'DELETE') { const fs = lista.filter(cumple); nube[tabla] = lista.filter((f) => !fs.includes(f)); if (tabla === 'perfiles') nube.progreso = nube.progreso.filter((f) => !fs.some((p) => p.id === f.perfil_id)); return json(204, null); }
}
async function abrir() {
  const a = await abrirApp(); await a.pagina.context().route('https://lruflpjnngqfgqcoympd.supabase.co/**', servir); return a;
}
const irCuenta = async (p) => { await p.locator('#btnMenu').tap(); await p.getByRole('button', { name: /Para papás/ }).tap(); await teclearPin(p); await p.getByRole('tab', { name: 'Cuenta' }).or(p.getByRole('button', { name: 'Cuenta', exact: true })).first().tap(); };
const entrar = async (p, clave) => { await p.getByLabel('Correo').fill('adulto@example.com'); await p.getByLabel(/^Contraseña/).fill(clave); await p.getByRole('button', { name: 'Entrar' }).tap(); await p.waitForTimeout(600); };
const dato = (p, k) => p.evaluate((k) => localStorage.getItem(k), k);

const A = await abrir(), p = A.pagina; await pasarPin(p);
await p.evaluate(() => localStorage.setItem('lucia_p0_niveles', '[0,1]'));
await p.waitForTimeout(3500);
ok(nube.llamadas.length === 0, 'sin cuenta no hay ninguna petición', nube.llamadas);
await irCuenta(p); await entrar(p, 'mala-clave');
ok(await p.getByText('Correo o contraseña incorrectos.').count(), 'contraseña mala: mensaje claro');
await entrar(p, 'clave-buena-1');
ok(nube.perfiles.length === 0, 'sin autorización no se sube nada', nube.perfiles);
await p.getByLabel('Sí, autorizo').check(); nube.consent.push(); await p.getByRole('button', { name: 'Continuar' }).tap(); await p.waitForTimeout(1000);
ok(nube.perfiles.length === 1 && nube.perfiles[0].apodo === 'Mateo', 'sube el jugador', nube.perfiles);
const nv = () => nube.progreso.find((f) => f.clave === 'niveles');
ok(JSON.stringify(nv()?.valor) === '[0,1]', 'sube el progreso', nube.progreso);
ok(!JSON.stringify(nube).includes('"pin"') && !nube.progreso.some((f) => ['galeria', 'sesiones', 'ajustes', 'descanso'].includes(f.clave)), 'no sube PIN, dibujos ni ajustes', nube.progreso);
const sync = async () => { await p.getByRole('button', { name: 'Sincronizar ahora' }).tap(); await p.waitForTimeout(800); };
nv().valor = [0, 1, 5]; nv().revision++; await sync();
ok(await dato(p, 'lucia_p0_niveles') === '[0,1,5]', 'baja cambios de otro dispositivo', await dato(p, 'lucia_p0_niveles'));
await p.evaluate(() => localStorage.setItem('lucia_p0_niveles', '[0,1,5,7]')); nv().valor = [0, 1, 5, 9]; nv().revision++; forzar = 1; await sync();
ok(await dato(p, 'lucia_p0_niveles') === '[0,1,5,7,9]' && JSON.stringify(nv().valor) === '[0,1,5,7,9]', 'dos dispositivos a la vez: no se pierde nada (con reintento)', [await dato(p, 'lucia_p0_niveles'), nv().valor]);
nube.perfiles.push({ id: 'otro', ranura: 1, apodo: 'Sofi', personaje: { id: '' } }); nube.progreso.push({ perfil_id: 'otro', clave: 'niveles', valor: [3], revision: 1 }); await sync(); await p.waitForTimeout(300);
ok(await p.getByRole('button', { name: 'Traer a este equipo' }).count(), 'jugador solo en la nube: pregunta al adulto');
await p.getByRole('button', { name: 'Traer a este equipo' }).tap(); await p.waitForTimeout(1200);
ok((await dato(p, 'lucia_perfiles')).includes('Sofi') && await dato(p, 'lucia_p1_niveles') === '[3]', 'traer jugador con su progreso', [await dato(p, 'lucia_perfiles'), await dato(p, 'lucia_p1_niveles')]);
await p.getByRole('button', { name: 'Borrar mis datos de la nube' }).tap(); await p.getByRole('button', { name: 'Borrar', exact: true }).tap(); await p.waitForTimeout(1200);
ok(nube.perfiles.length === 0 && (await dato(p, 'lucia_perfiles')).includes('Mateo'), 'borrar la nube conserva lo del equipo', nube.perfiles);
ok(await p.getByRole('button', { name: 'Entrar' }).count(), 'queda sin sesión');
ok(A.errores.filter((e) => !/400|409/.test(String(e))).length === 0, 'sin errores', A.errores);
await A.cerrar();
console.log(`${mal} fallos`); process.exit(mal ? 1 : 0);
