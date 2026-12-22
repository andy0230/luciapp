  /* ---------- BORRADORES ----------
     Lo que está a medias se guarda solo (IndexedDB), por perfil y modo: 1 s después de cada cambio,
     al ocultarse la página, al cambiar de pantalla y antes del descanso. Sin IndexedDB, queda en memoria. */
  var _borrMem={}, _borrBD=null, _borrAct=null, _borrReloj=null;
  function borradorBD(cb){
    if(_borrBD){ cb(_borrBD); return; }
    try{ var rq=indexedDB.open('lucia_borradores',1);
      rq.onupgradeneeded=function(){ rq.result.createObjectStore('b'); };
      rq.onsuccess=function(){ _borrBD=rq.result; cb(_borrBD); };
      rq.onerror=function(){ cb(null); };
    }catch(e){ cb(null); }
  }
  function borradorPoner(clave,dato){   // dato null = borrar
    _borrMem[clave]=dato;
    borradorBD(function(bd){ if(!bd) return;
      try{ var st=bd.transaction('b','readwrite').objectStore('b'); if(dato) st.put(dato,clave); else st['delete'](clave); }catch(e){ registrarError('71-crear:borradorPoner',e); } });
  }
  function borradorLeer(clave,cb){
    if(clave in _borrMem){ cb(_borrMem[clave]); return; }
    borradorBD(function(bd){ if(!bd){ cb(null); return; }
      try{ var rq=bd.transaction('b').objectStore('b').get(clave);
        rq.onsuccess=function(){ cb(clave in _borrMem? _borrMem[clave] : (rq.result||null)); };
        rq.onerror=function(){ cb(null); };
      }catch(e){ cb(null); } });
  }
  function borradorOlvidar(prefijo){   // al borrar un perfil ('p0:') o todo ('')
    if(_borrAct && _borrAct.clave.indexOf(prefijo)===0) _borrAct=null;
    Object.keys(_borrMem).forEach(function(k){ if(k.indexOf(prefijo)===0) _borrMem[k]=null; });
    borradorBD(function(bd){ if(!bd) return;
      try{ var st=bd.transaction('b','readwrite').objectStore('b'), rq=st.getAllKeys();
        rq.onsuccess=function(){ rq.result.forEach(function(k){ if(String(k).indexOf(prefijo)===0) st['delete'](k); }); }; }catch(e){ registrarError('71-crear:borradorOlvidar',e); } });
  }
  function borradorClave(modo){ return 'p'+(perfilActual==null?'0':perfilActual)+':'+modo; }
  /* La pantalla de dibujo activa: {clave, datos():objeto|null, hay():bool, cambiado} */
  function borradorActivar(a){ borradorSoltar(); _borrAct=a; }
  function borradorCambio(){ if(!_borrAct) return; _borrAct.cambiado=true; if(_borrReloj) clearTimeout(_borrReloj); _borrReloj=_setTimeout(borradorGuardarYa,1000); }
  function borradorGuardarYa(){
    if(_borrReloj){ clearTimeout(_borrReloj); _borrReloj=null; }
    var a=_borrAct; if(!a || !a.cambiado) return;
    a.cambiado=false; try{ borradorPoner(a.clave,a.datos()); }catch(e){ registrarError('71-crear:borradorGuardarYa',e); }
  }
  function borradorSoltar(){ borradorGuardarYa(); _borrAct=null; }
  function borradorDescartar(){ if(!_borrAct) return; _borrAct.cambiado=false; borradorPoner(_borrAct.clave,null); }
  function borradorHayDibujo(){ try{ return !!(_borrAct && _borrAct.hay()); }catch(e){ return false; } }
  document.addEventListener('visibilitychange',function(){ if(document.hidden) borradorGuardarYa(); });
  window.addEventListener('pagehide',borradorGuardarYa);

  /* ---------- HOJA DE DIBUJO (Pintar, Dibuja conmigo y Trazar) ----------
     La tinta vive en una hoja aparte, en coordenadas centradas, que nunca se reescala: al girar
     el iPad o cambiar la ventana solo cambia cómo se muestra (sin deformar ni ir encogiendo).
     op = {wrap, cv, modo, color(), grosor(), fondo(ctx,w,h)?, encaje(w,h)?, extra()?, alDibujar()?, alPunto(p,k)?} */
  function hojaDibujo(op){
    var cv=op.cv, ctx=cv.getContext('2d'), W=0, H=0, dpr=window.devicePixelRatio||1;
    var tinta=document.createElement('canvas'), tx=tinta.getContext('2d'), area=null, res=dpr;  // área {x0,y0,x1,y1} de la hoja
    var caja=null, k=1, ox=0, oy=0, activo=null, tipo='', ux=0, uy=0;
    function unir(a,b){ return a? {x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)} : b; }
    function asegurar(r){
      var n=unir(area,{x0:Math.floor(r.x0),y0:Math.floor(r.y0),x1:Math.ceil(r.x1),y1:Math.ceil(r.y1)});
      if(area && n.x0===area.x0 && n.y0===area.y0 && n.x1===area.x1 && n.y1===area.y1) return;
      var w=n.x1-n.x0, h=n.y1-n.y0, rn=Math.min(res,Math.sqrt(12e6/(w*h)));   // Safari limita el tamaño de un canvas
      var c=document.createElement('canvas'); c.width=Math.round(w*rn); c.height=Math.round(h*rn);
      var x=c.getContext('2d');
      if(area) x.drawImage(tinta,(area.x0-n.x0)*rn,(area.y0-n.y0)*rn,(area.x1-area.x0)*rn,(area.y1-area.y0)*rn);
      tinta=c; tx=x; area=n; res=rn;
    }
    function encajar(){
      if(op.encaje){ var e=op.encaje(W,H); k=e.k; ox=e.ox; oy=e.oy; return; }
      k=caja? Math.min(1,W/(caja.x1-caja.x0),H/(caja.y1-caja.y0)) : 1;
      function centrar(total,a,b){ var min=-a*k, max=total-b*k; return min>max? (min+max)/2 : Math.max(min,Math.min(max,total/2)); }
      ox=caja? centrar(W,caja.x0,caja.x1) : W/2; oy=caja? centrar(H,caja.y0,caja.y1) : H/2;
      ox=Math.round(ox*dpr)/dpr; oy=Math.round(oy*dpr)/dpr;   // a píxel entero: la tinta no se emborrona
    }
    function repintar(){
      if(!W) return;
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,W,H);
      if(op.fondo) op.fondo(ctx,W,H);
      if(area) ctx.drawImage(tinta,ox+area.x0*k,oy+area.y0*k,(area.x1-area.x0)*k,(area.y1-area.y0)*k);
    }
    function medir(){
      var w=op.wrap.clientWidth, h=op.wrap.clientHeight;
      if(!w||!h||(w===W&&h===H)) return;
      activo=null; W=w; H=h; dpr=window.devicePixelRatio||1;
      cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr);
      encajar(); asegurar({x0:-ox/k,y0:-oy/k,x1:(W-ox)/k,y1:(H-oy)/k}); repintar();
    }
    function trazo(a,b){
      var color=op.color(), ancho=op.grosor()/k;
      [[ctx,dpr*k,dpr*ox,dpr*oy],[tx,res,-res*area.x0,-res*area.y0]].forEach(function(t){
        var c=t[0]; c.setTransform(t[1],0,0,t[1],t[2],t[3]); c.lineCap='round'; c.lineJoin='round';
        c.strokeStyle=color; c.fillStyle=color; c.lineWidth=ancho; c.beginPath();
        if(a){ c.moveTo(a.x,a.y); c.lineTo(b.x,b.y); c.stroke(); } else { c.arc(b.x,b.y,ancho/2,0,Math.PI*2); c.fill(); }
      });
      var m=ancho/2+1; caja=unir(caja,{x0:b.x-m,y0:b.y-m,x1:b.x+m,y1:b.y+m});
      if(op.alPunto) op.alPunto(b,k);
    }
    function pos(e){ var r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left-cv.clientLeft-ox)/k,y:(e.clientY-r.top-cv.clientTop-oy)/k}; }
    function soltar(e){ if(e.pointerId!==activo) return; activo=null; borradorCambio(); }
    cv.addEventListener('pointerdown',function(e){
      if(e.button>0 || !W) return;
      // Solo manda el dedo que empezó (la palma se ignora). El lápiz le quita el turno a un toque.
      if(activo!==null && e.pointerId!==activo && !(e.pointerType==='pen' && tipo==='touch')) return;
      e.preventDefault(); activo=e.pointerId; tipo=e.pointerType;
      try{ cv.setPointerCapture(e.pointerId); }catch(_){ registrarError('71-crear:soltar',_); }
      var p=pos(e); ux=p.x; uy=p.y; if(_borrAct) _borrAct.cambiado=true; if(op.alDibujar) op.alDibujar(); trazo(null,p);
    });
    cv.addEventListener('pointermove',function(e){
      if(e.pointerId!==activo) return;
      if(e.pointerType==='mouse' && e.buttons===0){ soltar(e); return; }
      e.preventDefault(); var p=pos(e); trazo({x:ux,y:uy},p); ux=p.x; uy=p.y;
    });
    cv.addEventListener('pointerup',soltar); cv.addEventListener('pointercancel',soltar); cv.addEventListener('lostpointercapture',soltar);

    var hoja={
      repintar:repintar,
      aPantalla:function(p){ return {x:ox+p.x*k,y:oy+p.y*k}; },
      hay:function(){ return !!caja; },
      limpiar:function(){ activo=null; if(area) { tx.setTransform(1,0,0,1,0,0); tx.clearRect(0,0,tinta.width,tinta.height); } caja=null; if(W){ encajar(); repintar(); } },
      datos:function(){
        if(!caja) return null;
        var x0=Math.max(area.x0,Math.floor(caja.x0)), y0=Math.max(area.y0,Math.floor(caja.y0));
        var w=Math.max(1,Math.min(area.x1,Math.ceil(caja.x1))-x0), h=Math.max(1,Math.min(area.y1,Math.ceil(caja.y1))-y0);
        var c=document.createElement('canvas'); c.width=Math.round(w*res); c.height=Math.round(h*res);
        c.getContext('2d').drawImage(tinta,(x0-area.x0)*res,(y0-area.y0)*res,c.width,c.height,0,0,c.width,c.height);
        return {x:x0,y:y0,w:w,h:h,img:c.toDataURL('image/png'),extra:op.extra?op.extra():null};
      },
      /* Recupera el borrador por debajo de lo que ya se haya pintado mientras cargaba. */
      restaurar:function(cb){
        var clave=borradorClave(op.modo);
        function fin(d){ if(cv.isConnected && cb) cb(d); }
        borradorLeer(clave,function(d){
          if(!d || !d.img || !cv.isConnected){ fin(null); return; }
          var img=new Image();
          img.onload=function(){
            if(!cv.isConnected) return;
            medir(); var r={x0:d.x,y0:d.y,x1:d.x+d.w,y1:d.y+d.h}; asegurar(r);
            tx.setTransform(res,0,0,res,-res*area.x0,-res*area.y0); tx.globalCompositeOperation='destination-over';
            tx.drawImage(img,d.x,d.y,d.w,d.h); tx.globalCompositeOperation='source-over';
            caja=unir(caja,r); encajar(); asegurar({x0:-ox/k,y0:-oy/k,x1:(W-ox)/k,y1:(H-oy)/k}); repintar(); fin(d);
          };
          img.onerror=function(){ fin(null); };
          img.src=d.img;
        });
      }
    };
    borradorActivar({clave:borradorClave(op.modo),datos:hoja.datos,hay:hoja.hay,cambiado:false});
    var obs=window.ResizeObserver? new ResizeObserver(function(){ if(!cv.isConnected){ obs.disconnect(); return; } medir(); }) : null;
    if(obs) obs.observe(op.wrap); else window.addEventListener('resize',function(){ if(cv.isConnected) medir(); });
    medir();
    return hoja;
  }

  /* ---------- TRAZAR ---------- */
  function trazar(){
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad('Trazar');
    var setL='ABC', idx=0, color='#4D8BFF', hoja=null;
    var letras=(configPerfil.dificultad==='reto'?'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ':'AEIOU').split('');
    var nums=(configPerfil.dificultad==='reto'?'0123456789':'123').split('');
    var numsSay=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'];
    function lista(){return setL==='ABC'?letras:nums;}
    var cont=document.createElement('div');cont.className='pintar';
    var tabs=document.createElement('div');tabs.className='tabs';
    var tA=document.createElement('button');tA.className='tab sel';tA.type='button';tA.textContent='ABC';
    var tN=document.createElement('button');tN.className='tab';tN.type='button';tN.textContent='123';
    tabs.appendChild(tA);tabs.appendChild(tN);
    var wrap=document.createElement('div');wrap.className='lienzo-wrap';
    var cv=document.createElement('canvas');wrap.appendChild(cv);
    var puntoDom=document.createElement('div');puntoDom.className='puntoinicio';puntoDom.style.display='none';wrap.appendChild(puntoDom);
    var tools=document.createElement('div');tools.className='herramientas';
    cont.appendChild(tabs);cont.appendChild(wrap);cont.appendChild(tools);app.appendChild(cont);
    var pal=['#4D8BFF','#FF5D5D','#3FC46B','#9B6BFF','#FF9F45'],palN=['azul','rojo','verde','morado','naranja'],sw=[];
    pal.forEach(function(hex,i){var t=document.createElement('button');t.className='tinta';t.type='button';t.style.background=hex;
      t.setAttribute('aria-label','Color '+palN[i]); t.setAttribute('aria-pressed',String(hex===color));
      if(hex===color)t.classList.add('sel');
      t.addEventListener('click',function(){color=hex;sw.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');});t.classList.add('sel');t.setAttribute('aria-pressed','true');});
      sw.push(t);tools.appendChild(t);});
    function tb(html,fn){var b=document.createElement('button');b.className='toolp';b.type='button';b.innerHTML=html;b.addEventListener('click',fn);tools.appendChild(b);return b;}
    function decir(){var ch=lista()[idx];hablar(setL==='ABC'?('letra '+ch):numsSay[parseInt(ch,10)]);}

    // ---- Validación geométrica aproximada del trazo ----
    // No hay reconocimiento caligráfico real: se compara, por coordenadas, el camino que
    // dibujó el dedo contra los píxeles de la guía (la letra/número gris de fondo).
    var fsActual=0, inicioPt=null, finPt=null, mascara=[], trazoPuntos=[];
    function distancia(a,b){ return Math.hypot(a.x-b.x,a.y-b.y); }
    function calcularMascara(ctx){
      var pts=[];
      try{
        var dpr=window.devicePixelRatio||1;
        var datos=ctx.getImageData(0,0,cv.width,cv.height).data;
        var paso=Math.max(6,Math.round(9*dpr));
        for(var y=0;y<cv.height;y+=paso){
          for(var x=0;x<cv.width;x+=paso){
            var i=(y*cv.width+x)*4;
            if(!(datos[i]>250 && datos[i+1]>250 && datos[i+2]>250)){ pts.push({x:x/dpr,y:y/dpr}); }
          }
        }
      }catch(e){ registrarError('71-crear:calcularMascara',e); }
      // Reduce a un número manejable de puntos representativos.
      if(pts.length>220){ var k=Math.ceil(pts.length/220); pts=pts.filter(function(_,i){return i%k===0;}); }
      return pts;
    }
    function calcularFin(pts,inicio){
      if(!pts.length) return inicio;
      var mejor=pts[0], mejorPunt=-Infinity;
      pts.forEach(function(p){ var punt=p.y+p.x*0.35; if(punt>mejorPunt){mejorPunt=punt; mejor=p;} });
      return mejor;
    }
    function validarTrazo(){
      var pts=hoja?trazoPuntos.map(hoja.aPantalla):[];
      if(pts.length<6) return {nivel:'bajo',score:0};
      var hol=configPerfil.dificultad==='reto'?1:1.4; var tolGuia=fsActual*0.17*hol, tolIni=fsActual*0.32*hol, tolFin=fsActual*0.36*hol, tolCobertura=fsActual*0.22*hol;
      var dentro=0;
      pts.forEach(function(p){ var min=Infinity;
        for(var i=0;i<mascara.length;i++){ var d=distancia(p,mascara[i]); if(d<min)min=d; if(min<tolGuia)break; }
        if(min<tolGuia) dentro++;
      });
      var pctGuia = dentro/pts.length;
      var cubiertos=0;
      mascara.forEach(function(m){ var min=Infinity;
        for(var i=0;i<pts.length;i++){ var d=distancia(m,pts[i]); if(d<min)min=d; if(min<tolCobertura)break; }
        if(min<tolCobertura) cubiertos++;
      });
      var pctCobertura = mascara.length? cubiertos/mascara.length : 0;
      var inicioOk = inicioPt ? distancia(pts[0],inicioPt) < tolIni : true;
      var finOk = finPt ? distancia(pts[pts.length-1],finPt) < tolFin : true;
      var score = pctCobertura*0.45 + pctGuia*0.30 + (inicioOk?0.125:0) + (finOk?0.125:0);
      var nivel = score>=0.55 ? 'alto' : (score>=0.28 ? 'medio' : 'bajo');
      return {nivel:nivel,score:score};
    }
    function tamLetra(w,h){ return Math.min(h*0.82,w*0.82); }
    function fondo(ctx,W,H){
      var ch=lista()[idx]; var fs=tamLetra(W,H); fsActual=fs;
      ctx.fillStyle='#E7E1F2';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='700 '+fs+'px Fredoka, sans-serif'; ctx.fillText(ch,W/2,H/2+fs*0.03);
      inicioPt={x:W/2-fs*0.32,y:H/2-fs*0.32};
      // punto de inicio: ayuda a saber por dónde empezar a trazar, sin exigir precisión.
      ctx.beginPath(); ctx.arc(inicioPt.x,inicioPt.y,7,0,Math.PI*2); ctx.fillStyle='#3FC46B'; ctx.fill();
      puntoDom.style.left=inicioPt.x+'px'; puntoDom.style.top=inicioPt.y+'px'; puntoDom.style.display='block';
      mascara=calcularMascara(ctx); finPt=calcularFin(mascara,inicioPt);
    }
    function guia(){ trazoPuntos=[]; if(!hoja) return; hoja.limpiar(); borradorDescartar(); }
    function ir(d){var L=lista();idx=(idx+d+L.length)%L.length;guia();if(hoja)hoja.repintar();decir();}
    tb('<span aria-hidden="true">⬅️</span><span class="solo-lector">Anterior</span>',function(){ir(-1);}); tb('<span aria-hidden="true">🧽</span><span class="solo-lector">Borrar</span>',function(){guia();}); tb('<span aria-hidden="true">➡️</span><span class="solo-lector">Siguiente</span>',function(){ir(1);});
    tb('<span aria-hidden="true">✅</span><span class="solo-lector">Listo</span>',function(){
      var r=validarTrazo();
      registrarStat('trazado', r.nivel==='alto');
      if(r.nivel==='alto'){ sonidoGane(); hablar('¡Muy bien!'); if(!reduce()){var rc=wrap.getBoundingClientRect(); chispas(rc.left+rc.width/2,rc.top+rc.height/2);} setTimeout(function(){ir(1);},900); }
      else if(r.nivel==='medio'){ sonidoBien(); hablar('¡Muy bien! Probemos otra vez'); setTimeout(function(){guia();decir();},900); }
      else { sonidoBien(); hablar('¡Lo intentaste! Vamos a hacerlo otra vez'); setTimeout(function(){guia();decir();},900); }
    });
    tA.addEventListener('click',function(){guia();setL='ABC';idx=0;marcarSet();if(hoja)hoja.repintar();decir();});
    tN.addEventListener('click',function(){guia();setL='123';idx=0;marcarSet();if(hoja)hoja.repintar();decir();});
    function marcarSet(){ tA.classList.toggle('sel',setL==='ABC'); tN.classList.toggle('sel',setL==='123'); }
    function iniciar(){var w=wrap.clientWidth,h=wrap.clientHeight;
      if(!w||!h){setTimeout(iniciar,50);return;}
      var fsBase=tamLetra(w,h), gr=Math.max(16,Math.round(w*0.035));
      hoja=hojaDibujo({wrap:wrap,cv:cv,modo:'trazar',fondo:fondo,
        color:function(){return color;}, grosor:function(){return gr;},
        encaje:function(W,H){ return {k:tamLetra(W,H)/fsBase,ox:W/2,oy:H/2}; },
        extra:function(){ return {set:setL,idx:idx,fs:fsBase,puntos:trazoPuntos}; },
        alPunto:function(p,k){ var u=trazoPuntos[trazoPuntos.length-1]; if(!u || distancia(u,p)*k>=4) trazoPuntos.push(p); }});
      setTimeout(hoja.repintar,300);   // por si la letra tarda en cargar su fuente
      hoja.restaurar(function(d){
        if(d && d.extra){ setL=d.extra.set==='123'?'123':'ABC'; idx=Math.max(0,Math.min(lista().length-1,d.extra.idx|0));
          trazoPuntos=(d.extra.puntos||[]).concat(trazoPuntos); if(d.extra.fs>0) fsBase=d.extra.fs; marcarSet(); hoja.repintar(); }
        decir(); });
    }
    setTimeout(iniciar,30);
  }

  /* ---------- PINTAR LIBRE ----------
     La hoja manda: arriba volver, deshacer, stickers y «Listo»; las herramientas van en un cajón.
     Dibuja sobre el motor (69-motor-dibujo.js). Estilos en 75-pintar.css. */
  var PINTAR_COLORES=[['#FF4D4D','rojo'],['#FF9F45','naranja'],['#FFD23F','amarillo'],['#4CC26B','verde'],['#4D8BFF','azul'],
    ['#A66CFF','morado'],['#FF7EC8','rosado'],['#A9744F','café'],['#333333','negro']];
  var PINTAR_TAMANOS=[[8,'delgado'],[18,'mediano'],[34,'grueso']];
  /* [pincel del motor, nombre, cuánto multiplica el tamaño, dibujo del objeto (la punta toma el color)] */
  var PINTAR_UTILES=[
    ['pincel','Pincel',1,'<path class="punta" d="M20 3C28 14 30 20 28 27H12C10 20 12 14 20 3Z"/><rect x="12" y="27" width="16" height="11" rx="2" fill="#E9E4F8"/><path d="M15 38h10l-1 32a4 4 0 0 1-8 0Z" fill="#C77DFF"/>'],
    ['crayon','Crayón',1.15,'<path class="punta" d="M20 3L29 22H11Z"/><rect x="9" y="22" width="22" height="50" rx="3" fill="#FF9F45"/><rect x="9" y="29" width="22" height="6" fill="#D97A1E"/>'],
    ['marcador','Marcador',1.7,'<path class="punta" d="M15 4h10l3 13H12Z"/><rect x="13" y="17" width="14" height="10" fill="#E9E4F8"/><rect x="8" y="27" width="24" height="45" rx="5" fill="#58C132"/><rect x="8" y="27" width="24" height="8" fill="#3F9A1F"/>'],
    ['aerosol','Aerosol',1.2,'<circle class="punta" cx="20" cy="6" r="4.5"/><circle class="punta" cx="9" cy="11" r="2.5"/><circle class="punta" cx="31" cy="11" r="2.5"/><rect x="15" y="14" width="10" height="9" rx="2" fill="#E9E4F8"/><rect x="7" y="23" width="26" height="46" rx="8" fill="#FF5D6C"/><rect x="12" y="66" width="16" height="6" rx="2" fill="#C93B4A"/>'],
    ['arcoiris','Pincel arcoíris',1.3,'<path d="M20 3C28 14 30 20 28 27H12C10 20 12 14 20 3Z" fill="#FFC800"/><path d="M14 13C11 19 11 23 12 27h6c-2-5-3-9-4-14Z" fill="#FF4D4D"/><path d="M26 13c3 6 3 10 2 14h-6c2-5 3-9 4-14Z" fill="#4D8BFF"/><rect x="12" y="27" width="16" height="11" rx="2" fill="#E9E4F8"/><rect x="15" y="38" width="10" height="11" fill="#FF4D4D"/><rect x="15" y="49" width="10" height="11" fill="#4CC26B"/><path d="M15 60h10v9a5 5 0 0 1-10 0Z" fill="#4D8BFF"/>'],
    ['borrador','Borrador (mantén pulsado para limpiar la hoja)',1.2,'<rect x="7" y="10" width="26" height="62" rx="7" fill="#FF86C0"/><path d="M7 17a7 7 0 0 1 7-7h12a7 7 0 0 1 7 7v17H7Z" fill="#fff"/><rect x="7" y="34" width="26" height="4" fill="#E2649F"/>']
  ];
  function PINTAR_UTILES_ICO(){ return '<svg viewBox="0 0 40 74" aria-hidden="true">'+PINTAR_UTILES[0][3]+'</svg>'; }
  var PINTAR_FONDOS=[
    ['hoja','Hoja blanca',function(c,w,h){ c.fillStyle='#FFFFFF'; c.fillRect(0,0,w,h); }],
    ['cielo','Cielo',function(c,w,h){ c.fillStyle='#CDEBFF'; c.fillRect(0,0,w,h); c.fillStyle='#FFFFFF';
      [[0.22,0.2],[0.72,0.34]].forEach(function(p){ var x=w*p[0], y=h*p[1], r=Math.min(w,h)*0.07;
        c.beginPath(); c.arc(x-r,y,r*0.8,0,6.3); c.arc(x,y-r*0.45,r,0,6.3); c.arc(x+r,y,r*0.8,0,6.3); c.fill(); });
      c.fillStyle='#A9E08A'; c.beginPath(); c.ellipse(w*0.5,h*1.04,w*0.8,h*0.16,0,0,6.3); c.fill(); }],
    ['mar','Mar',function(c,w,h){ c.fillStyle='#D8F1FF'; c.fillRect(0,0,w,h*0.3); c.fillStyle='#7CCBF0'; c.fillRect(0,h*0.3,w,h*0.7);
      c.strokeStyle='#FFFFFF'; c.lineWidth=Math.max(2,h*0.008); c.lineCap='round';
      [0.42,0.56,0.7].forEach(function(f,i){ for(var x=(i%2)*w*0.08; x<w; x+=w*0.2){ c.beginPath(); c.arc(x+w*0.05,h*f,w*0.035,0.25*Math.PI,0.75*Math.PI); c.stroke(); } });
      c.fillStyle='#F6D98B'; c.beginPath(); c.ellipse(w*0.5,h*1.03,w*0.75,h*0.14,0,0,6.3); c.fill(); }],
    ['noche','Noche',function(c,w,h){ c.fillStyle='#2F3270'; c.fillRect(0,0,w,h);
      var r=Math.min(w,h)*0.07; c.fillStyle='#FFE58A'; c.beginPath(); c.arc(w*0.82,h*0.18,r,0,6.3); c.fill();
      c.fillStyle='#2F3270'; c.beginPath(); c.arc(w*0.82+r*0.45,h*0.18-r*0.25,r*0.85,0,6.3); c.fill();
      var azar=motorAzar(7); c.fillStyle='#FFF4C2';
      for(var i=0;i<40;i++){ c.beginPath(); c.arc(azar()*w,azar()*h*0.8,1+azar()*Math.min(3,w*0.006),0,6.3); c.fill(); } }],
    ['cuadricula','Cuadrícula',function(c,w,h){ c.fillStyle='#FFFFFF'; c.fillRect(0,0,w,h); c.strokeStyle='#D9D3F0'; c.lineWidth=1;
      var p=Math.max(12,Math.min(48,Math.min(w,h)/8)); c.beginPath();
      for(var x=(w%p)/2;x<=w;x+=p){ c.moveTo(Math.round(x)+0.5,0); c.lineTo(Math.round(x)+0.5,h); }
      for(var y=(h%p)/2;y<=h;y+=p){ c.moveTo(0,Math.round(y)+0.5); c.lineTo(w,Math.round(y)+0.5); }
      c.stroke(); }]
  ];
  var ICO_VOLVER_P='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M24 9 L13 20 L24 31" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICO_ESTRELLA_P='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l4.7 9.8 10.8 1.4-7.9 7.5 2 10.7L20 28.2l-9.600 5.200 2-10.700-7.900-7.500 10.800-1.4Z" fill="#FFC800" stroke="#E0A400" stroke-width="2" stroke-linejoin="round"/></svg>';
  var ICO_COLGAR_P='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="7" width="30" height="26" rx="4" fill="#fff"/><rect x="9" y="11" width="22" height="18" rx="2" fill="#8FD3FF"/><circle cx="25" cy="16" r="3" fill="#FFC800"/><path d="M9 29l8-10 6 7 3-3 5 6Z" fill="#3F9A1F"/></svg>';

  /* obra = {id, url} para «Seguir pintando»: tiene su propio borrador (no pisa el de la hoja nueva)
     y al colgarlo se guarda como dibujo nuevo, sin tocar el original. */
  function pintarLibre(obra){
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad('Pintar');
    document.body.classList.add('lienzo-libre');
    _crea={modo:'dibujar',dib:false,crear:false}; instalarGuardiaCrear();
    var util=PINTAR_UTILES[0], color=PINTAR_COLORES[0][0], tam=PINTAR_TAMANOS[1][0], sticker=null, fondo=PINTAR_FONDOS[0];
    var motor=null, colgado=!!obra, modoBorr=obra? 'obra'+obra.id : 'dibujar';

    function boton(clase,etiqueta,html,fn){ return el('button',{clase:clase,attrs:{type:'button','aria-label':etiqueta},html:html,on:{click:fn}}); }
    var raiz=el('div',{clase:'libre'});
    var bDes=boton('libre-b','Deshacer',ICO_DESHACER,function(){ sonidoTap(); if(motor) motor.deshacer(); });
    var bStk=boton('libre-b','Stickers',ICO_ESTRELLA_P,function(){ sonidoTap(); cajonStickers(); });
    var bListo=boton('libre-b libre-listo','Listo, colgar mi dibujo',ICO_COLGAR_P,colgar);
    raiz.appendChild(el('div',{clase:'libre-top'},[
      boton('libre-b libre-volver','Volver',ICO_VOLVER_P,function(){ btnAtras.click(); }),
      el('div',{clase:'libre-der'},[bDes,bStk,bListo])]));

    var wrap=el('div',{clase:'lienzo-wrap libre-hoja'}), cv=document.createElement('canvas');
    cv.setAttribute('aria-label','Hoja para pintar'); wrap.appendChild(cv); raiz.appendChild(wrap);

    function marcar(lista,cual){ lista.forEach(function(b){ var si=b===cual; b.classList.toggle('sel',si); b.setAttribute('aria-pressed',String(si)); }); }
    function aplicar(){
      raiz.style.setProperty('--punta',color);
      if(!motor) return;
      motor.color(color); motor.tamano(tam*(sticker?1.3:util[2])); motor.pincel(sticker?'sello':util[0], sticker||undefined);
    }

    /* herramientas, tamaños y colores */
    var cajon=el('div',{clase:'libre-cajon'});
    var gUtil=el('div',{clase:'libre-utiles',attrs:{role:'group','aria-label':'Herramientas'}});
    var botonesUtil=PINTAR_UTILES.map(function(u){
      var b=boton('libre-util',u[1],'<svg viewBox="0 0 40 74" aria-hidden="true">'+u[3]+'</svg>',function(){
        util=u; sticker=null; marcar(botonesUtil,b); marcar([bStk],null); sonidoPop(); aplicar(); });
      b.setAttribute('data-util',u[0]); gUtil.appendChild(b); return b; });
    var gTam=el('div',{clase:'libre-tams',attrs:{role:'group','aria-label':'Grosor'}});
    var botonesTam=PINTAR_TAMANOS.map(function(t,i){
      var b=boton('libre-tam','Trazo '+t[1],'<i style="width:'+(10+i*13)+'px;height:'+(10+i*13)+'px"></i>',function(){ tam=t[0]; marcar(botonesTam,b); sonidoTap(); aplicar(); });
      gTam.appendChild(b); return b; });
    var gCol=el('div',{clase:'libre-colores',attrs:{role:'group','aria-label':'Colores'}});
    var botonesCol=PINTAR_COLORES.map(function(c){
      var b=boton('libre-color','Color '+c[1],'',function(){ color=c[0]; marcar(botonesCol.concat(bArco),b); sonidoTap(); aplicar(); });
      b.style.setProperty('--c',c[0]); gCol.appendChild(b); return b; });
    var bArco=boton('libre-color libre-arco','Más colores, abre el arcoíris','<i></i>',function(){ sonidoTap();
      abrirEspectro({color:color,alElegir:function(hex){ color=hex; marcar(botonesCol.concat(bArco),bArco); aplicar(); }}); });
    gCol.appendChild(bArco);
    cajon.appendChild(gUtil); cajon.appendChild(gTam); cajon.appendChild(gCol); raiz.appendChild(cajon);
    marcar(botonesUtil,botonesUtil[0]); marcar(botonesTam,botonesTam[1]); marcar(botonesCol.concat(bArco),botonesCol[0]); marcar([bStk],null);

    /* mantener pulsado el borrador 1 s limpia la hoja (se puede deshacer) */
    var bBorr=botonesUtil[botonesUtil.length-1], reloj=null;
    function soltarBorr(){ if(reloj){ window.clearTimeout(reloj); reloj=null; } bBorr.classList.remove('llenando'); }
    bBorr.addEventListener('pointerdown',function(){ soltarBorr(); bBorr.classList.add('llenando');
      reloj=_setTimeout(function(){ soltarBorr(); if(!bBorr.isConnected || !motor || !motor.limpiar()) return;
        sonidoBien(); hablar('Hoja limpia. Con la flecha vuelve tu dibujo.'); },1000); });
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ bBorr.addEventListener(ev,soltarBorr); });
    raiz.addEventListener('contextmenu',function(e){ e.preventDefault(); });

    function cajonStickers(){
      var viejo=raiz.querySelector('.col-cajon'); if(viejo){ viejo.remove(); return; }
      var caj=el('div',{clase:'col-cajon',attrs:{role:'dialog','aria-label':'Stickers'}}), rejilla=el('div',{clase:'col-cajon-grid'});
      COL_STICKERS.forEach(function(s){
        rejilla.appendChild(el('button',{clase:'col-cajon-s',texto:s.e,attrs:{type:'button','aria-label':'Sticker: '+s.n.replace(/^(el|la|los|las) /,'')},on:{click:function(){
          caj.remove(); sticker=s.e; marcar(botonesUtil,null); marcar([bStk],bStk); sonidoPop(); aplicar(); hablar('Toca la hoja para poner '+s.n+'.'); }}}));
      });
      caj.appendChild(rejilla);
      caj.appendChild(boton('col-cajon-x','Cerrar stickers','<span aria-hidden="true">✕</span>',function(){ sonidoTap(); caj.remove(); }));
      raiz.appendChild(caj); hablar('Elige un sticker');
    }

    /* fondos: se ofrecen mientras la hoja está en blanco */
    var gFondo=el('div',{clase:'libre-fondos',attrs:{role:'group','aria-label':'Fondo de la hoja'}});
    var botonesFondo=PINTAR_FONDOS.map(function(f){
      var mini=document.createElement('canvas'); mini.width=mini.height=112; f[2](mini.getContext('2d'),112,112);
      var b=boton('libre-fondo','Fondo: '+f[1].toLowerCase(),'',function(){ fondo=f; marcar(botonesFondo,b); sonidoTap(); hablar(f[1]); if(motor) motor.repintar(); });
      b.appendChild(mini); gFondo.appendChild(b); return b; });
    marcar(botonesFondo,botonesFondo[0]); gFondo.hidden=true; wrap.appendChild(gFondo);

    function colgar(){
      if(!motor || !motor.hay()){ sonidoTap(); hablar('Primero haz un dibujo.'); return; }
      if(colgado){ sonidoTap(); hablar('Ya está en tu exposición.'); return; }
      colgado=true;
      var url=motor.aPNG(LADO_GRANDE);
      agregarAGaleria(url,function(ok){
        if(!ok){ colgado=false; hablar('Tu exposición está llena. Pídele a un adulto que guarde algunos dibujos.'); return; }
        _crea.dib=false; if(!raiz.isConnected) return;
        borradorDescartar();
        var marco=el('div',{clase:'libre-marco'}), img=new Image(); img.alt='Tu dibujo colgado'; img.src=url; marco.appendChild(img);
        var pared=el('button',{clase:'libre-pared',attrs:{type:'button','aria-label':'Seguir pintando'},on:{click:function(){ pared.remove(); }}},[marco]);
        raiz.appendChild(pared); sonidoGane(); hablar('¡Lo colgamos en tu exposición!');
        setTimeout(function(){ pared.remove(); },2800);
      });
    }

    raiz.appendChild(el('h1',{clase:'solo-lector',texto:'Pintar'}));
    app.appendChild(raiz);

    function iniciar(){
      if(!cv.isConnected) return;
      if(!wrap.clientWidth||!wrap.clientHeight){ setTimeout(iniciar,50); return; }
      motor=crearMotor(cv,{fondo:function(c,w,h){ fondo[2](c,w,h); },
        alEmpezar:function(){ gFondo.hidden=true; colgado=false; _crea.dib=true; if(_borrAct) _borrAct.cambiado=true; }});
      aplicar();
      var clave=borradorClave(modoBorr);
      borradorActivar({clave:clave,cambiado:false,hay:motor.hay,
        datos:function(){ if(!motor.hay()) return null; var d=motor.estado(); d.fondo=fondo[0]; return d; }});
      var act=_borrAct;
      function listo(){ if(!cv.isConnected) return;
        motor.alCambiar(function(){ colgado=false; _crea.dib=motor.hay(); gFondo.hidden=motor.hay(); borradorCambio(); });
        gFondo.hidden=motor.hay(); }
      function desdeObra(){   // la imagen entra debajo de la tinta, encajada en la hoja
        var im=new Image();
        im.onload=function(){
          if(!cv.isConnected) return;
          var L=Math.max(window.screen.width||0,window.screen.height||0,600), e=Math.min(wrap.clientWidth/im.width,wrap.clientHeight/im.height);
          var w=im.width*e/L, h=im.height*e/L, c=document.createElement('canvas'); c.width=im.width; c.height=im.height; c.getContext('2d').drawImage(im,0,0);
          motor.cargar({v:1,lado:L,trazos:[],base:{x:0.5-w/2,y:0.5-h/2,w:w,h:h,img:c.toDataURL('image/png')}}).then(function(){ motor.repintar(); listo(); });
        };
        im.onerror=listo; im.src=obra.url;
      }
      borradorLeer(clave,function(d){
        if(!cv.isConnected || act!==_borrAct){ listo(); return; }
        if(!d){ if(obra) desdeObra(); else listo(); return; }
        colgado=false;
        var f=PINTAR_FONDOS.filter(function(x){ return x[0]===d.fondo; })[0];
        if(f){ fondo=f; marcar(botonesFondo,botonesFondo[PINTAR_FONDOS.indexOf(f)]); }
        if(!d.trazos && d.img){   // borrador de la versión anterior: entra como imagen de fondo de la tinta
          var L=Math.max(window.screen.width||0,window.screen.height||0,600);
          d={v:1,lado:L,trazos:[],base:{x:d.x/L+0.5,y:d.y/L+0.5,w:d.w/L,h:d.h/L,img:d.img}};
        }
        motor.cargar(d).then(function(ok){ if(ok) _crea.dib=true; motor.repintar(); listo(); });
      });
    }
    setTimeout(iniciar,30);
    _setTimeout(function(){ if(raiz.isConnected) hablar('¡A pintar!'); },250);
  }

  /* ---------- PINTAR ---------- */
  /* Estado de "trabajo sin guardar" de Pintar y Dibuja conmigo (lo lee guardiaSalida, ver irA en 30-ui.js). */
  var _crea={modo:'',dib:false,crear:false};
  function crearSucio(){ return (_crea.modo==='dibujar'&&_crea.dib)||(_crea.modo==='crear'&&_crea.crear)||(_crea.modo==='colorear'&&colSucio()); }
  function instalarGuardiaCrear(){ guardiaSalida=crearSucio; }
  function pintar(vistaInicial){
    if(!vistaInicial || vistaInicial==='dibujar'){ pintarLibre(); return; }
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad(vistaInicial==='galeria'?'Mi exposición':(vistaInicial==='crear'?'Dibuja conmigo':'Colorear'));
    _crea={modo:'',dib:false,crear:false}; instalarGuardiaCrear();
    var modo='colorear', color='#FF4D4D';
    var cont=document.createElement('div');cont.className='pintar';
    var tabs=document.createElement('div');tabs.className='tabs';
    var tDib=document.createElement('button');tDib.className='tab';tDib.type='button';tDib.innerHTML='<span aria-hidden="true">✏️</span> Pintar';
    var tCol=document.createElement('button');tCol.className='tab';tCol.type='button';tCol.innerHTML='<span aria-hidden="true">🖍️</span> Colorear';
    var tCrea=document.createElement('button');tCrea.className='tab';tCrea.type='button';tCrea.innerHTML='<span aria-hidden="true">🙂</span> Conmigo';
    var tGal=document.createElement('button');tGal.className='tab';tGal.type='button';tGal.innerHTML='<span aria-hidden="true">🖼️</span> Exposición';
    tabs.appendChild(tDib);tabs.appendChild(tCol);tabs.appendChild(tCrea);tabs.appendChild(tGal);
    var wrap=document.createElement('div');wrap.className='lienzo-wrap';
    var tools=document.createElement('div');tools.className='herramientas';
    /* Encabezado «Mundos»: banner Algodón con Cami (la guía de Crear) y el nombre de lo que se hace */
    var cab=el('header',{clase:'mundo-cab crea-cab'});
    var cabT=el('h1',{texto:'Pintar'}), cabS=el('p',{texto:''});
    cab.appendChild(el('div',{clase:'mc-txt'},[cabT,cabS]));
    var cabPj=personaje('cami','feliz',96); cabPj.classList.add('mc-pj'); cab.appendChild(cabPj);
    _setTimeout(function(){ animarPersonaje(cabPj.querySelector('svg'),'saluda'); },300);
    var TITULOS={dibujar:['Pintar','Pinta lo que quieras'],colorear:['Colorear','Elige un dibujo y píntalo'],crear:['Dibuja conmigo','Paso a paso'],galeria:['Mi exposición','Tus dibujos colgados']};
    cont.appendChild(cab);
    cont.appendChild(tabs);cont.appendChild(wrap);cont.appendChild(tools);app.appendChild(cont);

    /* Barra de herramientas en secciones con título corto e ícono */
    function grupo(ico,tit,clase){ var g=el('div',{clase:'herr-grupo '+(clase||''),attrs:{role:'group','aria-label':tit}});
      g.appendChild(el('div',{clase:'herr-tit',html:'<span aria-hidden="true">'+ico+'</span> '+tit}));
      var f=el('div',{clase:'herr-fila'}); g.appendChild(f); tools.appendChild(g); return f; }
    function paleta(fila){ var pal=['#FF4D4D','#FF9F45','#FFD23F','#4CC26B','#4D8BFF','#A66CFF','#FF7EC8','#A9744F','#333333'],arr=[];
      var nombres=['rojo','naranja','amarillo','verde','azul','morado','rosado','café','negro'];
      var mas=el('button',{clase:'tinta tinta-mas',attrs:{'aria-label':'Más colores, abre el arcoíris','aria-pressed':'false'},html:'<span class="mas-centro"></span>'});
      function marcarMas(){ var propio=pal.indexOf(color)<0 && color!=='#FFFFFF'; mas.classList.toggle('sel',propio); mas.setAttribute('aria-pressed',String(propio));
        mas.querySelector('.mas-centro').style.background=propio?color:''; }
      fila.appendChild(mas);
      pal.forEach(function(hex,i){var t=document.createElement('button');t.className='tinta';t.type='button';t.style.setProperty('--c',hex);
        t.setAttribute('aria-label','Color '+nombres[i]); t.setAttribute('aria-pressed',String(hex===color));
        if(hex===color)t.classList.add('sel');
        t.addEventListener('click',function(){color=hex;arr.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');});t.classList.add('sel');t.setAttribute('aria-pressed','true');marcarMas();});
        arr.push(t);fila.appendChild(t);});
      mas.addEventListener('click',function(){ sonidoTap();
        abrirEspectro({color:color,alElegir:function(hex){ color=hex; arr.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');}); marcarMas(); }}); });
      marcarMas(); arr.marcar=marcarMas; return arr; }
    function toolBtn(html,fn,padre){var b=document.createElement('button');b.className='toolp';b.type='button';b.innerHTML=html;b.addEventListener('click',fn);(padre||tools).appendChild(b);return b;}
    /* Acciones que borran: piden un segundo toque (el botón tiembla y avisa). */
    function toolBtnDoble(html,fn,padre){ var armado=false, b=toolBtn(html,function(){
      if(!armado){ armado=true; b.classList.add('armado'); animarTap(b,'mal',450); hablar('¿Borrar todo? Toca otra vez'); _setTimeout(function(){ armado=false; b.classList.remove('armado'); },3000); return; }
      armado=false; b.classList.remove('armado'); fn(); },padre); return b; }
    function limpiarBanner(){ borradorSoltar(); var b=cont.querySelector('.crea-banner'); if(b) b.remove(); colorearCerrar(cont); }
    function entrar(m){ modo=m; _crea.modo=m; _crea.dib=false; _crea.crear=false; instalarGuardiaCrear();
      cont.classList.toggle('pintar-galeria',m==='galeria'); cont.setAttribute('data-modo',m);
      var tt=TITULOS[m]||TITULOS.dibujar; cabT.textContent=tt[0]; cabS.textContent=tt[1];
      tDib.classList.toggle('sel',m==='dibujar'); tCol.classList.toggle('sel',m==='colorear'); tCrea.classList.toggle('sel',m==='crear'); tGal.classList.toggle('sel',m==='galeria');
      [tDib,tCol,tCrea,tGal].forEach(function(t){ t.setAttribute('aria-pressed',String(t.classList.contains('sel'))); }); 
      var ts=tabs.querySelector('.tab.sel'); if(ts && tabs.scrollWidth>tabs.clientWidth) tabs.scrollLeft=Math.max(0,ts.offsetLeft-26); }

    /* Colorear v3 vive en 72-colorear.js (galería, pinceles mágicos, stickers, celebración). */
    function verColorear(){
      limpiarBanner(); entrar('colorear');
      wrap.style.cssText='';wrap.innerHTML='';tools.innerHTML='';
      colorearAbrir(cont);
    }

    var PASOS_CREAR=[
      'Vamos a hacer una cara. Dibuja un círculo grande para la cabeza.',
      'Ahora pon dos ojos.','Ahora una nariz.','Ahora una boca sonriendo.','¡Ya casi! Agrega el pelo.'
    ];
    function verCrear(){
      limpiarBanner(); entrar('crear');
      wrap.style.cssText='';wrap.innerHTML='';tools.innerHTML='';
      var banner=document.createElement('div');banner.className='prompt crea-banner';
      cont.insertBefore(banner,wrap);
      var cv=document.createElement('canvas');wrap.appendChild(cv);
      paleta(grupo('🎨','Colores','herr-colores'));
      var pasoIdx=0, hoja=null;
      function actualizarBanner(){ banner.innerHTML='<span class="sp" aria-hidden="true">'+ICONO_ALTAVOZ+'</span><span class="prompt-t">'+PASOS_CREAR[pasoIdx]+'</span>'; hablar(PASOS_CREAR[pasoIdx]); }
      banner.addEventListener('click',function(){hablar(PASOS_CREAR[pasoIdx]);});
      function limpiar(){ if(hoja){ hoja.limpiar(); borradorDescartar(); } }
      var fh=grupo('🧰','Pasos','herr-acciones');
      var btnListo=toolBtn('<span aria-hidden="true">✅</span><span class="solo-lector">Listo, sigo</span>',function(){
        if(pasoIdx<PASOS_CREAR.length-1){ sonidoBien(); pasoIdx++; actualizarBanner(); if(hoja && hoja.hay()) borradorCambio(); }
        else { sonidoGane(); hablar('¡Mira tu dibujo! Qué bonito');
          if(!reduce()){ var r=btnListo.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2); }
          try{ var url=cv.toDataURL('image/png'); agregarAGaleria(url,function(ok){ if(ok && cv.isConnected) borradorDescartar(); desbloquear('crea_win'); }); _crea.crear=false; }catch(e){ registrarError('71-crear:limpiar',e); }
          btnListo.disabled=true; btnListo.style.opacity='.5';
        }
      },fh);
      toolBtnDoble(ICO_LIMPIAR,function(){ pasoIdx=0; limpiar(); _crea.crear=false; actualizarBanner(); btnListo.disabled=false; btnListo.style.opacity='1'; },fh);
      function iniciar(){ if(!wrap.clientWidth||!wrap.clientHeight){setTimeout(iniciar,50);return;}
        if(!cv.isConnected) return;
        hoja=hojaDibujo({wrap:wrap,cv:cv,modo:'crear',color:function(){return color;},grosor:function(){return 14;},
          extra:function(){ return {paso:pasoIdx}; }, alDibujar:function(){ _crea.crear=true; }});
        hoja.restaurar(function(d){ if(!d) return; _crea.crear=true;
          if(d.extra){ pasoIdx=Math.max(0,Math.min(PASOS_CREAR.length-1,d.extra.paso|0)); actualizarBanner(); } });
      }
      setTimeout(iniciar,30); actualizarBanner();
    }

    function verGaleria(){
      limpiarBanner(); entrar('galeria');
      tools.innerHTML=''; wrap.innerHTML=''; wrap.style.cssText='overflow-y:auto; align-items:flex-start; justify-content:flex-start;';
      var gal=cargarGaleria().slice().reverse();
      if(gal.length===0){
        var v=document.createElement('div');v.className='galeria-vacio';v.style.width='100%';
        v.innerHTML='<div class="vacio-ico" aria-hidden="true">🖼️</div><p class="vacio-t">¡Aquí se cuelgan tus dibujos!</p>'; hablar('Aquí se cuelgan tus dibujos. Pinta algo y guárdalo.');
        v.appendChild(el('button',{clase:'btng primario',html:'<span aria-hidden="true">🎨</span> Pintar',on:{click:function(){ sonidoTap(); irA(pintarLibre); }}}));
        wrap.appendChild(v);
      }else{
        var grid=document.createElement('div');grid.className='galeria-grid';
        gal.forEach(function(item,i){
          var b=el('button',{clase:'galeria-item',attrs:{type:'button','aria-label':'Ver dibujo '+(i+1)+' de '+gal.length},on:{click:function(){ sonidoTap(); verImagen(gal,i); }}});
          var im=new Image(); im.alt=''; im.loading='lazy'; im.src=item.url; b.appendChild(im);
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
      }
    }
    /* Pantalla completa: se pasa con el dedo o con las flechas. */
    function verImagen(lista,indice){
      var i=indice, actual=null, x0=null;
      var img=new Image(); img.alt='Dibujo';
      function b(clase,etiqueta,html,fn){ return el('button',{clase:'ver-b '+clase,attrs:{type:'button','aria-label':etiqueta},html:html,on:{click:fn}}); }
      var antes=b('ver-antes','Dibujo anterior',ICO_VOLVER_P,function(){ sonidoTap(); ir(-1); });
      var despues=b('ver-despues','Dibujo siguiente',ICO_VOLVER_P,function(){ sonidoTap(); ir(1); });
      var lienzo=el('div',{clase:'ver-lienzo'},[img]);
      var ov=el('div',{clase:'ver-obra de-pantalla',attrs:{role:'dialog','aria-modal':'true','aria-label':'Tu dibujo'}},[
        lienzo, antes, despues,
        b('ver-cerrar','Cerrar','<span aria-hidden="true">✕</span>',function(){ sonidoTap(); ov.remove(); }),
        el('div',{clase:'ver-pie'},[
          b('ver-seguir','Seguir pintando',PINTAR_UTILES_ICO(),function(){ sonidoTap(); var o=actual; ov.remove(); irA(function(){ pintarLibre(o); }); }),
          b('ver-adultos','Para adultos: compartir o borrar','<span aria-hidden="true">🔒</span>',function(){ var o=actual; ov.remove(); puertaPadres(function(){ pintar('galeria'); obraAdultos(o); },function(){ pintar('galeria'); }); })
        ])]);
      function mostrar(){
        var item=lista[i]; actual={id:item.id,url:item.url};
        img.src=item.url; antes.hidden=i===0; despues.hidden=i===lista.length-1;
        if(item.hd){ var yo=actual; galeriaLeerGrande(galeriaClave(item.id),function(u){ if(u && actual===yo){ yo.url=u; img.src=u; } }); }
      }
      function ir(d){ var j=Math.max(0,Math.min(lista.length-1,i+d)); if(j!==i){ i=j; mostrar(); } }
      lienzo.addEventListener('pointerdown',function(e){ x0=e.clientX; try{ lienzo.setPointerCapture(e.pointerId); }catch(err){ registrarError('71-crear:verImagen',err); } });
      lienzo.addEventListener('pointerup',function(e){ if(x0===null) return; var dx=e.clientX-x0; x0=null; if(Math.abs(dx)>50) ir(dx<0?1:-1); });
      lienzo.addEventListener('pointercancel',function(){ x0=null; });
      document.body.appendChild(ov); mostrar();
    }
    /* Ya con PIN: guardar en Fotos o compartir, o borrar. */
    function obraAdultos(obra){
      var ov=el('div',{clase:'overlay de-pantalla',attrs:{role:'dialog','aria-modal':'true','aria-label':'Opciones del dibujo'}});
      var im=new Image(); im.alt='Dibujo'; im.src=obra.url;
      var compartir=el('button',{clase:'btn-adulto primario',texto:'Guardar o compartir',on:{click:function(){ compartirDibujo(obra); }}});
      var borrar=el('button',{clase:'btn-adulto peligro',texto:'Borrar dibujo',on:{click:function(){
        ov.remove(); confirmar('¿Borrar este dibujo? No se puede deshacer.','Borrar',function(){
          guardarGaleria(cargarGaleria().filter(function(g){ return g.id!==obra.id; }));
          galeriaOlvidar(galeriaClave(obra.id)); borradorPoner(borradorClave('obra'+obra.id),null); pintar('galeria'); }); }}});
      ov.appendChild(el('div',{clase:'overlay-card adulto ver-opciones'},[ im,
        el('div',{clase:'overlay-btns'},[compartir,borrar,el('button',{clase:'btn-adulto',texto:'Cerrar',on:{click:function(){ ov.remove(); }}})]) ]));
      document.body.appendChild(ov);
      galeriaLeerGrande(galeriaClave(obra.id),function(u){ if(u){ obra.url=u; im.src=u; } });
    }
    /* Debe llamarse directamente desde un toque: así lo exige navigator.share. */
    function compartirDibujo(obra){
      var partes=obra.url.split(','), tipo=partes[0].slice(5,partes[0].indexOf(';')), bin=atob(partes[1]), bytes=new Uint8Array(bin.length);
      for(var n=0;n<bin.length;n++) bytes[n]=bin.charCodeAt(n);
      var nombre='dibujo-'+fechaLocal(new Date(obra.id))+(tipo==='image/png'?'.png':'.jpg');
      function descargar(){
        var url=URL.createObjectURL(new Blob([bytes],{type:tipo})), a=el('a',{attrs:{href:url,download:nombre}});
        document.body.appendChild(a); a.click(); a.remove(); _setTimeout(function(){ URL.revokeObjectURL(url); },4000);
      }
      try{
        var archivos=[new File([bytes],nombre,{type:tipo})];
        if(navigator.share && navigator.canShare && navigator.canShare({files:archivos})){
          navigator.share({files:archivos}).catch(function(e){ if(!e || e.name!=='AbortError'){ registrarError('71-crear:compartirDibujo',e); descargar(); } });
          return;
        }
      }catch(e){ registrarError('71-crear:compartirDibujo',e); }
      descargar();
    }

    /* Cambiar de pestaña abandona el trabajo actual: pasa por irA (pregunta si hay algo sin guardar). */
    tDib.addEventListener('click',function(){ irA(pintarLibre); });
    tCol.addEventListener('click',function(){ if(modo!=='colorear') irA(verColorear); else irA(colGaleria); });
    tCrea.addEventListener('click',function(){ if(modo!=='crear') irA(verCrear); });
    tGal.addEventListener('click',function(){ if(modo!=='galeria') irA(verGaleria); });
    if(vistaInicial==='galeria') verGaleria(); else if(vistaInicial==='colorear') verColorear(); else verCrear();
  }
  function exposicion(){ pintar('galeria'); }

  var ICO_LIMPIAR='<span aria-hidden="true">🧹</span><span class="solo-lector">Limpiar (toca dos veces)</span>';
  /* Guarda en "Mi exposición" (no descarga archivos: eso lo hace un adulto). Lo usa Colorear. */
  function guardarEnExposicion(url,ev,alOk){
    agregarAGaleria(url,function(ok){
      if(ok){ if(alOk) alOk(); sonidoBien(); if(!reduce()) chispas(ev&&ev.clientX?ev.clientX:window.innerWidth/2,ev&&ev.clientY?ev.clientY:window.innerHeight/2);
        hablar('¡Lo colgamos en tu exposición!'); reaccionCami(); }
      else { hablar('Tu exposición está llena. Pídele a un adulto que guarde algunos dibujos.'); }
    });
  }
  /* Cami (el camaleón) toma el color que elijas. */
  function reaccionCami(color){ var c=document.querySelector('#app .pj-cami'); if(!c) return; if(color) c.style.setProperty('--cami',color); animarPersonaje(c,'celebra'); }
