  /* =====================================================================
     MODO NOCHE · «Buenas noches»
     Una pantalla tranquila para el final del día: cuentos cortos narrados, una nana
     suave sintetizada (Web Audio) y una respiración guiada con la luna. Un temporizador
     opcional (5/10/15 min) baja la música poco a poco y deja una pantalla atenuada.

     - NO cuenta como tiempo de juego: data-mundo="noche" está en la lista de pausas de
       _contandoTiempo() (50-progreso.js), así que el cronómetro y el límite no avanzan.
     - Todo lo que suena o corre se detiene al salir: este archivo envuelve nuevaPantalla()
       (la llama pantallaBase en cada cambio de pantalla). Entre pantallas del propio modo
       noche solo se detiene lo que suena; al salir del modo se cancela también el temporizador.
     - window.__noche expone el estado para las pruebas ({musica, vol, fin, apagado…}).
     ===================================================================== */
  STICKERS.noche_cuento={emoji:'🌙',nombre:'Buenas noches'};
  STICKERS.noche_respira={emoji:'🫧',nombre:'Respiré con la luna'};

  var NOCHE={musica:false, vol:0, fin:0, min:0, apagado:false, activo:false, hablando:false, pendiente:false, auto:false, h:null};
  window.__noche=NOCHE;
  var _nocheInterno=false, _nocheM=null, _nocheUI=null;
  var NOCHE_NIVEL=0.5;           // volumen máximo de la nana (bajo a propósito)
  var NOCHE_FADE_MS=30000;       // los últimos 30 s la música baja hasta el silencio

  /* ---------- CUENTOS (originales, cortos y tranquilos) ---------- */
  var CUENTOS_NOCHE=[
    {id:'luna',t:'La luna y el conejito',e:'🌙🐰',p:[
      {e:'🐰🌙',t:'Esta noche, el conejito Nube salió de su casita. Miró hacia arriba y vio la luna, redonda y brillante.'},
      {e:'🐰🌙',t:'—Hola, luna —dijo bajito—. ¿Me acompañas a dar un paseo? La luna sonrió y caminó por el cielo, muy despacito.'},
      {e:'🐰🌳',t:'Nube pasó junto al árbol grande. El árbol movió sus hojas y susurró: «Shhh, shhh, buenas noches».'},
      {e:'🐰🌼',t:'Pasó por las flores. Las flores cerraron sus pétalos, una por una, como cerrando los ojitos.'},
      {e:'🐰🏠',t:'Las orejitas de Nube pesaban un poquito. Volvió a su casita, y la luna lo siguió con su luz suave.'},
      {e:'🐰🛏️',t:'Nube se acostó en su camita calentita. La luna dejó un rayito de luz en la ventana. —Buenas noches, luna —susurró Nube, y cerró los ojitos.'}]},
    {id:'osito',t:'El osito y su cobija',e:'🐻🧸',p:[
      {e:'🐻🧸',t:'Osito Miel tenía sueño, pero no encontraba su cobija suave. —¿Dónde estará? —se preguntó.'},
      {e:'🐻🌳',t:'Buscó debajo del árbol. Solo encontró una hojita que le hizo cosquillas. Jijiji.'},
      {e:'🐻🍯',t:'Buscó cerca del arroyo. Solo encontró un frasco de miel que olía muy rico. Mmm.'},
      {e:'🦉🌳',t:'El búho Tito le dijo desde su rama: «Mira en tu cueva, osito». Miel le dio las gracias.'},
      {e:'🐻⛰️',t:'Miel volvió a su cueva. ¡Ahí estaba su cobija, esperándolo, calentita y suave!'},
      {e:'🐻🛏️',t:'Se envolvió en la cobija y bostezó muy grande: aaaah. Cerró los ojos despacito. Buenas noches, Osito Miel.'}]},
    {id:'estrellita',t:'La estrellita brillante',e:'⭐✨',p:[
      {e:'⭐',t:'En el cielo vivía una estrellita muy pequeñita. Pensaba que su luz era muy chiquita.'},
      {e:'🌟⭐',t:'Miraba a las estrellas grandes. —Ellas brillan más que yo —suspiró la estrellita.'},
      {e:'🌙⭐',t:'La luna le dijo: «Tu luz es especial. Hay alguien que te está mirando desde su ventana».'},
      {e:'✨⭐',t:'La estrellita respiró hondo y brilló, brilló, brilló, con toda su luz tranquila.'},
      {e:'🏠⭐',t:'Desde una ventana, una niña la vio. —Mira, una estrellita —dijo, y sonrió.'},
      {e:'⭐🌙',t:'La estrellita se sintió feliz. Siguió brillando, bajito y quieto, cuidando la noche. Buenas noches, estrellita.'}]},
    {id:'lluvia',t:'El gatito y la lluvia',e:'🐱🌧️',p:[
      {e:'🐱🌧️',t:'Una noche empezó a llover: plin, plin, plin. El gatito Bigotes miró por la ventana.'},
      {e:'🐱☔',t:'Las gotitas bajaban por el vidrio, una tras otra. Plin, plin, plin.'},
      {e:'🐸🌧️',t:'Afuera, una ranita cantaba: croac, croac. A ella le encantaba la lluvia.'},
      {e:'🐱🧺',t:'Bigotes se acurrucó en su canasta, con la cola alrededor del cuerpo, calentito y seguro.'},
      {e:'🐱🌧️',t:'La lluvia cantaba su canción suave. Bigotes empezó a ronronear: purrr, purrr.'},
      {e:'🐱🌙',t:'Poco a poco, los ojitos de Bigotes se cerraron. La lluvia siguió cantando toda la noche. Buenas noches, gatito.'}]},
    {id:'tortuga',t:'La tortuga y su casita',e:'🐢🏠',p:[
      {e:'🐢🌳',t:'La tortuga Lenta caminaba muy, muy despacito por el jardín. Nunca tenía prisa.'},
      {e:'🐢🌷',t:'Se detuvo a oler una flor. Qué rico perfume. Luego siguió: un pasito, otro pasito.'},
      {e:'🐢🦋',t:'Una mariposa se posó sobre su caparazón. —¡Qué casita tan bonita llevas! —dijo.'},
      {e:'🐢🌙',t:'Cuando salió la luna, Lenta sintió sueño. Y se acordó de lo mejor de ser tortuga.'},
      {e:'🐢🏠',t:'¡Su casita siempre va con ella! Escondió la cabecita y las patitas, y todo quedó calentito.'},
      {e:'🐢🌙',t:'Dentro del caparazón había oscuridad y calma. Lenta respiró hondo y cerró los ojos. Buenas noches, tortuga.'}]},
    {id:'barquito',t:'El barquito y el mar',e:'⛵🌊',p:[
      {e:'⛵🌊',t:'Un barquito de papel flotaba en un mar muy tranquilo. Las olitas lo mecían: ssshh, ssshh.'},
      {e:'⛵🌙',t:'La luna dibujaba un camino de plata sobre el agua. El barquito lo siguió, despacito.'},
      {e:'⛵🐟',t:'Unos pececitos saltaron a saludar: plop, plop. —¡Buenas noches, barquito!'},
      {e:'⛵🐳',t:'Una ballena enorme pasó muy lentamente y cantó una canción grave y suave.'},
      {e:'⛵⭐',t:'Las estrellas se miraban en el agua, como cientos de lucecitas dormidas.'},
      {e:'⛵🌙',t:'El barquito se dejó mecer: ssshh, ssshh. Poco a poco, el mar y el cielo se quedaron en calma. Buenas noches.'}]},
    {id:'buho',t:'El búho cuida la noche',e:'🦉🌳',p:[
      {e:'🦉🌳',t:'En lo alto de un árbol vivía el búho Tito. Su trabajo era cuidar la noche.'},
      {e:'🦉🐭',t:'Cuando pasó el ratoncito, Tito le dijo bajito: —Ya es hora de ir a la camita.'},
      {e:'🦉🐿️',t:'La ardillita ya estaba dormida, con la cola enrollada como una cobijita.'},
      {e:'🦉🐥',t:'Los pollitos se acurrucaron debajo de las alas de mamá. Pío, pío, shhh.'},
      {e:'🦉🌳',t:'Tito miró el bosque: todos los animalitos estaban tranquilos y calentitos. —Todo está bien —pensó.'},
      {e:'🦉🌙',t:'El búho dijo suavemente: «Uuu, uuu, buenas noches». Y el bosque entero se quedó en silencio.'}]}
  ];

  /* ---------- ENVOLTORIO DE nuevaPantalla: nada queda sonando al salir ---------- */
  var _nocheNuevaPantallaOrig=nuevaPantalla;
  nuevaPantalla=function(){
    nocheParar();
    if(!_nocheInterno && NOCHE.activo) nocheSalir();
    _nocheNuevaPantallaOrig();
  };
  function nocheParar(){ musicaNocheDetener(); NOCHE.hablando=false; NOCHE.pendiente=false; _nocheUI=null; }
  function nocheSalir(){
    NOCHE.activo=false; NOCHE.min=0; NOCHE.fin=0; NOCHE.apagado=false; NOCHE.auto=false;
    if(NOCHE.h){ window.clearInterval(NOCHE.h); NOCHE.h=null; }
    nocheApagonQuitar();
    document.body.classList.remove('modo-noche');
  }

  /* ---------- Cielo de fondo (un solo elemento, solo se ve con data-mundo="noche") ---------- */
  function nocheCielo(){
    if(document.getElementById('nocheCielo')) return;
    var c=el('div',{clase:'noche-cielo',attrs:{id:'nocheCielo','aria-hidden':'true'}});
    c.appendChild(el('div',{clase:'nc-luna'}));
    var sem=[.13,.57,.91,.32,.78,.45,.05,.69,.24,.88,.51,.36,.97,.18,.63,.42,.74,.09,.83,.29,.55,.12,.94,.48,.67,.21,.86,.38,.72,.03,.59,.27,.81,.16,.99,.44];
    for(var i=0;i<sem.length;i++){
      var x=sem[i], y=sem[(i*7+3)%sem.length], s=el('i',{clase:'nc-est'+(i%5===0?' g':'')});
      s.style.left=(x*100).toFixed(1)+'%'; s.style.top=(y*92).toFixed(1)+'%';
      s.style.animationDuration=(7+(i%5)*1.6).toFixed(1)+'s'; s.style.animationDelay='-'+((i*1.37)%9).toFixed(1)+'s';
      c.appendChild(s);
    }
    document.body.insertBefore(c,document.body.firstChild);
  }

  /* Pantalla del modo noche: vuelve a «descanso» si se entró desde allí. */
  function nocheAtras(){ return sesionEnPausa ? pantallaDescanso : inicio; }
  function nocheBase(atras){
    _nocheInterno=true;
    try{ pantallaBase(atras,{mundo:'noche'}); }finally{ _nocheInterno=false; }
    nocheApagonQuitar();
    NOCHE.apagado=false; NOCHE.activo=true; NOCHE.hablando=false; NOCHE.pendiente=false;
    nocheCielo(); document.body.classList.add('modo-noche');
    if(!NOCHE.h) NOCHE.h=window.setInterval(nocheTick,500);
  }
  function nocheVencido(){ return NOCHE.apagado || (NOCHE.fin>0 && Date.now()>=NOCHE.fin); }

  /* ---------- TEMPORIZADOR DE SUEÑO ---------- */
  function nocheFactor(){
    if(!NOCHE.fin) return 1;
    var r=NOCHE.fin-Date.now(); if(r<=0) return 0;
    return r<NOCHE_FADE_MS ? r/NOCHE_FADE_MS : 1;
  }
  function nocheTick(){
    if(!NOCHE.activo) return;
    if(NOCHE.fin && Date.now()>=NOCHE.fin){ nocheTerminar(false); return; }
    var f=nocheFactor();
    if(_nocheM){
      if(!sonido || !ajustes.efectos){ musicaNocheDetener(); nocheMusicaUI(); }
      else { NOCHE.vol=+f.toFixed(3);
        try{ _nocheM.master.gain.setTargetAtTime(NOCHE_NIVEL*f*f,_nocheM.c.currentTime,0.5); }catch(e){ registrarError('86-noche:nocheTick',e); } }
    }
    nocheResta();
  }
  function nocheFijarSueno(min){
    if(NOCHE.min===min) min=0;
    NOCHE.min=min; NOCHE.fin=min?Date.now()+min*60000:0;
    document.querySelectorAll('.noche-chip').forEach(function(b){ var on=(+b.getAttribute('data-min'))===min; b.classList.toggle('sel',on); b.setAttribute('aria-pressed',on?'true':'false'); });
    nocheResta(true); sonidoTap();
  }
  function nocheTextoResta(){
    if(!NOCHE.fin) return 'Sin temporizador';
    return 'Se apaga en '+Math.max(1,Math.ceil((NOCHE.fin-Date.now())/60000))+' min';
  }
  function nocheResta(forzar){
    var t=nocheTextoResta();
    document.querySelectorAll('.noche-resta').forEach(function(n){ if(forzar||n.textContent!==t) n.textContent=t; });
  }
  function nocheChips(){
    var w=el('div',{clase:'noche-sueno',attrs:{role:'group','aria-label':'Temporizador para apagarse'}});
    w.appendChild(el('div',{clase:'noche-sueno-t',texto:'Apagar en'}));
    var fila=el('div',{clase:'noche-chips'});
    [5,10,15].forEach(function(m){
      var on=NOCHE.min===m;
      fila.appendChild(el('button',{clase:'noche-chip'+(on?' sel':''),texto:m+' min',attrs:{'data-min':String(m),'aria-pressed':on?'true':'false'},on:{click:function(){ nocheFijarSueno(m); }}}));
    });
    w.appendChild(fila);
    w.appendChild(el('div',{clase:'noche-resta',attrs:{role:'status'},texto:nocheTextoResta()}));
    return w;
  }

  /* Fin del temporizador: silencio, pantalla atenuada y «Buenas noches». Si un cuento está
     en medio de una página, esa página termina de leerse (máx. 20 s) y luego se apaga. */
  function nocheTerminar(forzar){
    if(NOCHE.apagado) return;
    if(NOCHE.hablando && !forzar){
      if(!NOCHE.pendiente){ NOCHE.pendiente=true; var pid=pantallaId;
        _setTimeout(function(){ if(NOCHE.pendiente && pid===pantallaId) nocheTerminar(true); },20000); }
      return;
    }
    NOCHE.apagado=true; NOCHE.pendiente=false; NOCHE.hablando=false; NOCHE.fin=0; NOCHE.min=0;
    musicaNocheDetener(); _genVoz++;
    if('speechSynthesis' in window){ try{ speechSynthesis.cancel(); }catch(e){ registrarError('86-noche:nocheTerminar',e); } }
    nocheApagonMostrar();
  }
  function nocheApagonMostrar(){
    nocheApagonQuitar();
    var ov=el('div',{clase:'noche-apagon',attrs:{id:'nocheApagon',role:'dialog','aria-modal':'true','aria-label':'Buenas noches'}});
    ov.appendChild(el('div',{clase:'na-ico',attrs:{'aria-hidden':'true'},texto:'🌙'}));
    ov.appendChild(el('h2',{texto:'Buenas noches'}));
    var b=el('button',{clase:'noche-btn',html:'<span aria-hidden="true">←</span> Volver',on:{click:function(){ mundoNoche(); }}});
    ov.appendChild(b);
    document.body.appendChild(ov);
    try{ b.focus({preventScroll:true}); }catch(e){ registrarError('86-noche:nocheApagonMostrar',e); }
  }
  function nocheApagonQuitar(){ var o=document.getElementById('nocheApagon'); if(o) o.remove(); }

  /* ---------- NANA (Web Audio): arpegios lentos en escala pentatónica ---------- */
  var NOCHE_PENT=[261.63,293.66,329.63,392.00,440.00];       // do re mi sol la
  function nocheFrec(i){ return NOCHE_PENT[i%5]*(i>=5?2:1); }
  var NOCHE_PATRONES=[[0,2,3,5,3,2,1,2],[1,3,4,6,4,3,2,3],[0,1,3,4,3,1,2,0],[2,4,5,7,5,4,3,4],[0,3,4,3,2,3,1,2]];
  var NOCHE_BAJOS=[130.81,110.00,98.00,130.81];             // do la sol do (graves y suaves)
  function nocheNota(c,dest,f,t,vol,dur){
    var g=c.createGain(); g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(vol,t+0.07);       // ataque suave: nada de clics
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    var o1=c.createOscillator(); o1.type='sine'; o1.frequency.value=f;
    var o2=c.createOscillator(); o2.type='triangle'; o2.frequency.value=f*2; o2.detune.value=5;
    var g2=c.createGain(); g2.gain.value=0.16;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o1.start(t); o2.start(t); o1.stop(t+dur+0.1); o2.stop(t+dur+0.1);
  }
  function musicaNocheIniciar(){
    if(!sonido || !ajustes.efectos) return false;
    var c=ctxAudio(); if(!c) return false;
    musicaNocheDetener();
    try{
      if(c.state==='suspended') c.resume();
      var master=c.createGain(); master.gain.value=0.0001;
      var filtro=c.createBiquadFilter(); filtro.type='lowpass'; filtro.frequency.value=1700; filtro.Q.value=0.3;
      var delay=c.createDelay(2); delay.delayTime.value=0.6;
      var fb=c.createGain(); fb.gain.value=0.36;
      var ton=c.createBiquadFilter(); ton.type='lowpass'; ton.frequency.value=1000;
      var wet=c.createGain(); wet.gain.value=0.45;
      filtro.connect(master); filtro.connect(delay); delay.connect(ton); ton.connect(fb); fb.connect(delay); ton.connect(wet); wet.connect(master);
      master.connect(c.destination);
      var m={c:c,master:master,filtro:filtro,sig:c.currentTime+0.4,paso:0,compas:0,patron:NOCHE_PATRONES[0],h:null};
      var seg=0.85;                                          // duración de cada nota: lentas
      m.h=window.setInterval(function(){
        if(_nocheM!==m) return;
        var ahora=c.currentTime; if(m.sig<ahora) m.sig=ahora+0.05;
        while(m.sig<ahora+1.3){
          if(m.paso%8===0){ m.patron=NOCHE_PATRONES[Math.floor(Math.random()*NOCHE_PATRONES.length)];
            nocheNota(c,filtro,NOCHE_BAJOS[m.compas%NOCHE_BAJOS.length],m.sig,0.20,4.2); m.compas++; }
          var i=m.patron[m.paso%8];
          if(Math.random()<0.88) nocheNota(c,filtro,nocheFrec(i),m.sig+(Math.random()*0.03),0.11*(0.75+Math.random()*0.25),2.8);
          m.paso++; m.sig+=seg;
        }
      },300);
      _nocheM=m; NOCHE.musica=true; NOCHE.vol=+nocheFactor().toFixed(3);
      var f=nocheFactor();
      master.gain.setValueAtTime(0.0001,c.currentTime);
      master.gain.setTargetAtTime(Math.max(0.0001,NOCHE_NIVEL*f*f),c.currentTime,1.2);   // entra despacito
      return true;
    }catch(e){ _nocheM=null; NOCHE.musica=false; return false; }
  }
  function musicaNocheDetener(){
    var m=_nocheM; _nocheM=null; NOCHE.musica=false; NOCHE.vol=0;
    if(!m) return;
    window.clearInterval(m.h);
    try{ var t=m.c.currentTime; m.master.gain.cancelScheduledValues(t); m.master.gain.setTargetAtTime(0.0001,t,0.08); }catch(e){ registrarError('86-noche:musicaNocheDetener',e); }
    _setTimeout(function(){ try{ m.master.disconnect(); }catch(e){ registrarError('86-noche:musicaNocheDetener',e); } },900);
  }

  /* ---------- Piezas visuales ---------- */
  var NOCHE_SVG_DER='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 6l10 10-10 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NOCHE_SVG_IZQ='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 6L10 16l10 10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var NOCHE_SVG_PLAY='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 6.5v19l15-9.5z" fill="currentColor"/></svg>';
  var NOCHE_SVG_PAUSA='<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="6" width="5.5" height="20" rx="2" fill="currentColor"/><rect x="18.5" y="6" width="5.5" height="20" rx="2" fill="currentColor"/></svg>';
  var NOCHE_SVG_ALTAVOZ='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12h5l7-6v20l-7-6H5z" fill="currentColor"/><path d="M21 11c2 2.4 2 7.6 0 10M24.5 7.5c4 4.6 4 12.4 0 17" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  function nocheTitulo(txt){ return el('h1',{clase:'titulo noche-titulo',texto:txt}); }
  function nocheContenedor(clase){ var c=el('div',{clase:'noche '+(clase||'')}); app.appendChild(c); return c; }

  /* ---------- PANTALLA PRINCIPAL ---------- */
  function mundoNoche(){
    nocheBase(nocheAtras());
    var c=nocheContenedor('noche-menu');
    c.appendChild(el('div',{clase:'noche-luna-chica',attrs:{'aria-hidden':'true'},texto:'🌙'}));
    c.appendChild(nocheTitulo('Buenas noches'));
    var ops=el('div',{clase:'noche-ops'});
    [['📖','Un cuento',nocheCuentos],['🎵','Música suave',nocheMusica],['🌙','Respira con la luna',nocheRespira]].forEach(function(o,i){
      var b=el('button',{clase:'noche-op',html:'<span class="no-ico" aria-hidden="true">'+o[0]+'</span><span class="no-txt"></span>',on:{click:function(){ sonidoTap(); o[2](); }}});
      b.querySelector('.no-txt').textContent=o[1]; b.style.animationDelay=(i*90)+'ms';
      ops.appendChild(b);
    });
    c.appendChild(ops);
    c.appendChild(nocheChips());
    hablar('Buenas noches. ¿Qué quieres hacer?','es',{lento:true});
  }

  /* ---------- CUENTOS ---------- */
  function nocheCuentos(){
    nocheBase(mundoNoche);
    var c=nocheContenedor('noche-lista');
    c.appendChild(nocheTitulo('¿Qué cuento quieres?'));
    var g=el('div',{clase:'noche-cuentos'});
    CUENTOS_NOCHE.forEach(function(cu,i){
      var b=el('button',{clase:'noche-cuento',html:'<span class="nq-ilu" aria-hidden="true">'+cu.e+'</span><span class="nq-t"></span>',attrs:{'data-cuento':cu.id},on:{click:function(){ sonidoTap(); nocheLeer(i); }}});
      b.querySelector('.nq-t').textContent=cu.t; b.style.animationDelay=(i*60)+'ms'; g.appendChild(b);
    });
    c.appendChild(g);
    hablar('¿Qué cuento quieres?','es',{lento:true});
  }

  function nocheLeer(idx){
    var cu=CUENTOS_NOCHE[idx], S={i:0,tok:0,t0:0,pid:0};
    nocheBase(nocheCuentos); S.pid=pantallaId;
    var c=nocheContenedor('noche-lector');
    var ilu=el('div',{clase:'noche-ilu',attrs:{'aria-hidden':'true'}});
    var cuerpo=el('div',{clase:'noche-texto',attrs:{role:'group'}});
    var puntos=el('div',{clase:'noche-puntos',attrs:{'aria-hidden':'true'}});
    cu.p.forEach(function(){ puntos.appendChild(el('i')); });
    var bAnt=el('button',{clase:'noche-flecha',attrs:{'aria-label':'Página anterior'},html:NOCHE_SVG_IZQ,on:{click:function(){ ir(S.i-1,true); }}});
    var bSig=el('button',{clase:'noche-flecha',attrs:{'aria-label':'Página siguiente'},html:NOCHE_SVG_DER,on:{click:function(){ ir(S.i+1,true); }}});
    var bOir=el('button',{clase:'noche-flecha oir',attrs:{'aria-label':'Escuchar otra vez'},html:NOCHE_SVG_ALTAVOZ,on:{click:function(){ narrar(); }}});
    var ctl=el('div',{clase:'noche-ctl'},[bAnt,bOir,bSig]);
    var sw=el('button',{clase:'noche-sw',attrs:{role:'switch','aria-checked':NOCHE.auto?'true':'false'},html:'<span class="sw-pista" aria-hidden="true"><span class="sw-bola"></span></span><span class="sw-t">Automático</span>',
      on:{click:function(){ NOCHE.auto=!NOCHE.auto; sw.setAttribute('aria-checked',NOCHE.auto?'true':'false'); sonidoTap();
        if(NOCHE.auto && !NOCHE.hablando) programar(S.tok); }}});
    c.appendChild(el('div',{clase:'noche-cuento-t',texto:cu.t}));
    c.appendChild(ilu); c.appendChild(cuerpo); c.appendChild(puntos); c.appendChild(ctl); c.appendChild(sw);
    function activa(){ return S.pid===pantallaId && NOCHE.activo && !nocheVencido(); }
    function mostrar(){
      var p=cu.p[S.i];
      ilu.textContent=p.e; ilu.classList.remove('entra'); void ilu.offsetWidth; ilu.classList.add('entra');
      cuerpo.textContent=p.t; cuerpo.classList.remove('entra'); void cuerpo.offsetWidth; cuerpo.classList.add('entra');
      cuerpo.setAttribute('aria-label','Página '+(S.i+1)+' de '+cu.p.length);
      Array.prototype.forEach.call(puntos.children,function(d,k){ d.className=k===S.i?'on':(k<S.i?'hecho':''); });
      bAnt.disabled=S.i===0; bAnt.style.visibility=S.i===0?'hidden':'visible';
      bSig.setAttribute('aria-label',S.i===cu.p.length-1?'Terminar el cuento':'Página siguiente');
      narrar();
    }
    function ir(n,manual){
      if(!activa()) return;
      if(n<0) return;
      if(n>=cu.p.length){ finCuento(); return; }
      S.i=n; S.tok++; mostrar();
    }
    function narrar(){
      var tok=++S.tok, txt=cu.p[S.i].t; S.t0=Date.now(); NOCHE.hablando=true;
      hablar(txt,'es',{lento:true,fin:function(){
        if(tok!==S.tok || !activa()) { if(tok===S.tok) NOCHE.hablando=false; return; }
        NOCHE.hablando=false;
        if(NOCHE.pendiente){ nocheTerminar(true); return; }
        if(NOCHE.auto) programar(tok);
      }});
    }
    /* Avance solo: espera a que termine la voz y a que haya tiempo de mirar (≈ lectura calmada). */
    function programar(tok){
      var minimo=Math.max(4000,cu.p[S.i].t.length*70), espera=Math.max(2200,minimo-(Date.now()-S.t0));
      setTimeout(function(){ if(tok!==S.tok || !NOCHE.auto || !activa()) return; ir(S.i+1,false); },espera);
    }
    function finCuento(){
      S.tok++; NOCHE.hablando=false; NOCHE.pendiente=false;
      c.innerHTML='';
      c.classList.add('fin');
      c.appendChild(el('div',{clase:'noche-fin-luna',attrs:{'aria-hidden':'true'},texto:'🌙'}));
      c.appendChild(el('h2',{clase:'noche-fin-t',texto:'Fin'}));
      c.appendChild(el('p',{clase:'noche-fin-s',texto:'Buenas noches'}));
      var f=el('div',{clase:'noche-fila'});
      f.appendChild(el('button',{clase:'noche-btn',html:'<span aria-hidden="true">📖</span> Otro cuento',on:{click:function(){ sonidoTap(); nocheCuentos(); }}}));
      f.appendChild(el('button',{clase:'noche-btn sec',html:'<span aria-hidden="true">←</span> Volver',on:{click:function(){ sonidoTap(); mundoNoche(); }}}));
      c.appendChild(f);
      desbloquear('noche_cuento');
      hablar('Fin. Buenas noches.','es',{lento:true});
    }
    mostrar();
  }

  /* ---------- MÚSICA SUAVE ---------- */
  function nocheMusicaUI(){
    var u=_nocheUI; if(!u||!u.btn.isConnected) return;
    var suena=!!_nocheM;
    u.btn.innerHTML=suena?NOCHE_SVG_PAUSA:NOCHE_SVG_PLAY;
    u.btn.setAttribute('aria-label',suena?'Pausar la música':'Tocar la música');
    u.est.textContent=suena?'Sonando bajito':((sonido&&ajustes.efectos)?'En pausa':'');
    u.luna.classList.toggle('suena',suena);
    u.aviso.hidden=(sonido&&ajustes.efectos);
  }
  function nocheMusica(){
    nocheBase(mundoNoche);
    var c=nocheContenedor('noche-musica');
    c.appendChild(nocheTitulo('Música suave'));
    var luna=el('div',{clase:'noche-musica-luna',attrs:{'aria-hidden':'true'}});
    luna.appendChild(el('span',{clase:'nm-nota n1',texto:'✨'})); luna.appendChild(el('span',{clase:'nm-nota n2',texto:'⭐'}));
    c.appendChild(luna);
    var btn=el('button',{clase:'noche-play',attrs:{'aria-label':'Tocar la música'},html:NOCHE_SVG_PLAY});
    var est=el('div',{clase:'noche-estado',attrs:{role:'status'}});
    var aviso=el('p',{clase:'noche-aviso',texto:'El sonido está apagado. Un adulto puede encenderlo con el botón de arriba.'}); aviso.hidden=true;
    btn.addEventListener('click',function(){
      sonidoTap();
      if(_nocheM){ musicaNocheDetener(); } else { musicaNocheIniciar(); }
      nocheMusicaUI();
    });
    c.appendChild(btn); c.appendChild(est); c.appendChild(aviso); c.appendChild(nocheChips());
    _nocheUI={btn:btn,est:est,luna:luna,aviso:aviso};
    hablar('Música suave. Cierra los ojitos y escucha.','es',{lento:true});
    musicaNocheIniciar(); nocheMusicaUI();
  }

  /* ---------- RESPIRA CON LA LUNA ---------- */
  function nocheRespira(){
    nocheBase(mundoNoche);
    var CICLOS=4, c=nocheContenedor('noche-respira'), pid=pantallaId, tok=0;
    c.appendChild(nocheTitulo('Respira con la luna'));
    var luna=el('div',{clase:'noche-resp-luna',attrs:{'aria-hidden':'true'}});
    luna.appendChild(el('div',{clase:'rl-halo'})); luna.appendChild(el('div',{clase:'rl-disco'}));
    c.appendChild(luna);
    var txt=el('div',{clase:'noche-resp-txt',attrs:{role:'status','aria-live':'polite'},texto:'Vamos a respirar'});
    c.appendChild(txt);
    var pts=el('div',{clase:'noche-puntos',attrs:{'aria-hidden':'true'}});
    for(var k=0;k<CICLOS;k++) pts.appendChild(el('i'));
    c.appendChild(pts);
    function viva(){ return pid===pantallaId && NOCHE.activo && !nocheVencido(); }
    function ciclo(n){
      if(!viva()) return;
      if(n>=CICLOS){ fin(); return; }
      Array.prototype.forEach.call(pts.children,function(d,i){ d.className=i<n?'hecho':(i===n?'on':''); });
      luna.className='noche-resp-luna inhala'; txt.textContent='Respira hondo…';
      hablar('Respira hondo…','es',{lento:true});
      setTimeout(function(){ if(!viva()) return;
        luna.className='noche-resp-luna exhala'; txt.textContent='Suelta el aire…';
        hablar('Suelta el aire…','es',{lento:true});
        setTimeout(function(){ if(!viva()) return; ciclo(n+1); },6000);
      },4600);
    }
    function fin(){
      Array.prototype.forEach.call(pts.children,function(d){ d.className='hecho'; });
      luna.className='noche-resp-luna'; txt.textContent='¡Muy bien! Buenas noches, luna';
      hablar('Muy bien. Buenas noches, luna.','es',{lento:true});
      var f=el('div',{clase:'noche-fila'});
      f.appendChild(el('button',{clase:'noche-btn',html:'<span aria-hidden="true">🫧</span> Otra vez',on:{click:function(){ sonidoTap(); nocheRespira(); }}}));
      f.appendChild(el('button',{clase:'noche-btn sec',html:'<span aria-hidden="true">←</span> Volver',on:{click:function(){ sonidoTap(); mundoNoche(); }}}));
      c.appendChild(f);
      desbloquear('noche_respira');
    }
    var arranco=false;
    function arrancar(){ if(arranco || !viva()) return; arranco=true; ciclo(0); }
    hablar('Vamos a respirar con la luna.','es',{lento:true,fin:function(){ setTimeout(arrancar,700); }});
    setTimeout(arrancar,7000);       // por si la voz no llega a terminar (sin voz en el dispositivo)
  }
