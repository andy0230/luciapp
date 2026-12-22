  /* =====================================================================
     ENTRADA + CRONÓMETRO DE TIEMPO RESTANTE
     La app abre en «¿Quién va a jugar?». Al elegir un jugador, un adulto escribe el PIN y
     ajusta el tiempo de hoy y la dificultad de ESE jugador; «Empezar a jugar» entra.
     El primer arranque pide crear el PIN.
     Mientras un perfil juega con límite > 0, una franja fija arriba muestra el
     tiempo restante (mm:ss) con una barra de progreso. Un solo setInterval global.
     Memoria: lucia_p<id>_limite (tiempo de cada jugador) y lucia_inicio = {tiempo:min}
     (último elegido: lo hereda un jugador nuevo).
     ===================================================================== */
  var TIEMPOS_INICIO=[10,15,20,30,45,60,0];
  var DIFICULTADES_INICIO=[{v:'facil',t:'Fácil'},{v:'normal',t:'Normal'},{v:'reto',t:'Reto'}];
  function tiempoInicioGuardado(){
    var o=leerJSON('lucia_inicio',{},esObjeto), t=o.tiempo;
    return (typeof t==='number' && TIEMPOS_INICIO.indexOf(t)>=0)? t : 20;
  }
  function etiquetaTiempo(m){ return m>0? m+' min' : 'Sin límite'; }
  function dificultadDe(id){ var c=leerJSON(clavePerfil(id,'config'),{},esObjeto); return ({facil:1,normal:1,reto:1}[c.dificultad])? c.dificultad : 'normal'; }
  function guardarDificultadDe(id,v){
    var c=leerJSON(clavePerfil(id,'config'),{},esObjeto); c.dificultad=v; escribir(clavePerfil(id,'config'),c);
    if(perfilActual!=null && String(perfilActual)===String(id)) configPerfil.dificultad=v;
  }
  /* Aplica el tiempo a un jugador (o a todos si no se indica): límite, descanso levantado y
     base del conteo de hoy = lo ya usado → el tiempo elegido es el disponible desde ahora. */
  function aplicarTiempoJuego(min,id){
    escribir('lucia_inicio',{tiempo:min});
    cargarPerfiles().forEach(function(p){
      if(id!=null && String(p.id)!==String(id)) return;
      escribir(clavePerfil(p.id,'limite'),String(min));
      try{ localStorage.removeItem(clavePerfil(p.id,'descanso')); }catch(e){ registrarError('92-inicio-padres:aplicarTiempoJuego',e); }
      escribir(clavePerfil(p.id,'extra'),{fecha:fechaLocal(),base:minutosUsadosHoyDe(p.id)});
    });
    limiteMostrado=false; avisoPrevio=false;
    if(perfilActual!=null) cargarLimite();
  }
  /* El tiempo guardado de un jugador; si nunca se eligió, el último elegido. */
  function tiempoDe(id){ var v=parseInt(localStorage.getItem(clavePerfil(id,'limite')),10); return TIEMPOS_INICIO.indexOf(v)>=0? v : tiempoInicioGuardado(); }
  function minutosQueQuedan(id,limite){
    var b=leerJSON(clavePerfil(id,'extra'),null,esObjeto), base=(b && b.fecha===fechaLocal() && typeof b.base==='number')? b.base : 0;
    return Math.max(0,Math.ceil(limite-(minutosUsadosHoyDe(id)-base)-1e-6));
  }

  /* Primera pantalla: sin PIN todavía, se crea; después siempre «¿Quién va a jugar?». */
  function inicioPadres(){
    if(pinGuardado()){ pantallaPerfiles(); return; }
    guardarSesionActual(); detenerVigilanciaLimite();
    pantallaBase(null,{mundo:'padres'});
    document.body.classList.add('modo-papas');
    var cont=el('div',{clase:'ip ip-bloqueo'});
    cont.appendChild(el('div',{clase:'ip-candado',attrs:{'aria-hidden':'true'},html:(typeof ICO!=='undefined' && ICO.candado)?ICO.candado:'🔒'}));
    cont.appendChild(el('h1',{texto:'Configuración de adultos'}));
    cont.appendChild(el('p',{clase:'ip-sub',texto:'Antes de empezar, un adulto crea un PIN. Se pedirá al elegir jugador y en la zona de adultos.'}));
    var b=el('button',{clase:'ip-btn primario',html:'<span>Crear PIN</span>',on:{click:function(){ abrir(); }}});
    cont.appendChild(b);
    app.appendChild(cont);
    var abierta=false;
    function abrir(){
      if(abierta) return; abierta=true;
      puertaPadres(function(){ abierta=false; pantallaPerfiles(); }, function(){ abierta=false; b.focus(); });
    }
    abrir();
  }

  /* Al tocar un jugador: PIN de adulto y los ajustes de ese jugador. */
  function entrarComo(perfil){
    puertaPadres(function(){ ajustesDeJugador(perfil); },null,{titulo:'Jugar con '+perfil.nombre,texto:'Un adulto escribe el PIN de 4 dígitos.'});
  }
  function ajustesDeJugador(perfil){
    var id=perfil.id;
    pantallaBase(pantallaPerfiles,{mundo:'padres'});
    document.body.classList.add('modo-papas');
    var guardado=localStorage.getItem(clavePerfil(id,'limite'))!==null, tiempo=tiempoDe(id), tocado=false;
    var cont=el('div',{clase:'ip'});
    var cab=el('header',{clase:'ip-cab'});
    cab.appendChild(avatarPerfil(perfil,'ip-av'));
    var tx=el('div'); tx.appendChild(el('h1',{texto:perfil.nombre}));
    tx.appendChild(el('p',{clase:'ip-sub',texto:'Elige su tiempo de hoy y su dificultad.'})); cab.appendChild(tx);
    cont.appendChild(cab);
    cont.appendChild(avisoRestaurarRespaldo(pantallaPerfiles));   // solo si el progreso falta y hay un respaldo automático

    function seccion(n,titulo,sub,hijos,extra){
      var c=el('section',{clase:'repfila ip-sec'+(extra?' '+extra:''),attrs:{'aria-label':titulo}});
      var h=el('div',{clase:'ip-sec-cab'});
      h.appendChild(el('span',{clase:'ip-num',attrs:{'aria-hidden':'true'},texto:n}));
      var t=el('div'); t.appendChild(el('h2',{texto:titulo})); if(sub) t.appendChild(el('p',{texto:sub})); h.appendChild(t);
      c.appendChild(h); (hijos||[]).forEach(function(x){ if(x) c.appendChild(x); }); return c; }
    function chips(clase,etiqueta,ops,actual,cb){
      var g=el('div',{clase:'chips'+(clase?' '+clase:''),attrs:{role:'radiogroup','aria-label':etiqueta}});
      ops.forEach(function(o){ var b=el('button',{clase:'chip'+(o.v===actual?' sel':''),texto:o.t,attrs:{role:'radio','aria-checked':String(o.v===actual),'data-v':String(o.v)},on:{click:function(){
        Array.prototype.forEach.call(g.children,function(x){ x.classList.remove('sel'); x.setAttribute('aria-checked','false'); }); b.classList.add('sel'); b.setAttribute('aria-checked','true'); cb(o.v); }}}); g.appendChild(b); });
      return g;
    }
    /* a) tiempo: solo se reinicia el conteo si el adulto toca un tiempo */
    var nota=el('p',{clase:'ip-nota'});
    function pintarNota(){
      if(!(tiempo>0)){ nota.textContent='Sin límite: no habrá cronómetro ni descanso automático.'; return; }
      var quedan=guardado && !tocado? minutosQueQuedan(id,tiempo) : tiempo;
      nota.textContent=quedan<=0? 'Hoy ya usó su tiempo. Toca un tiempo para darle más.'
        : quedan<tiempo? 'Hoy le quedan '+quedan+' min. Toca un tiempo para empezar de nuevo.'
        : 'Al terminar, aparece una pantalla de descanso de '+DESCANSO_MIN+' minutos.';
    }
    var gt=chips('ip-tiempos','Tiempo de juego de hoy',TIEMPOS_INICIO.map(function(m){ return {v:m,t:etiquetaTiempo(m)}; }),tiempo,function(m){ tiempo=m; tocado=true; pintarNota(); });
    Array.prototype.forEach.call(gt.children,function(b){ b.setAttribute('data-min',b.getAttribute('data-v')); });
    pintarNota();
    cont.appendChild(seccion('1','Tiempo de juego de hoy','Cuánto tiempo puede jugar '+perfil.nombre+'.',[gt,nota]));

    /* b) dificultad */
    var fila=el('div',{clase:'ip-perfil'},[chips('','Dificultad de '+perfil.nombre,DIFICULTADES_INICIO,dificultadDe(id),function(v){ guardarDificultadDe(id,v); })]);
    cont.appendChild(seccion('2','Dificultad','Fácil: 3 opciones. Normal: hasta 4 (recomendado a los 3 años). Reto: todos los niveles.',[fila]));

    /* c) sonido e idioma (para todos) */
    function interruptor(t,desc,val,cb){ var idsw='ipsw'+Math.random().toString(36).slice(2,7);
      var inp=el('input',{attrs:{type:'checkbox',id:idsw,role:'switch'}}); inp.checked=!!val; inp.addEventListener('change',function(){ cb(inp.checked); });
      return el('div',{clase:'ajuste'},[el('label',{attrs:{for:idsw}},[el('b',{texto:t}),desc?el('span',{texto:desc}):null]),inp]); }
    cont.appendChild(seccion('3','Sonido e idioma','Vale para todos los jugadores.',[
      interruptor('Voz y sonido','Apagado, la app no habla ni suena.',ajustes.sonido,function(v){ ajustes.sonido=sonido=v; guardarAjustes(); actualizarBtnSon(); }),
      interruptor('Efectos de sonido','Pitidos de acierto, burbujas, etc.',ajustes.efectos,function(v){ ajustes.efectos=v; guardarAjustes(); }),
      el('div',{clase:'ajuste col'},[el('div',{},[el('b',{texto:'Idioma de apoyo en Descubrir'}),el('span',{texto:'Con inglés, cada tarjeta muestra y dice también la palabra en inglés.'})]),
        chips('','Idioma de apoyo en Descubrir',[{v:false,t:'Español'},{v:true,t:'Español + inglés'}],!!modoBilingue,function(v){ modoBilingue=v; guardarBilingue(); actualizarBtnIdioma(); })])
    ]));
    cont.appendChild(tarjetaSemanaInicio([perfil]));   // su semana + estado del respaldo (95/94)

    function aplicar(){ if(tocado || !guardado) aplicarTiempoJuego(tiempo,id); }
    var pie=el('div',{clase:'ip-pie'});
    pie.appendChild(el('button',{clase:'ip-btn primario grande',html:'<span>Empezar a jugar</span>',attrs:{id:'ipEmpezar'},on:{click:function(){ aplicar(); hablar('¡Hola, '+perfil.nombre+'!'); seleccionarPerfil(id); }}}));
    pie.appendChild(el('button',{clase:'link-adulto',texto:'Abrir panel completo',on:{click:function(){ aplicar(); cambiarPerfilAdulto(id); reportePapa(); }}}));
    cont.appendChild(pie);
    if(!almacenamientoDisponible) cont.appendChild(bannerAlmacenamiento());
    app.appendChild(cont);
    var primero=gt.querySelector('.sel'); if(primero) primero.focus({preventScroll:true});
  }

  /* ---------- CRONÓMETRO DE TIEMPO RESTANTE ---------- */
  var cronoEl=null, cronoTxt=null, cronoBarra=null, cronoFill=null, cronoVis=false, cronoTxtPrev='', cronoEtapa='', cronoInt=null;
  function formatoMMSS(seg){ var m=Math.floor(seg/60), s=seg%60; return (m<10?'0':'')+m+':'+(s<10?'0':'')+s; }
  function crearCrono(){
    cronoTxt=el('span',{clase:'crono-t',attrs:{'aria-hidden':'true'},texto:'00:00'});
    cronoFill=el('i');
    cronoBarra=el('div',{clase:'crono-barra',attrs:{role:'progressbar','aria-label':'Tiempo de juego que queda','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'100'}},[cronoFill]);
    cronoEl=el('div',{clase:'crono',attrs:{role:'timer','aria-label':'Tiempo de juego restante'}},[
      el('span',{clase:'crono-ico',attrs:{'aria-hidden':'true'},html:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8.5" fill="currentColor" opacity=".16"/><circle cx="12" cy="13" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 8.5V13l3 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.5 2.8h5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'}),
      cronoTxt, cronoBarra]);
    document.body.appendChild(cronoEl);
  }
  function cronoDebeVerse(){
    if(perfilActual==null || !(limiteSesion>0) || sesionEnPausa || limiteMostrado) return false;
    return _contandoTiempo();
  }
  function ocultarCrono(){
    if(!cronoVis) return; cronoVis=false;
    document.body.classList.remove('con-crono'); document.body.style.setProperty('--crono-h','0px');
  }
  function actualizarCrono(){
    if(!cronoEl) crearCrono();
    if(!cronoDebeVerse()){ ocultarCrono(); return; }
    var rest=segundosRestantes();
    if(rest===null){ ocultarCrono(); return; }
    if(rest<=0){ ocultarCrono(); agotarLimitePorTiempo(); return; }
    var total=limiteSesion*60, txt=formatoMMSS(rest);
    if(!cronoVis){ cronoVis=true; document.body.classList.add('con-crono'); document.body.style.setProperty('--crono-h','30px'); }
    if(txt!==cronoTxtPrev){
      cronoTxtPrev=txt; cronoTxt.textContent=txt;
      var frac=Math.max(0,Math.min(1,rest/total));
      cronoFill.style.transform='scaleX('+frac.toFixed(4)+')';
      cronoBarra.setAttribute('aria-valuenow',String(Math.round(frac*100)));
      cronoBarra.setAttribute('aria-valuetext','Quedan '+Math.floor(rest/60)+' min '+(rest%60)+' s');
      var et=rest<=120?'fin':(rest<=300?'aviso':'ok');
      if(et!==cronoEtapa){ cronoEtapa=et; cronoEl.setAttribute('data-etapa',et); }
    }
  }
  function iniciarCrono(){
    if(cronoInt) return;
    if(!cronoEl) crearCrono();
    cronoInt=window.setInterval(actualizarCrono,1000);
    if(window.MutationObserver) new MutationObserver(function(){ actualizarCrono(); }).observe(document.body,{attributes:true,attributeFilter:['data-mundo']});
    document.addEventListener('visibilitychange',actualizarCrono);
    actualizarCrono();
  }
