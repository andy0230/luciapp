  /* =====================================================================
     MÚSICA por niveles — nivel 1: tocar libre; niveles 2-10: «Eco» (la niña
     repite lo que suena) con secuencias de 2 a 6 notas y de 4 a 8 teclas.
     Cada vez las notas de la melodía se sortean de nuevo. Si se equivoca,
     se escucha otra vez (sin castigo).
     ===================================================================== */
  var TECLAS=[{n:'do',c:'#D9452F',e:'🐶'},{n:'re',c:'#E07B1A',e:'🐱'},{n:'mi',c:'#D4A20F',e:'🐥'},{n:'fa',c:'#2E9D5B',e:'🐸'},
              {n:'sol',c:'#1E86C8',e:'🐳'},{n:'la',c:'#4366D6',e:'🦋'},{n:'si',c:'#7E4FC4',e:'🦄'},{n:'do2',c:'#CC3F86',e:'🌸'}];
  var MUS_TECLAS={4:[0,1,2,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5],7:[0,1,2,3,4,5,6],8:[0,1,2,3,4,5,6,7]};
  var MUS_NIV=[{k:4,l:0},{k:4,l:2},{k:5,l:2},{k:5,l:3},{k:6,l:3},{k:6,l:4},{k:7,l:4},{k:7,l:5},{k:8,l:5},{k:8,l:6}];
  function musica(){ abrirJuego('musica'); }
  defJuego({id:'musica',titulo:'Música',ico:'🎵',escena:'noche',niveles:10,
    intro:'Escucha las notas y tócalas igual. ¡Haz música con las teclas!',
    rondas:function(n){ return n===1?4:Math.min(5,2+Math.ceil(n/3)); },
    iniciar:function(ctx){
      var cf=MUS_NIV[ctx.nivel-1], idx=MUS_TECLAS[cf.k], libre=cf.l===0;
      var frase=libre?'Toca las teclas y haz música':'Escucha y repite';
      var cab=el('div',{clase:'juego-cab je-cab'});
      var secuencia=[], pos=0, bloq=true, toques=0, gen=0;
      var bp=botonEscuchar(frase,function(){ if(libre) hablar(frase); else if(!bloq) reproducir(); });
      cab.appendChild(bp); cab.appendChild(acompanante('lucia')); app.appendChild(cab);
      var xilo=el('div',{clase:'xilofono je-xilo k'+cf.k}), teclas={};
      idx.forEach(function(ti,i){
        var t=TECLAS[ti], b=el('button',{clase:'tecla',attrs:{'aria-label':'Nota '+t.n.replace('2','')}});
        b.style.setProperty('--tc',t.c); b.style.setProperty('--h',(100-i*(40/idx.length))+'%');
        b.innerHTML='<span aria-hidden="true">'+t.e+'</span>';
        b.addEventListener('pointerdown',function(e){ e.preventDefault(); tocar(ti,true); });
        b.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); tocar(ti,true); } });
        teclas[ti]=b; xilo.appendChild(b);
      });
      app.appendChild(xilo);
      function sonar(ti){ nota(NOTAS[TECLAS[ti].n],0.7); animarTap(teclas[ti],'suena',320); }
      function tocar(ti,nina){
        if(nina&&bloq) return;
        sonar(ti); if(!nina) return;
        if(libre){ toques++; hudProgreso(ctx.hechas+Math.min(1,toques/6),ctx.rondas,true);
          if(toques>=6){ toques=0; bloq=true; registrarStat('musica',true); reaccionPersonaje(true); sonidoBien(); hablar('¡Qué bonito!');
            setTimeout(function(){ if(ctx.rondaOk()) desbloquear('musica_win'); else bloq=false; },1100); }
          return; }
        if(ti===secuencia[pos]){ pos++; hudProgreso(ctx.hechas+pos/secuencia.length,ctx.rondas,true);
          if(pos>=secuencia.length){ bloq=true; registrarStat('musica',true); reaccionPersonaje(true); sonidoBien(); hablar(['¡Qué bonito!','¡Lo repetiste!','¡Muy buen oído!'][rnd(3)]);
            setTimeout(function(){ if(ctx.rondaOk()) desbloquear('musica_win'); else nuevoEco(); },1500); }
        } else { bloq=true; pos=0; registrarStat('musica',false); ctx.fallo(); reaccionPersonaje(false); hablar('Casi. Escucha otra vez.');
          setTimeout(reproducir,1700); }
      }
      function reproducir(){
        var g=++gen; bloq=true; pos=0; var paso=secuencia.length>=5?520:650;
        hablar('Escucha','es',{fin:function(){
          secuencia.forEach(function(ti,k){ setTimeout(function(){ if(g===gen) sonar(ti); },300+k*paso); });
          setTimeout(function(){ if(g!==gen) return; bloq=false; hablar('¡Ahora tú!'); },300+secuencia.length*paso+200); }});
      }
      function nuevoEco(){
        secuencia=[]; var ant=-1;
        for(var k=0;k<cf.l;k++){ var ti; do{ ti=idx[rnd(idx.length)]; }while(ti===ant&&idx.length>1); secuencia.push(ti); ant=ti; }
        reproducir();
      }
      if(libre){ bloq=false; _setTimeout(function(){ hablar(frase); },300); }
      else setTimeout(nuevoEco,500);
    }});
