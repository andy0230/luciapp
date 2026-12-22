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

  /* ---------- HOJA CUADRADA (Trazar y Dibuja conmigo) ----------
     Las guías son un SVG de 100×100 (68-trazos-datos.js), así que al girar no se deforman. */
  function tzSVG(clase){ var x=document.createElementNS(SVGNS,'svg'); x.setAttribute('viewBox','0 0 100 100'); x.setAttribute('class',clase); return x; }
  function tzLinea(padre,clase,pts){ var p=document.createElementNS(SVGNS,'polyline'); p.setAttribute('class',clase); tzPoner(p,pts||[]); padre.appendChild(p); return p; }
  function tzPoner(linea,pts){ linea.setAttribute('points',pts.map(function(q){ return q[0]+','+q[1]; }).join(' ')); }
  function tzCirculo(padre,clase,c,r){ var x=document.createElementNS(SVGNS,'circle'); x.setAttribute('class',clase); x.setAttribute('cx',c[0]); x.setAttribute('cy',c[1]); x.setAttribute('r',r); padre.appendChild(x); return x; }
  /* Puntos cada `paso` unidades a lo largo del trazo (incluye el primero y el último). */
  function tzRepartir(pts,paso){
    var res=[pts[0]];
    for(var i=1;i<pts.length;i++){
      var a=pts[i-1], b=pts[i], n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/paso));
      for(var j=1;j<=n;j++) res.push([a[0]+(b[0]-a[0])*j/n, a[1]+(b[1]-a[1])*j/n]);
    }
    return res;
  }
  function tzBoton(clase,etiqueta,html,fn){ return el('button',{clase:clase,attrs:{type:'button','aria-label':etiqueta},html:html,on:{click:fn}}); }
  function tzMarcar(lista,cual){ lista.forEach(function(b){ var si=b===cual; b.classList.toggle('sel',si); b.setAttribute('aria-pressed',String(si)); }); }
  function tzColores(lista,alElegir){
    var g=el('div',{clase:'libre-colores',attrs:{role:'group','aria-label':'Colores'}});
    var bs=lista.map(function(c){ var b=tzBoton('libre-color','Color '+c[1],'',function(){ tzMarcar(bs,b); sonidoTap(); alElegir(c[0]); }); b.style.setProperty('--c',c[0]); g.appendChild(b); return b; });
    g.marcar=function(hex){ tzMarcar(bs,bs.filter(function(_,i){ return lista[i][0]===hex; })[0]||null); };
    return g;
  }
  var ICO_DEMO_P='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 20s6-11 16-11 16 11 16 11-6 11-16 11S4 20 4 20Z" fill="#fff" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="20" r="6" fill="#4D8BFF"/></svg>';
  var ICO_BORRAR_P='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 20a9 9 0 1 0 3-8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M13 5v10h10" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICO_PASO_P='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21l8 9 16-19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- TRAZAR ----------
     Cada letra es una lista de trazos en orden. El dedo arranca en el punto verde y la línea se va
     pintando mientras siga el camino; salirse no castiga: simplemente no avanza. */
  function trazar(){
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad('Trazar');
    document.body.classList.add('lienzo-libre');
    var reto=configPerfil.dificultad==='reto', tol=reto?9:12;
    var SETS={lineas:TRAZOS_LINEAS.map(function(x){ return {ch:x[0],dicho:x[1],trazos:x[2]}; }),
      abc:(reto?'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ':'AEIOU').split('').map(function(c){ return {ch:c,dicho:'la letra '+c,trazos:TRAZOS_LETRAS[c]}; }),
      num:(reto?'0123456789':'123').split('').map(function(c){ return {ch:c,dicho:'el número '+['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve'][+c],trazos:TRAZOS_NUMEROS[c]}; })};
    var set='lineas', idx=0, color='#4D8BFF', raiz=el('div',{clase:'libre tz tz-trazar'});
    var n=0, avance=1, marcas=[], huellas=[], activo=null, huella=null, ultimo=null, aviso=0, listo=false, hecho=false;
    function actual(){ return SETS[set][idx]; }

    var svg=tzSVG('tz-hoja'); svg.setAttribute('role','img');
    var gGuia=document.createElementNS(SVGNS,'g'), gHuella=document.createElementNS(SVGNS,'g'), gMarca=document.createElementNS(SVGNS,'g');
    svg.appendChild(gGuia); svg.appendChild(gHuella); svg.appendChild(gMarca);
    var pintado=null, flecha=null;

    var tabs=[['lineas','Líneas y curvas','<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 28L12 12l8 16 8-16 8 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'],
      ['abc','ABC','<b>ABC</b>'],['num','123','<b>123</b>']].map(function(t){
      var b=tzBoton('libre-b tz-tab',t[1],t[2],function(){ sonidoTap(); set=t[0]; idx=0; empezar(true); }); b.setAttribute('data-set',t[0]); return b; });
    raiz.appendChild(el('div',{clase:'libre-top'},[tzBoton('libre-b libre-volver','Volver',ICO_VOLVER_P,function(){ btnAtras.click(); }),
      el('div',{clase:'libre-der',attrs:{role:'group','aria-label':'Qué trazar'}},tabs)]));
    raiz.appendChild(el('div',{clase:'tz-zona'},[svg]));
    var nombre=tzBoton('tz-ch','Escuchar','',function(){ decir(); });
    var colores=tzColores([['#4D8BFF','azul'],['#FF4D4D','rojo'],['#4CC26B','verde'],['#A66CFF','morado'],['#FF9F45','naranja']],function(c){ color=c; raiz.style.setProperty('--punta',c); });
    raiz.appendChild(el('div',{clase:'libre-cajon tz-cajon'},[
      el('div',{clase:'tz-fila'},[tzBoton('libre-b','Anterior',ICO_VOLVER_P,function(){ sonidoTap(); ir(-1); }), nombre,
        tzBoton('libre-b tz-sig','Siguiente',ICO_VOLVER_P,function(){ sonidoTap(); ir(1); }),
        tzBoton('libre-b','Borrar',ICO_BORRAR_P,function(){ sonidoTap(); empezar(true); })]),
      colores]));
    app.appendChild(raiz); colores.marcar(color); raiz.style.setProperty('--punta',color);

    function decir(){ hablar(actual().dicho); }
    function ir(d){ var L=SETS[set].length; idx=(idx+d+L)%L; empezar(true); }
    function empezar(hablando){
      n=0; avance=1; huellas=[]; activo=null; hecho=false;
      tzMarcar(tabs,tabs.filter(function(b){ return b.getAttribute('data-set')===set; })[0]);
      nombre.textContent=actual().ch; nombre.setAttribute('aria-label','Escuchar: '+actual().dicho);
      svg.setAttribute('aria-label','Traza '+actual().dicho);
      gHuella.textContent=''; dibujar(); borradorCambio(); if(hablando) decir();
    }
    /* guía completa en gris, lo ya trazado en color y, en el trazo que toca, la línea punteada, el inicio y la flecha */
    function dibujar(){
      var t=actual().trazos; gGuia.textContent=''; gMarca.textContent=''; pintado=null; flecha=null;
      t.forEach(function(pts){ tzLinea(gGuia,'tz-base',pts); });
      for(var i=0;i<n && i<t.length;i++) tzLinea(gGuia,'tz-hecho',t[i]).style.stroke=color;
      if(n>=t.length){ marcas=[]; return; }
      marcas=tzRepartir(t[n],3);
      tzLinea(gMarca,'tz-guia',t[n]);
      pintado=tzLinea(gMarca,'tz-hecho',avance>1? marcas.slice(0,avance) : []); pintado.style.stroke=color;
      tzCirculo(gMarca,'tz-inicio',t[n][0],4.5);
      flecha=document.createElementNS(SVGNS,'path'); flecha.setAttribute('class','tz-flecha'); flecha.setAttribute('d','M-3 -3.6L4 0L-3 3.6Z'); gMarca.appendChild(flecha);
      ponerFlecha(Math.min(marcas.length-1,3));
    }
    function ponerFlecha(i){
      if(!flecha || marcas.length<2) return;
      i=Math.max(1,Math.min(marcas.length-1,i));
      var a=marcas[i-1], b=marcas[i];
      flecha.setAttribute('transform','translate('+b[0]+' '+b[1]+') rotate('+(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI)+')');
    }
    var t0=null;
    function animar(ts){   // la flecha recorre el trazo desde donde va el niño
      if(!svg.isConnected) return;
      if(t0===null) t0=ts;
      if(flecha && marcas.length){ var desde=Math.max(1,avance), largo=Math.max(1,marcas.length-desde);
        ponerFlecha(desde+Math.floor(((ts-t0)/1000*14)%(largo+6))); }
      window.requestAnimationFrame(animar);
    }

    function punto(e){ var r=svg.getBoundingClientRect(); return [Math.round((e.clientX-r.left)/r.width*1000)/10, Math.round((e.clientY-r.top)/r.height*1000)/10]; }
    function cerca(p,q){ return Math.hypot(p[0]-q[0],p[1]-q[1])<=tol; }
    function seguir(p){
      if(!marcas.length) return;
      var antes=avance, sigue=true;
      while(sigue){ sigue=false;
        for(var j=Math.min(marcas.length-1,avance+3);j>=avance;j--){ if(cerca(p,marcas[j])){ avance=j+1; sigue=true; break; } } }
      if(avance===antes) return;
      tzPoner(pintado,marcas.slice(0,avance)); borradorCambio();
      if(avance>=marcas.length) completar();
    }
    function completar(){
      var t=actual().trazos; n++; avance=1; dibujar(); borradorCambio();
      if(n<t.length){ sonidoBien(); return; }
      hecho=true; registrarStat('trazado',true); sonidoGane(); hablar('¡Muy bien!');
      if(!reduce()){ var r=svg.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2); }
      var este=actual();
      setTimeout(function(){ if(svg.isConnected && actual()===este && hecho) ir(1); },1600);
    }
    svg.addEventListener('pointerdown',function(e){
      if(e.button>0 || hecho || !listo) return;
      if(activo!==null && e.pointerId!==activo && !(e.pointerType==='pen')) return;   // la palma se ignora
      e.preventDefault(); activo=e.pointerId;
      try{ svg.setPointerCapture(e.pointerId); }catch(_){ registrarError('71-crear:trazar',_); }
      var p=punto(e); ultimo=p; huellas.push({c:color,p:[p,p]}); huella=tzLinea(gHuella,'tz-huella',[p,p]); huella.style.stroke=color; borradorCambio();
      var desde=marcas[avance-1];
      if(desde && !cerca(p,desde) && Date.now()-aviso>5000){ aviso=Date.now(); hablar('Empieza en el punto verde.'); }
      if(desde && cerca(p,desde)) seguir(p);
    });
    svg.addEventListener('pointermove',function(e){
      if(e.pointerId!==activo) return;
      if(e.pointerType==='mouse' && e.buttons===0){ activo=null; return; }
      e.preventDefault(); var p=punto(e), h=huellas[huellas.length-1]; if(!h) return;
      h.p.push(p); tzPoner(huella,h.p);
      tzRepartir([ultimo,p],3).forEach(function(q){ if(!hecho) seguir(q); }); ultimo=p;
    });
    function soltar(e){ if(e.pointerId===activo){ activo=null; borradorCambio(); } }
    svg.addEventListener('pointerup',soltar); svg.addEventListener('pointercancel',soltar);

    borradorActivar({clave:borradorClave('trazar'),cambiado:false,hay:function(){ return huellas.length>0; },
      datos:function(){ return {v:2,set:set,idx:idx,n:hecho?0:n,avance:hecho?1:avance,huellas:hecho?[]:huellas.slice(-30)}; }});
    empezar(false); window.requestAnimationFrame(animar);
    borradorLeer(borradorClave('trazar'),function(d){
      if(!svg.isConnected) return;
      if(d && d.v===2 && SETS[d.set]){
        set=d.set; idx=Math.max(0,Math.min(SETS[set].length-1,d.idx|0)); empezar(false);
        n=Math.max(0,Math.min(actual().trazos.length-1,d.n|0)); avance=Math.max(1,d.avance|0);
        (d.huellas||[]).forEach(function(h){ if(h && Array.isArray(h.p)){ huellas.push(h); tzLinea(gHuella,'tz-huella',h.p).style.stroke=/^#[0-9a-fA-F]{6}$/.test(h.c)?h.c:color; } });
        dibujar(); borradorCambio();
      }
      listo=true; decir();
    });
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
    var modo='colorear';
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

    function limpiarBanner(){ borradorSoltar(); colorearCerrar(cont); }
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

    /* Dibuja conmigo: primero se elige la lección; la lección ocupa toda la pantalla. */
    function verCrear(){
      limpiarBanner(); entrar('crear');
      wrap.style.cssText='';wrap.innerHTML='';tools.innerHTML='';
      cont.classList.add('con-colorear');   // oculta el lienzo y la barra genéricos
      var caja=el('div',{clase:'col-app crea-app'}); cont.appendChild(caja);
      conmigoMenu(caja);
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

  /* ---------- DIBUJA CONMIGO ---------- */
  function conmigoMenu(caja){
    borradorSoltar(); document.body.classList.remove('lienzo-libre');
    _crea.crear=false; caja.className='col-app crea-app col-modo-galeria'; caja.innerHTML='';
    contextoAtras=function(){ mundoCrear(); }; instalarGuardiaCrear();
    caja.appendChild(el('div',{clase:'col-gal-cab'},[botonEscuchar('¿Qué dibujamos?')]));
    var grid=el('div',{clase:'col-gal-grid crea-lecciones',attrs:{role:'list','aria-label':'Lecciones'}}); caja.appendChild(grid);
    LECCIONES.forEach(function(lec){
      var svg=tzSVG('tz-mini'); svg.setAttribute('aria-hidden','true');
      lec.pasos.forEach(function(p){ p[1].forEach(function(t){ tzLinea(svg,'',t); }); });
      var b=el('button',{clase:'col-mini',attrs:{type:'button',role:'listitem','data-leccion':lec.id,'aria-label':'Dibujar: '+lec.nombre},
        on:{click:function(){ sonidoTap(); conmigoLeccion(caja,lec); }}});
      b.appendChild(svg); b.appendChild(el('span',{clase:'col-mini-n',texto:lec.nombre})); grid.appendChild(b);
    });
    hablar('¿Qué dibujamos? Toca un dibujo.');
  }
  function conmigoLeccion(caja,lec){
    borradorSoltar(); document.body.classList.add('lienzo-libre');
    caja.className='col-app crea-app libre tz tz-conmigo'; caja.innerHTML='';
    var paso=0, color=PINTAR_COLORES[4][0], motor=null, ronda=0, terminado=false, listo=false;
    function salir(){ ronda++; if(motor){ motor.destruir(); motor=null; } conmigoMenu(caja); }
    contextoAtras=function(){ salir(); };

    var guia=tzSVG('tz-guias'); guia.setAttribute('aria-hidden','true');
    var cv=document.createElement('canvas'); cv.setAttribute('aria-label','Hoja para dibujar');
    var cami=personaje('cami','feliz',64); cami.classList.add('tz-cami'); cami.hidden=true;
    var hoja=el('div',{clase:'tz-hoja lienzo-wrap'},[guia,cv,cami]);
    var bDes=tzBoton('libre-b','Deshacer',ICO_DESHACER,function(){ sonidoTap(); if(motor) motor.deshacer(); });
    var armado=false, bLimpiar=tzBoton('libre-b','Limpiar (toca dos veces)','<span aria-hidden="true">🧹</span>',function(){
      if(!armado){ armado=true; bLimpiar.classList.add('armado'); hablar('¿Borrar todo? Toca otra vez'); _setTimeout(function(){ armado=false; bLimpiar.classList.remove('armado'); },3000); return; }
      armado=false; bLimpiar.classList.remove('armado'); if(motor) motor.limpiar(); paso=0; terminado=false; mostrar(); });
    var bListo=tzBoton('libre-b libre-listo','Listo, sigo',ICO_PASO_P,avanzar);
    caja.appendChild(el('div',{clase:'libre-top'},[tzBoton('libre-b libre-volver','Elegir otro dibujo',ICO_VOLVER_P,function(){ sonidoTap(); irA(salir); }),
      el('div',{clase:'libre-der'},[bDes,bLimpiar,bListo])]));
    caja.appendChild(el('div',{clase:'tz-zona'},[hoja]));
    var banner=el('button',{clase:'prompt crea-banner',attrs:{type:'button'},on:{click:function(){ hablar(lec.pasos[paso][0]); demostrar(); }}});
    var puntos=el('div',{clase:'tz-puntos',attrs:{role:'img'}});
    var colores=tzColores(PINTAR_COLORES,function(c){ color=c; if(motor) motor.color(c); });
    caja.appendChild(el('div',{clase:'libre-cajon tz-cajon'},[banner,
      el('div',{clase:'tz-fila'},[puntos,tzBoton('libre-b tz-demo','Mira cómo se hace',ICO_DEMO_P,function(){ sonidoTap(); demostrar(); })]),colores]));
    colores.marcar(color);

    function mostrar(){
      var p=lec.pasos[paso];
      guia.textContent=''; p[1].forEach(function(t){ tzLinea(guia,'tz-punteada',t); tzCirculo(guia,'tz-inicio',t[0],2); });
      banner.innerHTML='<span class="sp" aria-hidden="true">'+ICONO_ALTAVOZ+'</span><span class="prompt-t"></span>';
      banner.querySelector('.prompt-t').textContent=p[0];
      puntos.innerHTML=lec.pasos.map(function(_,i){ return '<i'+(i<=paso?' class="si"':'')+'></i>'; }).join('');
      puntos.setAttribute('aria-label','Paso '+(paso+1)+' de '+lec.pasos.length);
      bListo.disabled=terminado;
      borradorCambio(); hablar(p[0]); demostrar();
    }
    /* Cami dibuja primero: su línea recorre cada trazo del paso. */
    function demostrar(){
      var mia=++ronda, trazos=lec.pasos[paso][1];
      Array.prototype.forEach.call(guia.querySelectorAll('.tz-demo-l'),function(x){ x.remove(); });
      cami.hidden=true; if(reduce()) return;
      var i=0, marcas, linea, ini=null;
      function trazo(){ marcas=tzRepartir(trazos[i],1.5); linea=tzLinea(guia,'tz-demo-l',[marcas[0]]); ini=null; }
      function cuadro(ts){
        if(mia!==ronda || !guia.isConnected) return;
        if(ini===null) ini=ts;
        var k=Math.min(marcas.length,1+Math.floor((ts-ini)/18)), q=marcas[k-1];
        tzPoner(linea,marcas.slice(0,k)); cami.style.left=q[0]+'%'; cami.style.top=q[1]+'%';
        if(k<marcas.length){ window.requestAnimationFrame(cuadro); return; }
        if(++i<trazos.length){ trazo(); window.requestAnimationFrame(cuadro); return; }
        _setTimeout(function(){ if(mia!==ronda) return; cami.hidden=true; Array.prototype.forEach.call(guia.querySelectorAll('.tz-demo-l'),function(x){ x.remove(); }); },700);
      }
      cami.hidden=false; trazo(); window.requestAnimationFrame(cuadro);
    }
    function avanzar(){
      if(terminado || !listo) return;
      if(paso<lec.pasos.length-1){ sonidoBien(); paso++; mostrar(); return; }
      if(!motor || !motor.hay()){ sonidoTap(); hablar('Primero dibuja en la hoja.'); return; }
      terminado=true; bListo.disabled=true; ronda++; cami.hidden=true; guia.textContent='';
      sonidoGane(); hablar('¡Mira tu dibujo! Qué bonito');
      if(!reduce()){ var r=bListo.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2); }
      var tinta=new Image();
      tinta.onload=function(){
        var c=document.createElement('canvas'); c.width=c.height=LADO_GRANDE; var x=c.getContext('2d');
        x.fillStyle='#FFFFFF'; x.fillRect(0,0,c.width,c.height); x.drawImage(tinta,0,0,c.width,c.height);
        agregarAGaleria(c.toDataURL('image/png'),function(ok){
          if(!ok){ hablar('Tu exposición está llena. Pídele a un adulto que guarde algunos dibujos.'); return; }
          _crea.crear=false; if(cv.isConnected){ borradorDescartar(); desbloquear('crea_win'); } });
      };
      tinta.src=motor.aPNG(LADO_GRANDE);
    }

    motor=crearMotor(cv,{fijo:true,transparente:true,alTrazo:function(){ _crea.crear=true; borradorCambio(); }});
    motor.pincel('pincel'); motor.tamano(22); motor.color(color);
    var clave=borradorClave('crear:'+lec.id);
    borradorActivar({clave:clave,cambiado:false,hay:function(){ return !!(motor && motor.hay()); },
      datos:function(){ return motor && (motor.hay()||paso>0) && !terminado? {v:2,paso:paso,tinta:motor.estado()} : null; }});
    motor.alCambiar(function(){ borradorCambio(); });
    borradorLeer(clave,function(d){
      if(!cv.isConnected) return;
      function empezar(){ if(!cv.isConnected) return; listo=true; mostrar(); }
      if(d && d.v===2){ paso=Math.max(0,Math.min(lec.pasos.length-1,d.paso|0)); _crea.crear=true; motor.cargar(d.tinta).then(empezar); return; }
      empezar();
    });
  }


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
