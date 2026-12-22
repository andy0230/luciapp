  /* =====================================================================
     MOTOR DE DIBUJO (sin interfaz). Lo usarán Pintar, Dibuja conmigo y Trazar.

     crearMotor(canvas, {fondo, lado, alEmpezar}) →
       pincel(id[,emoji]) · color(hex) · tamano(px) · deshacer() · rehacer() · limpiar()
       aPNG(lado) · estado() · cargar(estado)→Promise · alCambiar(fn) · destruir()
     fondo: color CSS o function(ctx,ancho,alto). El canvas se mide por su tamaño en CSS.
     Para Colorear: transparente (sin fondo), fijo (la hoja es el canvas, no se reencuadra),
     alEmpezar(e) puede devolver false (no pintar) o el número de zona, y recorte(ctx,zona,lado)
     limita el trazo a esa zona. alTrazo(t) avisa de cada trazo hecho con el dedo.

     Cada trazo se guarda como datos (pincel, color, tamaño, semilla y puntos) en coordenadas
     de la hoja: 0–1 sobre un lado fijo, con 0.5 en el centro. Deshacer es volver a dibujar.
     Al girar o cambiar la ventana la hoja no se deforma: solo se muestra más pequeña si hace
     falta para que se vea todo lo dibujado. Todo lo aleatorio sale de la semilla del trazo,
     así que repetir un dibujo da exactamente la misma imagen.
     ===================================================================== */
  var MOTOR_PINCELES=['pincel','crayon','marcador','aerosol','arcoiris','sello','borrador'];
  var MOTOR_MAX_TRAZOS=400, MOTOR_FUNDIR=20, MOTOR_FOTO_CADA=20, MOTOR_ALFA_MARCADOR=0.45;

  /* Azar repetible (mulberry32). */
  function motorAzar(semilla){
    var a=semilla>>>0;
    return function(){ a=(a+0x6D2B79F5)>>>0; var t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
  }
  /* Grano del crayón: una loseta del color con huecos, siempre igual para cada color. */
  var _motorGrano={};
  function motorGrano(color){
    if(_motorGrano[color]) return _motorGrano[color];
    var c=document.createElement('canvas'); c.width=c.height=64; var x=c.getContext('2d');
    x.fillStyle=color; x.fillRect(0,0,64,64);
    var azar=motorAzar(1234); x.globalCompositeOperation='destination-out';
    for(var i=0;i<900;i++){ x.globalAlpha=0.35+azar()*0.65; var r=0.6+azar()*1.6; x.fillRect(azar()*64,azar()*64,r,r); }
    return (_motorGrano[color]=c);
  }
  /* Ilustraciones para el sello: se cargan una vez. */
  var _motorSellos={};
  function motorSello(emoji,cb){
    var k=String(emoji||'⭐').replace(/\uFE0F/g,''), s=_motorSellos[k];
    if(!s){
      var svg=(typeof SVG_PROPIOS==='object' && SVG_PROPIOS)? (SVG_PROPIOS[k]||SVG_PROPIOS['⭐']) : null;
      s=_motorSellos[k]={img:new Image(),listo:!svg,espera:[]};
      if(svg){
        var fin=function(){ s.listo=true; s.espera.splice(0).forEach(function(f){ f(s.img); }); };
        s.img.onload=fin; s.img.onerror=fin;
        s.img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg width="256" height="256" '));
      }
    }
    if(cb){ if(s.listo) cb(s.img); else s.espera.push(cb); }
    return (s.listo && s.img.naturalWidth)? s.img : null;
  }

  function crearMotor(canvas,op){
    op=op||{};
    var ctx=canvas.getContext('2d'), fondo=op.fondo||'#FFFFFF';
    var L=op.fijo? 1000 : op.lado||Math.max(window.screen.width||0,window.screen.height||0,canvas.clientWidth,canvas.clientHeight,600);
    var pincelId='pincel', sello='⭐', colorAct='#FF4D4D', tam=14;
    var trazos=[], rehechos=[], base=null, fotos=[], oyentes=[];   // base = {x,y,w,h,img(canvas)} en unidades de hoja
    var W=0, H=0, dpr=1, k=1, ox=0, oy=0;
    var tinta=document.createElement('canvas'), tx=tinta.getContext('2d');
    var capa=document.createElement('canvas'), cx=capa.getContext('2d');   // trazo de marcador en curso
    var activo=null, tipo='', vivo=null, sucio=null, pendiente=0, destruido=false;

    /* ----- hoja ↔ pantalla ----- */
    function hx(v){ return (v-0.5)*L; }                       // 0–1 → px de hoja (centro = 0)
    function r5(v){ return Math.round(v*100000)/100000; }
    function aHoja(e){ var r=canvas.getBoundingClientRect();
      return [r5((e.clientX-r.left-canvas.clientLeft-ox)/k/L+0.5), r5((e.clientY-r.top-canvas.clientTop-oy)/k/L+0.5)]; }
    function vistaEn(c){ c.setTransform(dpr*k,0,0,dpr*k,dpr*ox,dpr*oy); }

    function margen(t){ var s=t.t*L; return t.b==='sello'? s*2.2 : (t.b==='aerosol'? s*1.6 : (t.b==='borrador'? s*1.2 : s*0.7)); }
    function cajaDe(lista){
      var c=null;
      if(base) c={x0:hx(base.x),y0:hx(base.y),x1:hx(base.x)+base.w*L,y1:hx(base.y)+base.h*L};
      lista.forEach(function(t){
        if(t.b==='limpiar'){ c=null; return; }
        if(t.b==='borrador'||t.b==='region') return;
        var m=margen(t);
        for(var i=0;i<t.p.length;i+=2){ var x=hx(t.p[i]), y=hx(t.p[i+1]);
          if(!c) c={x0:x-m,y0:y-m,x1:x+m,y1:y+m};
          else { if(x-m<c.x0) c.x0=x-m; if(y-m<c.y0) c.y0=y-m; if(x+m>c.x1) c.x1=x+m; if(y+m>c.y1) c.y1=y+m; } }
      });
      return c;
    }
    function encajar(){
      if(op.fijo){ k=Math.min(W,H)/L; ox=W/2; oy=H/2; return; }
      var caja=cajaDe(trazos);
      k=caja? Math.min(1,W/(caja.x1-caja.x0),H/(caja.y1-caja.y0)) : 1;
      function centrar(total,a,b){ var min=-a*k, max=total-b*k; return min>max? (min+max)/2 : Math.max(min,Math.min(max,total/2)); }
      ox=caja? centrar(W,caja.x0,caja.x1) : W/2; oy=caja? centrar(H,caja.y0,caja.y1) : H/2;
      ox=Math.round(ox*dpr)/dpr; oy=Math.round(oy*dpr)/dpr;
    }

    /* ----- pinceles -----
       tramo(c,t,i): dibuja lo que añade el punto i. cola(c,t): remata el trazo. Se llaman igual
       al dibujar en vivo y al repetir, por eso la imagen sale idéntica. */
    function punto(t,i){ return {x:hx(t.p[2*i]),y:hx(t.p[2*i+1])}; }
    function medio(a,b){ return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}; }
    /* Curva suave: de punto medio a punto medio, usando el punto real como control. */
    function curva(t,i){
      var b=punto(t,i);
      if(i===0) return null;
      var a=punto(t,i-1);
      if(i===1) return {de:a,c:a,a:medio(a,b)};
      return {de:medio(punto(t,i-2),a),c:a,a:medio(a,b)};
    }
    function final(t){ var n=t.p.length/2; if(n<2) return null; var b=punto(t,n-1), a=medio(punto(t,n-2),b); return {de:a,c:a,a:b}; }
    function enCurva(s,u){ var v=1-u; return {x:v*v*s.de.x+2*v*u*s.c.x+u*u*s.a.x, y:v*v*s.de.y+2*v*u*s.c.y+u*u*s.a.y}; }
    function largo(s){ return Math.hypot(s.c.x-s.de.x,s.c.y-s.de.y)+Math.hypot(s.a.x-s.c.x,s.a.y-s.c.y); }
    /* Puntos repartidos cada `paso` px a lo largo del trazo (sellos, aerosol, arcoíris). */
    function sembrar(t,s,paso,cada){
      var d=t._d||0, sig=t._s||0, n=Math.max(1,Math.ceil(largo(s)/3)), ant=s.de;
      for(var j=1;j<=n;j++){
        var p=enCurva(s,j/n), trecho=Math.hypot(p.x-ant.x,p.y-ant.y);
        while(sig<=d+trecho){ var u=trecho? (sig-d)/trecho : 0; cada({x:ant.x+(p.x-ant.x)*u,y:ant.y+(p.y-ant.y)*u},sig); sig+=paso; }
        d+=trecho; ant=p;
      }
      t._d=d; t._s=sig;
    }
    function preparar(c,t){
      var s=t.t*L;
      c.lineCap='round'; c.lineJoin='round'; c.lineWidth=s; c.globalAlpha=1; c.globalCompositeOperation='source-over';
      c.strokeStyle=t.c; c.fillStyle=t.c;
      if(t.b==='borrador'){ c.globalCompositeOperation='destination-out'; c.lineWidth=s*2; c.strokeStyle=c.fillStyle='#000'; }
      else if(t.b==='crayon'){ var g=c.createPattern(motorGrano(t.c),'repeat'); c.strokeStyle=c.fillStyle=g; c.lineWidth=s*1.15; }
      return s;
    }
    function linea(c,s){ c.beginPath(); c.moveTo(s.de.x,s.de.y); c.quadraticCurveTo(s.c.x,s.c.y,s.a.x,s.a.y); c.stroke(); }
    function pintarSegmento(c,t,s,i){
      var ancho=preparar(c,t);
      if(t.b==='aerosol'){
        var azar=motorAzar(t.s+i*7919), dot=Math.max(1,ancho*0.11);
        sembrar(t,s,Math.max(3,ancho*0.35),function(p){
          c.beginPath();
          for(var n=0;n<14;n++){ var r=ancho*1.3*Math.sqrt(azar()), a=azar()*6.2832, x=p.x+r*Math.cos(a), y=p.y+r*Math.sin(a); c.moveTo(x+dot,y); c.arc(x,y,dot,0,6.2832); }
          c.fill(); });
      } else if(t.b==='sello'){
        var img=motorSello(t.e), lado=ancho*3;
        sembrar(t,s,lado*1.15,function(p){ if(img) c.drawImage(img,p.x-lado/2,p.y-lado/2,lado,lado); });
      } else if(t.b==='arcoiris'){
        var ant=null, desde=0;
        sembrar(t,s,3,function(p,d){ if(ant){ c.strokeStyle='hsl('+Math.round(desde*0.9%360)+',90%,55%)'; c.beginPath(); c.moveTo(ant.x,ant.y); c.lineTo(p.x,p.y); c.stroke(); } ant=p; desde=d; });
        if(ant){ c.strokeStyle='hsl('+Math.round(desde*0.9%360)+',90%,55%)'; c.beginPath(); c.moveTo(ant.x,ant.y); c.lineTo(s.a.x,s.a.y); c.stroke(); }
      } else linea(c,s);
    }
    function tramo(c,t,i){
      if(i===0){ t._d=0; t._s=0; var p=punto(t,0);
        if(t.b==='pincel'||t.b==='marcador'||t.b==='crayon'||t.b==='borrador'){ preparar(c,t); c.beginPath(); c.arc(p.x,p.y,c.lineWidth/2,0,6.2832); c.fill(); }
        else pintarSegmento(c,t,{de:p,c:p,a:p},0);
        return; }
      pintarSegmento(c,t,curva(t,i),i);
    }
    function cola(c,t){ var s=final(t); if(s) pintarSegmento(c,t,s,t.p.length/2); }

    /* Un trazo completo sobre `c` (ya transformado). El marcador pasa por una capa aparte para
       que no se acumule consigo mismo. */
    function trazoEntero(c,t){
      if(t.b==='limpiar'){ c.save(); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,c.canvas.width,c.canvas.height); c.restore(); return; }
      if(t.b==='region'){ recortado(c,t,function(){ c.clearRect(-L,-L,2*L,2*L); }); return; }
      var destino=c;
      if(t.b==='marcador'){ limpiarCapa(c); destino=cx; }
      recortado(destino,t,function(){ var n=t.p.length/2; for(var i=0;i<n;i++) tramo(destino,t,i); cola(destino,t); });
      if(destino===cx) volcarCapa(c);
    }
    function recortado(c,t,pintar){
      if(t.r==null || !op.recorte){ pintar(); return; }
      c.save(); op.recorte(c,t.r,L); pintar(); c.restore();
    }
    function limpiarCapa(como){
      if(capa.width!==como.canvas.width||capa.height!==como.canvas.height){ capa.width=como.canvas.width; capa.height=como.canvas.height; }
      cx.setTransform(1,0,0,1,0,0); cx.clearRect(0,0,capa.width,capa.height); cx.setTransform(como.getTransform());
    }
    function volcarCapa(c){ c.save(); c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.globalAlpha=MOTOR_ALFA_MARCADOR; c.drawImage(capa,0,0); c.restore(); }

    /* ----- tinta = base + trazos; fotos cada 20 para que deshacer sea rápido ----- */
    function ponerBase(c){ if(base){ c.globalAlpha=1; c.globalCompositeOperation='source-over'; c.drawImage(base.img,hx(base.x),hx(base.y),base.w*L,base.h*L); } }
    function foto(n){
      var c=document.createElement('canvas'); c.width=tinta.width; c.height=tinta.height; c.getContext('2d').drawImage(tinta,0,0);
      fotos.push({n:n,c:c}); if(fotos.length>3) fotos.shift();
    }
    function rehacerTinta(){
      if(!W) return;
      var desde=0;
      while(fotos.length && fotos[fotos.length-1].n>trazos.length) fotos.pop();
      tx.setTransform(1,0,0,1,0,0); tx.globalAlpha=1; tx.globalCompositeOperation='source-over'; tx.clearRect(0,0,tinta.width,tinta.height);
      if(fotos.length){ var f=fotos[fotos.length-1]; tx.drawImage(f.c,0,0); desde=f.n; }
      vistaEn(tx); if(!desde) ponerBase(tx);
      for(var i=desde;i<trazos.length;i++){ trazoEntero(tx,trazos[i]); vistaEn(tx); if((i+1)%MOTOR_FOTO_CADA===0) foto(i+1); }
    }
    /* Sin zona: redibuja toda la hoja. Con zona (px del canvas): solo lo que cambió, para que
       trazar siga fluido en equipos lentos. */
    function componer(zona){
      if(pendiente) cancelAnimationFrame(pendiente);
      pendiente=0; sucio=null; if(!W||destruido) return;
      var x=0, y=0, w=canvas.width, h=canvas.height;
      if(zona){ x=Math.max(0,Math.floor(zona.x0)); y=Math.max(0,Math.floor(zona.y0)); w=Math.min(w,Math.ceil(zona.x1))-x; h=Math.min(h,Math.ceil(zona.y1))-y; if(w<=0||h<=0) return; }
      ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
      if(op.transparente) ctx.clearRect(0,0,W,H);
      else if(typeof fondo==='function'){ ctx.fillStyle='#FFFFFF'; ctx.fillRect(0,0,W,H); fondo(ctx,W,H); }
      else { ctx.fillStyle=fondo; ctx.fillRect(0,0,W,H); }
      ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(tinta,x,y,w,h,x,y,w,h);
      if(vivo && vivo.b==='marcador'){ ctx.globalAlpha=MOTOR_ALFA_MARCADOR; ctx.drawImage(capa,x,y,w,h,x,y,w,h); }
      ctx.restore();
    }
    /* Apunta la zona que tocó el último punto del trazo. */
    function ensuciar(t){
      var n=t.p.length/2, m=margen(t)+4;
      for(var i=Math.max(0,n-3);i<n;i++){
        var x=hx(t.p[2*i]), y=hx(t.p[2*i+1]), x0=dpr*(ox+k*(x-m)), y0=dpr*(oy+k*(y-m)), x1=dpr*(ox+k*(x+m)), y1=dpr*(oy+k*(y+m));
        if(!sucio) sucio={x0:x0,y0:y0,x1:x1,y1:y1};
        else { sucio.x0=Math.min(sucio.x0,x0); sucio.y0=Math.min(sucio.y0,y0); sucio.x1=Math.max(sucio.x1,x1); sucio.y1=Math.max(sucio.y1,y1); }
      }
    }
    function pedirCuadro(){ if(!pendiente && !destruido) pendiente=requestAnimationFrame(function(){ pendiente=0; componer(sucio); }); }
    function todo(){ if(!W) return; fotos=[]; encajar(); rehacerTinta(); componer(); }
    function medir(){
      var w=canvas.clientWidth, h=canvas.clientHeight, d=window.devicePixelRatio||1;
      if(!w||!h||destruido||(w===W&&h===H&&d===dpr)) return;
      terminar(); W=w; H=h; dpr=d;
      canvas.width=Math.round(w*d); canvas.height=Math.round(h*d); tinta.width=canvas.width; tinta.height=canvas.height;
      todo();
    }

    /* Más de 400 trazos: los más viejos se funden en una imagen (ya no se pueden deshacer). */
    function fundir(){
      if(trazos.length<=MOTOR_MAX_TRAZOS) return;
      var viejos=trazos.splice(0,MOTOR_FUNDIR), c=cajaDe(viejos); fotos=[];
      if(!c){ base=null; return; }
      var res=Math.min(dpr||1,Math.sqrt(8e6/((c.x1-c.x0)*(c.y1-c.y0))));
      // Bordes en píxeles enteros: así la imagen no se vuelve a muestrear y los trazos no se emborronan.
      c={x0:Math.floor(c.x0*res)/res,y0:Math.floor(c.y0*res)/res,x1:Math.ceil(c.x1*res)/res,y1:Math.ceil(c.y1*res)/res};
      var lienzo=document.createElement('canvas'); lienzo.width=Math.max(1,Math.round((c.x1-c.x0)*res)); lienzo.height=Math.max(1,Math.round((c.y1-c.y0)*res));
      var w=lienzo.width/res, h=lienzo.height/res;
      var x=lienzo.getContext('2d');
      function vista(){ x.setTransform(res,0,0,res,-c.x0*res,-c.y0*res); }
      vista(); ponerBase(x);
      viejos.forEach(function(t){ trazoEntero(x,t); vista(); });
      base={x:c.x0/L+0.5,y:c.y0/L+0.5,w:w/L,h:h/L,img:lienzo};
    }

    function avisar(){ oyentes.forEach(function(f){ try{ f(); }catch(e){ registrarError('motor:alCambiar',e); } }); }
    /* Deshacer o rehacer «limpiar» cambia lo que hay que encajar en la pantalla. */
    function repasar(t){ if(t.b==='limpiar') todo(); else { rehacerTinta(); componer(); } avisar(); return true; }
    function agregar(t){ trazos.push(t); rehechos=[]; if(trazos.length%MOTOR_FOTO_CADA===0) foto(trazos.length); fundir(); avisar(); }

    /* ----- dedo, lápiz y ratón ----- */
    function anotar(p){
      var t=vivo, n=t.p.length;
      if(n && Math.hypot(p[0]-t.p[n-2],p[1]-t.p[n-1])*L*k<1.5) return;
      t.p.push(p[0],p[1]);
      var c=t.b==='marcador'? cx : tx; vistaEn(c); recortado(c,t,function(){ tramo(c,t,t.p.length/2-1); }); ensuciar(t); pedirCuadro();
    }
    function terminar(){
      if(!vivo) { activo=null; return; }
      var t=vivo, c=t.b==='marcador'? cx : tx; vistaEn(c); recortado(c,t,function(){ cola(c,t); });
      if(c===cx){ vistaEn(tx); volcarCapa(tx); }
      vivo=null; activo=null; componer(); agregar(t); if(op.alTrazo) op.alTrazo(t);
    }
    function abajo(e){
      if(e.button>0 || !W) return;
      // Solo manda el dedo que empezó (la palma se ignora). El lápiz le quita el turno a un toque.
      if(activo!==null && e.pointerId!==activo && !(e.pointerType==='pen' && tipo==='touch')) return;
      terminar(); e.preventDefault();
      var zona=op.alEmpezar? op.alEmpezar(e) : undefined;
      if(zona===false) return;
      activo=e.pointerId; tipo=e.pointerType;
      try{ canvas.setPointerCapture(e.pointerId); }catch(err){ registrarError('motor:captura',err); }
      vivo={b:pincelId,c:colorAct,t:r5(tam/k/L),s:(Math.random()*4294967296)>>>0,p:[]};
      if(pincelId==='sello') vivo.e=sello;
      if(typeof zona==='number') vivo.r=zona;
      if(vivo.b==='marcador') limpiarCapa(tx);
      anotar(aHoja(e));
    }
    function mover(e){
      if(e.pointerId!==activo || !vivo) return;
      if(e.pointerType==='mouse' && e.buttons===0){ terminar(); return; }
      e.preventDefault();
      var juntos=e.getCoalescedEvents? e.getCoalescedEvents() : null;
      if(juntos && juntos.length) juntos.forEach(function(x){ anotar(aHoja(x)); }); else anotar(aHoja(e));
    }
    function arriba(e){ if(e.pointerId===activo) terminar(); }
    var EVENTOS=[['pointerdown',abajo],['pointermove',mover],['pointerup',arriba],['pointercancel',arriba],['lostpointercapture',arriba]];
    EVENTOS.forEach(function(x){ canvas.addEventListener(x[0],x[1]); });
    canvas.style.touchAction='none';

    var obs=window.ResizeObserver? new ResizeObserver(function(){ medir(); }) : null;
    if(obs) obs.observe(canvas); else window.addEventListener('resize',medir);

    var motor={
      pincel:function(id,emoji){
        if(MOTOR_PINCELES.indexOf(id)>=0) pincelId=id;
        if(emoji) sello=emoji;
        if(pincelId==='sello') motorSello(sello);
        return pincelId; },
      color:function(hex){ if(/^#[0-9a-fA-F]{6}$/.test(hex)) colorAct=hex; return colorAct; },
      tamano:function(px){ if(px>0) tam=Math.min(120,px); return tam; },
      deshacer:function(){ terminar(); var t=trazos.pop(); if(!t) return false; rehechos.push(t); return repasar(t); },
      rehacer:function(){ terminar(); var t=rehechos.pop(); if(!t) return false; trazos.push(t); return repasar(t); },
      limpiar:function(){ terminar(); if(!cajaDe(trazos)) return false; tx.save(); trazoEntero(tx,{b:'limpiar'}); tx.restore(); agregar({b:'limpiar',p:[]}); componer(); return true; },
      /* PNG de lo que se ve, con el lado mayor de `lado` px. */
      aPNG:function(lado){
        terminar(); componer();
        var e=lado? lado/Math.max(canvas.width,canvas.height) : 1;
        var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(canvas.width*e)); c.height=Math.max(1,Math.round(canvas.height*e));
        c.getContext('2d').drawImage(canvas,0,0,c.width,c.height); return c.toDataURL('image/png'); },
      /* Datos para guardar (JSON puro). */
      estado:function(){   // incluye el trazo en curso, sin cortarlo (el borrador se guarda mientras se pinta)
        return {v:1,lado:L,
          trazos:(vivo? trazos.concat(vivo) : trazos).map(function(t){ var o={b:t.b,c:t.c,t:t.t,s:t.s,p:t.p.slice()}; if(t.e) o.e=t.e; if(t.r!=null) o.r=t.r; return o; }),
          base:base? {x:base.x,y:base.y,w:base.w,h:base.h,img:base.url||(base.url=base.img.toDataURL('image/png'))} : null}; },
      cargar:function(d){
        terminar();
        if(!d || d.v!==1 || !Array.isArray(d.trazos) || !(d.lado>0)) return Promise.resolve(false);
        var lista=d.trazos.filter(function(t){ return t && Array.isArray(t.p) && (t.b==='limpiar' || (t.b==='region' && Array.isArray(t.p)) || (MOTOR_PINCELES.indexOf(t.b)>=0 && t.p.length>=2 && t.t>0)); })
          .slice(-MOTOR_MAX_TRAZOS).map(function(t){ var o={b:t.b,c:t.c,t:t.t,s:t.s,p:t.p.slice()}; if(t.e) o.e=t.e; if(t.r!=null) o.r=t.r; return o; });
        var esperas=lista.filter(function(t){ return t.b==='sello'; }).map(function(t){ return new Promise(function(ok){ motorSello(t.e,ok); }); });
        var imgBase=null, habia=trazos.length, ladoAntes=L;
        if(d.base && /^data:image\/png;base64,/.test(d.base.img)) esperas.push(new Promise(function(ok){
          var i=new Image(); i.onload=function(){ imgBase=i; ok(); }; i.onerror=function(){ ok(); }; i.src=d.base.img; }));
        return Promise.all(esperas).then(function(){
          if(destruido) return false;
          terminar();
          var nuevos=trazos.slice(habia), f=ladoAntes/d.lado;
          nuevos.forEach(function(t){ t.t=t.t*f; t.p=t.p.map(function(v){ return r5((v-0.5)*f+0.5); }); });
          L=d.lado; trazos=lista.concat(nuevos); rehechos=[]; base=null;
          if(imgBase){ var c=document.createElement('canvas'); c.width=imgBase.width; c.height=imgBase.height; c.getContext('2d').drawImage(imgBase,0,0);
            base={x:d.base.x,y:d.base.y,w:d.base.w,h:d.base.h,img:c}; }
          medir(); todo(); avisar(); return true; }); },
      hay:function(){ return !!(vivo||cajaDe(trazos)); },   // la imagen base también cuenta
      repintar:function(){ componer(); },
      /* Zonas que tienen tinta a la vista, y borrar la de una zona (se puede deshacer). */
      regiones:function(){ var r={}; (vivo? trazos.concat(vivo) : trazos).forEach(function(t){
        if(t.b==='limpiar') r={}; else if(t.r!=null){ if(t.b==='region') delete r[t.r]; else if(t.b!=='borrador') r[t.r]=true; } }); return r; },
      borrarRegion:function(n){ terminar(); var t={b:'region',r:n,p:[]}; vistaEn(tx); trazoEntero(tx,t); agregar(t); componer(); },
      alCambiar:function(fn){ if(typeof fn==='function') oyentes.push(fn); },
      destruir:function(){
        destruido=true; vivo=null; activo=null; oyentes=[]; fotos=[];
        if(pendiente) cancelAnimationFrame(pendiente);
        EVENTOS.forEach(function(x){ canvas.removeEventListener(x[0],x[1]); });
        if(obs) obs.disconnect(); else window.removeEventListener('resize',medir); }
    };
    medir();
    return motor;
  }
