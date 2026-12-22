  /* =====================================================================
     INICIO DE PAPÁ + CRONÓMETRO DE TIEMPO RESTANTE
     Lo primero que se ve cada vez que se abre la app: puerta con PIN y la
     «Configuración de papá» (tiempo de juego de hoy y ajustes rápidos). Después
     «Empezar a jugar» lleva a «¿Quién va a jugar?».
     Mientras un perfil juega con límite > 0, una franja fija arriba muestra el
     tiempo restante (mm:ss) con una barra de progreso. Un solo setInterval global.
     Memoria: lucia_inicio = {tiempo:min}  (se guarda con escribir(): si no hay
     almacenamiento persistente, queda en memoria durante la sesión).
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
  /* Aplica el tiempo elegido a TODOS los perfiles: límite por perfil (misma clave que usa
     el panel), descanso levantado y base del conteo de hoy = lo ya usado → el tiempo
     elegido es el disponible desde ahora. */
  function aplicarTiempoJuego(min){
    escribir('lucia_inicio',{tiempo:min});
    cargarPerfiles().forEach(function(p){
      escribir(clavePerfil(p.id,'limite'),String(min));
      try{ localStorage.removeItem(clavePerfil(p.id,'descanso')); }catch(e){ registrarError('92-inicio-padres:aplicarTiempoJuego',e); }
      escribir(clavePerfil(p.id,'extra'),{fecha:fechaLocal(),base:minutosUsadosHoyDe(p.id)});
    });
    limiteMostrado=false; avisoPrevio=false;
    if(perfilActual!=null) cargarLimite();
  }

  function inicioPadres(){
    guardarSesionActual(); detenerVigilanciaLimite();
    pantallaBase(null,{mundo:'padres'});
    document.body.classList.add('modo-papas');
    var cont=el('div',{clase:'ip ip-bloqueo'});
    cont.appendChild(el('div',{clase:'ip-candado',attrs:{'aria-hidden':'true'},html:(typeof ICO!=='undefined' && ICO.candado)?ICO.candado:'🔒'}));
    cont.appendChild(el('h1',{texto:'Configuración de adultos'}));
    cont.appendChild(el('p',{clase:'ip-sub',texto:'Esta pantalla es para un adulto. Con el PIN eliges cuánto tiempo puede jugar hoy y cómo funciona la app.'}));
    var b=el('button',{clase:'ip-btn primario',html:'<span>Introducir PIN</span>',on:{click:function(){ abrir(); }}});
    cont.appendChild(b);
    app.appendChild(cont);
    var abierta=false;
    function abrir(){
      if(abierta) return; abierta=true;
      puertaPadres(function(){ abierta=false; configuracionPadres(); }, function(){ abierta=false; b.focus(); });
    }
    abrir();
  }

  function configuracionPadres(){
    pantallaBase(null,{mundo:'padres'});
    document.body.classList.add('modo-papas');
    var perfiles=migrarLegado();
    var tiempo=tiempoInicioGuardado();
    var cont=el('div',{clase:'ip'});
    var cab=el('header',{clase:'ip-cab'});
    cab.appendChild(el('div',{clase:'ip-candado chico',attrs:{'aria-hidden':'true'},html:(typeof ICO!=='undefined' && ICO.candado)?ICO.candado:'🔒'}));
    var tx=el('div'); tx.appendChild(el('h1',{texto:'Configuración de adultos'}));
    tx.appendChild(el('p',{clase:'ip-sub',texto:'Elige el tiempo de juego de hoy y los ajustes para que juegue tu peque.'})); cab.appendChild(tx);
    cont.appendChild(cab);
    cont.appendChild(avisoRestaurarRespaldo(configuracionPadres));   // solo si el progreso falta y hay un respaldo automático

    function seccion(n,titulo,sub,hijos,extra){
      var c=el('section',{clase:'repfila ip-sec'+(extra?' '+extra:''),attrs:{'aria-label':titulo}});
      var h=el('div',{clase:'ip-sec-cab'});
      h.appendChild(el('span',{clase:'ip-num',attrs:{'aria-hidden':'true'},texto:n}));
      var t=el('div'); t.appendChild(el('h2',{texto:titulo})); if(sub) t.appendChild(el('p',{texto:sub})); h.appendChild(t);
      c.appendChild(h); (hijos||[]).forEach(function(x){ if(x) c.appendChild(x); }); return c; }
    /* a) tiempo de juego */
    var gt=el('div',{clase:'chips ip-tiempos',attrs:{role:'radiogroup','aria-label':'Tiempo de juego de hoy'}});
    var nota=el('p',{clase:'ip-nota'});
    function pintarNota(){ nota.textContent=tiempo>0? 'Al terminar, aparece una pantalla de descanso de '+DESCANSO_MIN+' minutos. Mientras juega verás un cronómetro con barra arriba.' : 'Sin límite: no habrá cronómetro ni descanso automático.'; }
    TIEMPOS_INICIO.forEach(function(m){
      var b=el('button',{clase:'chip'+(m===tiempo?' sel':''),texto:etiquetaTiempo(m),attrs:{role:'radio','aria-checked':String(m===tiempo),'data-min':String(m)},on:{click:function(){
        tiempo=m; escribir('lucia_inicio',{tiempo:m});
        Array.prototype.forEach.call(gt.children,function(x){ var s=x===b; x.classList.toggle('sel',s); x.setAttribute('aria-checked',String(s)); });
        pintarNota(); pintarResumen(); }}});
      gt.appendChild(b);
    });
    pintarNota();
    cont.appendChild(seccion('1','Tiempo de juego de hoy','Cuánto tiempo puede jugar desde ahora.',[gt,nota]));

    /* b) ajustes rápidos */
    function interruptor(t,desc,val,cb){ var id='ipsw'+Math.random().toString(36).slice(2,7);
      var inp=el('input',{attrs:{type:'checkbox',id:id,role:'switch'}}); inp.checked=!!val; inp.addEventListener('change',function(){ cb(inp.checked); pintarResumen(); });
      return el('div',{clase:'ajuste'},[el('label',{attrs:{for:id}},[el('b',{texto:t}),desc?el('span',{texto:desc}):null]),inp]); }
    function grupo(t,desc,ops,actual,cb){ var g=el('div',{clase:'chips',attrs:{role:'radiogroup','aria-label':t}});
      ops.forEach(function(o){ var b=el('button',{clase:'chip'+(o.v===actual?' sel':''),texto:o.t,attrs:{role:'radio','aria-checked':String(o.v===actual)},on:{click:function(){
        Array.prototype.forEach.call(g.children,function(x){ x.classList.remove('sel'); x.setAttribute('aria-checked','false'); }); b.classList.add('sel'); b.setAttribute('aria-checked','true'); cb(o.v); pintarResumen(); }}}); g.appendChild(b); });
      return el('div',{clase:'ajuste col'},[el('div',{},[el('b',{texto:t}),desc?el('span',{texto:desc}):null]),g]); }
    var filasDif=perfiles.map(function(p){
      var fila=el('div',{clase:'ip-perfil'});
      fila.appendChild(avatarPerfil(p,'ip-av'));
      fila.appendChild(el('b',{clase:'ip-nom',texto:p.nombre}));
      var g=el('div',{clase:'chips',attrs:{role:'radiogroup','aria-label':'Dificultad de '+p.nombre}}), actual=dificultadDe(p.id);
      DIFICULTADES_INICIO.forEach(function(o){ var b=el('button',{clase:'chip'+(o.v===actual?' sel':''),texto:o.t,attrs:{role:'radio','aria-checked':String(o.v===actual)},on:{click:function(){
        Array.prototype.forEach.call(g.children,function(x){ x.classList.remove('sel'); x.setAttribute('aria-checked','false'); }); b.classList.add('sel'); b.setAttribute('aria-checked','true');
        guardarDificultadDe(p.id,o.v); difs[p.id]=o.v; pintarResumen(); }}}); g.appendChild(b); });
      fila.appendChild(g); return fila; });
    var difs={}; perfiles.forEach(function(p){ difs[p.id]=dificultadDe(p.id); });
    cont.appendChild(seccion('2','Para que juegue','Sonido e idioma de la app.',[
      interruptor('Voz y sonido','Apagado, la app no habla ni suena.',ajustes.sonido,function(v){ ajustes.sonido=sonido=v; guardarAjustes(); actualizarBtnSon(); }),
      interruptor('Efectos de sonido','Pitidos de acierto, burbujas, etc.',ajustes.efectos,function(v){ ajustes.efectos=v; guardarAjustes(); }),
      grupo('Idioma de apoyo en Descubrir','Con inglés, cada tarjeta muestra y dice también la palabra en inglés.',[{v:false,t:'Español'},{v:true,t:'Español + inglés'}],!!modoBilingue,function(v){ modoBilingue=v; guardarBilingue(); actualizarBtnIdioma(); })
    ]));
    var cDif=seccion('3','Dificultad por perfil','Fácil: 3 opciones. Normal: hasta 4 (recomendado a los 3 años). Reto: todos los niveles.',filasDif);
    cont.appendChild(cDif);

    /* resumen */
    var resumen=el('ul',{clase:'ip-resumen',attrs:{'aria-label':'Resumen de lo elegido'}});
    var cifra=el('div',{clase:'ip-cifra',attrs:{'aria-hidden':'true'}});
    function pintarResumen(){
      resumen.innerHTML='';
      cifra.innerHTML=tiempo>0? '<b>'+tiempo+'</b><span>min hoy</span>' : '<b>∞</b><span>sin límite</span>';
      var items=[ tiempo>0? 'Hoy: '+tiempo+' min' : 'Sin límite de tiempo', ajustes.sonido?'Sonido sí':'Sonido no', ajustes.efectos?'Efectos sí':'Efectos no', modoBilingue?'Español + inglés':'Solo español' ];
      perfiles.forEach(function(p){ items.push(p.nombre+': '+(DIFICULTADES_INICIO.filter(function(o){return o.v===difs[p.id];})[0]||{}).t); });
      items.forEach(function(t){ resumen.appendChild(el('li',{texto:t})); });
    }
    pintarResumen();
    var cRes=el('section',{clase:'repfila ip-res-card',attrs:{'aria-label':'Resumen'}});
    var cuerpoRes=el('div',{clase:'ip-res-cuerpo'}); cuerpoRes.appendChild(cifra);
    var colRes=el('div'); colRes.appendChild(el('h2',{texto:'Resumen de lo elegido'})); colRes.appendChild(resumen); cuerpoRes.appendChild(colRes);
    cRes.appendChild(cuerpoRes); cont.appendChild(cRes);
    cont.appendChild(tarjetaSemanaInicio(perfiles));   // resumen de la semana + estado del respaldo (95/94)

    /* c) pie: panel completo + empezar */
    var pie=el('div',{clase:'ip-pie'});
    pie.appendChild(el('button',{clase:'ip-btn primario grande',html:'<span>Empezar a jugar</span>',attrs:{id:'ipEmpezar'},on:{click:function(){ aplicarTiempoJuego(tiempo); pantallaPerfiles(); }}}));
    pie.appendChild(el('button',{clase:'link-adulto',texto:'Abrir panel completo',on:{click:function(){ aplicarTiempoJuego(tiempo); reportePapa(); }}}));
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
