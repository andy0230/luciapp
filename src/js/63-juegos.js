  /* =====================================================================
     JUEGOS DEL GRUPO F, por niveles (marco común: defJuego + iniciar(ctx)).
     La dificultad de cada nivel es FIJA y creciente (tabla CFG_F); lo que se
     sortea cada vez que se inicia un nivel es el CONTENIDO (animales, objetos,
     formas, patrones, historias, situaciones…) dentro de lo permitido por ese
     nivel, sin repetir el mismo objetivo en rondas seguidas.
     ===================================================================== */

  /*CFGF-INICIO*/
  var CFG_F={
    contar:[
      {min:1,max:3,ops:2,num:1,mezcla:0,r:3},{min:1,max:3,ops:3,num:1,mezcla:0,r:3},{min:2,max:4,ops:3,num:1,mezcla:0,r:4},
      {min:1,max:5,ops:3,num:1,mezcla:0,r:4},{min:3,max:6,ops:3,num:1,mezcla:0,r:4},{min:3,max:7,ops:3,num:0,mezcla:0,r:5},
      {min:4,max:8,ops:4,num:0,mezcla:0,r:5},{min:5,max:9,ops:4,num:0,mezcla:0,r:5},{min:6,max:10,ops:4,num:0,mezcla:0,r:5},
      {min:3,max:7,ops:4,num:0,mezcla:1,r:5}
    ],
    sonidos:[
      {ops:3,pool:'A',cerca:0,r:3},{ops:3,pool:'B',cerca:0,r:3},{ops:4,pool:'A',cerca:0,r:4},{ops:4,pool:'B',cerca:0,r:4},
      {ops:4,pool:'C',cerca:0,r:4},{ops:5,pool:'B',cerca:0,r:5},{ops:5,pool:'C',cerca:0,r:5},{ops:6,pool:'C',cerca:0,r:5},
      {ops:6,pool:'D',cerca:0,r:5},{ops:6,pool:'D',cerca:1,r:5}
    ],
    patrones:[
      {p:'AB',len:4,hueco:0,ops:2,banco:'frutas',r:3},{p:'AB',len:5,hueco:0,ops:2,banco:'colores',r:3},
      {p:'AAB',len:5,hueco:0,ops:3,banco:'animales',r:4},{p:'ABB',len:5,hueco:0,ops:3,banco:'formas',r:4},
      {p:'ABC',len:5,hueco:0,ops:3,banco:'cosas',r:4},{p:'AABB',len:6,hueco:0,ops:3,banco:'frutas',r:4},
      {p:'ABCD',len:6,hueco:0,ops:4,banco:'animales',r:5},{p:'AABC',len:7,hueco:0,ops:4,banco:'colores',r:5},
      {p:'ABCD',len:8,hueco:2,ops:4,banco:'formas',r:5},{p:'AABBCC',len:9,hueco:3,ops:4,banco:'cosas',r:5}
    ],
    historia:[
      {pasos:2,guia:1,extra:0,s:0,r:3},{pasos:2,guia:1,extra:0,s:1,r:3},{pasos:3,guia:1,extra:0,s:0,r:3},{pasos:3,guia:0,extra:0,s:1,r:3},
      {pasos:4,guia:1,extra:0,s:0,r:3},{pasos:4,guia:0,extra:0,s:1,r:3},{pasos:4,guia:0,extra:1,s:0,r:3},{pasos:4,guia:0,extra:1,s:1,r:3},
      {pasos:4,guia:0,extra:2,s:0,r:3},{pasos:4,guia:0,extra:2,s:1,r:3}
    ],
    clasifica:[
      {g:['fruta','animal'],n:1,r:3},{g:['vehiculo','animal'],n:2,r:3},{g:['comida','juguete'],n:3,r:3},
      {g:['fruta','animal','vehiculo'],n:1,r:3},{g:['fruta','animal','vehiculo'],n:2,r:3},{g:['comida','ropa','juguete'],n:2,r:2},
      {g:['animal','ropa','instrumento'],n:3,r:2},{g:['vehiculo','comida','juguete'],n:3,r:2},{g:['fruta','verdura','juguete'],n:3,r:2},
      {g:['fruta','verdura','animal'],n:4,r:2}
    ],
    igualdif:[
      {modo:'sino',cant:3,banco:'mix',r:3},{modo:'sino',cant:3,banco:'colores',r:3},{modo:'sino',cant:4,banco:'mix',r:4},
      {modo:'sino',cant:4,banco:'frutas',r:4},{modo:'sino',cant:5,banco:'animales',r:4},{modo:'toca',cant:4,banco:'cosas',r:4},
      {modo:'toca',cant:5,banco:'frutas',r:4},{modo:'toca',cant:6,banco:'animales',r:5},{modo:'toca',cant:6,banco:'parecidos',r:5},
      {modo:'toca',cant:6,banco:'caras',r:5}
    ],
    instrucciones:[
      {pasos:1,ops:3,uni:'animales',frase:0,r:3},{pasos:1,ops:4,uni:'animfrutas',frase:0,r:3},{pasos:1,ops:6,uni:'todo',frase:0,r:4},
      {pasos:2,ops:4,uni:'animfrutas',frase:0,r:4},{pasos:2,ops:6,uni:'todo',frase:0,r:4},{pasos:2,ops:6,uni:'todo',frase:1,r:4},
      {pasos:3,ops:6,uni:'todo',frase:0,r:4},{pasos:3,ops:8,uni:'todo',frase:0,r:5},{pasos:3,ops:8,uni:'raro',frase:1,r:5},
      {pasos:3,ops:9,uni:'raro',frase:0,r:5}
    ],
    situaciones:[
      {emos:['feliz','triste'],ops:2,r:3},{emos:['feliz','triste','enojado'],ops:3,r:3},
      {emos:['feliz','triste','enojado','asustado'],ops:3,r:4},{emos:['feliz','triste','enojado','asustado','con sueño'],ops:4,r:4},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo'],ops:4,r:4},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo','sorprendido'],ops:4,r:5},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo','sorprendido'],ops:5,r:5},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo','sorprendido','emocionado','tranquilo'],ops:5,r:5},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo','sorprendido','emocionado','tranquilo','con vergüenza','preocupado'],ops:6,r:5},
      {emos:['feliz','triste','enojado','asustado','con sueño','con amor','riendo','sorprendido','emocionado','tranquilo','con vergüenza','preocupado','orgulloso'],ops:6,r:5}
    ],
    rompecabezas:[
      {f:1,c:2,g:55,uni:'frutas',r:3},{f:2,c:2,g:50,uni:'frutas',r:3},{f:2,c:3,g:45,uni:'animales',r:2},{f:3,c:2,g:40,uni:'animales',r:2},
      {f:3,c:3,g:40,uni:'todo',r:2},{f:3,c:3,g:20,uni:'todo',r:2},{f:3,c:4,g:25,uni:'todo',r:1},{f:4,c:3,g:15,uni:'todo',r:1},
      {f:4,c:4,g:20,uni:'todo',r:1},{f:4,c:4,g:0,uni:'todo',r:1}
    ],
    encaja:[
      {n:2,set:'basicas',pista:1,mono:0,r:3},{n:3,set:'basicas',pista:1,mono:0,r:3},{n:3,set:'todas',pista:1,mono:0,r:3},
      {n:4,set:'basicas',pista:1,mono:0,r:3},{n:4,set:'todas',pista:0,mono:0,r:3},{n:5,set:'basicas',pista:0,mono:0,r:2},
      {n:5,set:'todas',pista:0,mono:0,r:2},{n:6,set:'todas',pista:0,mono:0,r:2},{n:6,set:'todas',pista:0,mono:1,r:2},
      {n:6,set:'parecidas',pista:0,mono:1,r:2}
    ]
  };
  /*CFGF-FIN*/

  /* ---------- ayudantes comunes ---------- */
  var ESCENAS_F=['jardin','granja','cielo'];
  function fEscena(ctx,i,lista){ lista=lista||ESCENAS_F; ctx.escena(lista[i%lista.length]); }
  function fSig(ctx,fn,ms){ setTimeout(function(){ if(ctxActual===ctx&&ctx.vivo) fn(); },ms==null?1300:ms); }
  function fMal(c){ c.classList.remove('mal'); void c.offsetWidth; c.classList.add('mal'); sonidoMal(); setTimeout(function(){ c.classList.remove('mal'); },550); }
  /* baraja que no repite hasta agotar la lista (y no empieza con el último usado) */
  function fCiclo(lista){ var cola=[], ult=null; return function(){ if(!cola.length){ cola=shuffle(lista.slice()); if(cola.length>1&&cola[cola.length-1]===ult){ cola.unshift(cola.pop()); } } ult=cola.pop(); return ult; }; }
  function fCab(ctx,frase,decir){
    var cab=el('div',{clase:'juego-cab f-cab'}); cab.appendChild(botonEscuchar(frase,typeof decir==='function'?decir:function(){ hablar(decir||frase); })); app.appendChild(cab);
    function di(){ if(ctxActual!==ctx) return; if(typeof decir==='function') decir(); else hablar(decir||frase); }
    setTimeout(di,300); recordarSiInactivo(di,13000); return cab;
  }
  function fCuadricula(n){ return 'opciones'+(n>=5?' f-g3':''); }
  function fTarjeta(emoji,label,extra){ var c=nuevaCard(); c.classList.add('f-op'); c.setAttribute('aria-label',label); c.innerHTML='<div class="opt-big">'+emoji+'</div>'+(extra||''); return c; }

  /* ---------- CONTAR ---------- */
  var COSAS_CONTAR=[{e:'🍎',p:'manzanas',f:1},{e:'🐶',p:'perros'},{e:'⭐',p:'estrellas',f:1},{e:'🍓',p:'fresas',f:1},{e:'🐟',p:'peces'},{e:'🎈',p:'globos'},
    {e:'🦋',p:'mariposas',f:1},{e:'🌸',p:'flores',f:1},{e:'🚗',p:'carros'},{e:'🐥',p:'pollitos'},{e:'🍌',p:'bananos'},{e:'🐞',p:'mariquitas',f:1},
    {e:'🧸',p:'ositos'},{e:'🍪',p:'galletas',f:1}];
  function contar(){ abrirJuego('contar'); }
  defJuego({id:'contar',titulo:'Contar',ico:'🍎',escena:'cocina',
    intro:'Toca cada cosa para contarla. Después toca el número que dice cuántas hay.',
    niveles:CFG_F.contar.length, rondas:function(n){ return CFG_F.contar[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.contar[ctx.nivel-1], sigCosa=fCiclo(COSAS_CONTAR), sigN=fCiclo((function(){ var l=[]; for(var v=cfg.min;v<=cfg.max;v++) l.push(v); return l; })()), bloqueado=false, vuelta=0;
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        bloqueado=false; ctx.limpiar(); fEscena(ctx,vuelta++,['cocina','jardin','granja']);
        var n=sigN(), cosa=sigCosa(), otra=null, nOtra=0;
        if(cfg.mezcla){ do{ otra=sigCosa(); }while(otra===cosa); nOtra=2+rnd(3); }
        var det=cosa.f?'las ':'los ', preg=cfg.mezcla?((cosa.f?'¿Cuántas ':'¿Cuántos ')+cosa.p+' hay?'):'¿Cuántos hay?';
        fCab(ctx,cfg.mezcla?preg:'Toca cada uno y cuenta',preg+(cfg.mezcla?' Toca solo '+det+cosa.p+' y cuéntalas.':' Toca cada uno y cuenta.'));
        var contados=0, caja=el('div',{clase:'conteo',attrs:{role:'group','aria-label':'Cosas para contar'}}), cosas=[], lista=[];
        for(var k=0;k<n;k++) lista.push(true); for(k=0;k<nOtra;k++) lista.push(false); if(cfg.mezcla) shuffle(lista);
        lista.forEach(function(es){
          var b=el('button',{clase:'cosa'+(es?'':' otra'),texto:es?cosa.e:otra.e,attrs:{'aria-label':es?'para contar':'otro objeto'}}); b._es=es;
          b.addEventListener('click',function(){
            animarTap(b,'rebota',400); sonidoTap();
            if(!es){ hablar('Esa no. Cuenta solo '+det+cosa.p); return; }
            if(b.classList.contains('contado')||bloqueado) return;
            contados++; b.classList.add('contado'); if(cfg.num) b.appendChild(el('b',{clase:'nro',texto:String(contados)})); hablar(palabras[contados]);
          });
          if(es) cosas.push(b); caja.appendChild(b);
        });
        app.appendChild(caja);
        var set=[n], cand=shuffle([n-1,n+1,n-2,n+2,n+3,n-3]);
        for(var c=0;c<cand.length&&set.length<cfg.ops;c++){ var v=cand[c]; if(v>=1&&v<=10&&set.indexOf(v)<0) set.push(v); }
        shuffle(set);
        var grid=el('div',{clase:fCuadricula(set.length)}), botones=[];
        set.forEach(function(v){
          var b=nuevaCard(); b.classList.add('f-num'); b.setAttribute('aria-label',String(v)); b.innerHTML='<div class="opt-letter">'+v+'</div>'; botones.push({b:b,v:v});
          b.addEventListener('click',function(e){
            if(bloqueado&&!b.classList.contains('pista')) return;
            if(v===n){
              bloqueado=true; b.classList.remove('pista'); b.classList.add('bien'); sonidoBien(); fx(b,'¡Sí! Hay '+palabras[n],e);
              if(!b.dataset.ayuda) registrarStat('contar',true); desbloquear('contar_win');
              if(!ctx.rondaOk()) fSig(ctx,ronda);
            }else{
              bloqueado=true; fMal(b); ctx.fallo(); registrarStat('contar',false); hablar('Casi. Contemos juntos');
              cosas.forEach(function(s){ s.classList.remove('contado'); var x=s.querySelector('.nro'); if(x) x.remove(); });
              fSig(ctx,function(){ contarJuntos(function(){
                hablar('¡Hay '+palabras[n]+'! Toca el '+palabras[n]);
                botones.forEach(function(x){ if(x.v===n){ x.b.dataset.ayuda='1'; x.b.classList.add('pista'); } else x.b.style.opacity='.4'; });
              }); },700);
            }
          });
          grid.appendChild(b);
        });
        app.appendChild(grid);
        function contarJuntos(cb){ var i=0; (function paso(){ if(ctxActual!==ctx) return; if(i>=cosas.length){ cb(); return; }
          var s=cosas[i]; s.classList.add('contado'); animarTap(s,'rebota',400); s.appendChild(el('b',{clase:'nro',texto:String(i+1)})); hablar(palabras[i+1]); i++; setTimeout(paso,850); })(); }
      }
    }});

  /* ---------- BUSCA EL ANIMAL (sonidos) ---------- */
  var POOLS_SON={
    A:['perro','gato','vaca','cerdo','pato'],
    B:['perro','gato','vaca','cerdo','pato','gallina','oveja','caballo','rana'],
    C:['perro','gato','vaca','cerdo','pato','gallina','oveja','caballo','rana','león','tigre','elefante','mono','pájaro','abeja']
  };
  var GRUPOS_SON=[['perro','gato','vaca','cerdo','caballo','gallina','oveja','pato','conejo'],['rana','elefante','león','mono','oso','tigre','tortuga','pez','mariposa','abeja','pájaro']];
  function sonidoDeAnimal(a){ if(typeof reproducirSonidoAnimal==='function') reproducirSonidoAnimal(a); else hablar(a.say||a.name); }
  function sonidos(){ abrirJuego('sonidos'); }
  defJuego({id:'sonidos',titulo:'Busca el animal',ico:'🐾',escena:'granja',
    intro:'Escucha el animal y toca su dibujo.',
    niveles:CFG_F.sonidos.length, rondas:function(n){ return CFG_F.sonidos[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.sonidos[ctx.nivel-1], nombres=POOLS_SON[cfg.pool]||animales.map(function(a){return a.name;});
      var pool=animales.filter(function(a){ return nombres.indexOf(a.name)>=0; }), sig=fCiclo(pool), vuelta=0, bloqueado=false;
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        bloqueado=false; ctx.limpiar(); fEscena(ctx,vuelta++,['granja','jardin','cielo']);
        var obj=sig(), base=pool;
        if(cfg.cerca){ var g=GRUPOS_SON.filter(function(l){ return l.indexOf(obj.name)>=0; })[0]; if(g) base=animales.filter(function(a){ return g.indexOf(a.name)>=0; }); }
        var set=[obj].concat(shuffle(base.filter(function(a){ return a!==obj; })).slice(0,cfg.ops-1)); shuffle(set);
        var oir=function(){ sonidoDeAnimal(obj); };
        var cab=fCab(ctx,'Escucha y toca el animal',oir);
        var grid=el('div',{clase:fCuadricula(set.length)});
        set.forEach(function(a){
          var b=fTarjeta(a.e,a.name);
          b.addEventListener('click',function(e){
            if(bloqueado) return;
            if(a===obj){ bloqueado=true; b.classList.add('bien'); sonidoBien(); fx(b,'¡Sí! Es '+art(a.name),e); registrarStat('sonidos',true); desbloquear('sonidos_10'); if(!ctx.rondaOk()) fSig(ctx,ronda,1500); }
            else{ fMal(b); ctx.fallo(); b.style.opacity='.4'; b.style.pointerEvents='none'; registrarStat('sonidos',false); hablar('¡Casi! Escucha otra vez'); fSig(ctx,oir,1200); }
          });
          grid.appendChild(b);
        });
        app.appendChild(grid);
      }
    }});

  /* ---------- ¿QUÉ SIGUE? (patrones) ---------- */
  var BANCOS_PAT={frutas:['🍎','🍌','🍓','🍇','🍊','🍉','🍍'],animales:['🐶','🐱','🐸','🐥','🐰','🐷','🐻'],colores:['🔴','🔵','🟡','🟢','🟣','🟠'],
    formas:['⭐','🌙','☀️','❤️','💎','🔷','🌈'],cosas:['🚗','⚽','🎈','🧸','🍦','🎁','🚀']};
  function patrones(){ abrirJuego('patrones'); }
  defJuego({id:'patrones',titulo:'¿Qué sigue?',ico:'🔮',escena:'cielo',
    intro:'Mira la fila y descubre qué dibujo sigue. Toca el que falta.',
    niveles:CFG_F.patrones.length, rondas:function(n){ return CFG_F.patrones[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.patrones[ctx.nivel-1], bloqueado=false, vuelta=0, ultimo='';
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        bloqueado=false; ctx.limpiar(); fEscena(ctx,vuelta++,['cielo','jardin','granja']);
        var letras=[]; cfg.p.split('').forEach(function(c){ if(letras.indexOf(c)<0) letras.push(c); });
        var banco=BANCOS_PAT[cfg.banco], sim, seq, idx, resp, intentos=0;
        do{ sim=shuffle(banco.slice()); var m={}; letras.forEach(function(l,i){ m[l]=sim[i]; });
          seq=[]; for(var i=0;i<cfg.len;i++) seq.push(m[cfg.p.charAt(i%cfg.p.length)]); idx=cfg.len-1-cfg.hueco; resp=seq[idx]; }
        while(seq.join('')===ultimo && ++intentos<6);
        ultimo=seq.join('');
        var otros=letras.map(function(l,i){ return sim[i]; }).filter(function(s){ return s!==resp; });
        var extra=sim.slice(letras.length); var ops=[resp].concat(shuffle(otros).concat(extra).slice(0,cfg.ops-1)); shuffle(ops);
        fCab(ctx,'¿Qué sigue?',cfg.hueco?'¿Qué dibujo falta en la fila?':'¿Qué dibujo sigue en la fila?');
        var fila=el('div',{clase:'f-fila',attrs:{role:'img','aria-label':'Fila de dibujos con uno que falta'}}), hueco=null;
        seq.forEach(function(s,i){ var ch=el('span',{clase:'f-chip'+(i===idx?' hueco':''),texto:i===idx?'?':s,attrs:{'aria-hidden':'true'}}); if(i===idx) hueco=ch; fila.appendChild(ch); });
        app.appendChild(fila);
        var grid=el('div',{clase:fCuadricula(ops.length)});
        ops.forEach(function(o){
          var c=fTarjeta(o,o);
          c.addEventListener('click',function(e){
            if(bloqueado) return;
            if(o===resp){ bloqueado=true; c.classList.add('bien'); sonidoBien(); fx(c,'¡Sí! Lo encontraste',e); hueco.textContent=o; hueco.classList.remove('hueco'); hueco.classList.add('lleno'); animarTap(hueco,'rebota',400);
              registrarStat('patrones',true); desbloquear('patrones_win'); if(!ctx.rondaOk()) fSig(ctx,ronda,1500); }
            else{ fMal(c); ctx.fallo(); registrarStat('patrones',false); hablar('Mira otra vez, con calma'); }
          });
          grid.appendChild(c);
        });
        app.appendChild(grid);
      }
    }});

  /* ---------- ORDENA LA HISTORIA ---------- */
  var SECUENCIAS_F={
    2:[{pasos:['🌱','🌸'],n:['una semillita','una flor']},{pasos:['🥚','🐣'],n:['un huevo','un pollito']},{pasos:['🐛','🦋'],n:['una oruga','una mariposa']},
      {pasos:['☔','🌈'],n:['la lluvia','el arcoíris']},{pasos:['🍞','🥪'],n:['el pan','un sándwich']},{pasos:['🌰','🌳'],n:['una semilla','un árbol']},
      {pasos:['🌞','🌻'],n:['sale el sol','se abre el girasol']},{pasos:['🧊','💧'],n:['un hielo','agua']}],
    3:[{pasos:['🌱','🌿','🌸'],n:['una semillita','una plantita','una flor']},{pasos:['🥚','🐣','🐥'],n:['un huevo','el pollito sale','un pollito']},
      {pasos:['🛏️','🪥','🎒'],n:['despertarse','cepillarse los dientes','ir al colegio']},{pasos:['🌧️','🌱','🌻'],n:['llueve','crece una plantita','sale un girasol']},
      {pasos:['🐑','✂️','🧶'],n:['la oveja','se corta la lana','una bola de lana']},{pasos:['🌾','🍞','🥪'],n:['el trigo','el pan','un sándwich']},
      {pasos:['🌅','☀️','🌙'],n:['amanece','es de día','llega la noche']},{pasos:['🛁','👕','🛏️'],n:['el baño','la pijama','a dormir']}],
    4:[{pasos:['🥚','🐣','🐥','🐔'],n:['un huevo','sale el pollito','un pollito','una gallina']},{pasos:['🌱','🌿','🌳','🍎'],n:['una semilla','una plantita','un árbol','una manzana']},
      {pasos:['☁️','🌧️','🌱','🌻'],n:['una nube','la lluvia','una plantita','un girasol']},{pasos:['🛏️','🪥','🥣','🎒'],n:['despertarse','cepillarse los dientes','desayunar','ir al colegio']},
      {pasos:['🧺','🧼','☀️','👕'],n:['la ropa sucia','se lava','se seca al sol','la ropa limpia']},{pasos:['🥚','🍳','🍽️','😋'],n:['un huevo','se cocina','al plato','¡qué rico!']}]
  };
  function historia(){ abrirJuego('historia'); }
  defJuego({id:'historia',titulo:'Ordena la historia',ico:'📖',escena:'jardin',
    intro:'Mira las imágenes y tócalas en el orden en que pasa la historia.',
    niveles:CFG_F.historia.length, rondas:function(n){ return CFG_F.historia[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.historia[ctx.nivel-1], todas=SECUENCIAS_F[cfg.pasos], mitad=Math.ceil(todas.length/2);
      var sig=fCiclo(cfg.s?todas.slice(mitad):todas.slice(0,mitad)), vuelta=0;
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        ctx.limpiar(); fEscena(ctx,vuelta++,['jardin','cielo','granja']);
        var seq=sig(), orden=seq.pasos.slice(), pos=0;
        var usadas={}; orden.forEach(function(e){ usadas[e]=1; });
        var ajenos=[]; [2,3,4].forEach(function(k){ SECUENCIAS_F[k].forEach(function(s){ s.pasos.forEach(function(e){ if(!usadas[e]&&ajenos.indexOf(e)<0) ajenos.push(e); }); }); });
        var extras=shuffle(ajenos).slice(0,cfg.extra);
        var piezas=shuffle(orden.map(function(e,i){ return {e:e,i:i,n:seq.n[i]}; }).concat(extras.map(function(e){ return {e:e,i:-1,n:'otra imagen'}; })));
        fCab(ctx,'¿Qué pasa primero?','¿Qué pasa primero? Toca las imágenes en orden.');
        var linea=el('div',{clase:'f-linea',attrs:{role:'group','aria-label':'Orden de la historia'}}), slots=[];
        orden.forEach(function(e,s){
          if(s>0) linea.appendChild(el('span',{clase:'f-flecha',texto:'➜',attrs:{'aria-hidden':'true'}}));
          var cs=el('div',{clase:'f-slot'+(s===0?' activo':''),texto:cfg.guia?String(s+1):'',attrs:{'aria-label':'Lugar '+(s+1)}}); slots.push(cs); linea.appendChild(cs);
        });
        app.appendChild(linea);
        var grid=el('div',{clase:fCuadricula(piezas.length)});
        piezas.forEach(function(m){
          var c=fTarjeta(m.e,m.n);
          c.addEventListener('click',function(){
            if(c.dataset.usado) return;
            if(m.i===pos){
              c.dataset.usado='1'; c.style.opacity='.25'; c.style.pointerEvents='none';
              var sl=slots[pos]; sl.classList.remove('activo'); sl.classList.add('lleno'); sl.textContent=m.e; animarTap(sl,'rebota',400); sonidoBien();
              hablar((pos===0?'Primero, ':(pos===orden.length-1?'Y al final, ':'Después, '))+seq.n[pos]);
              pos++; if(slots[pos]) slots[pos].classList.add('activo');
              if(pos>=orden.length){
                registrarStat('historia',true); desbloquear('historia_win');
                setTimeout(function(){ if(ctxActual===ctx){ hablar('¡Muy bien! '+seq.n.map(function(x,i){ return (i===0?'Primero ':(i===seq.n.length-1?'y al final ':'después '))+x; }).join(', ')); } },700);
                if(!ctx.rondaOk()) fSig(ctx,ronda,4200);
              }
            }else{
              fMal(c); ctx.fallo(); registrarStat('historia',false);
              hablar(m.i<0?'Esa imagen no va en esta historia':(pos===0?'Mmm, ¿qué pasa primero?':'¿Y qué pasa después?'));
            }
          });
          grid.appendChild(c);
        });
        app.appendChild(grid);
      }
    }});

  /* ---------- ARRASTRAR O TOCAR (para niños de 3 años: las dos formas sirven) ----------
     Cada pieza se puede arrastrar hasta su destino, o tocar la pieza y luego tocar el destino.
     Si el destino no es el correcto, la pieza vuelve suavemente a su lugar: no hay castigo. */
  function crearArrastre(cfg){
    var sel=null;
    function objetivos(){ return cfg.objetivos(); }
    function marcar(on){ objetivos().forEach(function(t){ t.classList.toggle('objetivo-tap',on); }); }
    function deseleccionar(){ if(sel) sel.classList.remove('sel'); sel=null; marcar(false); }
    function volver(p){ p.classList.add('volver'); p.style.transform=''; setTimeout(function(){p.classList.remove('volver');},400); }
    function intentar(p,t){ var ok=cfg.soltar(p,t); if(!ok) volver(p); }
    function objetivoEn(x,y){ var ts=objetivos(); for(var i=0;i<ts.length;i++){ var r=ts[i].getBoundingClientRect(); if(x>=r.left-10&&x<=r.right+10&&y>=r.top-10&&y<=r.bottom+10) return ts[i]; } return null; }
    function pieza(p){
      var ini=null, movido=false;
      p.style.touchAction='none';   // táctil: el dedo arrastra la pieza (sin esto el iPad desplaza la página y cancela el arrastre)
      p.addEventListener('pointerdown',function(e){ if(p.dataset.fijo) return; ini={x:e.clientX,y:e.clientY}; movido=false; try{p.setPointerCapture(e.pointerId);}catch(_){ registrarError('63-juegos:pieza',_); } });
      p.addEventListener('pointermove',function(e){ if(!ini) return; var dx=e.clientX-ini.x, dy=e.clientY-ini.y;
        if(!movido && Math.sqrt(dx*dx+dy*dy)>12){ movido=true; deseleccionar(); p.classList.add('arrastrando'); if(cfg.alTomar) cfg.alTomar(p); }
        if(movido){ e.preventDefault(); p.style.transform='translate('+dx+'px,'+dy+'px) scale(1.08)';
          var t=objetivoEn(e.clientX,e.clientY); objetivos().forEach(function(o){o.classList.toggle('objetivo-tap',o===t);}); }
      });
      p.addEventListener('pointerup',function(e){ if(!ini) return; ini=null; p.classList.remove('arrastrando');
        if(movido){ marcar(false); var t=objetivoEn(e.clientX,e.clientY); if(t) intentar(p,t); else volver(p); }
        else { if(sel===p){ deseleccionar(); } else { deseleccionar(); sel=p; p.classList.add('sel'); marcar(true); sonidoTap(); if(cfg.alTomar) cfg.alTomar(p); } }
      });
      p.addEventListener('pointercancel',function(){ ini=null; p.classList.remove('arrastrando'); marcar(false); volver(p); });
    }
    function objetivo(t){ t.addEventListener('click',function(){ if(!sel){ if(cfg.sinPieza) cfg.sinPieza(); return; } var p=sel; deseleccionar(); intentar(p,t); }); }
    return {pieza:pieza, objetivo:objetivo, deseleccionar:deseleccionar};
  }


  /* ---------- ¿DÓNDE VA? (clasificar: arrastrar o tocar) ---------- */
  var JUGUETES=[{e:'🧸',name:'oso de peluche'},{e:'⚽',name:'pelota'},{e:'🪁',name:'cometa'},{e:'🎲',name:'dados'},{e:'🚂',name:'trencito'}];
  var GRUPOS_CLAS={
    fruta:{ico:'🍓',nombre:'Frutas',items:frutas.filter(function(o){ return o.e!=='🍅'; })},
    animal:{ico:'🐶',nombre:'Animales',items:animales},
    vehiculo:{ico:'🚗',nombre:'Vehículos',items:transporte},
    comida:{ico:'🍞',nombre:'Comida',items:comida},
    juguete:{ico:'🧸',nombre:'Juguetes',items:JUGUETES},
    ropa:{ico:'👕',nombre:'Ropa',items:[{e:'👕',name:'camiseta'},{e:'🧦',name:'calcetín'},{e:'🧢',name:'gorra'},{e:'🧥',name:'abrigo'},{e:'👗',name:'vestido'},{e:'👟',name:'zapato'}]},
    instrumento:{ico:'🎸',nombre:'Instrumentos',items:[{e:'🥁',name:'tambor'},{e:'🎸',name:'guitarra'},{e:'🎹',name:'piano'},{e:'🎺',name:'trompeta'},{e:'🎻',name:'violín'}]},
    verdura:{ico:'🥕',nombre:'Verduras',items:[{e:'🥕',name:'zanahoria'},{e:'🌽',name:'maíz'},{e:'🥦',name:'brócoli'},{e:'🥔',name:'papa'},{e:'🍆',name:'berenjena'},{e:'🥒',name:'pepino'}]}
  };
  var CLAS_COLOR=['#2F6FD6','#C8412F','#1F7A47'];
  function clasifica(){ abrirJuego('clasifica'); }
  defJuego({id:'clasifica',titulo:'¿Dónde va?',ico:'🧺',escena:'granja',
    intro:'Lleva cada cosa a su canasta. Arrástrala, o tócala y toca la canasta.',
    niveles:CFG_F.clasifica.length, rondas:function(n){ return CFG_F.clasifica[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.clasifica[ctx.nivel-1], vuelta=0, cola={};
      cfg.g.forEach(function(k){ cola[k]=fCiclo(GRUPOS_CLAS[k].items); });
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        ctx.limpiar(); fEscena(ctx,vuelta++,['granja','jardin','cielo']);
        fCab(ctx,'Lleva cada cosa a su canasta','¿Dónde va cada cosa? Arrástrala o tócala, y toca su canasta.');
        var grupos=shuffle(cfg.g.slice()), items=[], colocados=0, cestasEl=[];
        grupos.forEach(function(k){ var vistos={}; for(var i=0;i<cfg.n;i++){ var o,t=0; do{ o=cola[k](); }while(vistos[o.e]&&++t<8); vistos[o.e]=1; items.push({e:o.e,name:o.name,grupo:k}); } });
        shuffle(items);
        var arr=crearArrastre({
          objetivos:function(){ return cestasEl; },
          alTomar:function(p){ hablar(art(p._it.name||'')); },
          sinPieza:function(){ hablar('Primero toca una cosa'); },
          soltar:function(p,t){
            var it=p._it;
            if(t.dataset.g===it.grupo){
              p.dataset.fijo='1'; p.style.transform=''; p.style.visibility='hidden';
              t.querySelector('.dentro').appendChild(el('span',{texto:it.e}));
              animarTap(t,'rebota',400); sonidoBien(); hablar('¡Sí! Va con '+GRUPOS_CLAS[it.grupo].nombre.toLowerCase()); registrarStat('clasifica',true);
              colocados++;
              if(colocados>=items.length){ desbloquear('clasifica_win'); if(!ctx.rondaOk()) fSig(ctx,ronda,1600); }
              return true;
            }
            ctx.fallo(); sonidoMal(); hablar('Casi. Ese va en otra canasta'); registrarStat('clasifica',false); return false;
          }
        });
        var piezas=el('div',{clase:'f-piezas',attrs:{role:'group','aria-label':'Cosas para clasificar'}});
        items.forEach(function(it){ var c=nuevaCard(); c.classList.add('pieza-card','f-pieza'); c.style.touchAction='none'; c.setAttribute('aria-label',it.name);
          c.innerHTML='<div class="opt-big">'+it.e+'</div>'; c._it=it; arr.pieza(c); piezas.appendChild(c); });
        app.appendChild(piezas);
        var cestas=el('div',{clase:'f-cestas c'+cfg.g.length,attrs:{role:'group','aria-label':'Canastas'}});
        grupos.forEach(function(k,gi){ var g=GRUPOS_CLAS[k], c=nuevaCard(); c.classList.add('cesta','f-cesta'); c.dataset.g=k; c.style.setProperty('--cc',CLAS_COLOR[gi%3]); c.setAttribute('aria-label','Canasta de '+g.nombre.toLowerCase());
          c.innerHTML='<div class="f-cesta-cab"><span class="big" aria-hidden="true">'+g.ico+'</span><span class="name">'+g.nombre+'</span></div><div class="dentro"></div>';
          arr.objetivo(c); cestasEl.push(c); cestas.appendChild(c); });
        app.appendChild(cestas);
      }
    }});

  /* ---------- IGUAL O DIFERENTE ---------- */
  var BANCOS_IGUAL={
    colores:['🔴','🔵','🟡','🟢','🟣','🟠'],
    frutas:['🍎','🍌','🍓','🍇','🍊','🍉','🍍','🍐'],
    animales:['🐶','🐱','🐸','🐥','🐰','🐷','🐻','🐮','🐵'],
    cosas:['🚗','⚽','🎈','🧸','🍦','🎁','🚀','🚲','🪁']
  };
  var PARECIDOS=[['🍎','🍅'],['🍊','🍑'],['🐱','🐯'],['🐶','🐺'],['🐰','🐭'],['🍏','🍐'],['🐔','🐥'],['🚗','🚕'],['🚌','🚎'],['⭐','🌟'],['🐸','🐢'],['🍋','🍌']];
  var CARAS=[['😀','😃'],['🙂','😊'],['😢','😭'],['😮','😲'],['😠','😡'],['😴','😪'],['😄','😁'],['😟','😕']];
  function igualdif(){ abrirJuego('igualdif'); }
  defJuego({id:'igualdif',titulo:'Igual o diferente',ico:'🔍',escena:'cielo',
    intro:'Mira los dibujos. Descubre si son todos iguales o cuál es el diferente.',
    niveles:CFG_F.igualdif.length, rondas:function(n){ return CFG_F.igualdif[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.igualdif[ctx.nivel-1], vuelta=0, bloqueado=false, ultIgual=[], ultBase='';
      var sigPar=fCiclo(cfg.banco==='parecidos'?PARECIDOS:CARAS);
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        bloqueado=false; ctx.limpiar(); fEscena(ctx,vuelta++,['cielo','jardin','granja']);
        var base,otro;
        if(cfg.banco==='parecidos'||cfg.banco==='caras'){ var par=sigPar().slice(); if(rnd(2)) par.reverse(); base=par[0]; otro=par[1]; }
        else if(cfg.banco==='mix'){ var F=BANCOS_IGUAL.frutas, A=BANCOS_IGUAL.animales, fr=rnd(2); base=(fr?F:A)[rnd((fr?F:A).length)]; otro=(fr?A:F)[rnd((fr?A:F).length)]; }
        else{ var P=BANCOS_IGUAL[cfg.banco]; do{ base=P[rnd(P.length)]; }while(base===ultBase&&P.length>1); do{ otro=P[rnd(P.length)]; }while(otro===base); }
        ultBase=base;
        if(cfg.modo==='sino'){
          var esIgual=Math.random()<0.5; if(ultIgual.length>=2&&ultIgual[0]===ultIgual[1]&&ultIgual[1]===esIgual) esIgual=!esIgual; ultIgual=[ultIgual[ultIgual.length-1],esIgual];
          var fila=[]; for(var i=0;i<cfg.cant;i++) fila.push(base); if(!esIgual){ fila[rnd(cfg.cant)]=otro; }
          fCab(ctx,'¿Iguales o diferente?','¿Son todos iguales, o hay uno diferente?');
          var fl=el('div',{clase:'f-fila',attrs:{role:'img','aria-label':'Fila de dibujos'}}); fila.forEach(function(e){ fl.appendChild(el('span',{clase:'f-chip',texto:e,attrs:{'aria-hidden':'true'}})); }); app.appendChild(fl);
          var grid=el('div',{clase:'opciones n2'});
          [{t:'Iguales',v:true,ico:'✅'},{t:'Diferente',v:false,ico:'🔍'}].forEach(function(op,k){
            var c=nuevaCard(); c.classList.add('f-op','f-sn'+k); c.setAttribute('aria-label',op.t); c.innerHTML='<div class="opt-big">'+op.ico+'</div><div class="name">'+op.t+'</div>';
            c.addEventListener('click',function(e){
              if(bloqueado) return;
              if(op.v===esIgual){ bloqueado=true; c.classList.add('bien'); sonidoBien(); fx(c,'¡Sí!',e); registrarStat('igualdif',true); desbloquear('igualdif_win'); if(!ctx.rondaOk()) fSig(ctx,ronda); }
              else{ fMal(c); ctx.fallo(); registrarStat('igualdif',false); hablar('Mira otra vez, con calma'); }
            });
            grid.appendChild(c);
          });
          app.appendChild(grid);
        }else{
          fCab(ctx,'Toca el diferente','Uno es diferente. ¡Tócalo!');
          var pos=rnd(cfg.cant), grid2=el('div',{clase:fCuadricula(cfg.cant)});
          for(var j=0;j<cfg.cant;j++){ (function(j){
            var e=(j===pos)?otro:base, c=fTarjeta(e,e);
            c.addEventListener('click',function(ev){
              if(bloqueado) return;
              if(j===pos){ bloqueado=true; c.classList.add('bien'); sonidoBien(); fx(c,'¡Sí! Ese es el diferente',ev); registrarStat('igualdif',true); desbloquear('igualdif_win'); if(!ctx.rondaOk()) fSig(ctx,ronda); }
              else{ fMal(c); ctx.fallo(); registrarStat('igualdif',false); hablar('Ese es igual. Busca el diferente'); }
            });
            grid2.appendChild(c); })(j); }
          app.appendChild(grid2);
        }
      }
    }});

  /* ---------- SIGUE LA INSTRUCCIÓN ---------- */
  var INSTR_RARO=['tortuga','mariposa','abeja','pez','elefante','león','tigre','oso','mono','kiwi','mango','piña','coco','cerezas','durazno','aguacate','arándanos','melón','sandía','helicóptero','cohete','bicicleta','tren','barco'];
  function universoInstr(u){
    var tod=[].concat(animales,frutas,transporte,comida);
    if(u==='animales') return animales; if(u==='animfrutas') return animales.concat(frutas);
    if(u==='raro') return tod.filter(function(o){ return INSTR_RARO.indexOf(o.name)>=0; }); return tod;
  }
  function instrucciones(){ abrirJuego('instrucciones'); }
  defJuego({id:'instrucciones',titulo:'Sigue la instrucción',ico:'👂',escena:'jardin',
    intro:'Escucha con atención y toca lo que te pido, en orden.',
    niveles:CFG_F.instrucciones.length, rondas:function(n){ return CFG_F.instrucciones[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.instrucciones[ctx.nivel-1], uni=universoInstr(cfg.uni), vuelta=0, ultObj='';
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        ctx.limpiar(); fEscena(ctx,vuelta++,['jardin','cielo','granja']);
        var vistos={}, mostrados=[];
        shuffle(uni.slice()).forEach(function(o){ var w=o.name.split(' ')[0]; if(mostrados.length<cfg.ops&&!vistos[w]){ vistos[w]=1; mostrados.push(o); } });
        var objetivo, t=0; do{ objetivo=shuffle(mostrados.slice()).slice(0,cfg.pasos); }while(objetivo.map(function(o){return o.e;}).join('')===ultObj&&++t<6);
        ultObj=objetivo.map(function(o){return o.e;}).join('');
        var n=objetivo.map(function(o){ return art(o.name); }), texto;
        if(cfg.pasos===1) texto='Toca '+n[0]+'.';
        else if(cfg.pasos===2) texto=cfg.frase?('Primero toca '+n[0]+'. Después toca '+n[1]+'.'):('Toca '+n[0]+' y después '+n[1]+'.');
        else texto=cfg.frase?('Primero toca '+n[0]+'. Luego toca '+n[1]+'. Y al final toca '+n[2]+'.'):('Toca '+n[0]+', luego '+n[1]+' y al final '+n[2]+'.');
        fCab(ctx,texto,texto);
        var progreso=0, dots=el('div',{clase:'f-pasos',attrs:{'aria-hidden':'true'}});
        for(var k=0;k<cfg.pasos;k++) dots.appendChild(el('i'));
        if(cfg.pasos>1) app.appendChild(dots);
        var grid=el('div',{clase:fCuadricula(mostrados.length)});
        mostrados.forEach(function(it){
          var c=fTarjeta(it.e,it.name);
          c.addEventListener('click',function(e){
            if(progreso>=objetivo.length) return;
            if(it.name===objetivo[progreso].name){
              c.style.opacity='.35'; c.style.pointerEvents='none'; sonidoBien(); progreso++; if(dots.children[progreso-1]) dots.children[progreso-1].className='on';
              if(progreso>=objetivo.length){ fx(c,'¡Lo hiciste!',e); registrarStat('instrucciones',true); desbloquear('instrucciones_win'); if(!ctx.rondaOk()) fSig(ctx,ronda,1500); }
              else hablar('Muy bien, ahora '+n[progreso]);
            }else{ fMal(c); ctx.fallo(); registrarStat('instrucciones',false); hablar('Casi. Escucha otra vez'); fSig(ctx,function(){ hablar(texto); },1300); }
          });
          grid.appendChild(c);
        });
        app.appendChild(grid);
      }
    }});

  /* ---------- ¿CÓMO SE SIENTE? (emociones en situaciones) ---------- */
  var EMO_EXTRA=[{e:'🤩',name:'emocionado'},{e:'😌',name:'tranquilo'},{e:'😳',name:'con vergüenza'},{e:'😟',name:'preocupado'},{e:'😎',name:'orgulloso'}];
  var SITUACIONES=[
    {texto:'Recibe un regalo',e:'🎁',resp:'feliz'},{texto:'Juega con su mejor amigo',e:'🥳',resp:'feliz'},{texto:'Va al parque',e:'🛝',resp:'feliz'},{texto:'Come su helado favorito',e:'🍦',resp:'feliz'},
    {texto:'Perdió su juguete',e:'🧸',resp:'triste'},{texto:'Se cayó y se raspó la rodilla',e:'🤕',resp:'triste'},{texto:'Su globo se voló al cielo',e:'🎈',resp:'triste'},{texto:'Su amigo se fue a su casa',e:'👋',resp:'triste'},
    {texto:'Le quitaron su juguete',e:'😠',resp:'enojado'},{texto:'Alguien rompió su torre de bloques',e:'🧱',resp:'enojado'},{texto:'No la dejan seguir jugando',e:'🚫',resp:'enojado'},
    {texto:'Ve una araña grande',e:'🕷️',resp:'asustado'},{texto:'Escucha un trueno muy fuerte',e:'⛈️',resp:'asustado'},{texto:'Está oscuro y no hay nadie cerca',e:'🌑',resp:'asustado'},
    {texto:'Ya tiene puesta la pijama',e:'🌙',resp:'con sueño'},{texto:'Bosteza después de un día largo',e:'🥱',resp:'con sueño'},{texto:'Es la hora de la siesta',e:'🛏️',resp:'con sueño'},
    {texto:'Su mamá la abraza',e:'🤗',resp:'con amor'},{texto:'Su abuela le da un besito',e:'👵',resp:'con amor'},{texto:'Abraza a su peluche favorito',e:'🧸',resp:'con amor'},
    {texto:'Ve algo muy gracioso',e:'🤡',resp:'riendo'},{texto:'Alguien le hace cosquillas',e:'😆',resp:'riendo'},{texto:'Su papá hace una cara chistosa',e:'🤪',resp:'riendo'},
    {texto:'Encontró una sorpresa',e:'🎉',resp:'sorprendido'},{texto:'Abre la caja y salta un muñeco',e:'📦',resp:'sorprendido'},{texto:'Ve un arcoíris enorme',e:'🌈',resp:'sorprendido'},
    {texto:'Mañana va al zoológico',e:'🦁',resp:'emocionado'},{texto:'Hoy es su cumpleaños',e:'🎂',resp:'emocionado'},{texto:'Va a subirse a un tren',e:'🚂',resp:'emocionado'},
    {texto:'Escucha música suave',e:'🎶',resp:'tranquilo'},{texto:'Mira las nubes pasar',e:'🌤️',resp:'tranquilo'},{texto:'Respira despacito',e:'🌬️',resp:'tranquilo'},
    {texto:'Todos la miran cantar',e:'🎤',resp:'con vergüenza'},{texto:'Conoce a alguien nuevo',e:'🙈',resp:'con vergüenza'},{texto:'Se le cayó la comida en la mesa',e:'🍝',resp:'con vergüenza'},
    {texto:'Su mamá se tardó en llegar',e:'⏰',resp:'preocupado'},{texto:'Su perrito está enfermo',e:'🤒',resp:'preocupado'},{texto:'No encuentra a su hermanito',e:'🔍',resp:'preocupado'},
    {texto:'Armó todo el rompecabezas',e:'🧩',resp:'orgulloso'},{texto:'Aprendió a ponerse los zapatos',e:'👟',resp:'orgulloso'},{texto:'Ganó una estrella por ayudar',e:'🏅',resp:'orgulloso'}
  ];
  function situaciones(volver){ abrirJuego('situaciones',null,volver); }
  defJuego({id:'situaciones',titulo:'¿Cómo se siente?',ico:'😊',escena:'jardin',
    intro:'Escucha qué le pasa y toca la cara de cómo se siente.',
    niveles:CFG_F.situaciones.length, rondas:function(n){ return CFG_F.situaciones[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.situaciones[ctx.nivel-1], todas=emociones.concat(EMO_EXTRA), pool=todas.filter(function(x){ return cfg.emos.indexOf(x.name)>=0; });
      var sigEmo=fCiclo(pool), porEmo={}, vuelta=0, bloqueado=false;
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        bloqueado=false; ctx.limpiar(); fEscena(ctx,vuelta++,['jardin','cielo','granja']);
        var obj=sigEmo();
        if(!porEmo[obj.name]) porEmo[obj.name]=fCiclo(SITUACIONES.filter(function(s){ return s.resp===obj.name; }));
        var s=porEmo[obj.name]();
        var decir=function(){ hablar(s.texto+'. ¿Cómo se siente?'); };
        fCab(ctx,s.texto,decir);
        app.appendChild(el('div',{clase:'f-escena-sit',html:'<span aria-hidden="true">'+s.e+'</span>'}));
        var set=[obj].concat(shuffle(pool.filter(function(x){ return x!==obj; })).slice(0,cfg.ops-1)); shuffle(set);
        var grid=el('div',{clase:fCuadricula(set.length)});
        set.forEach(function(o){
          var c=nuevaCard(); c.classList.add('f-op'); c.setAttribute('aria-label',o.name); c.innerHTML='<div class="big">'+o.e+'</div><div class="name">'+o.name+'</div>';
          c.addEventListener('click',function(e){
            if(bloqueado) return;
            if(o===obj){ bloqueado=true; c.classList.add('bien'); sonidoBien(); fx(c,'¡Sí! Se siente '+o.name,e); registrarStat('emosit',true); desbloquear('emociones_sit'); if(!ctx.rondaOk()) fSig(ctx,ronda,1500); }
            else{ fMal(c); ctx.fallo(); registrarStat('emosit',false); hablar('¡Intenta otra vez!'); }
          });
          grid.appendChild(c);
        });
        app.appendChild(grid);
      }
    }});

  /* ---------- ROMPECABEZAS (piezas reales cortadas de un dibujo; arrastrar o tocar) ----------
     El tablero muestra una "sombra" de cada pieza (más tenue en los niveles altos). Si suelta
     una pieza en otro lugar, vuelve sola a la bandeja y se ilumina el lugar correcto. */
  var ROMPECABEZAS_ITEMS=[].concat(frutas,animales,transporte,comida);
  var FONDOS_PUZZLE=['#BFD9F5','#FBE0A6','#F6C3B8','#BDE6CC','#D5C8F0'];
  function cortarDibujo(emoji,fondo,filas,cols,S){
    var cv=document.createElement('canvas'); cv.width=S; cv.height=S; var c=cv.getContext('2d');
    c.fillStyle=fondo; c.fillRect(0,0,S,S);
    c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.arc(S*0.5,S*0.55,S*0.42,0,Math.PI*2); c.fill();
    c.textAlign='center'; c.textBaseline='middle';
    var FAM='px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif', F=Math.round(S*0.62);
    c.font=F+FAM; var mw=c.measureText(emoji).width; if(mw>S*0.8){ F=Math.floor(F*S*0.8/mw); c.font=F+FAM; }
    c.fillText(emoji,S/2,S*0.53);
    var piezas=[], w=S/cols, h=S/filas;
    for(var f=0;f<filas;f++) for(var k=0;k<cols;k++){
      var pc=document.createElement('canvas'); pc.width=Math.round(w); pc.height=Math.round(h);
      pc.getContext('2d').drawImage(cv,k*w,f*h,w,h,0,0,pc.width,pc.height);
      piezas.push(pc.toDataURL('image/png'));
    }
    return {full:cv.toDataURL('image/png'),piezas:piezas};
  }
  function rompecabezas(){ abrirJuego('rompecabezas'); }
  defJuego({id:'rompecabezas',titulo:'Rompecabezas',ico:'🧩',escena:'cielo',
    intro:'Lleva cada pieza a donde se ve igual. Arrástrala, o tócala y toca su lugar.',
    niveles:CFG_F.rompecabezas.length, rondas:function(n){ return CFG_F.rompecabezas[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.rompecabezas[ctx.nivel-1], vuelta=0, filas=cfg.f, cols=cfg.c, total=filas*cols;
      var lista=cfg.uni==='frutas'?frutas:(cfg.uni==='animales'?animales:ROMPECABEZAS_ITEMS), sig=fCiclo(lista), sigFondo=fCiclo(FONDOS_PUZZLE);
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        ctx.limpiar(); fEscena(ctx,vuelta++,['cielo','jardin','granja']);
        fCab(ctx,'Arma el dibujo','Arma el dibujo. Lleva cada pieza a donde se ve igual.');
        var item=sig(), W=window.innerWidth, H=window.innerHeight, lado;
        var colsB=(total<=4?2:(total<=9?3:4)), pw, ph, celda, alto;
        function medidas(){ celda=Math.floor(lado/cols); alto=Math.floor(lado/filas); pw=Math.min(104,Math.round(celda*0.8)); ph=Math.round(pw*alto/celda); if(ph>120){ pw=Math.round(pw*120/ph); ph=120; } }
        if(W>=900){ lado=Math.max(240,Math.min(W*0.36,H-300,480)); medidas(); }
        else{ lado=Math.max(220,Math.min(W-56,440)); medidas(); while(lado>220 && 215+lado+Math.ceil(total/colsB)*(ph+14)>H){ lado-=10; medidas(); } }
        var dib=cortarDibujo(item.e,sigFondo(),filas,cols,Math.round(lado*2));
        var wrap=el('div',{clase:'puzzle-wrap f-puzzle'}), tablero=el('div',{clase:'puzzle-tablero'});
        tablero.style.gridTemplateColumns='repeat('+cols+','+celda+'px)'; tablero.style.gridTemplateRows='repeat('+filas+','+alto+'px)'; tablero.style.setProperty('--guia',(cfg.g/100).toFixed(2));
        var slots=[], colocadas=0;
        for(var i=0;i<total;i++){ var s=el('div',{clase:'puzzle-slot',attrs:{'aria-label':'lugar '+(i+1)}}); s.dataset.i=i;
          s.appendChild(el('div',{clase:'guia',estilo:'background-image:url('+dib.piezas[i]+')'})); slots.push(s); tablero.appendChild(s); }
        var bandeja=el('div',{clase:'puzzle-bandeja'});
        bandeja.style.gridTemplateColumns='repeat('+colsB+',auto)';
        var arr=crearArrastre({
          objetivos:function(){ return slots.filter(function(s){ return !s.classList.contains('lleno'); }); },
          soltar:function(p,t){
            if(p.dataset.i===t.dataset.i){
              t.classList.add('lleno'); t.style.backgroundImage='url('+dib.piezas[+p.dataset.i]+')'; p.dataset.fijo='1'; p.style.visibility='hidden'; p.style.transform='';
              sonidoFlip(); animarTap(t,'rebota',380); colocadas++; registrarStat('rompecabezas',true);
              if(colocadas>=total){ terminar(); }
              return true;
            }
            ctx.fallo(); sonidoMal(); registrarStat('rompecabezas',false); hablar('Casi. Busca donde se ve igual');
            slots[+p.dataset.i].classList.add('objetivo-tap'); setTimeout(function(){ slots[+p.dataset.i].classList.remove('objetivo-tap'); },1300);
            return false;
          }
        });
        slots.forEach(function(s){ arr.objetivo(s); });
        shuffle(slots.map(function(s,i){ return i; })).forEach(function(i){
          var p=el('button',{clase:'puzzle-pieza',attrs:{type:'button','aria-label':'pieza '+(i+1)}}); p.dataset.i=i;
          p.style.width=pw+'px'; p.style.height=ph+'px'; p.style.backgroundImage='url('+dib.piezas[i]+')'; arr.pieza(p); bandeja.appendChild(p);
        });
        wrap.appendChild(tablero); wrap.appendChild(bandeja); app.appendChild(wrap);
        function terminar(){
          desbloquear('rompecabezas_try'); celebrar(8); hablar('¡Lo lograste! Es '+art(item.name));
          if(!ctx.rondaOk()) fSig(ctx,ronda,2400);
        }
      }
    }});

  /* ---------- ENCAJA LA FORMA ---------- */
  var FORMAS_SVG={
    circulo:{n:'el círculo',d:'<circle cx="50" cy="50" r="40"/>'},
    cuadrado:{n:'el cuadrado',d:'<rect x="12" y="12" width="76" height="76" rx="8"/>'},
    triangulo:{n:'el triángulo',d:'<polygon points="50,8 93,88 7,88"/>'},
    estrella:{n:'la estrella',d:'<polygon points="50,5 61,37 95,37 68,57 78,90 50,70 22,90 32,57 5,37 39,37"/>'},
    corazon:{n:'el corazón',d:'<path d="M50 88 C18 66 6 48 10 30 C14 14 34 8 50 26 C66 8 86 14 90 30 C94 48 82 66 50 88Z"/>'},
    rombo:{n:'el rombo',d:'<polygon points="50,5 95,50 50,95 5,50"/>'},
    luna:{n:'la luna',d:'<path d="M60 8 A42 42 0 1 0 92 72 A32 32 0 1 1 60 8Z"/>'},
    rectangulo:{n:'el rectángulo',d:'<rect x="6" y="24" width="88" height="52" rx="8"/>'},
    ovalo:{n:'el óvalo',d:'<ellipse cx="50" cy="50" rx="44" ry="30"/>'},
    hexagono:{n:'el hexágono',d:'<polygon points="50,6 90,28 90,72 50,94 10,72 10,28"/>'}
  };
  var SETS_FORMAS={basicas:['circulo','cuadrado','triangulo','estrella','corazon'],todas:Object.keys(FORMAS_SVG),parecidas:['circulo','ovalo','cuadrado','rectangulo','rombo','hexagono']};
  var COLORES_PIEZA=['#2F6FD6','#C8412F','#D98A0B','#1F7A47','#7A5AB5','#C73878','#0F8F85','#D9631C'];
  function svgForma(k,relleno,esHueco,pista){
    var est=esHueco?'fill="#E4DCF3" stroke="'+(pista||'#6B5F86')+'" stroke-width="4" stroke-dasharray="8 6"':'fill="'+relleno+'" stroke="rgba(255,255,255,.85)" stroke-width="4" stroke-linejoin="round"';
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><g '+est+'>'+FORMAS_SVG[k].d+'</g></svg>';
  }
  function encajaFormas(){ abrirJuego('encaja'); }
  defJuego({id:'encaja',titulo:'Encaja la forma',ico:'🔷',escena:'jardin',
    intro:'Lleva cada forma a su hueco. Arrástrala, o tócala y toca el hueco.',
    niveles:CFG_F.encaja.length, rondas:function(n){ return CFG_F.encaja[n-1].r; },
    iniciar:function(ctx){
      var cfg=CFG_F.encaja[ctx.nivel-1], vuelta=0, ultimo='';
      ronda();
      function ronda(){
        if(ctxActual!==ctx) return;
        ctx.limpiar(); fEscena(ctx,vuelta++,['jardin','cielo','granja']);
        fCab(ctx,'Lleva cada forma a su hueco','Lleva cada forma a su hueco. Arrástrala, o tócala y toca el hueco.');
        var ks, t=0; do{ ks=shuffle(SETS_FORMAS[cfg.set].slice()).slice(0,cfg.n); }while(ks.slice().sort().join()===ultimo&&++t<6);
        ultimo=ks.slice().sort().join();
        var cols=shuffle(COLORES_PIEZA.slice()), colDe={}; ks.forEach(function(k,i){ colDe[k]=cfg.mono?'#7A5AB5':cols[i%cols.length]; });
        var tablero=el('div',{clase:'tablero-formas f-tablero'}), huecos=[], puestas=0;
        shuffle(ks.slice()).forEach(function(k){ var h=el('div',{clase:'hueco',attrs:{'aria-label':'hueco de '+FORMAS_SVG[k].n}}); h.dataset.k=k; h.innerHTML=svgForma(k,null,true,cfg.pista?colDe[k]:null); huecos.push(h); tablero.appendChild(h); });
        var bandeja=el('div',{clase:'bandeja f-bandeja'});
        var arr=crearArrastre({
          objetivos:function(){ return huecos.filter(function(h){ return !h.classList.contains('lleno'); }); },
          alTomar:function(p){ hablar(FORMAS_SVG[p.dataset.k].n); },
          sinPieza:function(){ hablar('Primero toca una forma'); },
          soltar:function(p,t){
            var k=p.dataset.k;
            if(t.dataset.k===k){
              t.classList.add('lleno'); t.innerHTML=svgForma(k,p.dataset.c,false); animarTap(t,'rebota',400);
              p.dataset.fijo='1'; p.style.visibility='hidden'; p.style.transform='';
              sonidoBien(); hablar('¡Encajó '+FORMAS_SVG[k].n+'!'); registrarStat('encaja',true);
              var r=t.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2);
              puestas++; if(puestas>=cfg.n){ desbloquear('encaja_win'); if(!ctx.rondaOk()) fSig(ctx,ronda,1600); }
              return true;
            }
            ctx.fallo(); sonidoMal(); registrarStat('encaja',false); hablar('Ahí no cabe. Busca el hueco de '+FORMAS_SVG[k].n); return false;
          }
        });
        huecos.forEach(function(h){ arr.objetivo(h); });
        shuffle(ks.slice()).forEach(function(k){
          var p=el('button',{clase:'pieza',attrs:{type:'button','aria-label':FORMAS_SVG[k].n}}); p.dataset.k=k; p.dataset.c=colDe[k];
          p.innerHTML=svgForma(k,colDe[k],false); arr.pieza(p); bandeja.appendChild(p);
        });
        app.appendChild(tablero); app.appendChild(bandeja);
      }
    }});
