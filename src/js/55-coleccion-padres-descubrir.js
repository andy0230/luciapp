  /* =====================================================================
     MI COLECCIÓN (álbum de stickers) y MUNDO DESCUBRIR
     ===================================================================== */
  function album(){
    pantallaBase(function(){inicio();},{mundo:'coleccion',escena:'menu'});
    var ganados=cargarStickers(), total=Object.keys(STICKERS).length;
    cabeceraMundo('Mi colección',null,null,'lucia');
    var cab=app.lastChild; cab.classList.add('album-cab');
    cab.querySelector('.mc-txt').appendChild(barraProgreso(ganados.length/total,'var(--uva)','Stickers de la colección'));
    var grid=el('div',{clase:'stickergrid'});
    ganados.forEach(function(id,i){
      var s=STICKERS[id];
      var d=el('button',{clase:'sticker stagger',attrs:{'aria-label':s.nombre}});
      d.style.animationDelay=Math.min(i*25,500)+'ms';
      d.innerHTML='<span class="semoji" aria-hidden="true">'+s.emoji+'</span>';
      d.addEventListener('click',function(){ animarTap(d,'rebota',400); hablar(s.nombre); });
      grid.appendChild(d);
    });
    // Lo que falta se ve como silueta; al tocarla, una pista hablada.
    Object.keys(STICKERS).filter(function(id){ return ganados.indexOf(id)<0; }).forEach(function(id){
      var d=el('button',{clase:'sticker bloqueado',attrs:{'aria-label':'Sorpresa escondida. Toca para oír una pista'}});
      d.innerHTML='<span class="semoji" aria-hidden="true">'+STICKERS[id].emoji+'</span>';
      d.addEventListener('click',function(){ animarTap(d,'rebota',400); hablar(pistaSticker(id)); });
      grid.appendChild(d);
    });
    app.appendChild(grid);
    var premios=cargarPremios(), ks=Object.keys(premios);
    if(ks.length){
      app.appendChild(el('h2',{clase:'estante-t',texto:'Mis regalos'}));
      var est=el('div',{clase:'estante'});
      ks.forEach(function(k){ var b=el('button',{clase:'estante-item',texto:k,attrs:{'aria-label':'Regalo'}});
        b.addEventListener('click',function(){ animarTap(b,'rebota',400); sonidoPop(); }); est.appendChild(b); });
      app.appendChild(est);
    }
    _setTimeout(function(){ hablar(ganados.length? 'Tu colección. Toca un sticker para escucharlo.' : 'Tu álbum te espera. Jugando encuentras stickers.'); },350);
  }

  var PISTAS_STICKER={memoria_win:'Juega a Memoria.',sonidos_10:'Busca a los animales por su sonido.',artista_5:'Cuelga cinco dibujos en tu exposición.',
    patrones_win:'Juega a ¿Qué sigue?',historia_win:'Ordena una historia.',clasifica_win:'Juega a ¿Dónde va?',igualdif_win:'Juega a Igual o diferente.',
    instrucciones_win:'Juega a Sigue la instrucción.',emociones_sit:'Juega a ¿Cómo se siente?',crea_win:'Dibuja con Cami.',rompecabezas_try:'Arma un rompecabezas.',
    racha_3dias:'Vuelve a jugar otro día.',contar_win:'Juega a Contar.',encaja_win:'Juega a Encaja la forma.'};
  function pistaSticker(id){
    if(/^cat_/.test(id)) return 'Busca en Descubrir.';
    if(/^niv_/.test(id)) return 'Avanza en el Camino de retos.';
    return PISTAS_STICKER[id]||'Sigue jugando para encontrarlo.';
  }

  /* ---------- DESCUBRIR ---------- */
  function aprender(){
    pantallaBase(function(){inicio();},{mundo:'descubrir',barra:true,escena:'menu'});
    cabeceraMundo('Descubrir');
    var menu=el('div',{clase:'actividades seis'});
    categorias.forEach(function(c,i){
      var n=explorado[c.id]?Object.keys(explorado[c.id]).length:0, tot=TOTALES[c.id]||1;
      menu.appendChild(tarjetaActividad({ico:c.ico,t:c.txt,frac:n/tot,color:'var(--cielo)',hecho:n>=tot,clave:'tema:'+c.id,go:function(){categoria(c.id);}},i%6));
    });
    app.appendChild(menu); paginar(menu,'descubrir');
    _setTimeout(function(){ hablar('¿Qué quieres descubrir?'); },350);
  }

  var NOMBRE_CAT={}; categorias.forEach(function(c){ NOMBRE_CAT[c.id]=c.txt; });
  /* Lista unificada de cosas de cada tema: {clave, html, decir, nombre, en, son}. */
  var LISTAS_TEMA={frutas:frutas,animales:animales,cuerpo:cuerpo,transporte:transporte,comida:comida,emociones:emociones,
    casa:casa,ropa:ropa,naturaleza:naturaleza,oficios:oficios,instrumentos:instrumentos};
  var DECIR_TEMA={animales:function(o){return o.say;},naturaleza:function(o){return o.say;},oficios:function(o){return o.say;},
    cuerpo:function(o){return art(o.name);},transporte:function(o){return art(o.name);},casa:function(o){return art(o.name);},
    ropa:function(o){return art(o.name);},instrumentos:function(o){return art(o.name);},emociones:function(o){return 'está '+o.name;}};
  function itemsTema(id){
    if(id==='vocales') return vocales.map(function(v){ return {clave:v.l,nombre:'la '+v.l,decir:v.say,
      html:'<div class="vletra">'+v.l+'</div><div class="vejemplos" aria-hidden="true">'+v.ej.map(function(x){return '<span>'+x.e+'</span>';}).join('')+'</div>'}; });
    if(id==='numeros') return numeros.map(function(o){ var d=''; for(var k=0;k<o.n;k++) d+='<span class="dot"></span>';
      return {clave:o.n,nombre:'el '+o.say,decir:o.say+', '+o.say,en:o.en,html:'<div class="numgrande">'+o.n+'</div><div class="dots" aria-hidden="true">'+d+'</div>'}; });
    if(id==='colores') return colores.map(function(o){ return {clave:o.name,nombre:'el '+o.name,decir:'color '+o.name,en:o.en,
      html:'<div class="swatch" style="background:'+o.hex+'"></div><div class="name">'+esc(o.name)+'</div>'}; });
    if(id==='formas') return formas.map(function(o){ return {clave:o.name,nombre:art(o.name),decir:o.name,en:o.en,html:formaHtml(o)+'<div class="name">'+esc(o.name)+'</div>'}; });
    return (LISTAS_TEMA[id]||[]).map(function(o){ return {clave:o.name,nombre:art(o.name),decir:DECIR_TEMA[id]?DECIR_TEMA[id](o):o.name,en:o.en,son:o.son,e:o.e,
      html:'<div class="big" aria-hidden="true">'+o.e+'</div><div class="name">'+esc(o.name)+'</div>'}; });
  }
  function categoria(id){
    if(!TOTALES[id]) id='animales';
    pantallaBase(aprender,{mundo:'descubrir',pantalla:'cat:'+id,escena:'menu'});
    marcarActividad('Descubrir: '+NOMBRE_CAT[id]);
    var c=categorias.filter(function(x){return x.id===id;})[0];
    var cab=el('div',{clase:'cat-cab'});
    cab.appendChild(el('h1',{clase:'titulo',texto:c.txt}));
    var n=explorado[id]?Object.keys(explorado[id]).length:0;
    var barra=barraProgreso(n/TOTALES[id],'var(--cielo)','Descubierto en '+c.txt);
    cab.appendChild(barra); app.appendChild(cab);
    cab.appendChild(acompanante('lucia'));
    function actualizarBarra(){ var k=explorado[id]?Object.keys(explorado[id]).length:0; var nb=barraProgreso(k/TOTALES[id],'var(--cielo)','Descubierto en '+c.txt); cab.replaceChild(nb,barra); barra=nb; }
    // Formas de explorar: tocar (por defecto), "¿Dónde está?" y "Escúchalos todos".
    var items=itemsTema(id), tarjetas=[];
    var modos=el('div',{clase:'modos-explorar'});
    modos.appendChild(el('button',{clase:'modo-exp',html:'<span aria-hidden="true">🔎</span><span>¿Dónde está?</span>',on:{click:function(){ sonidoTap(); buscarEnTema(id); }}}));
    var bTour=el('button',{clase:'modo-exp',html:'<span aria-hidden="true">👂</span><span>Escúchalos</span>'});
    modos.appendChild(bTour);
    if(id==='emociones') modos.appendChild(el('button',{clase:'modo-exp',html:'<span aria-hidden="true">🎭</span><span>¿Cómo se siente?</span>',on:{click:function(){ hablar('¿Cómo se siente?'); situaciones(function(){categoria('emociones');}); }}}));
    app.appendChild(modos);
    var grid=el('div',{clase:'rejilla'});
    function tocar(card,it,e){
      if(it.son) sonidoInstrumento(it.son);
      fx(card,it.decir,e,{palabra:true}); tocarAprender(id,it.clave,TOTALES[id]); card.classList.add('visto'); actualizarBarra(); decirEN(it.en);
    }
    items.forEach(function(it){
      var card=nuevaCard(); card.innerHTML=it.html+bilingueTag(it.en); card.setAttribute('aria-label',it.nombre.replace(/^(el|la|los|las) /,''));
      if(explorado[id]&&explorado[id][it.clave]) card.classList.add('visto');
      card.addEventListener('click',function(e){ detenerTour(); tocar(card,it,e); });
      grid.appendChild(card); tarjetas.push(card);
    });
    app.appendChild(grid);
    /* Recorrido guiado: ilumina y nombra cada tarjeta, una tras otra (se detiene al tocar). */
    var tourActivo=false, tourI=0;
    function detenerTour(){ tourActivo=false; bTour.classList.remove('activo'); tarjetas.forEach(function(x){x.classList.remove('foco-tour');}); }
    function pasoTour(){
      if(!tourActivo) return;
      if(tourI>=items.length){ detenerTour(); hablar('¡Los escuchaste todos!'); return; }
      tarjetas.forEach(function(x){x.classList.remove('foco-tour');});
      var card=tarjetas[tourI], it=items[tourI]; card.classList.add('foco-tour');
      try{ card.scrollIntoView({block:'center',behavior:reduce()?'auto':'smooth'}); }catch(e){ registrarError('55-coleccion-padres-descubrir:pasoTour',e); }
      if(it.son) sonidoInstrumento(it.son);
      tocarAprender(id,it.clave,TOTALES[id]); card.classList.add('visto'); actualizarBarra();
      tourI++;
      hablar(it.decir,'es',{fin:function(){ setTimeout(pasoTour,500); }});
    }
    bTour.addEventListener('click',function(){ if(tourActivo){ detenerTour(); return; } tourActivo=true; tourI=0; bTour.classList.add('activo'); pasoTour(); });
    _setTimeout(function(){ hablar(c.txt+'. Toca y escucha.'); },300);
  }

  /* ---------- ¿DÓNDE ESTÁ? (mini-juego dentro de cada tema) ---------- */
  function buscarEnTema(id){
    var c=categorias.filter(function(x){return x.id===id;})[0], items=itemsTema(id);
    pantallaBase(function(){ categoria(id); },{mundo:'descubrir',escena:'menu'}); marcarActividad('¿Dónde está? '+c.txt);
    var pj=acompanante('lucia'), rondas=5, aciertos=0;
    var orden=shuffle(items.slice()).slice(0,rondas);
    function ronda(){
      app.innerHTML='';
      var obj=orden[aciertos], fallos=0, bloqueado=false;
      var nOps=configPerfil.dificultad==='reto'?4:3;
      var ops=shuffle([obj].concat(shuffle(items.filter(function(x){return x!==obj;})).slice(0,nOps-1)));
      var frase='¿Dónde está '+obj.nombre+'?';
      var cab=el('div',{clase:'juego-cab'}); cab.appendChild(botonEscuchar(frase,function(){ hablar(frase); })); cab.appendChild(pj); app.appendChild(cab);
      var est=filaEstrellas(rondas,aciertos); app.appendChild(est);
      var grid=el('div',{clase:'opciones n'+ops.length});
      ops.forEach(function(o){
        var card=nuevaCard(); card.innerHTML=o.html.replace(/<div class="name">.*?<\/div>/,''); card.setAttribute('aria-label',o.nombre);
        card.addEventListener('click',function(e){
          if(bloqueado) return;
          if(o===obj){ bloqueado=true; card.classList.add('bien'); sonidoBien(); if(o.son) sonidoInstrumento(o.son); fx(card,elogio(),e); registrarStat('descubrir',true);
            aciertos++; encenderEstrella(est,aciertos-1);
            setTimeout(function(){ if(aciertos<rondas) ronda(); else { desbloquear('busca_win'); app.innerHTML='';
              app.appendChild(pantallaFiesta({titulo:'¡Encontraste todo!',decir:'¡Encontraste todo! Miraste muy bien.',estrellas:rondas,
                botones:[{ico:'🔁',t:'Otra vez',go:function(){ buscarEnTema(id); }},{ico:c.ico,t:c.txt,go:function(){ categoria(id); }}]})); } },1300);
          } else { fallos++; card.classList.remove('mal'); void card.offsetWidth; card.classList.add('mal','apagada'); sonidoMal(); registrarStat('descubrir',false);
            hablar('Ese es '+o.nombre+'. '+(fallos>=2?'Mira, es este':'¡Intenta otra vez!'));
            if(fallos>=2) Array.prototype.forEach.call(grid.children,function(x,k){ if(ops[k]===obj) x.classList.add('pista'); }); }
        });
        grid.appendChild(card);
      });
      app.appendChild(grid);
      setTimeout(function(){ hablar(frase); },300);
      recordarSiInactivo(function(){ hablar(frase); });
    }
    ronda();
  }
