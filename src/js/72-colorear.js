  /* =====================================================================
     COLOREAR v3 — galería de dibujos, pinceles mágicos, stickers, deshacer,
     celebración con Cami y guardado automático en "Mi exposición".
     Entrada: pintar('colorear') → verColorear() (71-crear.js) → colorearAbrir(cont).
     Progreso por perfil en claves('colorear') = {figId:{hecho:true}}.
     ===================================================================== */
  STICKERS.colorea_win={emoji:'🖍️',nombre:'Coloreaste un dibujo'};
  STICKERS.colorea_5={emoji:'🌈',nombre:'Coloreaste cinco dibujos'};
  CATLABEL.colorear='Colorear';

  var SVGNS='http://www.w3.org/2000/svg';
  var COL_COLORES=[
    {c:'#EF4B4B',n:'rojo'},{c:'#FF9634',n:'naranja'},{c:'#FFD23F',n:'amarillo'},{c:'#8BD35A',n:'verde claro'},
    {c:'#2FA35A',n:'verde'},{c:'#5BC8F0',n:'celeste'},{c:'#3B6FE0',n:'azul'},{c:'#9A5BD8',n:'morado'},
    {c:'#FF85C0',n:'rosado'},{c:'#FFCBA4',n:'durazno'},{c:'#9A6238',n:'café'},{c:'#3A3442',n:'negro'}
  ];
  var COL_PINCELES=[
    {id:'liso',n:'Color'},{id:'arcoiris',n:'Arcoíris'},{id:'rayas',n:'Rayas'},
    {id:'puntos',n:'Puntitos'},{id:'brillo',n:'Brillitos'},{id:'suave',n:'Degradado'}
  ];
  var COL_STICKERS=[
    {e:'⭐',n:'la estrella'},{e:'❤️',n:'el corazón'},{e:'🌸',n:'la flor'},{e:'🌼',n:'la margarita'},
    {e:'☀️',n:'el sol'},{e:'🌈',n:'el arcoíris'},{e:'🦋',n:'la mariposa'},{e:'🐞',n:'la mariquita'},
    {e:'🐝',n:'la abeja'},{e:'🐱',n:'el gatito'},{e:'🐶',n:'el perrito'},{e:'🐰',n:'el conejito'},
    {e:'🐥',n:'el pollito'},{e:'🎈',n:'el globo'},{e:'👑',n:'la corona'},{e:'✨',n:'los brillitos'}
  ];
  var COL_MAX_STICKERS=20;
  var COL_NOTAS=[523,587,659,784,880,988,1047,1175,1319,1568,698,440];
  var ICO_DESHACER='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 9 L5 17 L13 25" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 17 H24 a10 10 0 0 1 0 20 H16" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>';
  var ICO_DIBUJOS='<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="13" height="13" rx="3.5" fill="#FFD23F" stroke="currentColor" stroke-width="3"/><rect x="22" y="5" width="13" height="13" rx="3.5" fill="#5BC8F0" stroke="currentColor" stroke-width="3"/><rect x="5" y="22" width="13" height="13" rx="3.5" fill="#FF85C0" stroke="currentColor" stroke-width="3"/><rect x="22" y="22" width="13" height="13" rx="3.5" fill="#8BD35A" stroke="currentColor" stroke-width="3"/></svg>';

  var _col=null; // instancia activa (una sola a la vez)

  /* ---------- progreso por perfil ---------- */
  function colProgreso(){ var o=leerJSON(claves('colorear'),{},esObjeto), r={};
    Object.keys(o).forEach(function(k){ if(esObjeto(o[k]) && o[k].hecho===true) r[k]={hecho:true}; }); return r; }
  function colTodas(){ return FIGURAS.slice(); }
  function colDicho(f){ return f.art || art(f.name); }

  /* ---------- colores derivados ---------- */
  function colRGB(h){ h=h.replace('#',''); return [parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]; }
  function colHex(a){ return '#'+a.map(function(v){ v=Math.max(0,Math.min(255,Math.round(v))); return (v<16?'0':'')+v.toString(16); }).join(''); }
  function colMezcla(h,con,t){ var a=colRGB(h), b=colRGB(con); return colHex(a.map(function(v,i){ return v+(b[i]-v)*t; })); }
  function colLuz(h){ var a=colRGB(h); return (0.299*a[0]+0.587*a[1]+0.114*a[2])/255; }

  /* Definiciones (degradados / patrones) en un SVG oculto compartido. Al guardar se
     copian dentro del SVG exportado, así el PNG conserva los pinceles mágicos. */
  function colDefs(){
    var s=document.getElementById('col-defs');
    if(!s){ s=document.createElementNS(SVGNS,'svg'); s.id='col-defs'; s.setAttribute('aria-hidden','true'); s.setAttribute('width','0'); s.setAttribute('height','0');
      s.style.cssText='position:absolute;width:0;height:0;overflow:hidden'; s.appendChild(document.createElementNS(SVGNS,'defs')); document.body.appendChild(s); }
    return s.firstChild;
  }
  function colPintura(pincel,color){
    if(pincel==='liso') return color;
    var hx=color.replace('#',''), id=pincel==='arcoiris'?'cp-arco':'cp-'+pincel+'-'+hx;
    if(!document.getElementById(id)){
      var d=colDefs(), claro=colMezcla(color,'#FFFFFF',0.62), muyClaro=colMezcla(color,'#FFFFFF',0.82), oscuro=colMezcla(color,'#000000',0.28), h='';
      if(pincel==='arcoiris'){
        h='<linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1">'+['#EF4B4B','#FF9634','#FFD23F','#3FBF5F','#3B8CE0','#9A5BD8'].map(function(c,i){ return '<stop offset="'+(i/5).toFixed(2)+'" stop-color="'+c+'"/>'; }).join('')+'</linearGradient>';
      } else if(pincel==='rayas'){
        h='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(45)"><rect width="14" height="14" fill="'+claro+'"/><rect width="7" height="14" fill="'+color+'"/></pattern>';
      } else if(pincel==='puntos'){
        var punto=colLuz(color)>0.72?oscuro:muyClaro;
        h='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="18" height="18"><rect width="18" height="18" fill="'+color+'"/><circle cx="4.5" cy="4.5" r="3.6" fill="'+punto+'"/><circle cx="13.5" cy="13.5" r="3.6" fill="'+punto+'"/></pattern>';
      } else if(pincel==='brillo'){
        var est=function(x,y,r,c){ return '<path d="M'+x+' '+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r)+' Q'+x+' '+y+' '+(x-r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r)+' Z" fill="'+c+'"/>'; };
        h='<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="26" height="26"><rect width="26" height="26" fill="'+color+'"/>'+
          est(6,6,4.5,'#FFFFFF')+est(19,15,3.4,'#FFF3A6')+est(9,21,2.4,'#FFFFFF')+
          '<circle cx="20" cy="4" r="1.3" fill="#FFFFFF"/><circle cx="14" cy="10" r="1" fill="'+muyClaro+'"/><circle cx="3" cy="15" r="1.1" fill="#FFF3A6"/><circle cx="23" cy="23" r="1.2" fill="#FFFFFF"/></pattern>';
      } else if(pincel==='suave'){
        h='<radialGradient id="'+id+'" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="'+muyClaro+'"/><stop offset=".55" stop-color="'+color+'"/><stop offset="1" stop-color="'+oscuro+'"/></radialGradient>';
      }
      var tmp=document.createElementNS(SVGNS,'svg'); tmp.innerHTML=h; while(tmp.firstChild) d.appendChild(tmp.firstChild);
    }
    return 'url(#'+id+')';
  }

  /* ---------- sonido suave de "pintar" (nota según el color) ---------- */
  function sonidoPintar(i){ var f=COL_NOTAS[i%COL_NOTAS.length]||660; tono(f*0.75,f,0.09,'sine',0.09); _setTimeout(function(){ beep(f*1.5,0.08,'sine',0.04); },60); }

  /* ---------- botones ---------- */
  function colBoton(clase,html,label,fn){
    return el('button',{clase:'col-btn '+clase,html:html,attrs:{'aria-label':label},on:{click:fn}});
  }
  /* Borrar todo pide un segundo toque (mismo patrón que toolBtnDoble). */
  function colBotonDoble(clase,html,label,fn){ var armado=false, b=colBoton(clase,html,label,function(){
      if(!armado){ armado=true; b.classList.add('armado'); animarTap(b,'mal',450); hablar('¿Borrar todo? Toca otra vez'); _setTimeout(function(){ armado=false; b.classList.remove('armado'); },3000); return; }
      armado=false; b.classList.remove('armado'); fn(); });
    return b; }

  /* ---------- entrada / salida ---------- */
  function colorearAbrir(cont){
    colorearCerrar(cont);
    cont.classList.add('con-colorear');
    var root=el('div',{clase:'col-app'});
    cont.appendChild(root);
    _col={cont:cont,root:root,color:COL_COLORES[0].c,colorI:0,pincel:'liso',sticker:null,sucio:false};
    marcarActividad('Colorear');
    colGaleria();
  }
  function colorearCerrar(cont){
    if(cont) cont.classList.remove('con-colorear');
    var r=cont?cont.querySelector('.col-app'):null; if(r) r.remove();
    if(_col){ _col=null; contextoAtras=function(){ mundoCrear(); }; }
  }

  /* ---------- 1. GALERÍA: elegir un dibujo ---------- */
  function colGaleria(){
    var C=_col; if(!C) return;
    borradorSoltar();
    C.fig=null; C.sucio=false; C.root.className='col-app col-modo-galeria'; C.root.innerHTML='';
    contextoAtras=function(){ mundoCrear(); };
    instalarGuardiaCrear();
    var prog=colProgreso();
    var cab=el('div',{clase:'col-gal-cab'});
    var pj=personaje('cami','feliz',76); pj.classList.add('col-gal-cami'); cab.appendChild(pj);
    cab.appendChild(botonEscuchar('¿Qué quieres colorear?'));
    C.root.appendChild(cab);
    var grid=el('div',{clase:'col-gal-grid',attrs:{role:'list'}});
    colTodas().forEach(function(f){
      var hecho=!!prog[f.id];
      var b=el('button',{clase:'col-mini'+(hecho?' hecho':''),attrs:{'aria-label':'Colorear '+f.name+(hecho?', ya lo terminaste':''),role:'listitem','data-fig':f.id}});
      b.innerHTML='<svg viewBox="0 0 '+f.vb+' '+f.vb+'" aria-hidden="true" style="--trazo:'+figTrazo(f.vb)+'">'+f.svg+'</svg>'+
        '<span class="col-mini-n"></span>'+(hecho?'<span class="col-check" aria-hidden="true">✓</span>':'');
      b.querySelector('.col-mini-n').textContent=f.name.charAt(0).toUpperCase()+f.name.slice(1);
      b.addEventListener('click',function(){ sonidoTap(); animarTap(b,'pop',300); colAbrirFigura(f); });
      grid.appendChild(b);
    });
    C.root.appendChild(grid);
    hablar('¿Qué quieres colorear? Toca un dibujo.');
  }

  /* ---------- 2. COLOREAR un dibujo ---------- */
  function colAbrirFigura(f){
    var C=_col; if(!C) return;
    borradorSoltar();
    C.listo=false; C.fig=f; C.pila=[]; C.pintadas={}; C.terminado=false; C.sticker=null; C.avisoFalta=-1; C.sucio=false;
    instalarGuardiaCrear();
    C.root.className='col-app col-modo-dibujo'; C.root.innerHTML='';
    contextoAtras=function(){ if(_col===C) colGaleria(); else mundoCrear(); };
    var vb=f.vb||200;

    // Lienzo
    var zona=el('div',{clase:'col-zona'}), lienzo=el('div',{clase:'col-lienzo'});
    var svg=document.createElementNS(SVGNS,'svg');
    svg.setAttribute('viewBox','0 0 '+vb+' '+vb); svg.setAttribute('class','col-svg');
    svg.setAttribute('role','img'); svg.setAttribute('aria-label','Dibujo para colorear: '+f.name);
    svg.style.setProperty('--trazo',figTrazo(vb));
    svg.innerHTML='<defs class="col-clips"></defs><g class="col-fig">'+f.svg+'</g><g class="col-stk"></g>';
    var regs=Array.prototype.slice.call(svg.querySelectorAll('.col-fig .region'));
    regs.forEach(function(r,i){ r.setAttribute('data-i',String(i)); r.style.fill='#FFFFFF'; });
    C.svg=svg; C.regs=regs; C.vb=vb;
    lienzo.appendChild(svg); zona.appendChild(lienzo); C.root.appendChild(zona);

    // Paleta: 12 colores rápidos + «más colores» (espectro)
    var pal=el('div',{clase:'col-paleta col-sec',attrs:{role:'group','aria-label':'Colores'}});
    pal.appendChild(el('div',{clase:'col-sec-t',html:'<span aria-hidden="true">🎨</span> Colores'}));
    var pg=el('div',{clase:'col-paleta-grid'});
    C.btnMas=el('button',{clase:'col-color col-mas',attrs:{'aria-label':'Más colores, abre el arcoíris','aria-pressed':'false'},html:'<span class="mas-centro"></span>'});
    C.btnMas.addEventListener('click',function(){ sonidoTap(); colAbrirEspectro(); });
    pg.appendChild(C.btnMas);
    C.swatches=COL_COLORES.map(function(o,i){
      var b=el('button',{clase:'col-color',attrs:{'aria-label':'Color '+o.n,'aria-pressed':'false'},estilo:'--c:'+o.c});
      b.addEventListener('click',function(){ colElegirColor(i,true); });
      pg.appendChild(b); return b; });
    pal.appendChild(pg);
    C.root.appendChild(pal);

    // Pinceles mágicos
    var pin=el('div',{clase:'col-pinceles col-sec',attrs:{role:'group','aria-label':'Pinceles mágicos'}});
    pin.appendChild(el('div',{clase:'col-sec-t',html:'<span aria-hidden="true">✨</span> Pinceles'}));
    C.pinBtns=COL_PINCELES.map(function(p){
      var b=el('button',{clase:'col-pincel',attrs:{'aria-label':'Pincel '+p.n,'aria-pressed':'false','data-p':p.id}});
      b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="col-pin-m" cx="20" cy="20" r="15"/></svg>';
      b.addEventListener('click',function(){ colElegirPincel(p.id,true); });
      pin.appendChild(b); return b; });
    C.root.appendChild(pin);

    // Acciones
    var acc=el('div',{clase:'col-acciones col-sec'});
    acc.appendChild(el('div',{clase:'col-sec-t',html:'<span aria-hidden="true">🧰</span> Herramientas'}));
    acc.appendChild(colBoton('col-a-dibujos',ICO_DIBUJOS,'Elegir otro dibujo',function(){ sonidoTap(); irA(colGaleria); }));
    C.btnStk=colBoton('col-a-stickers','<span class="col-stk-ico" aria-hidden="true">⭐</span>','Stickers para decorar',function(){ sonidoTap(); colCajon(); });
    acc.appendChild(C.btnStk);
    C.btnUndo=colBoton('col-a-undo',ICO_DESHACER,'Deshacer',function(){ colDeshacer(); });
    acc.appendChild(C.btnUndo);
    acc.appendChild(colBotonDoble('col-a-limpiar','<span aria-hidden="true">🧹</span>','Limpiar (toca dos veces)',function(){ colLimpiar(); }));
    acc.appendChild(colBoton('col-a-guardar','<span aria-hidden="true">💾</span>','Guardar en mi exposición',function(ev){ colPNG(function(url){ if(url) guardarEnExposicion(url,ev,function(){ if(_col===C){ C.sucio=false; borradorCambio(); } }); }); }));
    C.root.appendChild(acc);

    // Cami acompaña y toma el color elegido
    var cw=el('div',{clase:'col-cami'}); var pj=personaje('cami','feliz',96); cw.appendChild(pj); C.root.appendChild(cw);
    C.cami=(C.cont.querySelector('.crea-cab .pj-cami'))||pj.querySelector('svg');

    colAplicarColorHex(C.color,false); colElegirPincel(C.pincel,false); colActualizarUndo();
    colEventosLienzo(C);
    colBorrador(C,f);
    hablar('¡Vamos a colorear '+colDicho(f)+'! Elige un color y toca el dibujo.');
    recordarSiInactivo(function(){ if(_col===C && !Object.keys(C.pintadas).length) hablar('Toca una parte del dibujo para pintarla.'); },10000);
  }

  function colPinturaActual(){ var C=_col; return colPintura(C.pincel,C.color); }
  function colAplicarColorHex(hex,vivo){
    var C=_col; if(!C) return; C.color=hex; C.colorI=Math.round(espAHSL(hex).h/30)%12;
    var idx=-1; COL_COLORES.forEach(function(o,k){ if(o.c.toLowerCase()===hex.toLowerCase()) idx=k; });
    if(idx>=0) C.colorI=idx;
    C.swatches.forEach(function(s,k){ s.classList.toggle('sel',k===idx); s.setAttribute('aria-pressed',String(k===idx)); });
    var propio=idx<0; C.btnMas.classList.toggle('sel',propio); C.btnMas.setAttribute('aria-pressed',String(propio));
    C.btnMas.querySelector('.mas-centro').style.background=propio?hex:'';
    colSalirSticker();
    colRefrescarPinceles(vivo);
    if(!vivo || C.pincel==='liso') colCamiColor(false);
  }
  function colElegirColor(i,decir){
    var C=_col; if(!C) return; var o=COL_COLORES[i]; colAplicarColorHex(o.c,false); C.colorI=i;
    if(decir){ sonidoTap(); hablar(o.n); animarTap(C.swatches[i],'rebota',350); colCamiColor(true); }
  }
  function colAbrirEspectro(){
    var C=_col; if(!C) return;
    abrirEspectro({color:C.color,
      alElegir:function(hex,vivo){ if(_col===C) colAplicarColorHex(hex,vivo); },
      alCerrar:function(){ if(_col!==C) return; colPodarDefs(); colRefrescarPinceles(); colCamiColor(true); }});
  }
  function colElegirPincel(id,decir){
    var C=_col; if(!C) return; C.pincel=id;
    C.pinBtns.forEach(function(b){ var s=b.getAttribute('data-p')===id; b.classList.toggle('sel',s); b.setAttribute('aria-pressed',String(s)); });
    colSalirSticker();
    if(decir){ sonidoTap(); var p=COL_PINCELES.filter(function(x){return x.id===id;})[0]; hablar(id==='liso'?'Color normal':'¡'+p.n+'!'); }
    colCamiColor(decir);
  }
  function colRefrescarPinceles(soloLiso){ var C=_col;
    C.pinBtns.forEach(function(b){ var id=b.getAttribute('data-p'); if(soloLiso && id!=='liso') return; b.querySelector('.col-pin-m').style.fill=colPintura(id,C.color); }); }
  /* Quita de <defs> los patrones de colores que ya nadie usa (el espectro crea muchos). */
  function colPodarDefs(){ var C=_col, d=colDefs(); if(!C||d.children.length<120) return; var usados={};
    function m(t){ var x=/#([\w-]+)/.exec(t||''); if(x) usados[x[1]]=1; }
    C.regs.forEach(function(r){ m(r.getAttribute('data-p')); });
    C.pila.forEach(function(a){ m(a.antes); (a.fills||[]).forEach(m); });
    Array.prototype.slice.call(d.children).forEach(function(n){ if(!usados[n.id]) n.remove(); }); }
  function colSucio(){ var C=_col; if(!C||!C.fig||!C.sucio) return false;
    return Object.keys(C.pintadas).length>0 || C.svg.querySelectorAll('.col-stk .col-sticker').length>0; }
  function colCamiColor(animar){ var C=_col; if(!C||!C.cami) return; var p=colPinturaActual();
    if(animar) reaccionCami(p); else C.cami.style.setProperty('--cami',p); }

  /* Coordenadas de pantalla → coordenadas del dibujo */
  function colPunto(svg,e){ var m=svg.getScreenCTM(); if(!m) return {x:0,y:0}; var p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; p=p.matrixTransform(m.inverse()); return {x:p.x,y:p.y}; }

  function colEventosLienzo(C){
    var svg=C.svg, drag=null;
    svg.addEventListener('pointerdown',function(e){
      if(_col!==C) return;
      if(e.button>0) return;
      e.preventDefault();
      var x=e.target.closest?e.target.closest('.col-x'):null, stk=e.target.closest?e.target.closest('.col-sticker'):null;
      if(x && stk){ colQuitarSticker(stk,true); return; }
      if(drag) return;   // un sticker en movimiento: otro dedo (o la palma) no lo quita
      if(stk){ colActivarSticker(stk); var p0=colPunto(svg,e), t0=colTraslado(stk);
        drag={g:stk,p0:p0,t0:t0,movio:false,id:e.pointerId,
          timer:_setTimeout(function(){ if(drag && !drag.movio && _col===C){ var g=drag.g; drag=null; colQuitarSticker(g,true); } },650)};
        try{ svg.setPointerCapture(e.pointerId); }catch(_){ registrarError('72-colorear:colEventosLienzo',_); }
        return; }
      colActivarSticker(null);
      if(C.sticker){ colPonerSticker(colPunto(svg,e),e); return; }
      var r=e.target.closest?e.target.closest('.region'):null;
      if(r && r.hasAttribute('data-i')) colPintarRegion(r,e);
    });
    svg.addEventListener('pointermove',function(e){
      if(!drag || e.pointerId!==drag.id) return; e.preventDefault();
      var p=colPunto(svg,e), dx=p.x-drag.p0.x, dy=p.y-drag.p0.y;
      if(!drag.movio && Math.hypot(dx,dy)<3) return;
      drag.movio=true; clearTimeout(drag.timer);
      var v=C.vb, nx=Math.max(4,Math.min(v-4,drag.t0.x+dx)), ny=Math.max(4,Math.min(v-4,drag.t0.y+dy));
      drag.g.setAttribute('transform','translate('+nx.toFixed(1)+' '+ny.toFixed(1)+')');
    });
    function soltar(){ if(!drag) return; clearTimeout(drag.timer);
      if(drag.movio){ C.sucio=true; C.pila.push({t:'mueve',g:drag.g,desde:drag.t0,hasta:colTraslado(drag.g)}); colActualizarUndo(); sonidoTap(); }
      drag=null; }
    svg.addEventListener('pointerup',soltar); svg.addEventListener('pointercancel',soltar);
  }

  /* ---------- pintar una región (con revelado animado desde el dedo) ---------- */
  var _colAnim=0;
  function colAplicar(r,paint,pt){
    var C=_col; r.setAttribute('data-p',paint||'');
    var tok=++_colAnim; r._tok=tok;
    colCancelarOla(r);
    var fill=paint||'#FFFFFF';
    if(!pt || reduce()){ r.style.fill=fill; return; }
    var svg=C.svg, defs=svg.querySelector('.col-clips'), id='col-clip-'+tok;
    var cp=document.createElementNS(SVGNS,'clipPath'); cp.id=id;
    var c=document.createElementNS(SVGNS,'circle'); c.setAttribute('cx',pt.x); c.setAttribute('cy',pt.y); c.setAttribute('r','0'); cp.appendChild(c); defs.appendChild(cp);
    var g=document.createElementNS(SVGNS,'g'); g.setAttribute('clip-path','url(#'+id+')'); g.setAttribute('class','col-ola');
    var cl=r.cloneNode(false); cl.removeAttribute('data-i'); cl.removeAttribute('data-p'); cl.style.fill=fill; g.appendChild(cl);
    r.parentNode.insertBefore(g,r.nextSibling);
    r._ola={g:g,cp:cp};
    var bb; try{ bb=r.getBBox(); }catch(_){ bb={x:0,y:0,width:C.vb,height:C.vb}; }
    var esq=[[bb.x,bb.y],[bb.x+bb.width,bb.y],[bb.x,bb.y+bb.height],[bb.x+bb.width,bb.y+bb.height]];
    // para regiones rotadas el bbox es local: usamos un radio generoso
    var R=Math.max.apply(null,esq.map(function(q){ return Math.hypot(q[0]-pt.x,q[1]-pt.y); }))*1.15+8;
    var t0=performance.now(), dur=430;
    (function paso(t){
      if(r._tok!==tok) return;
      var k=Math.max(0,Math.min(1,(t-t0)/dur)), e=1-Math.pow(1-k,3);
      c.setAttribute('r',(R*e).toFixed(1));
      if(k<1){ requestAnimationFrame(paso); return; }
      r.style.fill=fill; colCancelarOla(r);
    })(t0);
    _setTimeout(function(){ if(r._tok===tok){ r.style.fill=fill; colCancelarOla(r); } },dur+250); // por si rAF se pausa
  }
  function colCancelarOla(r){ if(r._ola){ try{ r._ola.g.remove(); r._ola.cp.remove(); }catch(_){ registrarError('72-colorear:colCancelarOla',_); } r._ola=null; } }

  function colPintarRegion(r,e){
    var C=_col, paint=colPinturaActual(), antes=r.getAttribute('data-p')||'', i=r.getAttribute('data-i');
    colGota(e.clientX,e.clientY);
    if(antes===paint){ sonidoTap(); return; }
    C.pila.push({t:'pinta',r:r,antes:antes}); if(C.pila.length>200) C.pila.shift(); C.sucio=true;
    colAplicar(r,paint,colPunto(C.svg,e));
    C.pintadas[i]=true;
    sonidoPintar(C.colorI);
    colActualizarUndo();
    colRevisarFin();
  }
  /* Chispa pequeña en el punto tocado */
  function colGota(x,y){
    if(reduce()) return; var C=_col;
    var g=el('div',{clase:'col-gota',attrs:{'aria-hidden':'true'}}); g.style.left=x+'px'; g.style.top=y+'px';
    g.style.setProperty('--c',C.color);
    for(var k=0;k<5;k++){ var s=el('i'); s.style.setProperty('--a',(k*72+rnd(30))+'deg'); g.appendChild(s); }
    document.body.appendChild(g); _setTimeout(function(){ g.remove(); },700);
  }

  function colFaltan(){ var C=_col; return C.regs.filter(function(r){ return !C.pintadas[r.getAttribute('data-i')]; }); }
  function colRevisarFin(){
    var C=_col; var f=colFaltan();
    if(!f.length){ if(!C.terminado){ C.terminado=true; setTimeout(function(){ if(_col===C) colCelebrar(); },550); } return; }
    // Ya casi: si quedan pocas partes y se queda quieta, las señalamos con un brillo.
    if(f.length<=3 && Object.keys(C.pintadas).length>=4 && C.avisoFalta!==f.length){
      var n=f.length; recordarSiInactivo(function(){
        if(_col!==C || C.terminado) return; var ff=colFaltan(); if(ff.length!==n) return; C.avisoFalta=n;
        ff.forEach(function(r){ r.classList.add('col-falta'); _setTimeout(function(){ r.classList.remove('col-falta'); },2600); });
        hablar(n===1?'¡Ya casi! Falta una partecita.':'¡Ya casi! Faltan unas partecitas.');
      },6000);
    }
  }

  /* ---------- borrador: qué parte lleva qué pintura, y los stickers ---------- */
  function colEstado(C){
    var p=[]; C.regs.forEach(function(r){ var v=r.getAttribute('data-p'); if(v) p.push([+r.getAttribute('data-i'),v]); });
    var s=Array.prototype.map.call(C.svg.querySelectorAll('.col-stk .col-sticker'),function(g){
      return {t:colTraslado(g),e:g.querySelector('text').textContent}; });
    return (p.length||s.length)? {pintadas:p,stickers:s,sucio:!!C.sucio} : null;
  }
  /* Vuelve a crear el degradado o patrón de una pintura guardada. null si no es válida. */
  function colRecrearPintura(v){
    if(/^#[0-9a-fA-F]{6}$/.test(v)) return v;
    if(v==='url(#cp-arco)') return colPintura('arcoiris','#000000');
    var m=/^url\(#cp-(rayas|puntos|brillo|suave)-([0-9a-fA-F]{6})\)$/.exec(v);
    return m? colPintura(m[1],'#'+m[2]) : null;
  }
  function colBorrador(C,f){
    var svg=C.svg, clave=borradorClave('colorear:'+f.id);
    function vivo(){ return _col===C && C.svg===svg; }
    borradorActivar({clave:clave,cambiado:false,datos:function(){ return colEstado(C); },
      hay:function(){ return !!(C.sucio && !C.terminado && colEstado(C)); }});
    borradorLeer(clave,function(d){
      if(!vivo()) return;
      var propio=C.pila.length>0;   // pintó mientras cargaba
      if(d){
        (d.pintadas||[]).forEach(function(x){ var r=C.regs[x[0]], v=colRecrearPintura(x[1]);
          if(r && v && !r.getAttribute('data-p')){ colAplicar(r,v,null); C.pintadas[String(x[0])]=true; } });
        (d.stickers||[]).forEach(function(x){ var s=COL_STICKERS.filter(function(o){ return o.e===x.e; })[0];
          if(s && x.t) svg.querySelector('.col-stk').appendChild(colCrearSticker(s,+x.t.x||0,+x.t.y||0)); });
        if(d.sucio) C.sucio=true;
        if(!colFaltan().length) C.terminado=true;
      }
      C.listo=true; if(propio){ borradorCambio(); colRevisarFin(); }
    });
  }

  /* ---------- deshacer / limpiar ---------- */
  function colActualizarUndo(){ var C=_col; if(!C||!C.btnUndo) return; if(C.listo && C.pila.length) borradorCambio(); var v=C.pila.length===0; C.btnUndo.classList.toggle('vacio',v); C.btnUndo.setAttribute('aria-disabled',String(v)); }
  function colDeshacer(){
    var C=_col; if(!C) return; var a=C.pila.pop();
    if(!a){ sonidoTap(); hablar('No hay nada que deshacer'); return; }
    sonidoFlip();
    if(a.t==='pinta'){ colAplicar(a.r,a.antes,null); if(!a.antes) delete C.pintadas[a.r.getAttribute('data-i')]; }
    else if(a.t==='sticker'){ a.g.remove(); }
    else if(a.t==='quita'){ C.svg.querySelector('.col-stk').insertBefore(a.g,a.sig&&a.sig.parentNode?a.sig:null); }
    else if(a.t==='mueve'){ a.g.setAttribute('transform','translate('+a.desde.x+' '+a.desde.y+')'); }
    else if(a.t==='limpia'){
      C.regs.forEach(function(r,i){ colAplicar(r,a.fills[i],null); if(a.fills[i]) C.pintadas[String(i)]=true; });
      var capa=C.svg.querySelector('.col-stk'); a.stickers.forEach(function(g){ capa.appendChild(g); });
    }
    animarTap(C.btnUndo,'rebota',350); C.sucio=true;
    colActualizarUndo();
  }
  function colLimpiar(){
    var C=_col; if(!C) return;
    var fills=C.regs.map(function(r){ return r.getAttribute('data-p')||''; });
    var stks=Array.prototype.slice.call(C.svg.querySelectorAll('.col-stk .col-sticker'));
    C.pila.push({t:'limpia',fills:fills,stickers:stks});
    C.regs.forEach(function(r){ colAplicar(r,'',null); });
    stks.forEach(function(g){ g.remove(); });
    C.pintadas={}; C.terminado=false; C.avisoFalta=-1; C.sucio=false;
    colActualizarUndo(); hablar('Hoja limpia');
  }

  /* ---------- stickers ---------- */
  function colCajon(){
    var C=_col; if(!C) return;
    var viejo=C.root.querySelector('.col-cajon'); if(viejo){ viejo.remove(); return; }
    var caj=el('div',{clase:'col-cajon',attrs:{role:'dialog','aria-label':'Stickers para decorar'}});
    var grid=el('div',{clase:'col-cajon-grid'});
    COL_STICKERS.forEach(function(s){
      grid.appendChild(el('button',{clase:'col-cajon-s',texto:s.e,attrs:{'aria-label':'Sticker: '+s.n.replace(/^(el|la|los|las) /,'')},on:{click:function(){
        caj.remove(); C.sticker=s; C.root.classList.add('col-modo-sticker');
        C.btnStk.classList.add('sel'); C.btnStk.querySelector('.col-stk-ico').textContent=s.e;
        sonidoTap(); hablar('Toca tu dibujo para poner '+s.n+'.');
      }}}));
    });
    caj.appendChild(grid);
    caj.appendChild(el('button',{clase:'col-cajon-x',html:'<span aria-hidden="true">✕</span>',attrs:{'aria-label':'Cerrar stickers'},on:{click:function(){ sonidoTap(); caj.remove(); }}}));
    C.root.appendChild(caj);
    hablar('Elige un sticker');
  }
  function colSalirSticker(){ var C=_col; if(!C) return; C.sticker=null; C.root.classList.remove('col-modo-sticker');
    if(C.btnStk){ C.btnStk.classList.remove('sel'); C.btnStk.querySelector('.col-stk-ico').textContent='⭐'; }
    var caj=C.root.querySelector('.col-cajon'); if(caj) caj.remove(); }
  function colTraslado(g){ var m=/translate\(([-\d.]+)[ ,]+([-\d.]+)\)/.exec(g.getAttribute('transform')||''); return m?{x:parseFloat(m[1]),y:parseFloat(m[2])}:{x:0,y:0}; }
  function colPonerSticker(p,e){
    var C=_col, capa=C.svg.querySelector('.col-stk');
    if(capa.children.length>=COL_MAX_STICKERS){ sonidoMal(); hablar('¡Ya hay muchos stickers! Puedes mover los que tienes.'); return; }
    var g=colCrearSticker(C.sticker,p.x,p.y);
    capa.appendChild(g);
    C.pila.push({t:'sticker',g:g}); C.sucio=true; colActualizarUndo();
    sonidoPop(); if(e && !reduce()) chispas(e.clientX,e.clientY);
    colActivarSticker(g);
  }
  function colCrearSticker(st,px,py){
    var s=Math.round(_col.vb*0.15), x=Math.round(s*0.34);
    var g=document.createElementNS(SVGNS,'g'); g.setAttribute('class','col-sticker'); g.setAttribute('transform','translate('+px.toFixed(1)+' '+py.toFixed(1)+')');
    g.innerHTML='<g class="col-stk-in"><circle r="'+(s*0.62).toFixed(1)+'" fill="transparent"/>'+
      '<text font-size="'+s+'" text-anchor="middle" dominant-baseline="central" y="'+(s*0.04).toFixed(1)+'" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif"></text></g>'+
      '<g class="col-x" transform="translate('+(s*0.6).toFixed(1)+' '+(-s*0.6).toFixed(1)+')"><circle r="'+x+'" fill="#fff" stroke="#3A2E4D" stroke-width="2.5"/><path d="M'+(-x*0.4)+' '+(-x*0.4)+' L'+(x*0.4)+' '+(x*0.4)+' M'+(x*0.4)+' '+(-x*0.4)+' L'+(-x*0.4)+' '+(x*0.4)+'" stroke="#3A2E4D" stroke-width="2.5" stroke-linecap="round"/></g>';
    g.querySelector('text').textContent=st.e;
    g.setAttribute('aria-label','Sticker '+st.n);
    return g;
  }
  function colActivarSticker(g){ var C=_col; Array.prototype.forEach.call(C.svg.querySelectorAll('.col-sticker.activo'),function(x){ if(x!==g) x.classList.remove('activo'); }); if(g) g.classList.add('activo'); }
  function colQuitarSticker(g,decir){
    var C=_col; var sig=g.nextSibling;
    C.pila.push({t:'quita',g:g,sig:sig}); C.sucio=true; g.remove(); colActualizarUndo();
    sonidoFlip(); if(decir) hablar('Sticker fuera');
  }

  /* ---------- exportar PNG 600×600 (incluye pinceles y stickers) ---------- */
  function colPNG(cb){
    var C=_col; if(!C) { cb(null); return; }
    try{
      var cl=C.svg.cloneNode(true);
      Array.prototype.forEach.call(cl.querySelectorAll('.col-ola,.col-x,.col-clips'),function(n){ n.remove(); });
      cl.setAttribute('xmlns',SVGNS); cl.setAttribute('width','1280'); cl.setAttribute('height','1280');
      cl.removeAttribute('class'); cl.removeAttribute('style');
      var usados={}; Array.prototype.forEach.call(cl.querySelectorAll('[style]'),function(n){ var m=/url\(["']?#([^"')]+)["']?\)/.exec(n.getAttribute('style')); if(m) usados[m[1]]=1; });
      var defs=document.createElementNS(SVGNS,'defs');
      Object.keys(usados).forEach(function(id){ var d=document.getElementById(id); if(d) defs.appendChild(d.cloneNode(true)); });
      cl.insertBefore(defs,cl.firstChild);
      var tmp=document.createElementNS(SVGNS,'svg'); tmp.innerHTML=estiloExportSVG(C.vb); cl.insertBefore(tmp.firstChild,cl.firstChild);
      var data=new XMLSerializer().serializeToString(cl);
      var img=new Image();
      img.onload=function(){ try{ var c=document.createElement('canvas'); c.width=1280; c.height=1280; var cx=c.getContext('2d');
        cx.fillStyle='#fff'; cx.fillRect(0,0,1280,1280); cx.drawImage(img,0,0,1280,1280); cb(c.toDataURL('image/png')); }catch(e){ cb(null); } };
      img.onerror=function(){ cb(null); };
      img.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(data)));
    }catch(e){ cb(null); }
  }

  /* ---------- 3. ¡TERMINASTE! ---------- */
  function colCelebrar(){
    var C=_col; if(!C) return; var f=C.fig;
    var prog=colProgreso(); prog[f.id]={hecho:true}; escribir(claves('colorear'),prog);
    var hechos=Object.keys(prog).length;
    registrarStat('colorear',true);
    sonidoGane(); celebrar(16); reaccionCami(colPinturaActual());
    hablar('¡Terminaste tu dibujo! ¡Qué bonito!');
    var ov=el('div',{clase:'col-fiesta',attrs:{role:'dialog','aria-label':'¡Terminaste tu dibujo!'}});
    var card=el('div',{clase:'col-fiesta-card'});
    var pj=personaje('cami','animando',130); pj.querySelector('svg').style.setProperty('--cami',colPinturaActual()); card.appendChild(pj);
    _setTimeout(function(){ animarPersonaje(pj.querySelector('svg'),'celebra'); },150);
    card.appendChild(el('h2',{texto:'¡Terminaste tu dibujo!'}));
    card.appendChild(filaEstrellas(3,3));
    var marco=el('div',{clase:'col-fiesta-img'}); card.appendChild(marco);
    var sub=el('p',{clase:'col-fiesta-sub fiesta-sub',texto:'¡Qué bonito!'}); card.appendChild(sub);
    var btns=el('div',{clase:'col-fiesta-btns'});
    btns.appendChild(el('button',{clase:'btng primario',html:'<span aria-hidden="true">🖍️</span> Otro dibujo',on:{click:function(){ sonidoTap(); irA(colGaleria); }}}));
    btns.appendChild(el('button',{clase:'btng',html:'<span aria-hidden="true">⭐</span> Seguir decorando',on:{click:function(){ sonidoTap(); ov.remove(); hablar('¡Sigue decorando! Pon stickers en tu dibujo.'); }}}));
    card.appendChild(btns); ov.appendChild(card); C.root.appendChild(ov);
    // Cajita de regalo (como en las demás celebraciones): los botones esperan a que se abra.
    btns.classList.add('esperando');
    var rg=el('div',{clase:'col-fiesta-regalo'}); card.appendChild(rg);
    rg.appendChild(cajitaRegalo(function(){ rg.remove(); btns.classList.remove('esperando'); }));
    colPNG(function(url){
      if(!url || _col!==C) return;
      var im=new Image(); im.alt='Tu dibujo'; im.src=url; marco.appendChild(im);
      agregarAGaleria(url,function(ok){
        if(_col!==C) return;
        if(ok){ C.sucio=false; borradorCambio(); sub.textContent='¡Qué bonito! Ya está en tu exposición.'; hablar('Lo colgamos en tu exposición.','es',{encolar:true}); }
        else hablar('Tu exposición está llena. Pídele a un adulto que guarde algunos dibujos.','es',{encolar:true});
        desbloquear('colorea_win'); if(hechos>=5) desbloquear('colorea_5');
      });
    });
  }

  /* =====================================================================
     ESPECTRO DE COLORES — selector compartido por Colorear, Pintar y Dibuja conmigo.
     Franja arcoíris (tono, con un tramo de grises al final) + franja de claro/oscuro,
     vista previa con nombre hablado, y los últimos colores usados (por perfil).
     abrirEspectro({color, alElegir(hex,vivo), alCerrar()})
     ===================================================================== */
  var ESP_S=0.82, ESP_L0=0.07, ESP_L1=0.96, ESP_GRIS=0.88, ESP_MAX_REC=8;
  function espHSL(h,s,l){ h=((h%360)+360)%360; var c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2, r=0,g=0,b=0;
    if(h<60){r=c;g=x;} else if(h<120){r=x;g=c;} else if(h<180){g=c;b=x;} else if(h<240){g=x;b=c;} else if(h<300){r=x;b=c;} else {r=c;b=x;}
    return colHex([(r+m)*255,(g+m)*255,(b+m)*255]); }
  function espAHSL(hex){ var a=colRGB(hex).map(function(v){ return v/255; }), mx=Math.max(a[0],a[1],a[2]), mn=Math.min(a[0],a[1],a[2]), l=(mx+mn)/2, d=mx-mn, h=0, s=d===0?0:d/(1-Math.abs(2*l-1));
    if(d){ if(mx===a[0]) h=60*(((a[1]-a[2])/d)%6); else if(mx===a[1]) h=60*((a[2]-a[0])/d+2); else h=60*((a[0]-a[1])/d+4); }
    if(h<0) h+=360; return {h:h,s:s,l:l}; }
  /* Nombre aproximado en español (se dice en voz alta). */
  function nombreColor(hex){
    var c=espAHSL(hex), h=c.h, s=c.s, l=c.l;
    if(l<=0.13) return 'negro'; if(l>=0.93) return 'blanco';
    if(s<0.14) return l<0.3?'gris oscuro':(l>0.72?'gris claro':'gris');
    var n;
    if(h>=8 && h<48 && l<0.42) return l<0.22?'café oscuro':'café';
    if((h>=335||h<12) && l>=0.72) return 'rosado';
    if(h>=350||h<12) n='rojo'; else if(h<40) n='naranja'; else if(h<68) n='amarillo'; else if(h<95) n='verde limón';
    else if(h<160) n='verde'; else if(h<190) n='turquesa'; else if(h<212) n=(l<0.4?'azul':'celeste'); else if(h<255) n='azul';
    else if(h<280) n='violeta'; else if(h<300) n='morado'; else if(h<335) n=(l>=0.72?'rosado':'fucsia'); else n='rosado';
    if(l>0.78 && n!=='rosado') n+=' claro'; else if(l<0.28) n+=' oscuro';
    return n; }
  function coloresRecientes(){ return leerJSON(claves('colores'),[],function(a){ return Array.isArray(a) && a.every(function(x){ return typeof x==='string' && /^#[0-9a-fA-F]{6}$/.test(x); }); }).slice(0,ESP_MAX_REC); }
  function recordarColor(hex){ var a=coloresRecientes().filter(function(x){ return x.toLowerCase()!==hex.toLowerCase(); }); a.unshift(hex); escribir(claves('colores'),a.slice(0,ESP_MAX_REC)); }

  function cerrarEspectro(){ var v=document.querySelector('.esp-ov'); if(v) v.remove(); }
  function abrirEspectro(o){
    cerrarEspectro();
    var ini=espAHSL(o.color), gris=ini.s<0.12, hue=ini.h, luz=Math.max(0,Math.min(1,(ini.l-ESP_L0)/(ESP_L1-ESP_L0)));
    var idPantalla=pantallaId, hexAct=o.color;
    function hexDe(){ var l=ESP_L0+luz*(ESP_L1-ESP_L0); return gris?espHSL(0,0,l):espHSL(hue,ESP_S,l); }
    var ov=el('div',{clase:'esp-ov'});
    var card=el('div',{clase:'esp-card',attrs:{role:'dialog','aria-modal':'true','aria-label':'Elige un color'}});
    var prev=el('div',{clase:'esp-prev'}), nom=el('span',{clase:'esp-nombre'});
    var ok=el('button',{clase:'esp-ok',attrs:{'aria-label':'Listo'},html:'<span aria-hidden="true">✓</span>'});
    var cab=el('div',{clase:'esp-cab'},[prev,nom,ok]);
    function franja(clase,etq,ico){ var f=el('div',{clase:'esp-franja '+clase,attrs:{role:'slider',tabindex:'0','aria-label':etq,'aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'50'}});
      var asa=el('span',{clase:'esp-asa'}); f.appendChild(asa); return {f:f,asa:asa}; }
    var T=franja('esp-tono','Tono del color'), L=franja('esp-luz','Más claro o más oscuro');
    var tonoIco=el('div',{clase:'esp-tit',html:'<span aria-hidden="true">🌈</span> Color'}), luzIco=el('div',{clase:'esp-tit',html:'<span aria-hidden="true">☀️</span> Claro y oscuro'});
    var rec=el('div',{clase:'esp-rec',attrs:{role:'group','aria-label':'Colores que usaste'}});
    // gradiente del tono
    var st=[]; for(var k=0;k<=12;k++) st.push(espHSL(k*30,ESP_S,0.5)+' '+(k*ESP_GRIS*100/12).toFixed(1)+'%');
    st.push('#8A8A8A '+(ESP_GRIS*100+1.2).toFixed(1)+'%'); st.push('#8A8A8A 100%');
    T.f.style.background='linear-gradient(90deg,'+st.join(',')+')';
    function posTono(){ return gris?(ESP_GRIS+(1-ESP_GRIS)/2):Math.min(hue/360,0.999)*ESP_GRIS; }
    function refrescar(vivo){
      var hx=hexDe(); hexAct=hx;
      prev.style.background=hx; nom.textContent=nombreColor(hx);
      T.asa.style.left=(posTono()*100)+'%'; T.asa.style.background=gris?'#8A8A8A':espHSL(hue,ESP_S,0.5);
      L.asa.style.left=(luz*100)+'%'; L.asa.style.background=hx;
      var m=gris?'#808080':espHSL(hue,ESP_S,0.5), lm=(0.5-ESP_L0)/(ESP_L1-ESP_L0)*100;
      var c0=gris?espHSL(0,0,ESP_L0):espHSL(hue,ESP_S,ESP_L0), c1=gris?espHSL(0,0,ESP_L1):espHSL(hue,ESP_S,ESP_L1);
      L.f.style.background='linear-gradient(90deg,'+c0+','+m+' '+lm.toFixed(0)+'%,'+c1+')';
      T.f.setAttribute('aria-valuenow',String(Math.round(posTono()*100))); L.f.setAttribute('aria-valuenow',String(Math.round(luz*100)));
      T.f.setAttribute('aria-valuetext',nombreColor(hx)); L.f.setAttribute('aria-valuetext',nombreColor(hx));
      o.alElegir(hx,!!vivo);
    }
    function fin(){ var hx=hexAct; recordarColor(hx); pintarRec(); hablar(nombreColor(hx)); }
    function arrastrar(f,fn){ var act=false;
      function p(e){ var r=f.getBoundingClientRect(); return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)); }
      f.addEventListener('pointerdown',function(e){ act=true; e.preventDefault(); try{ f.setPointerCapture(e.pointerId); }catch(_){ registrarError('72-colorear:p',_); } fn(p(e)); f.focus(); });
      f.addEventListener('pointermove',function(e){ if(act){ e.preventDefault(); fn(p(e)); } });
      function soltar(){ if(act){ act=false; fin(); } }
      f.addEventListener('pointerup',soltar); f.addEventListener('pointercancel',soltar);
      f.addEventListener('keydown',function(e){ var d=e.key==='ArrowRight'||e.key==='ArrowUp'?0.03:(e.key==='ArrowLeft'||e.key==='ArrowDown'?-0.03:0); if(!d) return; e.preventDefault(); fn(null,d); });
    }
    arrastrar(T.f,function(p,d){ var q=(p==null)?Math.max(0,Math.min(1,posTono()+d)):p;
      if(q>ESP_GRIS){ gris=true; } else { gris=false; hue=Math.min(359.9,q/ESP_GRIS*360); }
      refrescar(true); });
    arrastrar(L.f,function(p,d){ luz=(p==null)?Math.max(0,Math.min(1,luz+d)):p; refrescar(true); });
    function pintarRec(){ rec.innerHTML=''; var a=coloresRecientes(); rec.style.display=a.length?'':'none';
      if(a.length) rec.appendChild(el('div',{clase:'esp-tit',html:'<span aria-hidden="true">🕘</span> Los que usaste'}));
      var fila=el('div',{clase:'esp-rec-fila'});
      a.forEach(function(hx){ var b=el('button',{clase:'esp-rec-b',attrs:{'aria-label':'Color '+nombreColor(hx)},estilo:'--c:'+hx});
        b.addEventListener('click',function(){ var c=espAHSL(hx); gris=c.s<0.12; hue=c.h; luz=Math.max(0,Math.min(1,(c.l-ESP_L0)/(ESP_L1-ESP_L0))); refrescar(false); sonidoTap(); fin(); });
        fila.appendChild(b); });
      if(a.length) rec.appendChild(fila); }
    function cerrar(){ ov.remove(); document.removeEventListener('keydown',tecla); if(o.alCerrar) o.alCerrar(); }
    function tecla(e){ if(e.key==='Escape') cerrar(); }
    ok.addEventListener('click',function(){ sonidoTap(); fin(); cerrar(); });
    ov.addEventListener('pointerdown',function(e){ if(e.target===ov){ fin(); cerrar(); } });
    document.addEventListener('keydown',tecla);
    card.appendChild(cab); card.appendChild(tonoIco); card.appendChild(T.f); card.appendChild(luzIco); card.appendChild(L.f); card.appendChild(rec);
    ov.appendChild(card); document.body.appendChild(ov);
    pintarRec(); refrescar(false);
    hablar('Elige un color. Desliza el dedo por el arcoíris.');
    (function vigilar(){ if(!ov.isConnected) return; if(idPantalla!==pantallaId){ ov.remove(); document.removeEventListener('keydown',tecla); return; } _setTimeout(vigilar,400); })();
  }
