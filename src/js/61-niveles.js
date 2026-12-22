  /* ---------- POOLS DEL JUEGO ---------- */
  function emojiPool(pref,lista,sayFn){ return lista.map(function(o,i){return {id:pref+i,nombre:art(o.name),html:'<div class="opt-big">'+o.e+'</div>',prompt:(pref==='emo'?('¿Quién está '+o.name+'?'):('Busca '+art(o.name))),say:sayFn?sayFn(o):('busca '+art(o.name))};}); }
  /* opcionesPool(tipo, conf): conf.lim usa solo los primeros N elementos del tema (lo más
     conocido); conf.maxN es el tope de los números (3, 5, 10). */
  function opcionesPool(tipo,conf){
    conf=conf||{}; var lim=conf.lim||0;
    function cortar(l){ return lim?l.slice(0,lim):l; }
    if(tipo==='color') return cortar(colores).map(function(o,i){return {id:'color'+i,html:'<div class="opt-swatch" style="background:'+o.hex+'"></div>',nombre:'el '+o.name,prompt:'Busca el color: '+o.name,say:'busca el color '+o.name};});
    if(tipo==='fruta') return emojiPool('fruta',cortar(frutas));
    if(tipo==='animal')return emojiPool('animal',cortar(animales));
    if(tipo==='transporte')return emojiPool('trans',cortar(transporte));
    if(tipo==='comida')return emojiPool('comida',cortar(comida));
    if(tipo==='cuerpo')return emojiPool('cuerpo',cortar(cuerpo));
    if(tipo==='vocal') return cortar(vocales).map(function(o,i){return {id:'vocal'+i,nombre:'la '+o.l,html:'<div class="opt-letter">'+o.l+'</div>',prompt:'Busca la letra: '+o.l,say:'busca la letra '+o.l};});
    if(tipo==='numero')return numeros.slice(0,conf.maxN||5).map(function(o,i){return {id:'numero'+i,nombre:'el '+o.say,html:'<div class="opt-letter">'+o.n+'</div>',prompt:'Busca el número: '+o.say,say:'busca el número '+o.say};});
    if(tipo==='numero20')return numeros.map(function(o,i){return {id:'num20_'+i,nombre:'el '+o.say,html:'<div class="opt-letter">'+o.n+'</div>',prompt:'Busca el número: '+o.say,say:'busca el número '+o.say};});
    if(tipo==='forma') return cortar(formas).map(function(o,i){return {id:'forma'+i,nombre:art(o.name),html:formaHtml(o),prompt:'Busca: '+o.name,say:'busca '+o.name};});
    if(tipo==='emocion')return emojiPool('emo',cortar(emociones),function(o){return 'busca quién está '+o.name;});
    return [];
  }
  var TIPOS=['color','fruta','animal','vocal','numero','forma','transporte','comida','cuerpo','emocion'];
  /* Temas de una mezcla: los que pide el nivel, o todos (y los números grandes solo si 'incluye20'). */
  function temasDe(conf){ var t=(conf.temas||TIPOS).slice(); if(conf.incluye20) t.push('numero20'); return t; }
  function armarRonda(conf,usados){
    var temas=temasDe(conf);
    var tt=conf.tipo==='mezcla'?temas[rnd(temas.length)]:conf.tipo;
    var tp=opcionesPool(tt,conf); usados=usados||[];
    var libres=tp.filter(function(o){return usados.indexOf(o.id)<0;}); if(!libres.length) libres=tp;
    var target=libres[rnd(libres.length)];
    var universo=tp;
    if(conf.mixto){ universo=[]; (conf.tipo==='mezcla'?temas:TIPOS.concat(conf.tipo==='numero20'?['numero20']:[])).forEach(function(t){ universo=universo.concat(opcionesPool(t,{})); }); if(universo.length<conf.ops) universo=universo.concat(tp); }
    var resto=universo.filter(function(o){return o.id!==target.id;}); shuffle(resto);
    var lista=[target]; for(var i=0;i<conf.ops-1 && i<resto.length;i++) lista.push(resto[i]);
    shuffle(lista); return {lista:lista,target:target};
  }

  /* ---------- CAMINO DE RETOS ----------
     30 niveles numerados 1→30 que se recorren hacia abajo, en 6 zonas de 5 (Pradera, Bosque,
     Río, Montaña, Cielo, Estrellas): cada zona es más difícil que la anterior. Los ganados se
     pueden repetir; el actual late; los futuros se ven apagados, sin candado ni regaño. */
  var COLS_NIVEL=['var(--cielo-c)','var(--sol-c)','var(--coral-c)','var(--pasto-c)','var(--uva-c)'];
  var ESCENAS_ZONA=['jardin','granja','mar','granja','cielo','cielo'];
  function zonaDe(idx){ return Math.min(ZONAS.length-1,Math.floor(idx/NIVELES_POR_ZONA)); }
  function mapa(){
    pantallaBase(mundoJugar,{mundo:'jugar',escena:'cielo'}); marcarActividad('Camino de retos');
    var vis=nivelesVisibles(), actual=nivelActual(), ganados=hechosVisibles();
    var cab=el('div',{clase:'cat-cab camino-cab'});
    cab.appendChild(el('h1',{clase:'titulo',texto:'Camino de retos'}));
    var pr=el('div',{clase:'camino-prog'});
    pr.appendChild(barraProgreso(ganados/vis.length,'var(--sol)','Niveles ganados: '+ganados+' de '+vis.length));
    pr.appendChild(el('span',{clase:'camino-cuenta',texto:ganados+' de '+vis.length,attrs:{'aria-hidden':'true'}}));
    cab.appendChild(pr);
    cab.appendChild(acompanante('lucia'));
    app.appendChild(cab);
    var ruta=el('div',{clase:'ruta'}), actualBtn=null;
    ZONAS.forEach(function(z,zi){
      var sec=el('section',{clase:'zona z'+zi,attrs:{'aria-label':'Zona '+z.n}});
      sec.style.setProperty('--zc',z.col);
      var puntos=''; for(var d=0;d<ZONAS.length;d++) puntos+='<i'+(d<=zi?' class="on"':'')+'></i>';
      var zb=el('button',{clase:'zona-cab',attrs:{'aria-label':z.n+', niveles '+(zi*NIVELES_POR_ZONA+1)+' a '+((zi+1)*NIVELES_POR_ZONA)+', dificultad '+(zi+1)+' de '+ZONAS.length}});
      zb.innerHTML='<span class="zona-ico" aria-hidden="true">'+z.ico+'</span><span class="zona-txt"><b>'+z.n+'</b><small>Niveles '+(zi*NIVELES_POR_ZONA+1)+' a '+((zi+1)*NIVELES_POR_ZONA)+'</small></span><span class="zona-dif" aria-hidden="true">'+puntos+'</span>';
      zb.addEventListener('click',function(){ sonidoTap(); hablar(z.dec+'. Niveles '+(zi*NIVELES_POR_ZONA+1)+' a '+((zi+1)*NIVELES_POR_ZONA)); });
      sec.appendChild(zb);
      var lista=el('ol',{clase:'zona-lista'});
      for(var k=0;k<NIVELES_POR_ZONA;k++){ (function(i){
        var idx=vis[i], nv=NIVELES[idx], hecho=!!nivelesHechos[idx], esActual=idx===actual, futuro=!hecho && !esActual;
        var li=el('li',{clase:'paso p'+(i%4)});
        var b=el('button',{clase:'nivelbtn nodo'+(hecho?' hecho':'')+(esActual?' actual':'')+(futuro?' bloq':''),
          attrs:{'aria-label':'Nivel '+(i+1)+', '+nv.t+(hecho?', ganado':esActual?', el siguiente':', más adelante')}});
        b.innerHTML='<span class="circ" aria-hidden="true" style="background:'+COLS_NIVEL[i%COLS_NIVEL.length]+'">'+nv.ico+'</span><span class="num" aria-hidden="true">'+(i+1)+'</span>'+(hecho?'<span class="estado" aria-hidden="true">⭐</span>':'');
        if(esActual) actualBtn=b;
        b.addEventListener('click',function(){
          if(futuro){ hablar('Primero hay que ganar el nivel '+(actual+1)+'. ¡Vamos a jugarlo!'); if(actualBtn){ animarTap(actualBtn,'rebota',500); try{ actualBtn.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'}); }catch(e){ registrarError('61-niveles:mapa',e); } } animarPersonaje(personajeActual,'senala'); return; }
          sonidoTap(); nivel(idx);
        });
        li.appendChild(b); li.appendChild(el('span',{clase:'nodo-t',texto:nv.t,attrs:{'aria-hidden':'true'}}));
        lista.appendChild(li);
      })(zi*NIVELES_POR_ZONA+k); }
      sec.appendChild(lista); ruta.appendChild(sec);
    });
    app.appendChild(ruta);
    if(actual<0) app.appendChild(el('p',{clase:'subtitulo',texto:'¡Recorriste todo el camino! Puedes repetir el que quieras.'}));
    if(actualBtn){ setTimeout(function(){ try{ actualBtn.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'}); }catch(e){ registrarError('61-niveles:mapa',e); } },350); }
    _setTimeout(function(){ hablar(actual>=0?'Toca el nivel '+(actual+1)+', el que salta':'¡Recorriste todo el camino!'); },400);
  }

  /* ---------- NIVEL (sin castigo: sin vidas ni "game over") ---------- */
  function hudMarco(){ return typeof hud==='function' && typeof hudProgreso==='function'; }
  function nivel(idx,sinIntro){
    var conf=confNivel(idx), zi=zonaDe(idx), num=idx+1, aciertos=0, bloqueado=false, objetivos=[];
    pantallaBase(mapa,{mundo:'jugar',escena:ESCENAS_ZONA[zi]||'jardin',frasco:true});
    if(hudMarco()) hud(false);
    var pj=acompanante('lucia');
    if(sinIntro) mostrar(); else introduccion();

    /* Micro-pantalla antes de empezar: número, nombre, qué hay que hacer (hablado) y «¡Vamos!». */
    function introduccion(){
      app.innerHTML=''; app.scrollTop=0;
      var primero=(idx%NIVELES_POR_ZONA)===0;
      var decir='Nivel '+num+'. '+conf.sub;
      var card=el('div',{clase:'nv-intro'});
      card.style.setProperty('--zc',ZONAS[zi].col);
      card.appendChild(el('div',{clase:'nv-intro-num',texto:'Nivel '+num}));
      var ic=el('div',{clase:'nv-intro-ico',html:conf.ico,attrs:{'aria-hidden':'true'}}); card.appendChild(ic);
      card.appendChild(el('h2',{clase:'nv-intro-t',texto:conf.t}));
      card.appendChild(el('div',{clase:'nv-intro-zona',texto:ZONAS[zi].ico+' '+ZONAS[zi].n}));
      card.appendChild(botonEscuchar(conf.sub,function(){ hablar(decir); }));
      var vamos=el('button',{clase:'btng primario nv-vamos',texto:'¡Vamos!',on:{click:function(){ sonidoTap(); mostrar(); }}});
      card.appendChild(vamos);
      app.appendChild(card);
      _setTimeout(function(){ hablar((primero?ZONAS[zi].dec+'. ':'')+decir); },300);
    }
    /* Barra propia de respaldo (si el marco común aún no ofrece hud). */
    function barraPropia(){
      var w=el('div',{clase:'nv-barra'});
      w.appendChild(el('span',{clase:'nv-chip',texto:'Nivel '+num}));
      var b=barraProgreso(aciertos/conf.rondas,'var(--pasto)','Rondas: '+aciertos+' de '+conf.rondas); b.classList.add('nv-prog'); w.appendChild(b);
      w.appendChild(el('span',{clase:'nv-rondas',texto:aciertos+' de '+conf.rondas,attrs:{'aria-hidden':'true'}}));
      return w;
    }
    function llenarBarra(w,n){
      if(hudMarco()){ hudProgreso(n,conf.rondas); return; }
      var b=w&&w.querySelector('.progreso-barra'); if(!b) return;
      b.firstChild.style.width=(n/conf.rondas*100)+'%'; b.setAttribute('aria-valuenow',String(Math.round(n/conf.rondas*100))); b.setAttribute('aria-label','Rondas: '+n+' de '+conf.rondas);
      var t=w.querySelector('.nv-rondas'); if(t) t.textContent=n+' de '+conf.rondas;
    }
    function mostrar(){
      bloqueado=false; app.innerHTML=''; app.scrollTop=0;
      var r=armarRonda(conf,objetivos); objetivos.push(r.target.id);
      var cab=el('div',{clase:'juego-cab'});
      cab.appendChild(botonEscuchar(conf.soloVoz?'Escucha y busca':r.target.prompt,r.target.say));
      cab.appendChild(pj);
      app.appendChild(cab);
      var prog=null;
      if(hudMarco()){ hud(true,{nivel:num,total:conf.rondas}); hudProgreso(aciertos,conf.rondas); }
      else { prog=barraPropia(); app.appendChild(prog); }
      var grid=el('div',{clase:'opciones n'+r.lista.length}), cartas=[], fallos=0;
      r.lista.forEach(function(o){var c=nuevaCard();c.innerHTML=o.html;c.setAttribute('aria-label',o.nombre||'opción');cartas.push({c:c,o:o});
        c.addEventListener('click',function(e){
          if(bloqueado)return;
          if(o.id===r.target.id){ bloqueado=true;c.classList.add('bien');sonidoBien();fx(c,elogio(),e);aciertos++;
            registrarStat(prefijoDe(r.target.id),true); llenarBarra(prog,aciertos);
            setTimeout(function(){ aciertos<conf.rondas ? mostrar() : completar(); },1250);
          }else{
            fallos++; c.classList.remove('mal');void c.offsetWidth;c.classList.add('mal');c.classList.add('apagada');
            sonidoMal(); registrarStat(prefijoDe(r.target.id),false);
            if(fallos>=2){ cartas.forEach(function(x){ if(x.o.id===r.target.id) x.c.classList.add('pista'); }); hablar('Ese es '+(o.nombre||'otro')+'. Mira, es este'); }
            else hablar('Ese es '+(o.nombre||'otro')+'. ¡Intenta otra vez!');
          }
        });
        grid.appendChild(c);});
      app.appendChild(grid);
      setTimeout(function(){hablar(r.target.say);},250);
      recordarSiInactivo(function(){ hablar(r.target.say); });
    }
    function completar(){
      var nuevo=!nivelesHechos[idx];
      if(nuevo){ nivelesHechos[idx]=true; guardarProg();
        if([3,6,9,12,15,18,21,24,27,30].indexOf(completados)>=0) desbloquear('niv_'+completados);
      }
      if(hudMarco()) hud(false);
      var sig=nivelActual();
      app.innerHTML='';app.scrollTop=0;
      var botones=[];
      if(sig>=0 && sig!==idx) botones.push({ico:'➜',t:'Siguiente',decir:'¡Vamos!',go:function(){nivel(sig);}});
      botones.push({ico:'🔁',t:'Otra vez',decir:'¡Otra vez!',go:function(){nivel(idx,true);}});
      botones.push({ico:'🗺️',t:'Camino',go:function(){mapa();}});
      var finZona=(num%NIVELES_POR_ZONA)===0;
      var extra=finZona?' ¡Terminaste '+(idx<NIVELES.length-1?'la zona ':'')+ZONAS[zi].n+'!':'';
      app.appendChild(pantallaFiesta({titulo:'¡Nivel '+num+' ganado!',decir:'¡Lo lograste! Escuchaste y buscaste muy bien.'+extra,estrellas:conf.rondas,botones:botones,sugerir:'mapa'}));
    }
  }
  /* Elogios que celebran el esfuerzo (variados, nunca "eres inteligente"). */
  var ELOGIOS=['¡Lo encontraste!','¡Sí, ese es!','¡Escuchaste muy bien!','¡Bien mirado!','¡Eso es!','¡Lo hiciste!'];
  function elogio(){ return ELOGIOS[rnd(ELOGIOS.length)]; }
