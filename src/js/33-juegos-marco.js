  /* =====================================================================
     MARCO COMÚN DE JUEGOS POR NIVELES
     Cada juego se registra con defJuego({...}) y el marco se encarga de:
       · la INTRODUCCIÓN con la explicación en voz alta antes de jugar;
       · los NIVELES (1…N) guardados por perfil, con burbujas numeradas;
       · la BARRA DE PROGRESO del nivel (HUD fijo arriba) y la celebración final.

     def = {
       id:'escondidas',            // identificador (clave de progreso)
       titulo:'Escondidas', ico:'🌳',
       intro:'Frase corta que se dice en voz alta: qué hay que hacer.',
       niveles:8,                  // cuántos niveles tiene (≥ 6 recomendado)
       rondas:function(n){ return 3+Math.min(n,4); },   // rondas del nivel n (opcional)
       escena:'jardin',            // escenario de fondo (opcional)
       iniciar:function(ctx){ … }  // dibuja y juega UN nivel con ctx.nivel
     }
     ctx (lo recibe iniciar):
       ctx.nivel, ctx.niveles, ctx.rondas, ctx.dificultad ('facil'|'normal'|'reto')
       ctx.volver          → función de Volver (null si es la normal)
       ctx.limpiar()       → vacía #app (úsalo en vez de app.innerHTML='')
       ctx.escena(tipo)    → cambia el escenario sin reiniciar la pantalla
       ctx.rondaOk()       → llámalo al resolver cada ronda. Devuelve true si era la
                             última (el marco muestra la celebración; NO empieces otra).
       ctx.fallo()         → llámalo en un intento no acertado (solo efecto visual).
     Los juegos NO deben llamar a pantallaBase() ni a marcarActividad(): lo hace el marco.
     ===================================================================== */
  var JUEGOS_DEF={};
  var ctxActual=null;
  function defJuego(d){ JUEGOS_DEF[d.id]=d; }

  /* ---------- progreso por perfil: claves('juegos') → {id:{max:n, hechos:{1:true,…}}} ---------- */
  function progJuegos(){
    var o=leerJSON(claves('juegos'),{},esObjeto), r={};
    Object.keys(o).forEach(function(id){ var p=o[id], d=JUEGOS_DEF[id]; if(!d||!esObjeto(p)) return;
      var max=Math.max(1,Math.min(d.niveles,parseInt(p.max,10)||1)), h={};
      if(esObjeto(p.hechos)) Object.keys(p.hechos).forEach(function(k){ k=+k; if(k>=1&&k<=d.niveles) h[k]=true; });
      var rec=parseInt(p.rec,10); r[id]={max:max,hechos:h,rec:(rec>=1&&rec<=d.niveles)?rec:0,ult:esObjeto(p.ult)?{n:+p.ult.n||0,e:+p.ult.e||0,r:+p.ult.r||0}:null}; });
    return r;
  }
  function progJuego(id){ return progJuegos()[id]||{max:1,hechos:{}}; }
  function guardarProgJuego(id,p){ var todo=progJuegos(); todo[id]={max:p.max,hechos:p.hechos,rec:p.rec||0,ult:p.ult||null}; escribir(claves('juegos'),todo); }
  function fracJuego(id){ var d=JUEGOS_DEF[id]; if(!d) return null; var n=Object.keys(progJuego(id).hechos).length; return n/d.niveles; }
  /* Nivel con el que se abre el juego: el RECOMENDADO por cómo le fue la última vez (sube o baja solo,
     sin avisarle), nunca más allá del último desbloqueado. */
  function nivelSiguiente(id){ var d=JUEGOS_DEF[id], p=progJuego(id); return Math.max(1,Math.min(d.niveles,p.max,p.rec||p.max)); }

  /* ---------- HUD: nivel + barra de progreso, fijo bajo la barra superior ---------- */
  var hudEl=null;
  function hud(mostrar,info){
    if(!hudEl){
      hudEl=el('div',{clase:'hud',attrs:{role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0','aria-label':'Progreso del nivel'}});
      hudEl.appendChild(el('span',{clase:'hud-nivel'})); hudEl.appendChild(el('span',{clase:'hud-barra'},[el('i')]));
      document.body.appendChild(hudEl);
    }
    document.body.classList.toggle('con-hud',!!mostrar); hudEl.classList.toggle('visible',!!mostrar);
    if(mostrar && info){
      hudEl.querySelector('.hud-nivel').textContent=(info.nivel!=null?('Nivel '+info.nivel):(info.texto||''));
      hudProgreso(info.hechas||0,info.total||1,true);
    }
  }
  function hudOculto(){ if(hudEl){ hudEl.classList.remove('visible'); } document.body.classList.remove('con-hud'); }
  function hudProgreso(hechas,total,sinAnimar){
    if(!hudEl) return; var f=total?Math.max(0,Math.min(1,hechas/total)):0, i=hudEl.querySelector('.hud-barra i');
    i.style.width=(f>0?Math.max(8,f*100):0)+'%'; hudEl.setAttribute('aria-valuenow',String(Math.round(f*100)));
    if(!sinAnimar && hechas>0) animarTap(hudEl,'hud-salta',500);
  }

  /* ---------- entrada a un juego: introducción hablada + niveles ---------- */
  function abrirJuego(id,nivel,volver){
    var d=JUEGOS_DEF[id]; if(!d) return;
    var p=progJuego(id); nivel=Math.max(1,Math.min(d.niveles,nivel||nivelSiguiente(id)));
    pantallaBase(volver||mundoJugar,{mundo:'jugar',escena:d.escena||'jardin'});
    ctxActual=null; hudOculto(); marcarActividad(d.titulo);
    var cont=el('div',{clase:'intro-juego'});
    var cab=el('div',{clase:'intro-cab'});
    cab.appendChild(el('span',{clase:'intro-ico',html:esc(d.ico||'⭐'),attrs:{'aria-hidden':'true'}}));
    var tt=el('div',{clase:'intro-tit'}); tt.appendChild(el('h1',{texto:d.titulo}));
    var badge=el('span',{clase:'intro-nivel'}); tt.appendChild(badge); cab.appendChild(tt);
    cab.appendChild(acompanante('lucia')); cont.appendChild(cab);
    // explicación (se dice en voz alta; el texto es para el adulto)
    var frase=function(){ return 'Nivel '+nivel+'. '+d.intro; };
    var tarjeta=el('button',{clase:'intro-explica',attrs:{'aria-label':'Escuchar la explicación'}});
    tarjeta.innerHTML='<span class="intro-altavoz" aria-hidden="true">'+((typeof ICO!=='undefined'&&ICO.altavozClaro)?ICO.altavozClaro:'🔊')+'</span><span class="intro-texto"></span>';
    tarjeta.querySelector('.intro-texto').textContent=d.intro;
    tarjeta.addEventListener('click',function(){ hablar(frase()); animarIconoSonido(tarjeta.querySelector('.intro-altavoz')); });
    cont.appendChild(tarjeta);
    // niveles numerados + barra de progreso general del juego
    var niv=el('div',{clase:'intro-niveles',attrs:{role:'group','aria-label':'Niveles'}}), n=Object.keys(p.hechos).length;
    for(var k=1;k<=d.niveles;k++){ (function(k){
      var hecho=!!p.hechos[k], abierto=k<=p.max, b=el('button',{clase:'niv-bola'+(hecho?' hecho':'')+(k===nivel?' sel':'')+(abierto?'':' bloq'),
        attrs:{'aria-label':'Nivel '+k+(hecho?' (ganado)':abierto?'':' (bloqueado)'),'aria-pressed':String(k===nivel)}});
      b.innerHTML='<b>'+k+'</b>'+(hecho?'<i aria-hidden="true">'+((typeof ICO!=='undefined'&&ICO.check)?ICO.check:'✔')+'</i>':'');
      b.addEventListener('click',function(){ if(!abierto){ hablar('Primero gana el nivel '+(p.max)); animarTap(b,'mal',450); return; } sonidoTap(); abrirJuego(id,k,volver); });
      niv.appendChild(b); })(k); }
    cont.appendChild(niv);
    cont.appendChild(barraProgreso(n/d.niveles,'var(--sol)','Niveles ganados en '+d.titulo));
    badge.textContent='Nivel '+nivel+' de '+d.niveles;
    var go=el('button',{clase:'btng primario intro-go',html:'<span class="ico-btn" aria-hidden="true">'+((typeof ICO!=='undefined'&&ICO.playClaro)?ICO.playClaro:'▶')+'</span> ¡Vamos!',on:{click:function(){ sonidoTap(); mjIniciar(d,nivel,volver); }}});
    cont.appendChild(go); app.appendChild(cont);
    hablar(frase());
    recordarSiInactivo(function(){ hablar('Toca vamos para empezar'); },12000);
  }

  /* ---------- un nivel ---------- */
  function rondasDe(d,n){ if(typeof d.rondas==='function') return Math.max(1,d.rondas(n)); return n<=2?3:(n<=5?4:5); }
  function mjIniciar(d,nivel,volver){
    pantallaBase(volver||mundoJugar,{mundo:'jugar',escena:d.escena||'jardin',frasco:true});
    var total=rondasDe(d,nivel), ctx={volver:volver||null,id:d.id,nivel:nivel,niveles:d.niveles,rondas:total,hechas:0,dificultad:configPerfil.dificultad,vivo:true,
      limpiar:function(){ app.innerHTML=''; app.scrollTop=0; },
      escena:function(t){ escenario(t); },
      errores:0,
      fallo:function(){ ctx.errores++; if(hudEl) animarTap(hudEl,'mal',450); },
      rondaOk:function(){
        if(!ctx.vivo) return true; ctx.hechas++; hudProgreso(ctx.hechas,total);
        if(ctx.hechas>=total){ ctx.vivo=false; setTimeout(function(){ mjTerminar(d,nivel,volver,ctx); },1300); return true; }
        return false; }};
    ctxActual=ctx; hud(true,{nivel:nivel,hechas:0,total:total});
    d.iniciar(ctx);
  }
  function mjTerminar(d,nivel,volver,ctx){
    ctxActual=null; hudOculto();
    var p=progJuego(d.id), nuevo=!p.hechos[nivel]; p.hechos[nivel]=true;
    // APRENDIZAJE A SU RITMO (no se le anuncia): sin errores → sube y se desbloquea uno más; pocos errores → sigue;
    // muchos errores → vuelve a un nivel más fácil la próxima vez. Siempre puede elegir otro nivel desbloqueado.
    var err=(ctx&&ctx.errores)||0, rondas=rondasDe(d,nivel), desb=err===0?2:1;
    p.max=Math.max(p.max,Math.min(d.niveles,nivel+desb));
    p.rec=err<=1?Math.min(d.niveles,nivel+1):(err<rondas?nivel:Math.max(1,nivel-1));
    p.ult={n:nivel,e:err,r:rondas};
    guardarProgJuego(d.id,p);
    var sig=nivel<d.niveles?Math.min(p.max,p.rec||nivel+1):0, todos=Object.keys(p.hechos).length>=d.niveles;
    app.innerHTML=''; app.scrollTop=0;
    var botones=[];
    if(sig) botones.push({ico:'➜',t:'Seguir',decir:'¡Seguimos!',go:function(){ abrirJuego(d.id,sig,volver); }});
    botones.push({ico:'🔁',t:'Otra vez',decir:'¡Otra vez!',go:function(){ mjIniciar(d,nivel,volver); }});
    botones.push({ico:'⭐',t:(volver?'Volver':'Otro juego'),go:function(){ (volver||mundoJugar)(); }});
    var f=pantallaFiesta({titulo:(sig?'¡Nivel '+nivel+' completado!':'¡Terminaste todos los niveles!'),
      decir:(sig?'¡Lo lograste! Nivel '+nivel+' completado.':'¡Lo lograste! Terminaste todos los niveles de '+d.titulo+'.'),
      estrellas:Math.min(5,rondasDe(d,nivel)),botones:botones});
    // barra de niveles del juego dentro de la celebración
    f.insertBefore(barraProgreso(Object.keys(p.hechos).length/d.niveles,'var(--sol)','Niveles ganados en '+d.titulo),f.querySelector('.estrellas')?f.querySelector('.estrellas').nextSibling:null);
    app.appendChild(f);
  }
