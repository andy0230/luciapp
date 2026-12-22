  /* ---------- MEMORIA por niveles: 2, 3, 4, 5, 6, 8, 10 y 12 parejas ----------
     Las cartas de cada tablero se sortean de nuevo cada vez; la rejilla se calcula
     para que quepa sin desplazarse en cualquier pantalla. */
  var MEM_PARES=[2,3,4,5,6,8,10,12], MEM_RONDAS=[3,3,2,2,2,1,1,1];
  function memoria(){ abrirJuego('memoria'); }
  function memRejilla(n,W,H,gap){
    var mejor={cols:2,t:0};
    for(var c=2;c<=8;c++){ var f=Math.ceil(n/c), t=Math.min((W-gap*(c-1))/c,(H-gap*(f-1))/f); if(t>mejor.t) mejor={cols:c,t:t}; }
    return {cols:mejor.cols,t:Math.floor(Math.max(56,Math.min(mejor.t,170)))};
  }
  defJuego({id:'memoria',titulo:'Memoria',ico:'🃏',escena:'cielo',niveles:8,
    intro:'Mira bien las cartas. Luego encuentra las parejas iguales.',
    rondas:function(n){ return MEM_RONDAS[n-1]; },
    iniciar:function(ctx){
      var nPares=MEM_PARES[ctx.nivel-1];
      var todo=[].concat(frutas,animales,transporte,comida), vistos={}, unicos=[];
      todo.forEach(function(o){ if(!vistos[o.e]){ vistos[o.e]=1; unicos.push(o); } });
      var comunes=[].concat(frutas.slice(0,10),animales.slice(0,12)).filter(function(o,i,a){ return a.findIndex(function(p){return p.e===o.e;})===i; });
      var ultimo=null;
      function tablero(){
        ctx.limpiar();
        var base=(ctx.nivel<=3?comunes:unicos), elegidos=shuffle(base.slice()).slice(0,nPares);
        if(ultimo && elegidos.length>1 && elegidos.every(function(o,i){return ultimo[i]===o;})) elegidos.reverse();
        ultimo=elegidos.slice();
        var cartas=shuffle(elegidos.concat(elegidos)).map(function(o){return {o:o,e:o.e,volteada:false,encontrada:false};});
        var frase='Encuentra las parejas';
        var cab=el('div',{clase:'juego-cab je-cab je-cab-memo'}); cab.appendChild(botonEscuchar(frase,function(){ hablar('Mira bien. '+frase); })); app.appendChild(cab);
        var grid=el('div',{clase:'memogrid je-memo'}); app.appendChild(grid);
        var abiertas=[], encontradas=0, bloqueado=true, vista=true;
        var botones=cartas.map(function(c){
          var b=el('button',{clase:'memocard volteada',attrs:{'aria-label':'carta'}});
          b.innerHTML='<div class="memocard-inner"><div class="memocard-face back"><span class="back">⭐</span></div><div class="memocard-face front">'+c.e+'</div></div>';
          b.addEventListener('click',function(){
            if(bloqueado||vista||c.volteada||c.encontrada) return;
            c.volteada=true; b.classList.add('volteada'); b.setAttribute('aria-label',c.o.name); sonidoFlip(); hablar(c.o.name);
            abiertas.push({c:c,b:b});
            if(abiertas.length===2){
              bloqueado=true; var a1=abiertas[0], a2=abiertas[1];
              if(a1.c.e===a2.c.e){
                a1.c.encontrada=a2.c.encontrada=true; encontradas++;
                setTimeout(function(){
                  a1.b.classList.add('bien'); a2.b.classList.add('bien');
                  sonidoBien(); hablar('¡Pareja! '+art(a1.c.o.name)); registrarStat('memoria',true);
                  var r=a2.b.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2);
                  hudProgreso(ctx.hechas+encontradas/nPares,ctx.rondas,true);
                  abiertas=[]; bloqueado=false;
                  if(encontradas>=nPares) setTimeout(function(){ if(ctx.rondaOk()) desbloquear('memoria_win'); else tablero(); },900);
                },350);
              } else {
                registrarStat('memoria',false); ctx.fallo();
                setTimeout(function(){
                  sonidoMal(); a1.c.volteada=a2.c.volteada=false; a1.b.classList.remove('volteada'); a2.b.classList.remove('volteada');
                  a1.b.setAttribute('aria-label','carta'); a2.b.setAttribute('aria-label','carta'); abiertas=[]; bloqueado=false;
                },1100);
              }
            }
          });
          grid.appendChild(b); return b;
        });
        function ajustar(){
          if(!document.body.contains(grid)) return;
          var gap=10, W=Math.min(app.clientWidth-8,1100), top=grid.getBoundingClientRect().top, H=window.innerHeight-top-18;
          var r=memRejilla(cartas.length,W,H,gap);
          grid.style.cssText='display:grid;gap:'+gap+'px;max-width:none;width:auto;justify-content:center;grid-template-columns:repeat('+r.cols+','+r.t+'px);font-size:'+Math.round(r.t*0.52)+'px';
          Array.prototype.forEach.call(grid.children,function(b){ b.style.width=r.t+'px'; b.style.height=r.t+'px'; b.querySelector('.memocard-face').style.fontSize=''; });
          grid.style.setProperty('--mt',r.t+'px');
        }
        ajustar();
        var rs=function(){ ajustar(); }; window.addEventListener('resize',rs);
        var vig=setInterval(function(){ if(!document.body.contains(grid)){ window.removeEventListener('resize',rs); clearInterval(vig); } },1000);
        hablar('Mira bien dónde está cada una');
        setTimeout(function(){ vista=false; bloqueado=false; botones.forEach(function(b){ b.classList.remove('volteada'); }); hablar('¿Dónde están las parejas?'); },1500+nPares*(ctx.nivel<=3?420:ctx.nivel<=5?330:260));
      }
      tablero();
    }});
