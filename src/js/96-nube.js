  /* =====================================================================
     CUENTA DEL ADULTO Y SINCRONIZACIÓN (opcional)
     Sin cuenta, la app no hace ninguna petición. El dispositivo manda: se guarda
     aquí primero y después se sube. Se habla directo con Supabase (Auth y REST) con
     fetch, sin librerías. Suben apodo, personaje y progreso. NO suben el PIN, los
     ajustes, los dibujos ni las sesiones.
     lucia_nube = {s:sesión, link:{ranura:id}, base:{ranura:{clave:{r,t}}}, perf:{ranura:t}, cuando}
     (nunca va en los respaldos).
     ===================================================================== */
  var NUBE_URL='https://lruflpjnngqfgqcoympd.supabase.co';
  var NUBE_CLAVE='sb_publishable_2VXq2Kma0DOWdML2-4imbA_7O_AOttD';   // clave pública: las reglas de acceso están en la base
  var NUBE_CONSENT='1';
  var NUBE_CLAVES=['niveles','config','completados','stats','explorado','stickers','stickersFechas','adapt','limite','ingles','premios','colorear','extra','juegos'];
  var nubeOcupada=null, nubeEstado={error:'',pendientes:[]};

  function nubeLeer(){ var o=leerJSON('lucia_nube',{},esObjeto); o.link=o.link||{}; o.base=o.base||{}; o.perf=o.perf||{}; return o; }
  function nubeGuardar(o){ try{ localStorage.setItem('lucia_nube',JSON.stringify(o)); }catch(e){ registrarError('96-nube:guardar',e); } }
  function nubeSesion(){ return nubeLeer().s||null; }
  function nubeOlvidarRanura(id){ var o=nubeLeer(); if(!o.s) return; o.gen=(o.gen||0)+1; if(id===undefined){ o.base={}; o.perf={}; o.link={}; } else { delete o.base[id]; delete o.perf[id]; delete o.link[id]; } nubeGuardar(o); }

  function nubePedir(ruta,op){
    op=op||{};
    var h={apikey:NUBE_CLAVE}; if(op.token) h.Authorization='Bearer '+op.token; if(op.body) h['Content-Type']='application/json'; if(op.prefer) h.Prefer=op.prefer;
    return fetch(NUBE_URL+ruta,{method:op.method||'GET',headers:h,body:op.body?JSON.stringify(op.body):undefined,cache:'no-store'}).then(function(r){
      return r.text().then(function(t){ var d=null; try{ d=t?JSON.parse(t):null; }catch(e){ d=null; }
        if(!r.ok){ var err=new Error((d&&(d.msg||d.message||d.error_description||d.error_code))||('HTTP '+r.status)); err.status=r.status; err.codigo=d&&(d.error_code||d.code); throw err; }
        return d; });
    });
  }
  function nubeMensaje(e){
    var c=String((e&&e.codigo)||'')+' '+String((e&&e.message)||'');
    if(/invalid_credentials|Invalid login/i.test(c)) return 'Correo o contraseña incorrectos.';
    if(/not_confirmed|not confirmed/i.test(c)) return 'Falta confirmar el correo: abre el mensaje que te llegó y toca el enlace.';
    if(/already|user_already_exists/i.test(c)) return 'Ese correo ya tiene cuenta. Usa «Entrar».';
    if(/weak_password|at least/i.test(c)) return 'La contraseña es muy corta o muy común.';
    if(/rate|over_email/i.test(c)) return 'Demasiados intentos. Espera unos minutos.';
    if(/email_address_not_authorized|not authorized/i.test(c)) return 'Este correo aún no está habilitado para recibir mensajes. Usa el correo del dueño de la app.';
    if(e && e.status===undefined) return 'Sin conexión. Inténtalo de nuevo cuando haya internet.';
    return 'No se pudo completar. Inténtalo de nuevo.';
  }
  function nubeGuardarSesion(d){
    var o=nubeLeer();
    if(o.s && d.user && o.s.uid!==d.user.id){ o.link={}; o.base={}; o.perf={}; }   // otra cuenta: empezar de cero
    o.s={at:d.access_token, rt:d.refresh_token, exp:Date.now()+(d.expires_in||3600)*1000, email:(d.user&&d.user.email)||(o.s&&o.s.email)||'', uid:(d.user&&d.user.id)||(o.s&&o.s.uid), ok:!!(o.s&&o.s.ok&&d.user&&o.s.uid===d.user.id)};
    nubeGuardar(o); return o.s;
  }
  function nubeSalirLocal(){ var o=nubeLeer(); delete o.s; o.link={}; o.base={}; o.perf={}; nubeGuardar(o); nubeEstado={error:'',pendientes:[]}; }
  function nubeToken(){
    var s=nubeSesion(); if(!s) return Promise.reject(new Error('sin sesión'));
    if(s.exp-Date.now()>60000) return Promise.resolve(s.at);
    return nubePedir('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.rt}}).then(function(d){ return nubeGuardarSesion(d).at; },
      function(e){ if(e.status===400||e.status===401||e.status===403) nubeSalirLocal(); throw e; });
  }
  function nubeApi(ruta,op){ return nubeToken().then(function(t){ op=op||{}; op.token=t; return nubePedir(ruta,op); }); }
  function nubeEntrar(correo,clave){ return nubePedir('/auth/v1/token?grant_type=password',{method:'POST',body:{email:correo,password:clave}}).then(function(d){ nubeGuardarSesion(d); return nubeRevisarConsentimiento(); }); }
  function nubeCrearCuenta(correo,clave){ return nubePedir('/auth/v1/signup',{method:'POST',body:{email:correo,password:clave}}).then(function(d){
    if(d && d.access_token){ nubeGuardarSesion(d); return nubeRevisarConsentimiento().then(function(){ return 'dentro'; }); } return 'revisa'; }); }
  function nubeRevisarConsentimiento(){ return nubeApi('/rest/v1/consentimientos?select=version&version=eq.'+NUBE_CONSENT).then(function(f){ var o=nubeLeer(); if(o.s){ o.s.ok=!!(f&&f.length); nubeGuardar(o); } return o.s&&o.s.ok; }); }
  function nubeAceptar(){ return nubeApi('/rest/v1/consentimientos',{method:'POST',body:{version:NUBE_CONSENT}}).then(function(){ var o=nubeLeer(); o.s.ok=true; nubeGuardar(o); }); }
  function nubeSalir(){ var fin=function(){ nubeSalirLocal(); }; return nubeApi('/auth/v1/logout?scope=local',{method:'POST'}).then(fin,fin); }
  function nubeBorrarDatos(){ var s=nubeSesion(); return nubeApi('/rest/v1/perfiles?user_id=eq.'+encodeURIComponent(s.uid),{method:'DELETE'}).then(function(){ var o=nubeLeer(); o.link={}; o.base={}; o.perf={}; nubeGuardar(o); }); }
  function nubeBorrarCuenta(){ return nubeApi('/functions/v1/borrar-cuenta',{method:'POST',body:{}}).then(function(){ nubeSalirLocal(); }); }

  /* ---------- SINCRONIZACIÓN ---------- */
  function nubeCanon(v){
    if(Array.isArray(v)) return '['+v.map(nubeCanon).join(',')+']';
    if(v && typeof v==='object') return '{'+Object.keys(v).sort().map(function(k){ return JSON.stringify(k)+':'+nubeCanon(v[k]); }).join(',')+'}';
    return JSON.stringify(v);
  }
  function nubeIgual(a,b){ try{ return nubeCanon(JSON.parse(a))===nubeCanon(JSON.parse(b)); }catch(e){ return a===b; } }
  function nubeSePuedeAplicar(){ var m=document.body.getAttribute('data-mundo')||''; return m==='padres'||m==='perfiles'||m===''; }
  function nubeAplicar(ranura,clave,txt){
    if(!nubeSePuedeAplicar()) return false;                    // jugando: se trae después, sin pisar lo que hay en memoria
    var k=clavePerfil(ranura,clave), limpio=segLimpiarClave(k,txt); if(limpio==null) return false;
    try{ localStorage.setItem(k,limpio); }catch(e){ registrarError('96-nube:aplicar',e); return false; }
    segEstado().base[k]=limpio;
    if(perfilActual!=null && String(perfilActual)===String(ranura)) cargarTodoPerfil();
    return true;
  }
  function nubeSubirClave(perfil,ranura,clave,fila,o){
    var L=localStorage.getItem(clavePerfil(ranura,clave)), base=o.base[ranura]=o.base[ranura]||{}, b=base[clave];
    var C=fila?JSON.stringify(fila.valor):null, filtro='/rest/v1/progreso?perfil_id=eq.'+perfil+'&clave=eq.'+clave;
    function valorDe(t){ try{ var v=JSON.parse(t); return (v===null||t.length>60000)?undefined:v; }catch(e){ return undefined; } }
    function subir(t){ var v=valorDe(t); if(v===undefined) return Promise.resolve();
      return nubeApi(filtro+'&revision=eq.'+fila.revision,{method:'PATCH',body:{valor:v},prefer:'return=representation'}).then(function(f){
        if(!f||!f.length){ var e=new Error('conflicto'); e.conflicto=true; throw e; } base[clave]={r:f[0].revision,t:t}; }); }
    function traer(){ if(nubeAplicar(ranura,clave,C)) base[clave]={r:fila.revision,t:C}; return Promise.resolve(); }
    if(L==null && !fila) return Promise.resolve();
    if(!fila){ var v=valorDe(L); if(v===undefined) return Promise.resolve();
      return nubeApi('/rest/v1/progreso',{method:'POST',body:{perfil_id:perfil,clave:clave,valor:v}}).then(function(){ base[clave]={r:1,t:L}; },
        function(e){ if(e.status===409) e.conflicto=true; throw e; }); }
    if(L==null){
      if(b && b.r===fila.revision) return nubeApi(filtro,{method:'DELETE'}).then(function(){ delete base[clave]; });   // se reinició aquí
      return traer();
    }
    if(nubeIgual(L,C)){ base[clave]={r:fila.revision,t:L}; return Promise.resolve(); }
    if(b && b.r===fila.revision) return subir(L);
    if(b && nubeIgual(L,b.t)) return traer();
    var junto=segFusionarClave(clave,b?b.t:null,C,L);
    return subir(junto).then(function(){ if(junto!==L && !nubeAplicar(ranura,clave,junto)) delete base[clave]; });
  }
  function nubeDatosPerfil(p){ var pj=p.pj||{}; return {apodo:(String(p.nombre||'').trim()||'Peque').slice(0,14), personaje:{id:pj.id||'',s:pj.s||'',m:pj.m||'',g:pj.g||''}}; }
  function nubePonerPerfil(ranura,fila){
    var arr=cargarPerfiles().filter(function(x){ return x.id!==ranura; });
    var txt=segLimpiarClave('lucia_perfiles',JSON.stringify([{id:ranura,nombre:fila.apodo,avatar:'🌟',pj:fila.personaje}]));
    var p=txt?JSON.parse(txt)[0]:null; if(!p) return false;
    arr.push(p); arr.sort(function(a,b){ return a.id<b.id?-1:1; }); guardarPerfiles(arr); return true;
  }
  function nubeUnaVuelta(){
    var o=nubeLeer(), pendientes=[], nube, filas;
    return nubeApi('/rest/v1/perfiles?select=id,ranura,apodo,personaje&order=ranura').then(function(p){ nube=p||[];
      return nubeApi('/rest/v1/progreso?select=perfil_id,clave,valor,revision&limit=1000'); }).then(function(pr){
      filas=pr||[]; var cadena=Promise.resolve();
      ['0','1','2'].forEach(function(r){ cadena=cadena.then(function(){
        var L=cargarPerfiles().filter(function(x){ return x.id===r; })[0], C=nube.filter(function(x){ return String(x.ranura)===r; })[0];
        if(!L && !C){ delete o.link[r]; delete o.base[r]; delete o.perf[r]; return; }
        if(L && !C){
          if(o.link[r]){ pendientes.push({tipo:'solo-aqui',ranura:r,local:L}); return; }
          var d=nubeDatosPerfil(L); d.ranura=+r;
          return nubeApi('/rest/v1/perfiles',{method:'POST',body:d,prefer:'return=representation'}).then(function(f){ o.link[r]=f[0].id; o.base[r]={}; o.perf[r]=nubeCanon(nubeDatosPerfil(L)); return claves(r,f[0].id); });
        }
        if(!L){ pendientes.push({tipo:'solo-nube',ranura:r,nube:C}); return; }
        if(o.link[r]!==C.id){
          if(C.apodo.trim().toLowerCase()!==String(L.nombre).trim().toLowerCase()){ pendientes.push({tipo:'distintos',ranura:r,local:L,nube:C}); return; }
          o.link[r]=C.id; o.base[r]={}; delete o.perf[r];
        }
        var mio=nubeCanon(nubeDatosPerfil(L)), suyo=nubeCanon({apodo:C.apodo,personaje:C.personaje}), antes=o.perf[r], paso=Promise.resolve();
        if(mio===suyo) o.perf[r]=mio;
        else if(!antes || antes!==mio) paso=nubeApi('/rest/v1/perfiles?id=eq.'+C.id,{method:'PATCH',body:nubeDatosPerfil(L)}).then(function(){ o.perf[r]=mio; });
        else if(nubeSePuedeAplicar() && nubePonerPerfil(r,C)) o.perf[r]=suyo;
        return paso.then(function(){ return claves(r,C.id); });
      }); });
      function claves(r,pid){ var c=Promise.resolve(); NUBE_CLAVES.forEach(function(k){ c=c.then(function(){ return nubeSubirClave(pid,r,k,filas.filter(function(f){ return f.perfil_id===pid && f.clave===k; })[0],o); }); }); return c; }
      return cadena;
    }).then(function(){ o.cuando=Date.now(); }).then(guardar,function(e){ guardar(); throw e; });
    function guardar(){ var ahora=nubeLeer(); if(!ahora.s || ahora.gen!==o.gen) return; o.s=ahora.s; nubeGuardar(o); nubeEstado.pendientes=pendientes; }
  }
  /* Sube y baja. Si otro dispositivo ganó la carrera, se reintenta (máximo 3 veces). */
  function nubeSincronizar(){
    var s=nubeSesion(); if(!s || !s.ok) return Promise.resolve(false);
    if(nubeOcupada) return nubeOcupada;
    var n=0;
    function vuelta(){ return nubeUnaVuelta().catch(function(e){ if(e.conflicto && ++n<3) return vuelta(); throw e; }); }
    nubeOcupada=vuelta().then(function(){ nubeOcupada=null; nubeEstado.error=''; return true; },function(e){ nubeOcupada=null; nubeEstado.error=nubeMensaje(e); return false; });
    return nubeOcupada;
  }
  /* El adulto decide qué hacer cuando aquí y en la nube no coinciden. */
  function nubeResolver(p,opcion){
    var o=nubeLeer(), r=p.ranura;
    if(opcion==='traer'){ borrarDatosPerfil(r); if(!nubePonerPerfil(r,p.nube)) return Promise.resolve(); o=nubeLeer(); o.link[r]=p.nube.id; o.base[r]={}; o.perf[r]=nubeCanon({apodo:p.nube.apodo,personaje:p.nube.personaje}); nubeGuardar(o); return nubeSincronizar(); }
    delete o.link[r]; delete o.base[r]; delete o.perf[r]; nubeGuardar(o);
    if(opcion==='borrar-nube' || opcion==='usar-este') return nubeApi('/rest/v1/perfiles?id=eq.'+p.nube.id,{method:'DELETE'}).then(nubeSincronizar);
    return nubeSincronizar();   // 'subir'
  }

  /* ---------- PESTAÑA «CUENTA» DE LA ZONA DE ADULTOS ---------- */
  function secCuenta(c){
    var s=nubeSesion(), msg=el('p',{clase:'nota',attrs:{role:'alert'}});
    function repintar(){ if(c.isConnected) reportePapa('cuenta'); }
    function boton(t,fn,clase){ var b=el('button',{clase:'btn-adulto'+(clase?' '+clase:''),texto:t,on:{click:function(){
      if(b.disabled) return; b.disabled=true; msg.textContent='Un momento…';
      Promise.resolve(fn()).then(function(x){ b.disabled=false; if(x!=='quieto') repintar(); },function(e){ b.disabled=false; registrarError('96-nube:cuenta',e); msg.textContent=nubeMensaje(e); }); }}}); return b; }
    if(!s){
      var correo=el('input',{attrs:{type:'email',autocomplete:'username',maxlength:'120','aria-label':'Correo'}});
      var clave=el('input',{attrs:{type:'password',autocomplete:'current-password',maxlength:'72','aria-label':'Contraseña'}});
      var datos=function(){ var m=correo.value.trim(), k=clave.value; if(!/^\S+@\S+\.\S+$/.test(m)){ msg.textContent='Escribe un correo válido.'; return null; } if(k.length<8){ msg.textContent='La contraseña necesita 8 caracteres o más.'; return null; } return [m,k]; };
      var entrar=boton('Entrar',function(){ var d=datos(); if(!d) return 'quieto'; return nubeEntrar(d[0],d[1]).then(function(){ return nubeSincronizar(); }); },'primario');
      var crear=boton('Crear cuenta',function(){ var d=datos(); if(!d) return 'quieto'; return nubeCrearCuenta(d[0],d[1]).then(function(r){ if(r==='revisa'){ msg.textContent='Te enviamos un correo. Toca el enlace (la página que abre puede verse vacía) y vuelve aquí a «Entrar».'; return 'quieto'; } }); });
      c.appendChild(tarjeta('Cuenta del adulto (opcional)',[
        el('p',{clase:'nota',texto:'Sirve para guardar una copia del progreso en internet y usarlo en otro dispositivo. Sin cuenta, la app funciona igual y nada sale de este equipo. La cuenta es del adulto, nunca del niño.'}),
        el('label',{clase:'campo'},[el('span',{texto:'Correo'}),correo]), el('label',{clase:'campo'},[el('span',{texto:'Contraseña (8 o más)'}),clave]),
        entrar, crear, msg ]));
      return;
    }
    if(!s.ok){
      var acepto=el('input',{attrs:{type:'checkbox',id:'nubeAcepto'}});
      c.appendChild(tarjeta('Autorización',[
        el('p',{texto:'Soy el padre, la madre o representante de quienes juegan y autorizo guardar en la nube, a nombre de mi cuenta, el apodo, el personaje y el progreso de juego de cada jugador (máximo 3), para tenerlo en otros dispositivos.'}),
        el('p',{clase:'nota',texto:'No se suben dibujos, voz, PIN ni ajustes. Puedes borrar tus datos o tu cuenta aquí cuando quieras. Los datos se guardan en Supabase (Estados Unidos). Ley 1581 de 2012 de protección de datos (Colombia). Usa apodos, no nombres completos.'}),
        el('label',{clase:'ajuste',attrs:{for:'nubeAcepto'}},[el('b',{texto:'Sí, autorizo'}),acepto]),
        boton('Continuar',function(){ if(!acepto.checked){ msg.textContent='Marca la casilla para autorizar.'; return 'quieto'; } return nubeAceptar().then(function(){ return nubeSincronizar(); }); },'primario'),
        boton('Cerrar sesión',nubeSalir), msg ]));
      return;
    }
    var o=nubeLeer(), min=o.cuando?Math.round((Date.now()-o.cuando)/60000):null;
    var estado=nubeEstado.error? nubeEstado.error+' Se guardará después.' : (min===null?'Aún no se ha sincronizado.':(min<1?'Sincronizado hace un momento.':'Sincronizado hace '+min+' min.'));
    var hijos=[el('p',{texto:'Sesión iniciada como '+s.email}), el('p',{clase:'nota',attrs:{id:'nubeEstado'},texto:estado}), boton('Sincronizar ahora',nubeSincronizar,'primario'), boton('Cerrar sesión',nubeSalir), msg];
    c.appendChild(tarjeta('Cuenta del adulto',hijos));
    nubeEstado.pendientes.forEach(function(p){
      var filas=[];
      if(p.tipo==='solo-nube') filas=[el('p',{texto:'En la nube está «'+p.nube.apodo+'» y en este equipo no.'}), boton('Traer a este equipo',function(){ return nubeResolver(p,'traer'); },'primario'),
        boton('Borrarlo de la nube',function(){ confirmar('¿Borrar «'+p.nube.apodo+'» de la nube? No se puede deshacer.','Borrar',function(){ nubeResolver(p,'borrar-nube').then(repintar); }); return 'quieto'; },'peligro')];
      else if(p.tipo==='solo-aqui') filas=[el('p',{texto:'«'+p.local.nombre+'» ya no está en la nube (se borró desde otro lado).'}), boton('Volver a subirlo',function(){ return nubeResolver(p,'subir'); })];
      else filas=[el('p',{texto:'En el mismo puesto hay dos jugadores: «'+p.local.nombre+'» aquí y «'+p.nube.apodo+'» en la nube. Se conserva solo uno.'}),
        boton('Dejar a '+p.local.nombre+' (borra el de la nube)',function(){ confirmar('¿Borrar «'+p.nube.apodo+'» de la nube?','Borrar',function(){ nubeResolver(p,'usar-este').then(repintar); }); return 'quieto'; }),
        boton('Traer a '+p.nube.apodo+' (borra el de este equipo)',function(){ confirmar('¿Borrar «'+p.local.nombre+'» y sus dibujos de este equipo?','Borrar',function(){ nubeResolver(p,'traer').then(repintar); }); return 'quieto'; })];
      c.appendChild(tarjeta('Hay algo por decidir',filas));
    });
    c.appendChild(tarjeta('Borrar de la nube',[
      boton('Borrar mis datos de la nube',function(){ confirmar('¿Borrar de la nube los jugadores y su progreso? En este equipo se conservan. Se cerrará la sesión.','Borrar',function(){ nubeBorrarDatos().then(nubeSalir).then(repintar,function(e){ msg.textContent=nubeMensaje(e); }); }); return 'quieto'; },'peligro'),
      boton('Borrar mi cuenta',function(){ confirmar('¿Borrar tu cuenta y todo lo que hay en la nube? No se puede deshacer. En este equipo se conserva el progreso.','Borrar cuenta',function(){ nubeBorrarCuenta().then(function(){ aviso('Cuenta borrada'); repintar(); },function(e){ msg.textContent=nubeMensaje(e); }); }); return 'quieto'; },'peligro')
    ]));
  }
  window.setInterval(function(){ if(!document.hidden && navigator.onLine!==false) nubeSincronizar(); },60000);
  window.addEventListener('online',function(){ nubeSincronizar(); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden){ guardarSesionActual(); nubeSincronizar(); } });
  _setTimeout(function(){ nubeSincronizar(); },3000);
