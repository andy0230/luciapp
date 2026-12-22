  /* =====================================================================
     JUEGOS GRUPO E (clásicos para 3 años) sobre el MARCO DE NIVELES (33-juegos-marco.js):
     Escondidas, Dale de comer, ¡A vestirse! y Baño de burbujas.
     Cada nivel tiene dificultad fija y creciente; el CONTENIDO (animales, objetos,
     climas, posiciones) se sortea de nuevo cada vez que se inicia un nivel y no se
     repite el mismo objetivo en rondas seguidas. Sin castigos: un intento fallido
     solo da una pista hablada.
     ===================================================================== */
  function jeCab(frase,pista){
    var cab=el('div',{clase:'juego-cab je-cab'});
    var b=botonEscuchar(frase,function(){ hablar(frase); });
    if(pista){ var p=el('span',{clase:'je-pista',html:pista,attrs:{'aria-hidden':'true'}}); b.appendChild(p); }
    cab.appendChild(b); cab.appendChild(acompanante('lucia')); app.appendChild(cab); return b;
  }
  function jeSortear(lista,n){ return shuffle(lista.slice()).slice(0,n); }
  function jeMay(t){ return t.charAt(0).toUpperCase()+t.slice(1); }
  function jeRuido(dur,frec,q,vol,tipo){
    if(!sonido||!ajustes.efectos) return; var c=ctxAudio(); if(!c) return;
    try{ var n=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0);
      for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.min(1,i/(n*0.15))*Math.min(1,(n-i)/(n*0.4));
      var s=c.createBufferSource(); s.buffer=b; var f=c.createBiquadFilter(); f.type=tipo||'bandpass'; f.frequency.value=frec; f.Q.value=q||1;
      var g=c.createGain(); g.gain.value=vol; s.connect(f); f.connect(g); g.connect(c.destination); s.start(); }catch(e){ registrarError('64-juegos-nuevos:jeRuido',e); } }

  /* ---------- ESCONDIDAS (¿dónde se escondió?) ---------- */
  var ESCONDIDOS=[{e:'🐰',n:'el conejo'},{e:'🐶',n:'el perro'},{e:'🐱',n:'el gato'},{e:'🦆',n:'el pato'},{e:'🐸',n:'la rana'},{e:'🐻',n:'el oso'},
    {e:'🐥',n:'el pollito'},{e:'🐷',n:'el cerdito'},{e:'🐢',n:'la tortuga'},{e:'🦊',n:'el zorro'},{e:'🐵',n:'el mono'},{e:'🦋',n:'la mariposa'},
    {e:'🐑',n:'la oveja'},{e:'🦔',n:'el erizo'},{e:'🐘',n:'el elefante'},{e:'🦁',n:'el león'},{e:'🐼',n:'el panda'},{e:'🐞',n:'la mariquita'}];
  var ESC_ARBUSTOS=[2,3,3,4,4,5,6,6,7,8];
  function escondidas(){ abrirJuego('escondidas'); }
  defJuego({id:'escondidas',titulo:'Escondidas',ico:'🌳',escena:'jardin',niveles:10,
    intro:'Toca los arbustos y encuentra al animalito que te pido.',
    rondas:function(n){ return Math.min(6,3+Math.floor((n+1)/3)); },
    iniciar:function(ctx){
      var n=ctx.nivel, nB=ESC_ARBUSTOS[n-1], mem=n>=6, mezcla=n>=9;
      var pool=jeSortear(ESCONDIDOS.slice(0,Math.max(nB,Math.min(ESCONDIDOS.length,4+Math.round(n*1.4)))),Math.max(nB,Math.min(ESCONDIDOS.length,4+Math.round(n*1.4))));
      var objetivos=jeSortear(pool,Math.min(pool.length,ctx.rondas)), k=0;
      function ronda(){
        ctx.limpiar();
        var obj=objetivos[k%objetivos.length]; k++;
        var an=[obj].concat(jeSortear(pool.filter(function(a){return a!==obj;}),nB-1));
        var frase='¿Dónde está '+obj.n+'?';
        jeCab(frase,n<=4?obj.e:'');
        var campo=el('div',{clase:'arbustos je-arb n'+nB}), listo=false, bloq=mem;
        shuffle(an).forEach(function(a){
          var b=el('button',{clase:'arbusto'+(mem?' abierto':''),attrs:{'aria-label':mem?a.n:'Arbusto'}});
          b.innerHTML='<span class="escondido" aria-hidden="true">'+a.e+'</span><span class="hojas" aria-hidden="true"></span>';
          b.addEventListener('click',function(){
            if(listo||bloq||b.classList.contains('abierto')) return;
            b.classList.add('abierto'); sonidoPop(); b.setAttribute('aria-label',a.n);
            if(a===obj){ listo=true; registrarStat('escondidas',true); fx(b,'¡Aquí está '+obj.n+'!');
              setTimeout(function(){ if(ctx.rondaOk()) desbloquear('escondidas_win'); else ronda(); },1500);
            } else { registrarStat('escondidas',false); ctx.fallo(); hablar('Aquí está '+a.n+'. ¡Sigue buscando a '+obj.n.replace(/^(el|la) /,'')+'!'); }
          });
          campo.appendChild(b);
        });
        app.appendChild(campo);
        if(mem){
          hablar('Mira dónde se esconde cada uno');
          setTimeout(function(){
            Array.prototype.forEach.call(campo.children,function(b){ b.classList.remove('abierto'); b.setAttribute('aria-label','Arbusto'); });
            if(mezcla) setTimeout(function(){ mezclar(campo); hablar('¡Se mezclaron!'); },700);
            setTimeout(function(){ bloq=false; hablar(frase); },mezcla?1900:900);
          },2600-Math.min(900,n*90));
        } else setTimeout(function(){ hablar(frase+' Toca los arbustos'); },300);
        recordarSiInactivo(function(){ if(!listo&&!bloq) hablar(frase); });
      }
      function mezclar(campo){
        var bs=[].slice.call(campo.children), r0=bs.map(function(b){return b.getBoundingClientRect();}), nuevo=shuffle(bs.slice());
        if(nuevo.every(function(b,i){return b===bs[i];})) nuevo.reverse();
        nuevo.forEach(function(b){ campo.appendChild(b); });
        if(reduce()) return;
        bs.forEach(function(b,i){ var r=b.getBoundingClientRect(); try{ b.animate([{transform:'translate('+(r0[i].left-r.left)+'px,'+(r0[i].top-r.top)+'px)'},{transform:'none'}],{duration:800,easing:'cubic-bezier(.4,0,.2,1)'}); }catch(e){ registrarError('64-juegos-nuevos:mezclar',e); } });
      }
      ronda();
    }});

  /* ---------- DALE DE COMER (arrastrar o tocar la comida) ---------- */
  var COMIDAS_ANIMAL=[
    {a:'🐰',n:'el conejo',c:{e:'🥕',n:'la zanahoria'}},{a:'🐶',n:'el perro',c:{e:'🦴',n:'el hueso'}},{a:'🐱',n:'el gato',c:{e:'🐟',n:'el pescado'}},
    {a:'🐵',n:'el mono',c:{e:'🍌',n:'el banano'}},{a:'🐭',n:'el ratón',c:{e:'🧀',n:'el queso'}},{a:'🐮',n:'la vaca',c:{e:'🌿',n:'el pasto'}},
    {a:'🐴',n:'el caballo',c:{e:'🍎',n:'la manzana'}},{a:'🐔',n:'la gallina',c:{e:'🌽',n:'el maíz'}},{a:'🐻',n:'el oso',c:{e:'🍯',n:'la miel'}},
    {a:'🦆',n:'el pato',c:{e:'🍞',n:'el pan'}},{a:'🐼',n:'el panda',c:{e:'🎋',n:'el bambú'}},{a:'🐿️',n:'la ardilla',c:{e:'🌰',n:'la nuez'}},
    {a:'🐝',n:'la abeja',c:{e:'🌸',n:'la flor'}},{a:'🐢',n:'la tortuga',c:{e:'🥬',n:'la lechuga'}},{a:'🐘',n:'el elefante',c:{e:'🥜',n:'el cacahuate'}},
    {a:'🦁',n:'el león',c:{e:'🥩',n:'la carne'}},{a:'🐧',n:'el pingüino',c:{e:'🦐',n:'el camarón'}},{a:'🦒',n:'la jirafa',c:{e:'🍃',n:'las hojas'}},
    {a:'🐦',n:'el pajarito',c:{e:'🌾',n:'las semillas'}},{a:'🐷',n:'el cerdito',c:{e:'🥔',n:'la papa'}}];
  var ALI_NIV=[{a:1,o:2,h:1},{a:1,o:3,h:1},{a:1,o:3,h:0},{a:1,o:4,h:0},{a:1,o:5,h:0},{a:2,o:4,h:0},{a:2,o:5,h:0},{a:2,o:6,h:0},{a:3,o:5,h:0},{a:3,o:6,h:0}];
  function alimenta(){ abrirJuego('alimenta'); }
  defJuego({id:'alimenta',titulo:'Dale de comer',ico:'🥕',escena:'granja',niveles:10,
    intro:'Los animalitos tienen hambre. Lleva a cada uno la comida que le gusta.',
    rondas:function(n){ return Math.min(6,3+Math.floor((n-1)/3)); },
    iniciar:function(ctx){
      var cf=ALI_NIV[ctx.nivel-1], pares=jeSortear(COMIDAS_ANIMAL.slice(0,Math.min(COMIDAS_ANIMAL.length,5+ctx.nivel*2)),COMIDAS_ANIMAL.length), pos=0;
      function sacar(n){ var r=[]; for(var i=0;i<n;i++){ r.push(pares[pos%pares.length]); pos++; } return r; }
      function ronda(){
        ctx.limpiar();
        var xs=sacar(cf.a), frase;
        if(cf.a===1) frase='¡'+jeMay(xs[0].n)+' tiene hambre! ¿Qué come?';
        else frase='¡Tienen hambre! Dale de comer '+xs.map(function(x){return aDe(x.n);}).join(' y ')+'.';
        jeCab(frase);
        var fila=el('div',{clase:'ah-fila ah-n'+cf.a}), pend=xs.slice();
        var animales=xs.map(function(x){
          var an=el('div',{clase:'animal-hambre',attrs:{'aria-label':x.n,role:'img'},html:'<span class="ah-emoji">'+x.a+'</span><span class="ah-globo" aria-hidden="true">'+(cf.h?x.c.e+'?':'?')+'</span>'});
          an._x=x; fila.appendChild(an); return an; });
        app.appendChild(fila);
        var usadas=xs.map(function(x){return x.c.e;});
        var otros=jeSortear(COMIDAS_ANIMAL.filter(function(o){return usadas.indexOf(o.c.e)<0;}),cf.o-cf.a).map(function(o){return o.c;});
        var bandeja=el('div',{clase:'opciones bandeja-comida n'+(cf.o)});
        var arr=crearArrastre({
          objetivos:function(){ return animales.filter(function(a){return pend.indexOf(a._x)>=0;}); },
          alTomar:function(p){ hablar(p._c.n); },
          sinPieza:function(){ hablar('Primero toca una comida'); },
          soltar:function(p,t){
            var x=t._x; if(pend.indexOf(x)<0) return false;
            if(p._c===x.c){ p.style.visibility='hidden'; p.dataset.fijo='1'; pend.splice(pend.indexOf(x),1);
              t.classList.add('comiendo','comio'); t.querySelector('.ah-globo').textContent='💕';
              var r=t.getBoundingClientRect(); _ultimoToque={x:r.left+r.width/2,y:r.top+r.height/2};
              registrarStat('alimenta',true); sonidoBien(); chispas(r.left+r.width/2,r.top+r.height/3);
              hablar('¡Ñam, ñam! '+jeMay(aDe(x.n))+' le gusta '+x.c.n);
              if(!pend.length) setTimeout(function(){ if(ctx.rondaOk()) desbloquear('alimenta_win'); else ronda(); },2000);
              return true; }
            registrarStat('alimenta',false); ctx.fallo(); sonidoMal(); animTap(t,'no-gusta');
            hablar('Mmm, '+x.n+' no come '+p._c.n.replace(/^(el|la|las|los) /,'')+'. ¡Prueba otra!');
            return false;
          }
        });
        shuffle(xs.map(function(x){return x.c;}).concat(otros)).forEach(function(c){
          var b=nuevaCard(); b.classList.add('pieza-card'); b.style.touchAction='none'; b._c=c;
          b.innerHTML='<div class="opt-big">'+c.e+'</div>'; b.setAttribute('aria-label',c.n); arr.pieza(b); bandeja.appendChild(b); });
        animales.forEach(function(a){ arr.objetivo(a); });
        app.appendChild(bandeja);
        setTimeout(function(){ hablar(frase); },300);
        recordarSiInactivo(function(){ hablar('Lleva la comida a '+xs[0].n); });
      }
      ronda();
    }});
  function animTap(n,c){ animarTap(n,c,600); }
  function aDe(n){ return n.indexOf('el ')===0 ? 'al '+n.slice(3) : 'a '+n; }
  function nombreJugador(){ var p=null; try{ p=perfilActivo(); }catch(e){ registrarError('64-juegos-nuevos:nombreJugador',e); } return p?p.nombre:'tu peque'; }
  function listoLista(){ return generoGuiaActual()==='m'?'listo':'lista'; }

  /* ---------- ¡A VESTIRSE! (ropa según la situación) ---------- */
  var VEST=[
    {k:'sol',ico:'☀️',esc:'cielo',frase:'¡Hace sol y mucho calor!',items:[{e:'🧢',n:'la gorra',pos:'cabeza'},{e:'🕶️',n:'las gafas de sol',pos:'ojos'},{e:'🩴',n:'las sandalias',pos:'pies'}]},
    {k:'lluvia',ico:'🌧️',esc:'lluvia',frase:'¡Está lloviendo!',items:[{e:'☂️',n:'el paraguas',pos:'mano'},{e:'👢',n:'las botas de lluvia',pos:'pies'},{e:'🧥',n:'el impermeable',pos:'cuerpo'}]},
    {k:'frio',ico:'🥶',esc:'frio',frase:'¡Hace mucho frío!',items:[{e:'🧣',n:'la bufanda',pos:'cuello'},{e:'🧤',n:'los guantes',pos:'mano2'},{e:'🧦',n:'las medias gruesas',pos:'pies'}]},
    {k:'nieve',ico:'⛄',esc:'nieve',frase:'¡Está nevando!',items:[{e:'🧤',n:'los guantes',pos:'mano2'},{e:'🧣',n:'la bufanda',pos:'cuello'},{e:'🥾',n:'las botas de nieve',pos:'pies'}]},
    {k:'playa',ico:'🏖️',esc:'playa',frase:'¡Vamos a la playa!',items:[{e:'👒',n:'el sombrero',pos:'cabeza'},{e:'🩱',n:'el traje de baño',pos:'cuerpo'},{e:'🩴',n:'las sandalias',pos:'pies'}]},
    {k:'dormir',ico:'🌙',esc:'noche',frase:'¡Es hora de dormir!',items:[{e:'👘',n:'la bata',pos:'cuerpo'},{e:'🧸',n:'el peluche',pos:'mano'},{e:'🧦',n:'las medias',pos:'pies'}]},
    {k:'fiesta',ico:'🎉',esc:'fiesta',frase:'¡Hay una fiesta!',items:[{e:'🎀',n:'el moño',pos:'cabeza'},{e:'👗',n:'el vestido',pos:'cuerpo'},{e:'🎈',n:'el globo',pos:'mano'}]},
    {k:'deporte',ico:'⚽',esc:'jardin',frase:'¡Vamos a jugar fútbol!',items:[{e:'🎽',n:'la camiseta deportiva',pos:'cuerpo'},{e:'👟',n:'los tenis',pos:'pies'},{e:'⚽',n:'la pelota',pos:'mano'}]},
    {k:'bici',ico:'🚲',esc:'granja',frase:'¡Vamos a montar en bicicleta!',items:[{e:'⛑️',n:'el casco',pos:'cabeza'},{e:'👟',n:'los tenis',pos:'pies'},{e:'🕶️',n:'las gafas',pos:'ojos'}]},
    {k:'granja',ico:'🐄',esc:'granja',frase:'¡Vamos a visitar la granja!',items:[{e:'👒',n:'el sombrero de paja',pos:'cabeza'},{e:'👖',n:'el overol',pos:'cuerpo'},{e:'🥾',n:'las botas',pos:'pies'}]}];
  var VEST_NIV=[{s:3,r:1,d:2},{s:3,r:1,d:3},{s:4,r:2,d:2},{s:5,r:2,d:3},{s:6,r:2,d:4},{s:7,r:3,d:3},{s:8,r:3,d:3},{s:9,r:3,d:4},{s:10,r:3,d:4},{s:10,r:3,d:5}];
  function visteLucia(){ abrirJuego('vestir'); }
  defJuego({id:'vestir',titulo:'¡A vestirse!',ico:'🧣',escena:'cielo',niveles:10,
    get intro(){ return 'Mira qué tiempo hace y elige la ropa para '+nombreJugador()+'.'; },
    rondas:function(n){ return Math.min(6,3+Math.floor(n/3)); },
    iniciar:function(ctx){
      var cf=VEST_NIV[ctx.nivel-1], orden=jeSortear(VEST.slice(0,cf.s),cf.s), i=0;
      function ronda(){
        var cl=orden[i%orden.length]; i++;
        ctx.limpiar(); ctx.escena(cl.esc);
        var frase=cl.frase+' ¿Qué se pone '+nombreJugador()+'?';
        jeCab(frase);
        var escenaL=el('div',{clase:'vestir'});
        if(ctx.nivel<9) escenaL.appendChild(el('div',{clase:'vestir-clima',texto:cl.ico,attrs:{'aria-hidden':'true'}}));
        var pjw=personaje('lucia','feliz',200); pjw.classList.add('vestir-lucia'); escenaL.appendChild(pjw); app.appendChild(escenaL);
        var req=jeSortear(cl.items,cf.r), validos=cl.items.map(function(x){return x.e;}), otros=[];
        VEST.forEach(function(c){ if(c!==cl) c.items.forEach(function(it){ if(validos.indexOf(it.e)<0 && !otros.some(function(o){return o.e===it.e;})) otros.push(it); }); });
        var ops=shuffle(req.concat(jeSortear(otros,cf.d))), puestas=0, grid=el('div',{clase:'opciones je-vest vn'+ops.length});
        ops.forEach(function(it){
          var c=nuevaCard(); c.innerHTML='<div class="opt-big">'+it.e+'</div>'; c.setAttribute('aria-label',it.n);
          c.addEventListener('click',function(){
            if(c.classList.contains('bien')) return;
            if(req.indexOf(it)>=0){
              c.classList.add('bien','apagada'); registrarStat('vestir',true); sonidoBien();
              pjw.appendChild(el('span',{clase:'prenda prenda-'+it.pos,texto:it.e,attrs:{'aria-hidden':'true'}}));
              animarPersonaje(pjw.querySelector('svg'),'rebota'); hablar('¡Sí! '+jeMay(it.n));
              puestas++;
              if(puestas>=req.length){ animoPersonaje(pjw.querySelector('svg'),'animando','celebra');
                setTimeout(function(){ hablar('¡'+nombreJugador()+' está '+listoLista()+'!'); },900);
                setTimeout(function(){ if(ctx.rondaOk()) desbloquear('vestir_win'); else ronda(); },2400); }
            } else {
              c.classList.remove('mal'); void c.offsetWidth; c.classList.add('mal'); sonidoMal(); registrarStat('vestir',false); ctx.fallo();
              hablar(jeMay(it.n)+' no es para este clima. ¡Busca otra cosa!');
            }
          });
          grid.appendChild(c);
        });
        app.appendChild(grid);
        setTimeout(function(){ hablar(frase+(cf.r>1?' Busca '+palabras[cf.r]+' cosas.':'')); },300);
        recordarSiInactivo(function(){ hablar(frase); });
      }
      ronda();
    }});

  /* ---------- BAÑO DE BURBUJAS: jabón → esponja → ducha → toalla ---------- */
  var SUCIOS=[{e:'🐶',n:'el perrito'},{e:'🐷',n:'el cerdito'},{e:'🐱',n:'el gatito'},{e:'🐮',n:'la vaquita'},{e:'🐻',n:'el osito'},{e:'🐵',n:'el monito'},
    {e:'🐰',n:'el conejito'},{e:'🐘',n:'el elefantito'},{e:'🦁',n:'el leoncito'},{e:'🐼',n:'el osito panda'},{e:'🐯',n:'el tigrecito'},{e:'🐸',n:'la ranita'}];
  var BANO_HERR={
    jabon:{n:'el jabón',dice:'Primero el jabón. Frótalo sobre el animalito para hacer espuma.',
      svg:'<svg viewBox="0 0 64 64"><rect x="8" y="22" width="48" height="30" rx="12" fill="#EC5F8C"/><rect x="12" y="25" width="40" height="9" rx="5" fill="#fff" opacity=".45"/><circle cx="46" cy="14" r="7" fill="#fff" stroke="#3F74AA" stroke-width="3"/><circle cx="30" cy="10" r="5" fill="#fff" stroke="#3F74AA" stroke-width="3"/></svg>'},
    esponja:{n:'la esponja',dice:'Ahora la esponja. Frota la espuma para quitar la suciedad.',
      svg:'<svg viewBox="0 0 64 64"><rect x="8" y="16" width="48" height="34" rx="12" fill="#F2B53A"/><rect x="8" y="40" width="48" height="10" rx="5" fill="#2E8B57"/><circle cx="22" cy="26" r="4" fill="#B97F0C"/><circle cx="38" cy="22" r="3" fill="#B97F0C"/><circle cx="46" cy="31" r="4" fill="#B97F0C"/><circle cx="28" cy="34" r="3" fill="#B97F0C"/></svg>'},
    ducha:{n:'la ducha',dice:'Ahora la ducha. Pasa el dedo para enjuagar la espuma.',
      svg:'<svg viewBox="0 0 64 64"><path d="M8 20c0-9 8-14 20-14h8c6 0 10 3 10 8v6H8z" fill="#3F74AA"/><rect x="10" y="22" width="44" height="8" rx="4" fill="#2A5A8C"/><circle cx="16" cy="40" r="3.5" fill="#2F9BE0"/><circle cx="28" cy="46" r="3.5" fill="#2F9BE0"/><circle cx="40" cy="40" r="3.5" fill="#2F9BE0"/><circle cx="52" cy="46" r="3.5" fill="#2F9BE0"/><circle cx="22" cy="56" r="3.5" fill="#2F9BE0"/><circle cx="46" cy="57" r="3.5" fill="#2F9BE0"/></svg>'},
    toalla:{n:'la toalla',dice:'Ahora la toalla. Frota para secar al animalito.',
      svg:'<svg viewBox="0 0 64 64"><rect x="8" y="12" width="48" height="40" rx="10" fill="#E5533D"/><rect x="8" y="24" width="48" height="6" fill="#fff" opacity=".85"/><rect x="8" y="36" width="48" height="6" fill="#fff" opacity=".85"/><path d="M14 52v6M24 52v6M34 52v6M44 52v6" stroke="#B73A28" stroke-width="3" stroke-linecap="round"/></svg>'}};
  var BANO_NIV=[
    {p:['jabon','ducha'],m:2,r:0},{p:['jabon','esponja','ducha'],m:2,r:0},{p:['jabon','esponja','ducha','toalla'],m:3,r:0},
    {p:['jabon','esponja','ducha','toalla'],m:3,r:1},{p:['jabon','esponja','ducha','toalla'],m:4,r:1},{p:['jabon','esponja','ducha','toalla'],m:4,r:2},
    {p:['jabon','esponja','ducha','toalla'],m:5,r:2},{p:['jabon','esponja','ducha','toalla'],m:5,r:3},{p:['jabon','esponja','ducha','toalla'],m:6,r:3},{p:['jabon','esponja','ducha','toalla'],m:6,r:4}];
  function bano(){ abrirJuego('bano'); }
  defJuego({id:'bano',titulo:'Baño de burbujas',ico:'🛁',escena:'bano',niveles:10,
    intro:'Baña al animalito: jabón, esponja, ducha y toalla. ¡Frota con el dedo!',
    rondas:function(n){ return [2,2,2,3,3,3,3,3,4,4][n-1]; },
    iniciar:function(ctx){
      var cf=BANO_NIV[ctx.nivel-1], animales=jeSortear(SUCIOS,SUCIOS.length), ai=0;
      function ronda(){
        ctx.limpiar();
        var a=animales[ai%animales.length]; ai++;
        var pasos=cf.p, ip=0, herr=null, terminado=false, prev=null, ultimo=0;
        var frase='¡'+jeMay(a.n)+' está sucio! Vamos a bañarlo.';
        var cab=jeCab(frase), txt=cab.querySelector('.prompt-t');
        var fila=el('div',{clase:'bano-pasos',attrs:{'aria-hidden':'true'}});
        pasos.forEach(function(p){ fila.appendChild(el('span',{clase:'bp',html:BANO_HERR[p].svg})); });
        app.appendChild(fila);
        var tina=el('div',{clase:'tina je-tina',attrs:{role:'img','aria-label':a.n+' en la bañera'}});
        tina.innerHTML='<span class="tina-animal" aria-hidden="true">'+a.e+'</span><span class="tina-agua" aria-hidden="true"></span>';
        app.appendChild(tina);
        var bandeja=el('div',{clase:'bano-herrs',attrs:{role:'group','aria-label':'Herramientas'}}), botones={};
        pasos.forEach(function(p){
          var b=el('button',{clase:'herr',attrs:{'aria-label':BANO_HERR[p].n},html:BANO_HERR[p].svg});
          b.addEventListener('click',function(){ sonidoTap();
            if(terminado) return;
            if(p===pasos[ip]){ elegir(p); hablar(BANO_HERR[p].dice); } else { ctx.fallo(); animarTap(b,'mal',450); hablar('Ahora usamos '+BANO_HERR[pasos[ip]].n); } });
          botones[p]=b; bandeja.appendChild(b); });
        app.appendChild(bandeja);
        // manchas repartidas sobre el animal (separadas entre sí)
        var W=tina.clientWidth, H=tina.clientHeight, an=tina.querySelector('.tina-animal'), S=Math.max(46,Math.min(64,Math.round(W/8)));
        var ar=an.getBoundingClientRect(), tr=tina.getBoundingClientRect(), cx=ar.left-tr.left+ar.width/2, cy=ar.top-tr.top+ar.height/2;
        var rx=Math.max(S,ar.width*0.42), ry=Math.max(S,ar.height*0.4), manchas=[], intentos=0;
        while(manchas.length<cf.m && intentos<400){ intentos++;
          var x=cx+(Math.random()*2-1)*rx, y=cy+(Math.random()*2-1)*ry;
          if((Math.pow((x-cx)/rx,2)+Math.pow((y-cy)/ry,2))>1) continue;
          if(manchas.some(function(m){ return Math.hypot(m.x-x,m.y-y)<S*(intentos<250?1.05:0.8); })) continue;
          manchas.push({x:x,y:y,dirt:1,foam:0,wet:0,reb:false}); }
        shuffle(manchas.slice()).slice(0,cf.r).forEach(function(m){ m.reb=true; });
        manchas.forEach(function(m){
          var sp=el('span',{clase:'bmx'+(m.reb?' reb':''),attrs:{'aria-hidden':'true'},html:'<i class="bmx-suc"></i><i class="bmx-esp"></i><i class="bmx-gota"></i>'});
          sp.style.width=sp.style.height=S+'px'; sp.style.left=(m.x-S/2)+'px'; sp.style.top=(m.y-S/2)+'px'; if(m.reb){ sp.style.width=sp.style.height=Math.round(S*1.2)+'px'; sp.style.left=(m.x-S*0.6)+'px'; sp.style.top=(m.y-S*0.6)+'px'; }
          m.el=sp; tina.appendChild(sp); });
        var cursor=el('div',{clase:'bano-cursor',attrs:{'aria-hidden':'true'}}); document.body.appendChild(cursor);
        var radio=S*0.8+16;
        function pintar(m){
          m.el.querySelector('.bmx-suc').style.opacity=Math.max(0,m.dirt); m.el.querySelector('.bmx-suc').style.transform='scale('+(0.55+0.45*Math.max(0,m.dirt))+')';
          var e=m.el.querySelector('.bmx-esp'); e.style.opacity=m.foam>0?Math.min(1,0.25+m.foam):0; e.style.transform='scale('+(0.35+0.85*Math.max(0,m.foam))+')';
          m.el.querySelector('.bmx-gota').style.opacity=Math.max(0,m.wet); }
        function paso(){ return pasos[ip]; }
        function elegir(p){ herr=p; Object.keys(botones).forEach(function(k){ botones[k].classList.toggle('sel',k===p); botones[k].setAttribute('aria-pressed',String(k===p)); }); cursor.innerHTML=BANO_HERR[p].svg; }
        function guiar(){
          if(terminado||ip>=pasos.length) return;
          var p=paso(); Object.keys(botones).forEach(function(k){ botones[k].classList.toggle('toca',k===p); botones[k].classList.toggle('hecho',pasos.indexOf(k)<ip); });
          Array.prototype.forEach.call(fila.children,function(c,i){ c.classList.toggle('hecho',i<ip); c.classList.toggle('actual',i===ip); });
          herr=null; Object.keys(botones).forEach(function(k){ botones[k].classList.remove('sel'); botones[k].setAttribute('aria-pressed','false'); });
          var t=jeMay(BANO_HERR[p].dice); txt.textContent=t; hablar(BANO_HERR[p].dice);
        }
        function completo(){
          var p=paso();
          if(p==='jabon') return manchas.every(function(m){return m.foam>=1;});
          if(p==='esponja') return manchas.every(function(m){return m.dirt<=0;});
          if(p==='ducha') return manchas.every(function(m){return m.foam<=0&&m.dirt<=0;});
          return manchas.every(function(m){return m.wet<=0;});
        }
        function avance(m,d){
          var p=paso(), rb=m.reb?2.4:1;
          if(p==='jabon') m.foam=Math.min(1,m.foam+d/90);
          else if(p==='esponja'){ if(m.foam>0.5) m.dirt=Math.max(0,m.dirt-d/(100*rb)); }
          else if(p==='ducha'){ m.foam=Math.max(0,m.foam-d/(m.reb?95:70)); if(pasos.indexOf('esponja')<0 && m.foam<0.6) m.dirt=Math.max(0,m.dirt-d/(110*rb)); if(pasos.indexOf('toalla')>=0 && m.foam<0.5) m.wet=1; }
          else if(p==='toalla') m.wet=Math.max(0,m.wet-d/80);
          pintar(m);
        }
        function sonar(){ var t=Date.now(); if(t-ultimo<130) return; ultimo=t; var p=paso();
          if(p==='jabon'){ tono(700+rnd(500),1300,0.12,'sine',0.05); } else if(p==='esponja') jeRuido(0.14,1800,0.8,0.05);
          else if(p==='ducha') jeRuido(0.2,4200,0.5,0.045); else jeRuido(0.16,700,0.6,0.07,'lowpass'); }
        function efecto(x,y){ if(reduce()) return; var p=paso(), c=el('span',{clase:p==='ducha'?'gota-agua':'burbuja-bano'}); c.style.left=x+'px'; c.style.top=y+'px'; document.body.appendChild(c); _setTimeout(function(){ c.remove(); },900); }
        function mover(e,tap){
          if(terminado) return;
          if(!herr){ elegir(paso()); hablar(BANO_HERR[paso()].n.charAt(0).toUpperCase()+BANO_HERR[paso()].n.slice(1)); }
          var tr2=tina.getBoundingClientRect(), x=e.clientX-tr2.left, y=e.clientY-tr2.top;
          cursor.style.left=e.clientX+'px'; cursor.style.top=e.clientY+'px';
          var d=tap?30:(prev?Math.min(40,Math.hypot(e.clientX-prev.x,e.clientY-prev.y)):0); prev={x:e.clientX,y:e.clientY};
          if(d<1) return; sonar(); if(!tap||true) efecto(e.clientX,e.clientY);
          manchas.forEach(function(m){ if(Math.hypot(m.x-x,m.y-y)<=radio*(m.reb?1.2:1)) avance(m,d); });
          if(completo()) siguiente();
        }
        function siguiente(){
          sonidoBien(); ip++; hudProgreso(ctx.hechas+ip/pasos.length,ctx.rondas,true);
          if(ip>=pasos.length){ terminado=true; cursor.classList.remove('on'); tina.classList.add('limpio');
            var r=tina.getBoundingClientRect(); _ultimoToque={x:r.left+r.width/2,y:r.top+r.height/3};
            registrarStat('bano',true); chispas(r.left+r.width/2,r.top+r.height/3); hablar('¡Qué limpio quedó '+a.n+'!');
            manchas.forEach(function(m){ m.el.classList.add('fin'); });
            setTimeout(function(){ cursor.remove(); if(ctx.rondaOk()) desbloquear('bano_win'); else ronda(); },2200);
          } else { setTimeout(guiar,700); }
        }
        tina.style.touchAction='none';   // frotar con el dedo no debe desplazar la página
        tina.addEventListener('pointerdown',function(e){ if(terminado) return; tina.dataset.d='1'; prev=null; cursor.classList.add('on'); try{ tina.setPointerCapture(e.pointerId); }catch(_){ registrarError('64-juegos-nuevos:siguiente',_); } mover(e,true); });
        tina.addEventListener('pointermove',function(e){ if(tina.dataset.d!=='1') return; e.preventDefault(); mover(e,false); });
        ['pointerup','pointercancel'].forEach(function(ev){ tina.addEventListener(ev,function(){ tina.dataset.d=''; prev=null; cursor.classList.remove('on'); }); });
        manchas.forEach(pintar);
        setTimeout(function(){ hablar(frase); setTimeout(guiar,1700); },300);
        recordarSiInactivo(function(){ if(!terminado) hablar('Frota con el dedo sobre el animalito'); },14000);
        var limp=setInterval(function(){ if(!document.body.contains(tina)){ cursor.remove(); clearInterval(limp); } },800);
      }
      ronda();
    }});

  /* Stickers y etiquetas de los juegos nuevos (se agregan aquí para mantener el módulo autocontenido). */
  STICKERS.escondidas_win={emoji:'🌳',nombre:'Encontraste a los escondidos'};
  STICKERS.alimenta_win={emoji:'🥕',nombre:'Cuidaste a los animales'};
  STICKERS.vestir_win={emoji:'🧣',nombre:'Te vestiste para el clima'};
  STICKERS.bano_win={emoji:'🛁',nombre:'Bañaste a los animalitos'};
  CATLABEL.escondidas='Escondidas'; CATLABEL.alimenta='Alimenta al animal'; CATLABEL.vestir='A vestirse (clima)'; CATLABEL.bano='Baño de burbujas';
