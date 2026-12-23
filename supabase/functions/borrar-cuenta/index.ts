import { createClient } from 'npm:@supabase/supabase-js@2.120.0';

// Borra la cuenta del adulto que llama (y, en cascada, todo lo suyo).
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return responder(405, { error: 'metodo' });
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, '');
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) return responder(401, { error: 'sin sesion' });
  const borrado = await admin.auth.admin.deleteUser(data.user.id);
  if (borrado.error) return responder(500, { error: 'no se pudo borrar' });
  return responder(200, { ok: true });
});
