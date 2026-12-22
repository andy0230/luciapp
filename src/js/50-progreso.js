  /* =====================================================================
     PROGRESO: estadísticas (para papás), dificultad adaptativa, sesiones,
     tiempo de pantalla, descanso y galería de dibujos.
     ===================================================================== */
  var CATLABEL={color:'Colores',fruta:'Frutas',animal:'Animales',trans:'Transporte',comida:'Comida',cuerpo:'Cuerpo',vocal:'Vocales',numero:'Números',num20:'Números grandes',forma:'Formas',emo:'Emociones',contar:'Contar',memoria:'Memoria',sonidos:'Busca el animal',patrones:'¿Qué sigue? (patrones)',historia:'Ordena la historia',clasifica:'Clasificar',igualdif:'Igual o diferente',instrucciones:'Sigue la instrucción',emosit:'Emociones en situaciones',trazado:'Trazado',rompecabezas:'Rompecabezas',encaja:'Encaja la forma',burbujas:'Burbujas',musica:'Música',ingles:'English World',descubrir:'¿Dónde está? (Descubrir)'};
  var stats={};
  function cargarStats(){ stats=leerJSON(claves('stats'),{},esObjeto);
    Object.keys(stats).forEach(function(k){ var s=stats[k]; if(!esObjeto(s)||typeof s.ok!=='number'||typeof s.mal!=='number'){ delete stats[k]; } }); }
  function guardarStats(){ escribir(claves('stats'),stats); }
  function prefijoDe(id){ return String(id).replace(/_?\d+$/,''); }
  var intentosTotales=0;
  function registrarStat(cat,bien){ if(!cat||perfilActual==null)return; if(!stats[cat]) stats[cat]={ok:0,mal:0}; stats[cat][bien?'ok':'mal']++; guardarStats();
    sesionIntentos++; if(bien) sesionAciertos++;
    intentosTotales++; if(intentosTotales===20) desbloquear('intentos_20');
    if(!bien) reaccionPersonaje(false);
    efectoAcierto(bien);
  }

  /* ---------- DIFICULTAD ADAPTATIVA ----------
     Tres seguidos bien sube el nivel interno; dos seguidos mal lo baja. Nunca se muestra. */
  var adapt={};
  function cargarAdapt(){ adapt=leerJSON(claves('adapt'),{},esObjeto); Object.keys(adapt).forEach(function(k){ if(!esObjeto(adapt[k])||typeof adapt[k].n!=='number') delete adapt[k]; }); }
  function guardarAdapt(){ escribir(claves('adapt'),adapt); }
  function registrarAdaptativo(cat,bien,min,max,tiempoMs){
    if(!adapt[cat]) adapt[cat]={n:min,racha:0,intentos:0,aciertos:0,tiempos:[]};
    var a=adapt[cat]; a.intentos=(a.intentos||0)+1; if(bien) a.aciertos=(a.aciertos||0)+1;
    if(!Array.isArray(a.tiempos)) a.tiempos=[];
    if(typeof tiempoMs==='number'){ a.tiempos.push(tiempoMs); if(a.tiempos.length>5) a.tiempos.shift(); }
    var promedio = a.tiempos.length? a.tiempos.reduce(function(s,v){return s+v;},0)/a.tiempos.length : 0;
    var lento = a.tiempos.length>=2 && promedio>9000;
    if(bien && !lento){ a.racha=(a.racha>=0?a.racha+1:1); if(a.racha>=3 && a.n<max){a.n++; a.racha=0;} }
    else if(bien && lento){ a.racha=0; }
    else { a.racha=(a.racha<=0?a.racha-1:-1); if(a.racha<=-2 && a.n>min){a.n--; a.racha=0;} }
    // En dificultad "facil" el motor nunca pasa del primer escalón.
    if(configPerfil.dificultad==='facil') a.n=Math.min(a.n,min);
    guardarAdapt();
  }
  function nivelAdapt(cat,tope){ var a=adapt[cat]; var n=a?a.n:0; if(configPerfil.dificultad==='facil') n=0; return Math.min(n,tope); }

  /* ---------- SESIÓN ACTUAL ---------- */
  var sesionInicio=Date.now();
  var sesionActividades={}, sesionAciertos=0, sesionIntentos=0;
  function minutosSesion(){ return Math.max(0,Math.round(msSesion()/60000)); }
  /* Tiempo REAL de juego de la sesión (ms): no cuenta con la pestaña oculta ni mientras se ve
     "¿Quién va a jugar?", la configuración de papá o el panel de adultos. */
  var _ocultoMs=0, _pausaDesde=0, _ocultoDe=0;
  function _sincronizarSesion(){ if(_ocultoDe!==sesionInicio){ _ocultoDe=sesionInicio; _ocultoMs=0; if(_pausaDesde) _pausaDesde=Math.max(_pausaDesde,sesionInicio); } }
  function _contandoTiempo(){
    var b=document.body; if(document.hidden || !b) return false;
    var m=b.getAttribute('data-mundo');
    return !(m==='perfiles' || m==='padres' || m==='noche' || b.classList.contains('modo-papas'));
  }
  function _refrescarPausa(){
    _sincronizarSesion();
    var pausa=!_contandoTiempo();
    if(pausa && !_pausaDesde) _pausaDesde=Date.now();
    else if(!pausa && _pausaDesde){ _ocultoMs+=Math.max(0,Date.now()-Math.max(_pausaDesde,sesionInicio)); _pausaDesde=0; }
  }
  function msSesion(){
    _sincronizarSesion(); var ahora=Date.now();
    var pausado=_ocultoMs+(_pausaDesde? ahora-Math.max(_pausaDesde,sesionInicio) : 0);
    return Math.max(0,ahora-sesionInicio-pausado);
  }
  document.addEventListener('visibilitychange',_refrescarPausa);
  if(window.MutationObserver && document.body){ new MutationObserver(_refrescarPausa).observe(document.body,{attributes:true,attributeFilter:['class','data-mundo']}); }
  _refrescarPausa();
  function marcarActividad(nombre){ sesionActividades[nombre]=(sesionActividades[nombre]||0)+1; }

  /* ---------- LÍMITE DE TIEMPO (lo configura un adulto) ----------
     Corrección: antes el límite se saltaba tocando "Salir" y volviendo a entrar. Ahora al
     cumplirse se guarda un "descanso" de 45 min para ese perfil; solo un adulto (con PIN)
     puede levantarlo antes. Aviso amable 2 min antes del final. */
  var limiteSesion=0, limiteMostrado=false, avisoPrevio=false, intervaloLimite=null;
  var DESCANSO_MIN=45, sesionEnPausa=false; // en pausa: pantalla de descanso (no cuenta como juego)
  function cargarLimite(){ var v=parseInt(localStorage.getItem(claves('limite')),10); limiteSesion=(isNaN(v)||v<0||v>180)?0:v; }
  function guardarLimite(){ escribir(claves('limite'),String(limiteSesion)); }
  function enDescanso(){ var t=parseInt(localStorage.getItem(claves('descanso')),10); return !isNaN(t) && Date.now()-t < DESCANSO_MIN*60000 && Date.now()>=t; }
  /* Minutos usados HOY por el perfil (todas sus sesiones del día + la actual). Así el límite
     no se reinicia al cambiar de jugador, recargar o volver a entrar. */
  function minutosUsadosHoy(){
    var hoy=fechaLocal(), m=0;
    cargarSesiones().forEach(function(s){ if(s.fecha===hoy && s.inicioMs!==sesionInicio) m+=(typeof s.ms==='number'? s.ms/60000 : s.duracion); });
    return m+(sesionEnPausa?0:msSesion()/60000);
  }
  /* Minutos usados hoy por CUALQUIER perfil (sin sesión en curso): lo usa la configuración de papá. */
  function minutosUsadosHoyDe(id){
    var hoy=fechaLocal(), m=0;
    leerJSON(clavePerfil(id,'sesiones'),[],Array.isArray).forEach(function(s){ if(esObjeto(s) && s.fecha===hoy) m+=(typeof s.ms==='number'? s.ms/60000 : (typeof s.duracion==='number'? s.duracion : 0)); });
    return m;
  }
  /* Segundos que le quedan hoy al perfil que juega (null si no hay límite). */
  function segundosRestantes(){
    if(!(limiteSesion>0)) return null;
    return Math.max(0,Math.ceil(limiteSesion*60-(minutosUsadosHoy()-baseLimite())*60-1e-6));
  }
  /* Punto de partida del conteo: se mueve al empezar un descanso o cuando un adulto lo termina. */
  function baseLimite(){ var b=leerJSON(claves('extra'),null,esObjeto); return (b && b.fecha===fechaLocal() && typeof b.base==='number')? b.base : 0; }
  function fijarBaseLimite(){ escribir(claves('extra'),{fecha:fechaLocal(),base:minutosUsadosHoy()}); }
  function limiteAgotado(){ return limiteSesion>0 && minutosUsadosHoy()-baseLimite()>=limiteSesion; }
  function levantarDescanso(){ try{ localStorage.removeItem(claves('descanso')); }catch(e){ registrarError('50-progreso:levantarDescanso',e); } fijarBaseLimite(); limiteMostrado=false; avisoPrevio=false; }
  function detenerVigilanciaLimite(){ if(intervaloLimite){ window.clearInterval(intervaloLimite); intervaloLimite=null; } }
  function iniciarVigilanciaLimite(){
    limiteMostrado=false; avisoPrevio=false; detenerVigilanciaLimite();
    intervaloLimite=window.setInterval(revisarLimite,15000);
  }
  function revisarLimite(){
    guardarSesionActual();
    if(limiteSesion>0 && !limiteMostrado && !document.body.classList.contains('modo-papas') && document.body.getAttribute('data-mundo')!=='noche'){
      var m=minutosUsadosHoy()-baseLimite();
      if(!avisoPrevio && m>=limiteSesion-2 && limiteSesion>2){ avisoPrevio=true; hablar('Pronto vamos a descansar. Termina tu juego.','es',{encolar:true}); }
      if(m>=limiteSesion){ agotarLimitePorTiempo(); }
    }
  }
  function agotarLimitePorTiempo(){ limiteMostrado=true; escribir(claves('descanso'),String(Date.now())); fijarBaseLimite(); pantallaDescanso(); }
  function pantallaDescanso(){
    var habiaDibujo=borradorHayDibujo(); borradorSoltar();
    guardarSesionActual(); sesionEnPausa=true; detenerVigilanciaLimite();
    pantallaBase(null,{mundo:'descanso',escena:'menu'});
    var f=el('div',{clase:'fiesta descanso'});
    f.appendChild(el('div',{clase:'luna',attrs:{'aria-hidden':'true'},texto:'🌙'}));
    var pj=personaje('lucia','feliz',130); f.appendChild(pj);
    f.appendChild(el('h2',{texto:'¡Qué lindo jugamos hoy!'}));
    f.appendChild(el('p',{clase:'fiesta-sub',texto:'Ahora descansamos los ojitos. Podemos estirarnos, tomar agua o jugar afuera.'}));
    var btns=el('div',{clase:'btns'});
    btns.appendChild(el('button',{clase:'btng primario',html:'<span aria-hidden="true">👋</span> Hasta luego',on:{click:function(){ pantallaPerfiles(); }}}));
    if(typeof mundoNoche==='function') btns.appendChild(el('button',{clase:'btng',html:'<span aria-hidden="true">🌙</span> Cuento de buenas noches',on:{click:function(){ mundoNoche(); }}}));
    f.appendChild(btns);
    f.appendChild(el('button',{clase:'link-adulto',html:'<span aria-hidden="true">🔒</span> Adultos',on:{click:function(){ puertaPadres(function(){ reportePapa(); }); }}}));
    app.appendChild(f);
    hablar('¡Qué lindo jugamos hoy! '+(habiaDibujo?'Guardé tu dibujo, mañana seguimos. ':'')+'Ahora es hora de descansar los ojitos.');
    _setTimeout(function(){ animarPersonaje(pj.querySelector('svg'),'saluda'); },500);
  }

  /* ---------- HISTORIAL DE SESIONES (últimas 60 por perfil) ---------- */
  function cargarSesiones(){ return leerJSON(claves('sesiones'),[],Array.isArray).filter(function(r){ return esObjeto(r) && typeof r.fecha==='string' && typeof r.duracion==='number'; }); }
  function guardarSesiones(arr){ escribir(claves('sesiones'),arr); }
  function guardarSesionActual(){
    if(perfilActual==null || sesionEnPausa) return;
    if(minutosSesion()<1 && Object.keys(sesionActividades).length===0) return;
    var arr=cargarSesiones();
    var registro={fecha:fechaLocal(), inicioMs:sesionInicio,
      duracion:minutosSesion(), ms:Math.round(msSesion()), actividades:Object.keys(sesionActividades), conteo:sesionActividades, aciertos:sesionAciertos, intentos:sesionIntentos};
    if(arr.length && arr[arr.length-1].inicioMs===sesionInicio){ arr[arr.length-1]=registro; }
    else { arr.push(registro); if(arr.length>60) arr=arr.slice(arr.length-60); }
    guardarSesiones(arr);
    var dias={}; arr.forEach(function(r){ dias[r.fecha]=true; });
    if(Object.keys(dias).length>=3) desbloquear('racha_3dias');
  }
  function formatoFecha(f){
    var hoy=fechaLocal(), ayerD=fechaLocal(new Date(Date.now()-86400000));
    if(f===hoy) return 'Hoy'; if(f===ayerD) return 'Ayer';
    var p=String(f).split('-'); return p.length===3? (p[2]+'/'+p[1]+'/'+p[0]) : f;
  }
  /* Actividades favoritas (las más repetidas en el historial). */
  function actividadesFavoritas(n){
    var c={}; cargarSesiones().forEach(function(s){ (s.actividades||[]).forEach(function(a){ var v=(s.conteo&&s.conteo[a])||1; c[a]=(c[a]||0)+v; }); });
    return Object.keys(c).sort(function(a,b){return c[b]-c[a];}).slice(0,n||3).map(function(k){return {nombre:k,veces:c[k]};});
  }

  /* ---------- GALERÍA DE DIBUJOS ----------
     Cada dibujo tiene una miniatura de 320 px en localStorage (la lista de siempre, que va en los
     respaldos) y la versión grande, de 1280 px de lado mayor, en IndexedDB. Los dibujos anteriores
     solo tienen la miniatura y se muestran con ella. Solo se aceptan data:image/(png|jpeg).
     Si no cabe, NO se borran dibujos en silencio: se avisa al adulto. */
  var MAX_GALERIA=100, LADO_GRANDE=1280, LADO_MINI=320, MAX_MINIS_CHARS=3000000;
  function urlImagenValida(u){ return typeof u==='string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length<400000; }
  function cargarGaleria(){ return leerJSON(claves('galeria'),[],Array.isArray).filter(function(g){ return esObjeto(g) && urlImagenValida(g.url); }); }
  function guardarGaleria(arr){ return escribir(claves('galeria'),arr); }
  function urlGrandeValida(u){ return typeof u==='string' && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u) && u.length<8000000; }
  var _galBD=null;
  function galeriaBD(cb){
    if(_galBD){ cb(_galBD); return; }
    try{ var rq=indexedDB.open('lucia_galeria',1);
      rq.onupgradeneeded=function(){ rq.result.createObjectStore('obras'); };
      rq.onsuccess=function(){ _galBD=rq.result; cb(_galBD); };
      rq.onerror=function(){ cb(null); };
    }catch(e){ cb(null); }
  }
  function galeriaClave(id){ return 'p'+(perfilActual==null?'0':perfilActual)+':'+id; }
  function galeriaPonerGrande(clave,url,cb){   // cb(true) solo cuando la copia quedó confirmada
    galeriaBD(function(bd){ if(!bd){ cb(false); return; }
      try{ var t=bd.transaction('obras','readwrite'); t.objectStore('obras').put(url,clave);
        t.oncomplete=function(){ cb(true); }; t.onerror=t.onabort=function(){ cb(false); };
      }catch(e){ registrarError('50-progreso:galeriaPonerGrande',e); cb(false); } });
  }
  function galeriaLeerGrande(clave,cb){
    galeriaBD(function(bd){ if(!bd){ cb(null); return; }
      try{ var rq=bd.transaction('obras').objectStore('obras').get(clave);
        rq.onsuccess=function(){ cb(urlGrandeValida(rq.result)? rq.result : null); }; rq.onerror=function(){ cb(null); };
      }catch(e){ cb(null); } });
  }
  function galeriaOlvidar(prefijo){   // un dibujo ('p0:123'), un perfil ('p0:') o todo ('')
    galeriaBD(function(bd){ if(!bd) return;
      try{ var st=bd.transaction('obras','readwrite').objectStore('obras'), rq=st.getAllKeys();
        rq.onsuccess=function(){ rq.result.forEach(function(k){ var c=String(k); if(prefijo.slice(-1)===':'||!prefijo? c.indexOf(prefijo)===0 : c===prefijo) st['delete'](k); }); };
      }catch(e){ registrarError('50-progreso:galeriaOlvidar',e); } });
  }
  function galeriaMinisOcupan(){ var n=0; ['0','1','2'].forEach(function(p){ var v=localStorage.getItem('lucia_p'+p+'_galeria'); if(v) n+=v.length; }); return n; }
  function imagenA(img,lado){
    var e=lado/Math.max(img.width,img.height), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(img.width*e)); c.height=Math.max(1,Math.round(img.height*e));
    var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height); return c;
  }
  function agregarAGaleria(dataURL,cb){
    function fin(ok,motivo){ if(cb) cb(ok,motivo); }
    try{ var img=new Image();
      img.onload=function(){
        try{
          var grande=imagenA(img,LADO_GRANDE), mini=imagenA(img,LADO_MINI).toDataURL('image/jpeg',0.75);
          var item={id:Date.now(),url:mini,fecha:fechaLocal(),w:grande.width,h:grande.height};
          if(cargarGaleria().length>=MAX_GALERIA || galeriaMinisOcupan()+mini.length>MAX_MINIS_CHARS){ fin(false,'lleno'); return; }
          var clave=galeriaClave(item.id), perfil=perfilActual;
          galeriaPonerGrande(clave,grande.toDataURL('image/jpeg',0.92),function(copiada){
            if(perfil!==perfilActual){ fin(false); return; }
            var gal=cargarGaleria(); if(copiada) item.hd=true; gal.push(item);
            if(!guardarGaleria(gal)){ galeriaOlvidar(clave); fin(false,'cuota'); return; }
            if(gal.length>=5) desbloquear('artista_5'); fin(true);
          });
        }catch(e){ registrarError('50-progreso:agregarAGaleria',e); fin(false); }
      };
      img.onerror=function(){ fin(false); };
      img.src=dataURL;
    }catch(e){ fin(false); }
  }
