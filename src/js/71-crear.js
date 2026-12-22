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

  /* ---------- PINTAR ---------- */
  /* Estado de "trabajo sin guardar" de Pintar y Dibuja conmigo (lo lee guardiaSalida, ver irA en 30-ui.js). */
  var _crea={modo:'',dib:false,crear:false};
  function crearSucio(){ return (_crea.modo==='dibujar'&&_crea.dib)||(_crea.modo==='crear'&&_crea.crear)||(_crea.modo==='colorear'&&colSucio()); }
  function instalarGuardiaCrear(){ guardiaSalida=crearSucio; }
  function pintar(vistaInicial){
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad(vistaInicial==='galeria'?'Mi exposición':'Pintar');
    _crea={modo:'',dib:false,crear:false}; instalarGuardiaCrear();
    var modo='dibujar', color='#FF4D4D', grosor=14, ultimoGrosor=14;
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
        t.addEventListener('click',function(){color=hex;if(modo==='dibujar')grosor=ultimoGrosor;arr.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');});t.classList.add('sel');t.setAttribute('aria-pressed','true');marcarMas();});
        arr.push(t);fila.appendChild(t);});
      mas.addEventListener('click',function(){ sonidoTap();
        abrirEspectro({color:color,alElegir:function(hex){ color=hex; if(modo==='dibujar')grosor=ultimoGrosor; arr.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');}); marcarMas(); }}); });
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

    function verDibujar(){
      limpiarBanner(); entrar('dibujar');
      wrap.style.cssText='';wrap.innerHTML='';tools.innerHTML='';
      var cv=document.createElement('canvas');wrap.appendChild(cv);
      var sw=paleta(grupo('🎨','Colores','herr-colores'));
      var fp=grupo('🖌️','Pincel','herr-pincel');
      var tams=[{v:6,d:8,n:'Pincel delgado'},{v:14,d:16,n:'Pincel mediano'},{v:26,d:26,n:'Pincel grueso'}],tb=[];
      tams.forEach(function(o){var b=document.createElement('button');b.className='tam';b.type='button';
        b.innerHTML='<span class="pt" style="width:'+o.d+'px;height:'+o.d+'px"></span>';
        b.setAttribute('aria-label',o.n); b.setAttribute('aria-pressed',String(o.v===grosor));
        if(o.v===grosor)b.classList.add('sel');
        b.addEventListener('click',function(){grosor=o.v;ultimoGrosor=o.v;tb.forEach(function(x){x.classList.remove('sel');x.setAttribute('aria-pressed','false');});b.classList.add('sel');b.setAttribute('aria-pressed','true');});
        tb.push(b);fp.appendChild(b);});
      var fh=grupo('🧰','Herramientas','herr-acciones');
      toolBtn('<span aria-hidden="true">🧽</span><span class="solo-lector">Borrador</span>',function(){color='#FFFFFF';grosor=30;sw.forEach(function(s){s.classList.remove('sel');s.setAttribute('aria-pressed','false');});sw.marcar();},fh);
      var hoja=null;
      toolBtnDoble(ICO_LIMPIAR,function(){ if(hoja){ hoja.limpiar(); borradorDescartar(); } _crea.dib=false;hablar('Hoja limpia');},fh);
      toolBtn(ICO_GUARDAR,function(ev){ try{ guardarEnExposicion(cv.toDataURL('image/png'),ev,function(){ _crea.dib=false; if(cv.isConnected) borradorDescartar(); }); }catch(e){ registrarError('71-crear:verDibujar',e); } },fh);
      function iniciar(){ if(!wrap.clientWidth||!wrap.clientHeight){setTimeout(iniciar,50);return;}
        if(!cv.isConnected) return;
        hoja=hojaDibujo({wrap:wrap,cv:cv,modo:'dibujar',color:function(){return color;},grosor:function(){return grosor;},
          alDibujar:function(){ _crea.dib=true; }});
        hoja.restaurar(function(d){ if(d) _crea.dib=true; });
      } setTimeout(iniciar,30);
    }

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
        v.appendChild(el('button',{clase:'btng primario',html:'<span aria-hidden="true">🎨</span> Pintar',on:{click:function(){ sonidoTap(); irA(verDibujar); }}}));
        wrap.appendChild(v);
      }else{
        var grid=document.createElement('div');grid.className='galeria-grid';
        gal.forEach(function(item){
          var b=document.createElement('button');b.type='button';b.className='galeria-item';
          var im=new Image(); im.alt='Dibujo'; im.src=item.url; b.appendChild(im);
          b.addEventListener('click',function(){ verImagen(item); });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
      }
    }
    function verImagen(item){
      var ov=document.createElement('div');ov.className='overlay';
      var card=document.createElement('div');card.className='overlay-card';
      var im2=new Image(); im2.alt='Dibujo'; im2.src=item.url; card.appendChild(im2);
      var btns=document.createElement('div');btns.className='overlay-btns';
      var bc=document.createElement('button');bc.className='btng';bc.style.background='var(--cielo)';bc.textContent='Cerrar';
      bc.addEventListener('click',function(){ov.remove();});
      var bd=document.createElement('button');bd.className='toolp';
      bd.innerHTML='🔒 Borrar (adultos)';
      bd.addEventListener('click',function(){ ov.remove(); puertaPadres(function(){
        guardarGaleria(cargarGaleria().filter(function(g){return g.id!==item.id;})); pintar('galeria'); },function(){ pintar('galeria'); }); });
      btns.appendChild(bc);btns.appendChild(bd);
      card.appendChild(btns);ov.appendChild(card);
      ov.addEventListener('click',function(e){ if(e.target===ov) ov.remove(); });
      document.body.appendChild(ov);
    }

    /* Cambiar de pestaña abandona el trabajo actual: pasa por irA (pregunta si hay algo sin guardar). */
    tDib.addEventListener('click',function(){ if(modo!=='dibujar') irA(verDibujar); });
    tCol.addEventListener('click',function(){ if(modo!=='colorear') irA(verColorear); else irA(colGaleria); });
    tCrea.addEventListener('click',function(){ if(modo!=='crear') irA(verCrear); });
    tGal.addEventListener('click',function(){ if(modo!=='galeria') irA(verGaleria); });
    if(vistaInicial==='galeria') verGaleria(); else if(vistaInicial==='colorear') verColorear(); else if(vistaInicial==='crear') verCrear(); else verDibujar();
  }
  function exposicion(){ pintar('galeria'); }

  var ICO_GUARDAR='<span aria-hidden="true">💾</span><span class="solo-lector">Guardar en mi exposición</span>';
  var ICO_LIMPIAR='<span aria-hidden="true">🧹</span><span class="solo-lector">Limpiar (toca dos veces)</span>';
  /* Guarda en "Mi exposición" (no descarga archivos: eso lo hace un adulto al exportar). */
  function guardarEnExposicion(url,ev,alOk){
    agregarAGaleria(url,function(ok,motivo){
      if(ok){ if(alOk) alOk(); sonidoBien(); if(!reduce()) chispas(ev&&ev.clientX?ev.clientX:window.innerWidth/2,ev&&ev.clientY?ev.clientY:window.innerHeight/2);
        hablar('¡Lo colgamos en tu exposición!'); reaccionCami(); }
      else { hablar('Tu exposición está llena. Pídele a un adulto que guarde algunos dibujos.'); }
    });
  }
  /* Cami (el camaleón) toma el color que elijas. */
  function reaccionCami(color){ var c=document.querySelector('#app .pj-cami'); if(!c) return; if(color) c.style.setProperty('--cami',color); animarPersonaje(c,'celebra'); }
