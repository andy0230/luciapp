  /* ---------- BURBUJAS por niveles: colores → números → vocales ----------
     1) Se revientan las burbujas que se piden (sin tiempo límite; si toca otra solo se le
        dice qué era). Cada burbuja reventada deja una mancha de jabón en el «vidrio».
     2) Al terminar, se limpia el vidrio con el dedo (limpiaparabrisas) y aparece una
        escena bonita detrás. Los colores, números y vocales se sortean en cada ronda. */
  var BURB_COLS=[{n:'rojo',f:'roja',pl:'rojas',hex:'#E0301E'},{n:'azul',f:'azul',pl:'azules',hex:'#1F6FD0'},{n:'amarillo',f:'amarilla',pl:'amarillas',hex:'#F2C200'},
                 {n:'verde',f:'verde',pl:'verdes',hex:'#1E9E52'},{n:'morado',f:'morada',pl:'moradas',hex:'#7A3FC8'},{n:'naranja',f:'naranja',pl:'naranjas',hex:'#F07A10'},
                 {n:'rosado',f:'rosada',pl:'rosadas',hex:'#F06AA6'}];
  /* colores que se confunden entre sí: nunca van juntos */
  var BURB_CONF=[['rojo','rosado'],['rojo','naranja'],['morado','rosado'],['morado','azul'],['amarillo','naranja'],['naranja','rosado']];
  function burbConf(a,b){ return BURB_CONF.some(function(p){ return (p[0]===a&&p[1]===b)||(p[0]===b&&p[1]===a); }); }
  function burbColores(n){
    for(var t=0;t<80;t++){ var pal=shuffle(BURB_COLS.slice()).slice(0,n);
      if(!pal.some(function(a){ return pal.some(function(b){ return a!==b&&burbConf(a.n,b.n); }); })) return pal; }
    return shuffle(BURB_COLS.slice()).slice(0,n);
  }
  var BURB_NIV=[{f:'color',o:2,m:3},{f:'color',o:3,m:3},{f:'color',o:4,m:4},{f:'color',o:4,m:5},
                {f:'num',o:3,m:4,max:3},{f:'num',o:4,m:5,max:5},{f:'num',o:5,m:5,max:9},
                {f:'voc',o:3,m:4},{f:'voc',o:4,m:5},{f:'voc',o:5,m:6}];
  var BURB_FONDOS=['⭐','🌈','🦄','🌸','🐠','🦋','🎈','🍭','🐥','🌻'];
  var BURB_LIMPIA='<svg viewBox="0 0 80 64" aria-hidden="true"><rect x="6" y="30" width="68" height="14" rx="7" fill="#3F74AA"/><rect x="6" y="38" width="68" height="8" rx="4" fill="#2A5A8C"/><rect x="34" y="6" width="12" height="28" rx="6" fill="#E5533D"/><rect x="10" y="33" width="60" height="4" rx="2" fill="#fff" opacity=".55"/></svg>';
  function burbujas(){ abrirJuego('burbujas'); }
  defJuego({id:'burbujas',titulo:'Burbujas',ico:'🫧',escena:'cielo',niveles:10,
    intro:'Revienta las burbujas que te pido. Después limpia el vidrio con el dedo.',
    rondas:function(n){ return n<=4?3:(n<=7?3:4); },
    iniciar:function(ctx){
      var cf=BURB_NIV[ctx.nivel-1], dif=ctx.dificultad, nOp=Math.max(2,cf.o+(dif==='facil'?-1:dif==='reto'?1:0)), META=cf.m;
      var anterior=null, intervalo=null;
      function ronda(){
        if(intervalo){ window.clearInterval(intervalo); intervalo=null; }
        ctx.limpiar();
        var obj, distract, etiqueta, frase, decirOtra, colorDe, pal, swatch='';
        if(cf.f==='color'){
          do{ pal=burbColores(nOp); }while(anterior&&pal[0].n===anterior&&BURB_COLS.length>nOp);
          obj=pal[0]; distract=pal.slice(1); etiqueta=function(){return '';}; colorDe=function(x){return x.hex;};
          frase='Revienta las burbujas '+obj.pl; decirOtra=function(x){return 'Esa es '+x.f;}; swatch=obj.hex; anterior=obj.n;
        } else if(cf.f==='num'){
          var ns=[]; for(var i=1;i<=cf.max;i++) ns.push(i);
          var nums=shuffle(ns).slice(0,nOp); if(anterior&&nums[0]===anterior&&nums.length>1){ nums.push(nums.shift()); }
          nums=nums.map(function(v){return {v:v};}); obj=nums[0]; distract=nums.slice(1); anterior=obj.v;
          pal=burbColores(6); etiqueta=function(x){return x.v;}; colorDe=function(){return pal[rnd(pal.length)].hex;};
          frase='Revienta las burbujas con el número '+palabras[obj.v]; decirOtra=function(x){return 'Ese es el '+palabras[x.v];};
        } else {
          var vs=shuffle(['A','E','I','O','U']).slice(0,nOp); if(anterior&&vs[0]===anterior&&vs.length>1){ vs.push(vs.shift()); }
          vs=vs.map(function(l){return {v:l};}); obj=vs[0]; distract=vs.slice(1); anterior=obj.v;
          pal=burbColores(6); etiqueta=function(x){return x.v;}; colorDe=function(){return pal[rnd(pal.length)].hex;};
          frase='Revienta las burbujas con la letra '+obj.v; decirOtra=function(x){return 'Esa es la letra '+x.v;};
        }
        var cab=el('div',{clase:'juego-cab je-cab'}); var pr=botonEscuchar(frase,function(){ hablar(frase); });
        if(swatch) pr.appendChild(el('span',{clase:'je-muestra',attrs:{'aria-hidden':'true'},estilo:'background:'+swatch}));
        cab.appendChild(pr); app.appendChild(cab);
        var marc=el('div',{clase:'marcador'});
        for(var m=0;m<META;m++){ var mi=el('i'); mi.style.setProperty('--bc',cf.f==='color'?obj.hex:'var(--sol)'); marc.appendChild(mi); }
        app.appendChild(marc);
        var zona=el('div',{clase:'burbujero je-vidrio'});
        var fondo=el('div',{clase:'vidrio-fondo',attrs:{'aria-hidden':'true'},texto:BURB_FONDOS[rnd(BURB_FONDOS.length)]}); zona.appendChild(fondo);
        app.appendChild(zona);
        var quieto=reduce(), logradas=0, fase='revienta', manchas=[], hechoLimpio=false;
        function crear(){
          if(fase!=='revienta') return;
          if(!document.body.contains(zona)){ window.clearInterval(intervalo); intervalo=null; return; }
          if(zona.querySelectorAll('.burbuja:not(.pum)').length>=(quieto?8:7)) return;
          var hayObj=Array.prototype.some.call(zona.querySelectorAll('.burbuja:not(.pum)'),function(q){ return q._x===obj; });
          var esObj=!hayObj||Math.random()<0.45, x=esObj?obj:distract[rnd(distract.length)];
          var W=zona.clientWidth, H=zona.clientHeight, d=Math.round(Math.max(92,Math.min(150,W/7))*(0.85+Math.random()*0.3));
          var b=el('button',{clase:'burbuja'}); b._x=x;
          b.style.setProperty('--d',d+'px'); b.style.setProperty('--bc',colorDe(x)); b.style.setProperty('--t',(10+Math.random()*2)+'s');
          b.style.left=Math.round(Math.random()*Math.max(1,W-d))+'px';
          if(quieto){ b.style.bottom='auto'; b.style.top=Math.round(Math.random()*Math.max(1,H-d))+'px'; }
          b.textContent=etiqueta(x);
          b.setAttribute('aria-label',cf.f==='color'?('Burbuja '+x.n):('Burbuja '+(cf.f==='num'?x.v:'letra '+x.v)));
          b.addEventListener('animationend',function(ev){ if(ev.animationName==='flota') b.remove(); });
          b.addEventListener('pointerdown',function(ev){
            ev.preventDefault();
            if(b.classList.contains('pum')||fase!=='revienta') return;
            if(x===obj){
              var zr=zona.getBoundingClientRect(), br=b.getBoundingClientRect();
              var tr=getComputedStyle(b).transform; b.style.setProperty('--pos',tr==='none'?'none':tr); b.style.transform=tr==='none'?'':tr;
              b.classList.add('pum'); setTimeout(function(){ b.remove(); },320);
              nuevaMancha(br.left-zr.left+br.width/2,br.top-zr.top+br.height/2,br.width);
              sonidoPop(); logradas++; registrarStat('burbujas',true);
              var mk=marc.children[logradas-1]; if(mk){ mk.className='on'; animarTap(mk,'rebota',350); }
              hudProgreso(ctx.hechas+0.5*logradas/META,ctx.rondas,true);
              hablar(palabras[logradas]);
              if(logradas>=META) pasarALimpiar();
            } else { registrarStat('burbujas',false); ctx.fallo(); animarTap(b,'rebota',350); hablar(decirOtra(x)); }
          });
          zona.appendChild(b);
        }
        function nuevaMancha(x,y,d){
          var W=zona.clientWidth, H=zona.clientHeight, s=Math.round(Math.max(74,d*0.95));
          x=Math.max(s/2,Math.min(W-s/2,x)); y=Math.max(s/2,Math.min(H-s/2,y));
          var mc=el('span',{clase:'mancha-jabon',attrs:{'aria-hidden':'true'},html:'<i class="mj-a"></i><i class="mj-b"></i><i class="mj-c"></i>'});
          mc.style.width=mc.style.height=s+'px'; mc.style.left=(x-s/2)+'px'; mc.style.top=(y-s/2)+'px';
          mc._o={x:x,y:y,v:1,r:s*0.62}; zona.appendChild(mc); manchas.push(mc);
        }
        function pasarALimpiar(){
          fase='limpia'; if(intervalo){ window.clearInterval(intervalo); intervalo=null; }
          sonidoGane(); celebrar(6);
          Array.prototype.forEach.call(zona.querySelectorAll('.burbuja'),function(q){ q.style.transition='opacity .4s'; q.style.opacity='0'; q.style.pointerEvents='none'; });
          setTimeout(function(){ Array.prototype.forEach.call(zona.querySelectorAll('.burbuja'),function(q){ q.remove(); }); },450);
          var fr='¡Muy bien! Ahora limpia el vidrio con el dedo.'; pr.querySelector('.prompt-t').textContent='Limpia el vidrio con el dedo'; hablar(fr);
          zona.classList.add('limpiando'); zona.style.setProperty('--claro','0');
          var cursor=el('div',{clase:'limpia-cursor',attrs:{'aria-hidden':'true'},html:BURB_LIMPIA}); document.body.appendChild(cursor);
          var prev=null, ultimo=0, abajo=false;
          function limpiar(e,tap){
            var zr=zona.getBoundingClientRect(), x=e.clientX-zr.left, y=e.clientY-zr.top;
            cursor.style.left=e.clientX+'px'; cursor.style.top=e.clientY+'px';
            var d=tap?24:(prev?Math.min(40,Math.hypot(e.clientX-prev.x,e.clientY-prev.y)):0); prev={x:e.clientX,y:e.clientY};
            if(d<1) return;
            var t=Date.now(); if(t-ultimo>120){ ultimo=t; tono(1500+rnd(400),800,0.09,'triangle',0.03); jeRuido(0.1,2600,1,0.03); }
            var total=0;
            manchas.forEach(function(mc){ var o=mc._o;
              if(o.v>0 && Math.hypot(o.x-x,o.y-y)<=o.r+14){ o.v=Math.max(0,o.v-d/(105)); mc.style.opacity=o.v; mc.style.transform='translateX('+((1-o.v)*18)+'px) scale('+(0.7+0.3*o.v)+')'; if(o.v<=0){ mc.style.visibility='hidden'; sonidoTap(); } }
              total+=o.v; });
            var claro=1-total/manchas.length; zona.style.setProperty('--claro',claro.toFixed(2));
            hudProgreso(ctx.hechas+0.5+0.5*claro,ctx.rondas,true);
            if(total<=0.001 && !hechoLimpio) fin();
          }
          zona.style.touchAction='none';   // limpiar con el dedo no debe desplazar la página
          zona.addEventListener('pointerdown',function(e){ abajo=true; prev=null; cursor.classList.add('on'); try{ zona.setPointerCapture(e.pointerId); }catch(_){ registrarError('65-burbujas:limpiar',_); } limpiar(e,true); });
          zona.addEventListener('pointermove',function(e){ if(!abajo) return; e.preventDefault(); limpiar(e,false); });
          ['pointerup','pointercancel'].forEach(function(ev){ zona.addEventListener(ev,function(){ abajo=false; prev=null; cursor.classList.remove('on'); }); });
          var vig=setInterval(function(){ if(!document.body.contains(zona)){ cursor.remove(); clearInterval(vig); } },700);
          recordarSiInactivo(function(){ if(!hechoLimpio) hablar('Pasa el dedo por el vidrio para limpiarlo'); },12000);
          function fin(){
            hechoLimpio=true; cursor.remove(); zona.classList.add('limpio'); zona.style.setProperty('--claro','1');
            sonidoBien(); var r=zona.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2); celebrar(8); hablar('¡Qué limpio quedó!');
            setTimeout(function(){ if(ctx.rondaOk()) desbloquear('burbujas_win'); else ronda(); },1800);
          }
        }
        for(var k=0;k<(quieto?6:3);k++) setTimeout(crear,k*350);
        intervalo=intervaloPantalla(crear,quieto?1400:900);
        setTimeout(function(){ hablar(frase); },300);
      }
      ronda();
    }});
