  /* =====================================================================
     RESPALDO AUTOMÁTICO (zona de papá)
     Cada vez que se abre la app, si no hay copia o la última tiene ≥ 7 días, se guarda una
     copia de todas las claves lucia_* en IndexedDB (no en localStorage: así no gasta su cuota).
     Se conservan las últimas 4. NO se copia el PIN (lucia_ajustes.pin) ni el bloqueo por intentos
     (lucia_seg). Nada sale del dispositivo. Si IndexedDB no existe, la función se desactiva y
     se le dice a papá con claridad.
     Registro: {id, ms, dia:'AAAA-MM-DD', tam (caracteres), version, datos:{clave:texto}}
     ===================================================================== */
  var RESPALDO_DIAS=7, RESPALDO_MAX=4, RESPALDO_BD='lucia_respaldos', RESPALDO_TABLA='copias';
  var RESPALDO={soportado:false, estado:'pendiente', lista:[], nuevo:false, error:'', vacioAlAbrir:false, ocultarOferta:false, oyentes:[]};

  function respaldoAvisar(){ RESPALDO.oyentes.slice().forEach(function(f){ try{ f(); }catch(e){ registrarError('94-respaldo-auto:respaldoAvisar',e); } }); }
  function respaldoAbrirBD(){
    return new Promise(function(ok,mal){
      var rq;
      try{ if(typeof indexedDB==='undefined' || !indexedDB) throw new Error('sin IndexedDB'); rq=indexedDB.open(RESPALDO_BD,1); }catch(e){ mal(e); return; }
      rq.onupgradeneeded=function(){ var db=rq.result; if(!db.objectStoreNames.contains(RESPALDO_TABLA)) db.createObjectStore(RESPALDO_TABLA,{keyPath:'id'}); };
      rq.onsuccess=function(){ ok(rq.result); };
      rq.onerror=function(){ mal(rq.error||new Error('no se pudo abrir')); };
      rq.onblocked=function(){ mal(new Error('bloqueada')); };
    });
  }
  function respaldoTx(modo,fn){   // fn(store) → request opcional; devuelve promesa con su resultado
    return respaldoAbrirBD().then(function(db){
      return new Promise(function(ok,mal){
        var res, tx;
        try{ tx=db.transaction(RESPALDO_TABLA,modo); var rq=fn(tx.objectStore(RESPALDO_TABLA)); if(rq) rq.onsuccess=function(){ res=rq.result; }; }catch(e){ try{ db.close(); }catch(e2){ registrarError('94-respaldo-auto:respaldoTx',e2); } mal(e); return; }
        tx.oncomplete=function(){ db.close(); ok(res); };
        tx.onerror=tx.onabort=function(){ db.close(); mal(tx.error||new Error('transacción fallida')); };
      });
    });
  }
  function respaldoLeerTodos(){
    return respaldoTx('readonly',function(s){ return s.getAll(); }).then(function(a){
      return (a||[]).filter(function(r){ return r && typeof r.ms==='number' && esObjeto(r.datos); }).sort(function(x,y){ return y.ms-x.ms; });
    });
  }

  /* Copia de lo que hay ahora en el dispositivo (sin PIN ni bloqueo). */
  function respaldoInstantanea(){
    var datos={};
    clavesApp().forEach(function(k){
      if(k==='lucia_seg' || k==='lucia_nube') return;
      var v=localStorage.getItem(k); if(typeof v!=='string') return;
      if(k==='lucia_ajustes'){ try{ var a=JSON.parse(v); if(esObjeto(a)){ delete a.pin; v=JSON.stringify(a); } }catch(e){ return; } }
      datos[k]=v; });
    return datos;
  }
  function respaldoPerfilesDe(datos){ try{ var a=JSON.parse(datos.lucia_perfiles); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
  /* ¿Hay algo que valga la pena guardar? (al menos un perfil) */
  function respaldoHayDatos(datos){ return respaldoPerfilesDe(datos).length>0; }
  function respaldoTam(datos){ var n=0; Object.keys(datos).forEach(function(k){ n+=k.length+String(datos[k]).length; }); return n; }
  function respaldoNuevoRegistro(){
    var datos=respaldoInstantanea(), ahora=Date.now();
    return {id:ahora+'-'+Math.random().toString(36).slice(2,6), ms:ahora, dia:fechaLocal(new Date(ahora)), tam:respaldoTam(datos), version:(typeof VERSION_APP!=='undefined'?VERSION_APP:''), datos:datos};
  }
  /* Guarda una copia y deja solo las últimas RESPALDO_MAX. → promesa con la lista nueva */
  function respaldoGuardar(){
    if(!RESPALDO.soportado) return Promise.reject(new Error('sin IndexedDB'));
    var reg=respaldoNuevoRegistro();
    if(!respaldoHayDatos(reg.datos)) return Promise.reject(new Error('sin datos'));
    return respaldoTx('readwrite',function(s){ return s.put(reg); })
      .then(respaldoLeerTodos)
      .then(function(lista){
        var sobran=lista.slice(RESPALDO_MAX);
        if(!sobran.length) return lista;
        return respaldoTx('readwrite',function(s){ sobran.forEach(function(r){ s.delete(r.id); }); }).then(function(){ return lista.slice(0,RESPALDO_MAX); });
      })
      .then(function(lista){ RESPALDO.lista=lista; RESPALDO.estado='listo'; RESPALDO.error=''; respaldoAvisar(); return lista; });
  }
  function respaldoBorrarTodos(){
    return respaldoTx('readwrite',function(s){ return s.clear(); }).then(function(){ RESPALDO.lista=[]; respaldoAvisar(); });
  }
  function respaldoDiasDesde(reg){
    var a=reg.dia.split('-'), h=fechaLocal().split('-');
    var d1=Date.UTC(+a[0],+a[1]-1,+a[2]), d2=Date.UTC(+h[0],+h[1]-1,+h[2]);
    return Math.max(0,Math.round((d2-d1)/86400000));
  }
  function respaldoHace(n){ return n<=0?'hoy':n===1?'ayer':'hace '+n+' días'; }
  function respaldoTamTexto(n){ var kb=n/1024; return kb<1000? Math.max(1,Math.round(kb))+' KB' : (kb/1024).toFixed(1).replace('.',',')+' MB'; }

  /* Al abrir la app: si no hay copia o la última tiene ≥ 7 días, guarda una nueva. */
  function respaldoAutoIniciar(){
    try{ var p=JSON.parse(localStorage.getItem('lucia_perfiles')||'null'); RESPALDO.vacioAlAbrir=!(Array.isArray(p) && p.length>0); }catch(e){ RESPALDO.vacioAlAbrir=true; }   // vacío o dañado, ANTES de que migrarLegado cree un perfil
    RESPALDO.soportado=(function(){ try{ return typeof indexedDB!=='undefined' && !!indexedDB; }catch(e){ return false; } })();
    if(!RESPALDO.soportado){ RESPALDO.estado='nosoporta'; respaldoAvisar(); return Promise.resolve(); }
    return respaldoLeerTodos().then(function(lista){
      RESPALDO.lista=lista;
      var ult=lista[0];
      if(!ult || (Date.now()-ult.ms)>=RESPALDO_DIAS*86400000){
        if(!respaldoHayDatos(respaldoInstantanea())){ RESPALDO.estado='listo'; respaldoAvisar(); return; }   // nunca se guarda una copia vacía
        return respaldoGuardar().then(function(){ RESPALDO.nuevo=true; respaldoAvisar(); });
      }
      RESPALDO.estado='listo'; respaldoAvisar();
    }).catch(function(e){
      if(RESPALDO.estado==='listo' && RESPALDO.lista.length) return;
      RESPALDO.estado='error'; RESPALDO.error=String(e&&e.message||e); respaldoAvisar();
    });
  }

  /* Texto de estado para la configuración inicial y para Datos. */
  function respaldoLinea(){
    if(RESPALDO.estado==='pendiente') return 'Respaldo automático: comprobando…';
    if(RESPALDO.estado==='nosoporta') return 'Respaldo automático desactivado: este navegador no permite guardar copias internas (modo privado o sin IndexedDB). Usa «Exportar progreso» en Datos.';
    if(RESPALDO.estado==='error' && !RESPALDO.lista.length) return 'No se pudo guardar el respaldo automático en este dispositivo. Usa «Exportar progreso» en Datos.';
    var u=RESPALDO.lista[0];
    if(!u) return 'Todavía no hay respaldo automático: se guardará uno cuando haya un perfil con progreso.';
    var n=respaldoDiasDesde(u);
    if(RESPALDO.nuevo && n===0) return 'Último respaldo: se guardó uno nuevo hoy.';
    return 'Último respaldo: '+respaldoHace(n)+'.';
  }

  /* ---------- descargar / restaurar ---------- */
  function respaldoPaquete(reg){ return {app:'lucia-aprende-jugando',formato:1,version:reg.version||'',fecha:new Date(reg.ms).toISOString(),datos:reg.datos}; }
  function respaldoDescargar(reg){
    var blob=new Blob([JSON.stringify(respaldoPaquete(reg))],{type:'application/json'});
    var url=URL.createObjectURL(blob), a=el('a',{attrs:{href:url,download:'lucia-respaldo-'+reg.dia+'.json'}});
    document.body.appendChild(a); a.click(); a.remove(); _setTimeout(function(){ URL.revokeObjectURL(url); },4000);
    aviso('Respaldo descargado');
  }
  /* Restaura con la MISMA validación que importar (validarPaquete/reemplazarDatos en 90-padres.js).
     Conserva los ajustes y el PIN actuales. alTerminar(error|null) */
  function respaldoRestaurar(reg,alTerminar,conConfirmacion){
    var v=validarPaquete(respaldoPaquete(reg));
    if(v.error){ alTerminar(v.error); return; }
    function hacer(){
      var err=reemplazarDatos(v.datos,v.claves);
      if(!err){ perfilActual=null; RESPALDO.vacioAlAbrir=false; }
      alTerminar(err);
    }
    if(conConfirmacion===false){ hacer(); return; }
    confirmar('Se reemplazará el progreso actual de este dispositivo por el del respaldo del '+formatoFecha(reg.dia)+' ('+v.claves.length+' datos). Los ajustes y el PIN actuales se conservan. ¿Continuar?','Restaurar',hacer);
  }
  /* Campos que 01-seguridad.js aún no conoce (stickersFechas y la fecha `p` de las palabras en
     inglés) se sanean aquí para que sobrevivan a importar/restaurar. Idempotente. */
  function respaldoRecuperarNuevos(orig,limpios){
    var perfilesOk=null;
    try{ perfilesOk=(JSON.parse(limpios.lucia_perfiles||'null')||[]).map(function(p){ return String(p.id); }); }catch(e){ registrarError('94-respaldo-auto:respaldoRecuperarNuevos',e); }
    Object.keys(orig).forEach(function(k){
      var m=/^lucia_p([012])_(stickersFechas|ingles)$/.exec(k); if(!m || typeof orig[k]!=='string') return;
      if(perfilesOk && perfilesOk.indexOf(m[1])<0) return;
      var o; try{ o=JSON.parse(orig[k]); }catch(e){ return; }
      if(m[2]==='stickersFechas'){
        if(limpios[k]!==undefined || !esObjeto(o)) return;
        var r={}, n=0; Object.keys(o).forEach(function(id){ if(n<400 && typeof STICKERS!=='undefined' && Object.prototype.hasOwnProperty.call(STICKERS,id) && /^\d{4}-\d\d-\d\d$/.test(String(o[id]))){ r[id]=o[id]; n++; } });
        if(n) limpios[k]=JSON.stringify(r);
      } else if(typeof limpios[k]==='string' && esObjeto(o) && esObjeto(o.palabras)){
        var l; try{ l=JSON.parse(limpios[k]); }catch(e){ return; }
        if(!esObjeto(l) || !esObjeto(l.palabras)) return;
        var cambio=false;
        Object.keys(l.palabras).forEach(function(id){ var w=o.palabras[id]; if(esObjeto(w) && l.palabras[id].p===undefined && /^\d{4}-\d\d-\d\d$/.test(String(w.p))){ l.palabras[id].p=w.p; cambio=true; } });
        if(cambio) limpios[k]=JSON.stringify(l);
      }
    });
    return limpios;
  }

  /* ---------- ¿el almacenamiento principal está vacío o dañado? ---------- */
  function respaldoHayProgresoActual(){
    var hay=false;
    clavesApp().forEach(function(k){ if(/^lucia_p[012]_(sesiones|stats|niveles|completados|stickers|ingles|explorado|juegos|galeria)$/.test(k)){ var v=localStorage.getItem(k); if(v && v!=='[]' && v!=='{}' && v!=='0') hay=true; } });
    return hay;
  }
  function respaldoReciente(){   // la copia más reciente con perfiles
    for(var i=0;i<RESPALDO.lista.length;i++){ if(respaldoHayDatos(RESPALDO.lista[i].datos)) return RESPALDO.lista[i]; }
    return null;
  }
  /* Copia a ofrecer, o null. Solo se usa en la zona de papá. */
  function respaldoOfertaRestaurar(){
    if(RESPALDO.ocultarOferta || !RESPALDO.soportado) return null;
    var r=respaldoReciente(); if(!r) return null;
    var aProgreso=Object.keys(r.datos).some(function(k){ return /^lucia_p[012]_(sesiones|stats|niveles|completados|stickers|ingles|explorado|juegos)$/.test(k); });
    if(!aProgreso) return null;
    return (RESPALDO.vacioAlAbrir || !respaldoHayProgresoActual()) ? r : null;
  }

  /* ---------- interfaz ---------- */
  function respaldoSuscribir(nodo,pintar){   // repinta cuando cambia el estado y deja de hacerlo si el nodo sale de la pantalla
    function f(){ if(!document.body.contains(nodo)){ var i=RESPALDO.oyentes.indexOf(f); if(i>=0) RESPALDO.oyentes.splice(i,1); return; } pintar(); }
    RESPALDO.oyentes.push(f);
  }
  /* Aviso de restauración (vacío o dañado). `alRestaurar` redibuja la pantalla. */
  function avisoRestaurarRespaldo(alRestaurar){
    var cont=el('div');
    function pintar(){
      cont.innerHTML='';
      var r=respaldoOfertaRestaurar(); if(!r) return;
      var caja=el('section',{clase:'repfila rsp-oferta',attrs:{role:'alert','aria-label':'Restaurar respaldo'}});
      caja.appendChild(el('h2',{texto:'Parece que el progreso no está en este dispositivo'}));
      caja.appendChild(el('p',{texto:'No encontramos perfiles o avance guardados, pero hay un respaldo automático del '+formatoFecha(r.dia)+' ('+respaldoHace(respaldoDiasDesde(r))+'). ¿Quieres recuperarlo?'}));
      caja.appendChild(el('div',{clase:'rsp-btns'},[
        el('button',{clase:'btn-adulto primario',texto:'Restaurar respaldo',attrs:{id:'rspRestaurarOferta'},on:{click:function(){ respaldoRestaurar(r,function(err){ if(err){ aviso(err); return; } aviso('Progreso restaurado'); alRestaurar(); }); }}}),
        el('button',{clase:'btn-adulto',texto:'Ahora no',on:{click:function(){ RESPALDO.ocultarOferta=true; pintar(); }}})
      ]));
      cont.appendChild(caja);
    }
    pintar(); respaldoSuscribir(cont,pintar);
    return cont;
  }
  /* Línea de estado para la pantalla inicial de papá. */
  function lineaRespaldoInicio(){
    var p=el('p',{clase:'rsp-linea',attrs:{role:'status',id:'rspLinea'}});
    function pintar(){ p.textContent=respaldoLinea(); p.classList.toggle('aviso',RESPALDO.estado==='nosoporta'||RESPALDO.estado==='error'); }
    pintar(); respaldoSuscribir(p,pintar);
    return p;
  }
  /* Tarjeta «Respaldos automáticos» de la sección Datos. */
  function tarjetaRespaldosAuto(){
    var c=el('div',{clase:'repfila rsp-card',attrs:{id:'rspAuto'}});
    function pintar(){
      c.innerHTML='';
      c.appendChild(el('h3',{texto:'Respaldos automáticos'}));
      c.appendChild(el('p',{clase:'nota',texto:'La app guarda sola una copia del progreso en este dispositivo cada semana (se conservan las últimas '+RESPALDO_MAX+'). No incluye el PIN y no sale del dispositivo.'}));
      c.appendChild(el('p',{clase:'rsp-linea'+((RESPALDO.estado==='nosoporta'||RESPALDO.estado==='error')?' aviso':''),texto:respaldoLinea(),attrs:{role:'status'}}));
      if(RESPALDO.soportado){
        var ul=el('ul',{clase:'rsp-lista',attrs:{'aria-label':'Respaldos automáticos'}});
        RESPALDO.lista.forEach(function(r){
          var d=new Date(r.ms), hh=(d.getHours()<10?'0':'')+d.getHours()+':'+(d.getMinutes()<10?'0':'')+d.getMinutes();
          var perfs=respaldoPerfilesDe(r.datos).map(function(p){ return String(p.nombre||''); }).filter(Boolean).join(', ');
          ul.appendChild(el('li',{clase:'rsp-fila'},[
            el('div',{clase:'rsp-info'},[el('b',{texto:(+r.dia.slice(8))+' de '+MESES_ES[+r.dia.slice(5,7)-1]+' de '+r.dia.slice(0,4)+' · '+hh}),el('span',{texto:respaldoHace(respaldoDiasDesde(r))+' · '+respaldoTamTexto(r.tam)+(perfs?' · '+perfs:'')})]),
            el('div',{clase:'rsp-btns'},[
              el('button',{clase:'btn-adulto',texto:'Restaurar',attrs:{'aria-label':'Restaurar el respaldo del '+formatoFecha(r.dia)},on:{click:function(){ respaldoRestaurar(r,function(err){ if(err){ aviso(err); return; } aviso('Progreso restaurado'); pantallaPerfiles(); }); }}}),
              el('button',{clase:'btn-adulto',texto:'Descargar',attrs:{'aria-label':'Descargar el respaldo del '+formatoFecha(r.dia)},on:{click:function(){ respaldoDescargar(r); }}})
            ])
          ]));
        });
        if(RESPALDO.lista.length) c.appendChild(ul);
        var btns=el('div',{clase:'rsp-btns'});
        btns.appendChild(el('button',{clase:'btn-adulto primario',texto:'Guardar un respaldo ahora',attrs:{id:'rspAhora'},on:{click:function(){
          respaldoGuardar().then(function(){ aviso('Respaldo guardado'); },function(e){ aviso(String(e&&e.message)==='sin datos'?'Aún no hay perfiles que respaldar':'No se pudo guardar el respaldo'); }); }}}));
        if(RESPALDO.lista.length) btns.appendChild(el('button',{clase:'btn-adulto peligro',texto:'Borrar respaldos automáticos',on:{click:function(){
          confirmar('¿Borrar las copias automáticas guardadas en este dispositivo? El progreso actual no se toca.','Borrar copias',function(){ respaldoBorrarTodos().then(function(){ aviso('Copias borradas'); },function(){ aviso('No se pudieron borrar'); }); }); }}}));
        c.appendChild(btns);
        c.appendChild(el('p',{clase:'nota',texto:'«Borrar toda la información» no elimina estas copias: sirven justamente para recuperar el progreso si algo se pierde.'}));
      }
    }
    pintar(); respaldoSuscribir(c,pintar);
    return c;
  }

  respaldoAutoIniciar();
