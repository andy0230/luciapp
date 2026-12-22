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
  function colSoltarLienzo(){   // guarda el borrador, suelta el motor y devuelve la barra de arriba
    borradorSoltar(); document.body.classList.remove('lienzo-libre');
    if(_col && _col.motor){ _col.motor.destruir(); _col.motor=null; }
  }
  function colorearCerrar(cont){
    if(_col) colSoltarLienzo();
    if(cont) cont.classList.remove('con-colorear');
    var r=cont?cont.querySelector('.col-app'):null; if(r) r.remove();
    if(_col){ _col=null; contextoAtras=function(){ mundoCrear(); }; }
  }

  /* ---------- 1. GALERÍA: elegir un dibujo ---------- */
  function colSVG(clase,vb,dentro){ var s=document.createElementNS(SVGNS,'svg'); s.setAttribute('viewBox','0 0 '+vb+' '+vb); s.setAttribute('class',clase); s.style.setProperty('--trazo',figTrazo(vb)); s.innerHTML=dentro; return s; }
  /* Cómo va cada dibujo: sus colores y lo pintado con el dedo, encima de la miniatura. */
  function colPintarMini(C,f,b,hecho){
    borradorLeer(borradorClave('colorear:'+f.id),function(d){
      if(_col!==C || !b.isConnected || !d) return;
      var caja=b.querySelector('.col-mini-d'), regs=caja.querySelectorAll('.region');
      (d.pintadas||[]).forEach(function(x){ var r=regs[x[0]], v=colRecrearPintura(x[1]); if(r && v) r.style.fill=v; });
      if(d.mini && /^data:image\/png;base64,/.test(d.mini)){
        var im=new Image(); im.alt=''; im.src=d.mini; caja.appendChild(im);
        var lin=colSVG('col-mini-lin',f.vb||200,f.svg); lin.setAttribute('aria-hidden','true'); caja.appendChild(lin);
      }
      if(!hecho){ b.classList.add('medias'); b.setAttribute('aria-label',b.getAttribute('aria-label')+', a medias');
        b.appendChild(el('span',{clase:'col-medias',attrs:{'aria-hidden':'true'},html:PINTAR_UTILES_ICO()})); }
    });
  }
  function colGaleria(){
    var C=_col; if(!C) return;
    colSoltarLienzo();
    C.fig=null; C.sucio=false; C.root.className='col-app col-modo-galeria'; C.root.innerHTML='';
    contextoAtras=function(){ mundoCrear(); };
    instalarGuardiaCrear();
    var prog=colProgreso();
    var cab=el('div',{clase:'col-gal-cab'});
    var pj=personaje('cami','feliz',76); pj.classList.add('col-gal-cami'); cab.appendChild(pj);
    cab.appendChild(botonEscuchar('¿Qué quieres colorear?'));
    C.root.appendChild(cab);
    var lista=el('div',{clase:'col-gal-grupos'}); C.root.appendChild(lista);
    FIG_GRUPOS.forEach(function(g){
      var figs=colTodas().filter(function(f){ return figGrupo(f.id)===g[0]; }); if(!figs.length) return;
      lista.appendChild(el('h2',{clase:'col-grupo-t',texto:g[0]}));
      var grid=el('div',{clase:'col-gal-grid',attrs:{role:'list','aria-label':g[0]}}); lista.appendChild(grid);
      figs.forEach(function(f){
        var hecho=!!prog[f.id];
        var b=el('button',{clase:'col-mini'+(hecho?' hecho':''),attrs:{'aria-label':'Colorear '+f.name+(hecho?', ya lo terminaste':''),role:'listitem','data-fig':f.id}});
        b.innerHTML='<span class="col-mini-d"><svg viewBox="0 0 '+f.vb+' '+f.vb+'" aria-hidden="true" style="--trazo:'+figTrazo(f.vb)+'">'+f.svg+'</svg></span>'+
          '<span class="col-mini-n"></span>'+(hecho?'<span class="col-check" aria-hidden="true">✓</span>':'');
        b.querySelector('.col-mini-n').textContent=f.name.charAt(0).toUpperCase()+f.name.slice(1);
        b.addEventListener('click',function(){ sonidoTap(); animarTap(b,'pop',300); colAbrirFigura(f); });
        grid.appendChild(b);
        colPintarMini(C,f,b,hecho);
      });
    });
    hablar('¿Qué quieres colorear? Toca un dibujo.');
  }

  /* ---------- zonas del dibujo ---------- */
  /* La forma de una zona como Path2D, en coordenadas del dibujo (con su rotación). */
  function colForma(r){
    var t=r.tagName.toLowerCase(), p=new Path2D(), n=function(a){ return parseFloat(r.getAttribute(a))||0; };
    if(t==='path') p=new Path2D(r.getAttribute('d'));
    else if(t==='circle') p.arc(n('cx'),n('cy'),n('r'),0,Math.PI*2);
    else if(t==='ellipse') p.ellipse(n('cx'),n('cy'),n('rx'),n('ry'),0,0,Math.PI*2);
    else if(t==='polygon'){ var q=(r.getAttribute('points')||'').trim().split(/[\s,]+/).map(Number); for(var i=0;i<q.length;i+=2){ if(i) p.lineTo(q[i],q[i+1]); else p.moveTo(q[i],q[i+1]); } p.closePath(); }
    else { var x=n('x'), y=n('y'), w=n('width'), h=n('height'), c=Math.min(n('rx'),w/2,h/2);
      p.moveTo(x+c,y); p.arcTo(x+w,y,x+w,y+h,c); p.arcTo(x+w,y+h,x,y+h,c); p.arcTo(x,y+h,x,y,c); p.arcTo(x,y,x+w,y,c); p.closePath(); }
    var tr=r.transform && r.transform.baseVal && r.transform.baseVal.numberOfItems? r.transform.baseVal.consolidate().matrix : null;
    if(!tr) return p;
    var g=new Path2D(); g.addPath(p,new DOMMatrix([tr.a,tr.b,tr.c,tr.d,tr.e,tr.f])); return g;
  }
  /* Recorta el pincel a la zona i, sin pisar las zonas que van dibujadas encima de ella. */
  function colRecorte(C,c,i,L){
    if(!C.regs[i]) return;
    var m=c.getTransform(), e=L/C.vb, caja=function(r){ try{ return r.getBBox(); }catch(_){ return null; } }, a=caja(C.regs[i]);
    c.translate(-L/2,-L/2); c.scale(e,e);
    c.clip(C.formas[i]);
    for(var j=i+1;j<C.regs.length;j++){
      var b=caja(C.regs[j]); if(a && b && (b.x>a.x+a.width || b.x+b.width<a.x || b.y>a.y+a.height || b.y+b.height<a.y)) continue;
      var fuera=new Path2D(); fuera.rect(-C.vb,-C.vb,3*C.vb,3*C.vb); fuera.addPath(C.formas[j]); c.clip(fuera,'evenodd');
    }
    c.setTransform(m);
  }
  /* Qué zona quiso tocar el dedo. Los dedos son imprecisos: fuera de toda zona vale la más cercana
     a menos de 24 px; y una zona pequeña sin pintar (un ojo) se prefiere si está a menos de 18 px. */
  function colZonaEn(C,x,y){
    function en(px,py){ var l=document.elementsFromPoint(px,py); for(var i=0;i<l.length;i++){ if(l[i].hasAttribute('data-i') && C.svg.contains(l[i])) return l[i]; } return null; }
    function alrededor(radio,vale){ for(var k=0;k<16;k++){ var a=k*Math.PI/8, r=en(x+radio*Math.cos(a),y+radio*Math.sin(a)); if(r && vale(r)) return r; } return null; }
    var directa=en(x,y), d, r;
    if(directa){
      var g=directa.getBoundingClientRect();
      function chica(q){ if(q===directa || q.getAttribute('data-p')) return false; var b=q.getBoundingClientRect(); return Math.max(b.width,b.height)<90 && b.width*b.height<g.width*g.height/4; }
      for(d=4;d<=18;d+=2){ r=alrededor(d,chica); if(r) return r; }
      return directa;
    }
    for(d=4;d<=24;d+=4){ r=alrededor(d,function(){ return true; }); if(r) return r; }
    return null;
  }

  /* ---------- 2. COLOREAR un dibujo ---------- */
  function colAbrirFigura(f){
    var C=_col; if(!C) return;
    colSoltarLienzo();
    C.listo=false; C.fig=f; C.pila=[]; C.terminado=false; C.sticker=null; C.avisoFalta=-1; C.sucio=false;
    C.modo='tocar'; C.util=PINTAR_UTILES[0]; C.tam=PINTAR_TAMANOS[1][0]; C.cami=null;
    instalarGuardiaCrear();
    document.body.classList.add('lienzo-libre');
    C.root.className='col-app col-modo-pintar libre col-libre'; C.root.innerHTML='';
    contextoAtras=function(){ if(_col===C) colGaleria(); else mundoCrear(); };
    var vb=f.vb||200;
    function boton(clase,etiqueta,html,fn){ return el('button',{clase:clase,attrs:{type:'button','aria-label':etiqueta},html:html,on:{click:fn}}); }

    // Arriba: volver, deshacer, stickers y «Listo»
    C.btnUndo=boton('libre-b','Deshacer',ICO_DESHACER,function(){ colDeshacer(); });
    C.btnStk=boton('libre-b','Stickers para decorar','<span class="col-stk-ico" aria-hidden="true">⭐</span>',function(){ sonidoTap(); colCajon(); });
    var guardar=boton('libre-b libre-listo','Guardar en mi exposición',ICO_COLGAR_P,function(ev){
      if(!Object.keys(colPintadas(C)).length && !C.top.querySelector('.col-sticker')){ sonidoTap(); hablar('Primero pinta tu dibujo.'); return; }
      colPNG(function(url){ if(url) guardarEnExposicion(url,ev,function(){ if(_col===C){ C.sucio=false; borradorCambio(); } }); }); });
    C.root.appendChild(el('div',{clase:'libre-top'},[
      boton('libre-b libre-volver','Elegir otro dibujo',ICO_DIBUJOS,function(){ sonidoTap(); irA(colGaleria); }),
      el('div',{clase:'libre-der'},[C.btnUndo,C.btnStk,guardar])]));

    // Hoja: zonas (abajo), pintura con el dedo, líneas y stickers (arriba)
    var svg=colSVG('col-svg',vb,'<defs class="col-clips"></defs><g class="col-fig">'+f.svg+'</g>');
    svg.setAttribute('role','img'); svg.setAttribute('aria-label','Dibujo para colorear: '+f.name);
    var regs=Array.prototype.slice.call(svg.querySelectorAll('.col-fig .region'));
    regs.forEach(function(r,i){ r.setAttribute('data-i',String(i)); r.style.fill='#FFFFFF'; });
    var tinta=document.createElement('canvas'); tinta.className='col-tinta'; tinta.setAttribute('aria-hidden','true');
    var lin=colSVG('col-linea',vb,'<g>'+f.svg+'</g>'); lin.setAttribute('aria-hidden','true');
    Array.prototype.forEach.call(lin.querySelectorAll('.region'),function(r){ r.style.fill='#FFFFFF'; });
    var top=colSVG('col-arriba',vb,'<g class="col-stk"></g>');
    C.svg=svg; C.regs=regs; C.vb=vb; C.tinta=tinta; C.lin=lin; C.top=top; C.formas=regs.map(colForma);
    C.root.appendChild(el('div',{clase:'col-zona'},[el('div',{clase:'col-pila'},[svg,tinta,lin,top])]));

    // Cajón: modo, grosor y limpiar; pinceles; colores
    var cajon=el('div',{clase:'libre-cajon col-herr'});
    function marcar(lista,cual){ lista.forEach(function(b){ var si=b===cual; b.classList.toggle('sel',si); b.setAttribute('aria-pressed',String(si)); }); }
    var modos=[['tocar','Tocar para rellenar','<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#FFD23F"/><path d="M20 12v10l7 9H15l-6-8c-1-2 2-4 4-2l3 3V12c0-3 4-3 4 0Z" fill="#fff" stroke="#3A2E4D" stroke-width="2.5" stroke-linejoin="round"/></svg>','Toca una parte para rellenarla.'],
      ['dedo','Pintar con el dedo','<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 30c6-10 10 6 17-3s8 2 15-4" fill="none" stroke="#4D8BFF" stroke-width="5" stroke-linecap="round"/><path d="M22 4l8 8-10 10-6 2 2-6Z" fill="#FF9F45" stroke="#3A2E4D" stroke-width="2.5" stroke-linejoin="round"/></svg>','Pinta con el dedo. No te sales de la línea.']];
    var bModos=modos.map(function(m){ var b=boton('libre-tam col-modo',m[1],m[2],function(){ C.modo=m[0]; marcar(bModos,b); C.root.classList.toggle('col-dedo',m[0]==='dedo'); colSalirSticker(); sonidoTap(); hablar(m[3]); });
      b.setAttribute('data-modo',m[0]); return b; });
    function aplicar(){ if(!C.motor) return; C.motor.color(C.color); C.motor.tamano(C.tam*C.util[2]); C.motor.pincel(C.util[0]); cajon.style.setProperty('--punta',C.color); }
    C.aplicarDedo=aplicar;
    var bTams=PINTAR_TAMANOS.map(function(t,i){ var b=boton('libre-tam','Trazo '+t[1],'<i style="width:'+(10+i*13)+'px;height:'+(10+i*13)+'px"></i>',function(){ C.tam=t[0]; marcar(bTams,b); sonidoTap(); aplicar(); }); return b; });
    var limpiar=colBotonDoble('col-a-limpiar','<span aria-hidden="true">🧹</span>','Limpiar (toca dos veces)',function(){ colLimpiar(); });
    cajon.appendChild(el('div',{clase:'col-fila-a'},[el('div',{clase:'col-modos',attrs:{role:'group','aria-label':'Cómo pintar'}},bModos),el('div',{clase:'libre-tams',attrs:{role:'group','aria-label':'Grosor'}},bTams),limpiar]));
    C.pinBtns=COL_PINCELES.map(function(p){
      var b=boton('col-pincel','Pincel '+p.n,'<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="col-pin-m" cx="20" cy="20" r="15"/></svg>',function(){ colElegirPincel(p.id,true); });
      b.setAttribute('data-p',p.id); return b; });
    cajon.appendChild(el('div',{clase:'col-pins',attrs:{role:'group','aria-label':'Pinceles mágicos'}},C.pinBtns));
    var bUtiles=PINTAR_UTILES.map(function(u){
      var b=boton('libre-util',u[0]==='borrador'?'Borrador':u[1],'<svg viewBox="0 0 40 74" aria-hidden="true">'+u[3]+'</svg>',function(){ C.util=u; marcar(bUtiles,b); sonidoPop(); aplicar(); });
      b.setAttribute('data-util',u[0]); return b; });
    cajon.appendChild(el('div',{clase:'libre-utiles col-utiles',attrs:{role:'group','aria-label':'Herramientas para el dedo'}},bUtiles));
    C.btnMas=boton('col-color col-mas','Más colores, abre el arcoíris','<span class="mas-centro"></span>',function(){ sonidoTap(); colAbrirEspectro(); });
    C.swatches=COL_COLORES.map(function(o,i){
      var b=boton('col-color','Color '+o.n,'',function(){ colElegirColor(i,true); }); b.style.setProperty('--c',o.c); return b; });
    cajon.appendChild(el('div',{clase:'col-colores',attrs:{role:'group','aria-label':'Colores'}},C.swatches.concat(C.btnMas)));
    C.root.appendChild(cajon);
    marcar(bModos,bModos[0]); marcar(bTams,bTams[1]); marcar(bUtiles,bUtiles[0]);

    C.motor=crearMotor(tinta,{fijo:true,transparente:true,
      recorte:function(c,i,L){ colRecorte(C,c,i,L); },
      alEmpezar:function(e){ if(_col!==C || C.modo!=='dedo') return false; var r=colZonaEn(C,e.clientX,e.clientY); if(!r) return false;
        colActivarSticker(null); return +r.getAttribute('data-i'); },
      alTrazo:function(){ if(_col!==C) return; C.pila.push({t:'dedo'}); C.sucio=true; colActualizarUndo(); }});

    colAplicarColorHex(C.color,false); colElegirPincel(C.pincel,false); colActualizarUndo();
    colEventosLienzo(C);
    colBorrador(C,f);
    hablar('¡Vamos a colorear '+colDicho(f)+'! Elige un color y toca el dibujo.');
    recordarSiInactivo(function(){ if(_col===C && !Object.keys(colPintadas(C)).length) hablar('Toca una parte del dibujo para pintarla.'); },10000);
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
    C.aplicarDedo();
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
    return Object.keys(colPintadas(C)).length>0 || C.top.querySelectorAll('.col-sticker').length>0; }
  function colPintadas(C){ var p=C.motor? C.motor.regiones() : {}; C.regs.forEach(function(r){ if(r.getAttribute('data-p')) p[r.getAttribute('data-i')]=true; }); return p; }
  function colCamiColor(animar){ var C=_col; if(!C||!C.cami) return; var p=colPinturaActual();
    if(animar) reaccionCami(p); else C.cami.style.setProperty('--cami',p); }

  /* Coordenadas de pantalla → coordenadas del dibujo */
  function colPunto(svg,e){ var m=svg.getScreenCTM(); if(!m) return {x:0,y:0}; var p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; p=p.matrixTransform(m.inverse()); return {x:p.x,y:p.y}; }

  function colEventosLienzo(C){
    var svg=C.svg, drag=null;
    function abajo(e){
      if(_col!==C) return;
      if(e.button>0) return;
      e.preventDefault();
      var x=e.target.closest?e.target.closest('.col-x'):null, stk=e.target.closest?e.target.closest('.col-sticker'):null;
      if(x && stk){ colQuitarSticker(stk,true); return; }
      if(drag) return;   // un sticker en movimiento: otro dedo (o la palma) no lo quita
      if(stk){ colActivarSticker(stk); var p0=colPunto(svg,e), t0=colTraslado(stk);
        drag={g:stk,p0:p0,t0:t0,movio:false,id:e.pointerId,
          timer:_setTimeout(function(){ if(drag && !drag.movio && _col===C){ var g=drag.g; drag=null; colQuitarSticker(g,true); } },650)};
        try{ C.top.setPointerCapture(e.pointerId); }catch(_){ registrarError('72-colorear:colEventosLienzo',_); }
        return; }
      colActivarSticker(null);
      if(C.sticker){ colPonerSticker(colPunto(svg,e),e); return; }
      if(C.modo==='dedo') return;
      var r=colZonaEn(C,e.clientX,e.clientY);
      if(r) colPintarRegion(r,e);
    }
    function mover(e){
      if(!drag || e.pointerId!==drag.id) return; e.preventDefault();
      var p=colPunto(svg,e), dx=p.x-drag.p0.x, dy=p.y-drag.p0.y;
      if(!drag.movio && Math.hypot(dx,dy)<3) return;
      drag.movio=true; clearTimeout(drag.timer);
      var v=C.vb, nx=Math.max(4,Math.min(v-4,drag.t0.x+dx)), ny=Math.max(4,Math.min(v-4,drag.t0.y+dy));
      drag.g.setAttribute('transform','translate('+nx.toFixed(1)+' '+ny.toFixed(1)+')');
    }
    function soltar(){ if(!drag) return; clearTimeout(drag.timer);
      if(drag.movio){ C.sucio=true; C.pila.push({t:'mueve',g:drag.g,desde:drag.t0,hasta:colTraslado(drag.g)}); colActualizarUndo(); sonidoTap(); }
      drag=null; }
    [svg,C.top].forEach(function(n){ n.addEventListener('pointerdown',abajo); n.addEventListener('pointermove',mover); n.addEventListener('pointerup',soltar); n.addEventListener('pointercancel',soltar); });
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
    var conTinta=!!C.motor.regiones()[i];
    if(antes===paint && !conTinta){ sonidoTap(); return; }
    if(conTinta) C.motor.borrarRegion(+i);   // el relleno se vería debajo de lo pintado con el dedo
    C.pila.push({t:'pinta',r:r,antes:antes,tinta:conTinta}); if(C.pila.length>200) C.pila.shift(); C.sucio=true;
    colAplicar(r,paint,colPunto(C.svg,e));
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

  /* Las zonas de menos de 44 px no hacen falta para terminar. */
  function colFaltan(){ var C=_col, p=colPintadas(C); return C.regs.filter(function(r){
    if(p[r.getAttribute('data-i')]) return false;
    var b=r.getBoundingClientRect(); return !b.width || Math.min(b.width,b.height)>=44; }); }
  function colRevisarFin(){
    var C=_col; var f=colFaltan();
    if(!f.length){ if(!C.terminado){ C.terminado=true; setTimeout(function(){ if(_col===C) colCelebrar(); },550); } return; }
    // Ya casi: si quedan pocas partes y se queda quieta, las señalamos con un brillo.
    if(f.length<=3 && Object.keys(colPintadas(C)).length>=4 && C.avisoFalta!==f.length){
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
    var s=Array.prototype.map.call(C.top.querySelectorAll('.col-sticker'),function(g){
      return {t:colTraslado(g),e:g.querySelector('text').textContent}; });
    var d={pintadas:p,stickers:s,sucio:!!C.sucio}, tinta=!!(C.motor && C.motor.hay());
    if(tinta){ d.tinta=C.motor.estado(); var m=document.createElement('canvas'); m.width=m.height=240;   // para la miniatura de la galería
      if(C.tinta.width){ m.getContext('2d').drawImage(C.tinta,0,0,240,240); d.mini=m.toDataURL('image/png'); } }
    return (p.length||s.length||tinta)? d : null;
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
      function listo(){ if(!vivo()) return; if(d && !colFaltan().length) C.terminado=true;
        C.listo=true; if(propio){ borradorCambio(); colRevisarFin(); } }
      if(d){
        (d.pintadas||[]).forEach(function(x){ var r=C.regs[x[0]], v=colRecrearPintura(x[1]);
          if(r && v && !r.getAttribute('data-p')) colAplicar(r,v,null); });
        (d.stickers||[]).forEach(function(x){ var s=COL_STICKERS.filter(function(o){ return o.e===x.e; })[0];
          if(s && x.t) C.top.querySelector('.col-stk').appendChild(colCrearSticker(s,+x.t.x||0,+x.t.y||0)); });
        if(d.sucio) C.sucio=true;
        if(d.tinta){ C.motor.cargar(d.tinta).then(listo); return; }
      }
      listo();
    });
  }

  /* ---------- deshacer / limpiar ---------- */
  function colActualizarUndo(){ var C=_col; if(!C||!C.btnUndo) return; if(C.listo && C.pila.length) borradorCambio(); var v=C.pila.length===0; C.btnUndo.classList.toggle('vacio',v); C.btnUndo.setAttribute('aria-disabled',String(v)); }
  function colDeshacer(){
    var C=_col; if(!C) return; var a=C.pila.pop();
    if(!a){ sonidoTap(); hablar('No hay nada que deshacer'); return; }
    sonidoFlip();
    if(a.t==='pinta'){ colAplicar(a.r,a.antes,null); if(a.tinta) C.motor.deshacer(); }
    else if(a.t==='dedo'){ C.motor.deshacer(); }
    else if(a.t==='sticker'){ a.g.remove(); }
    else if(a.t==='quita'){ C.top.querySelector('.col-stk').insertBefore(a.g,a.sig&&a.sig.parentNode?a.sig:null); }
    else if(a.t==='mueve'){ a.g.setAttribute('transform','translate('+a.desde.x+' '+a.desde.y+')'); }
    else if(a.t==='limpia'){
      C.regs.forEach(function(r,i){ colAplicar(r,a.fills[i],null); }); if(a.tinta) C.motor.deshacer();
      var capa=C.top.querySelector('.col-stk'); a.stickers.forEach(function(g){ capa.appendChild(g); });
    }
    animarTap(C.btnUndo,'rebota',350); C.sucio=true;
    colActualizarUndo(); borradorCambio();   // también cuando ya no queda nada que deshacer
  }
  function colLimpiar(){
    var C=_col; if(!C) return;
    var fills=C.regs.map(function(r){ return r.getAttribute('data-p')||''; });
    var stks=Array.prototype.slice.call(C.top.querySelectorAll('.col-sticker'));
    C.pila.push({t:'limpia',fills:fills,stickers:stks,tinta:C.motor.limpiar()});
    C.regs.forEach(function(r){ colAplicar(r,'',null); });
    stks.forEach(function(g){ g.remove(); });
    C.terminado=false; C.avisoFalta=-1; C.sucio=false;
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
    var C=_col, capa=C.top.querySelector('.col-stk');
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
  function colActivarSticker(g){ var C=_col; Array.prototype.forEach.call(C.top.querySelectorAll('.col-sticker.activo'),function(x){ if(x!==g) x.classList.remove('activo'); }); if(g) g.classList.add('activo'); }
  function colQuitarSticker(g,decir){
    var C=_col; var sig=g.nextSibling;
    C.pila.push({t:'quita',g:g,sig:sig}); C.sucio=true; g.remove(); colActualizarUndo();
    sonidoFlip(); if(decir) hablar('Sticker fuera');
  }

  /* ---------- exportar PNG 1280×1280 (zonas, pintura del dedo, líneas y stickers) ---------- */
  function colImagenSVG(C,origen,cb){
    var cl=origen.cloneNode(true);
    Array.prototype.forEach.call(cl.querySelectorAll('.col-ola,.col-x,.col-clips'),function(n){ n.remove(); });
    cl.setAttribute('xmlns',SVGNS); cl.setAttribute('width','1280'); cl.setAttribute('height','1280');
    cl.removeAttribute('class'); cl.removeAttribute('style');
    var usados={}; Array.prototype.forEach.call(cl.querySelectorAll('[style]'),function(n){ var m=/url\(["']?#([^"')]+)["']?\)/.exec(n.getAttribute('style')); if(m) usados[m[1]]=1; });
    var defs=document.createElementNS(SVGNS,'defs');
    Object.keys(usados).forEach(function(id){ var d=document.getElementById(id); if(d) defs.appendChild(d.cloneNode(true)); });
    cl.insertBefore(defs,cl.firstChild);
    var tmp=document.createElementNS(SVGNS,'svg'); tmp.innerHTML=estiloExportSVG(C.vb); cl.insertBefore(tmp.firstChild,cl.firstChild);
    var img=new Image();
    img.onload=function(){ cb(img); }; img.onerror=function(){ cb(null); };
    img.src='data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(new XMLSerializer().serializeToString(cl))));
  }
  function colPNG(cb){
    var C=_col; if(!C) { cb(null); return; }
    try{
      var tinta=document.createElement('canvas'); tinta.width=C.tinta.width||1; tinta.height=C.tinta.height||1; tinta.getContext('2d').drawImage(C.tinta,0,0);
      colImagenSVG(C,C.svg,function(zonas){ colImagenSVG(C,C.lin,function(lineas){ colImagenSVG(C,C.top,function(arriba){
        try{
          if(!zonas||!lineas||!arriba){ cb(null); return; }
          var c=document.createElement('canvas'); c.width=1280; c.height=1280; var x=c.getContext('2d');
          x.fillStyle='#fff'; x.fillRect(0,0,1280,1280); x.drawImage(zonas,0,0,1280,1280); x.drawImage(tinta,0,0,1280,1280);
          x.globalCompositeOperation='multiply'; x.drawImage(lineas,0,0,1280,1280); x.globalCompositeOperation='source-over';
          x.drawImage(arriba,0,0,1280,1280); cb(c.toDataURL('image/png'));
        }catch(e){ registrarError('72-colorear:colPNG',e); cb(null); }
      }); }); });
    }catch(e){ registrarError('72-colorear:colPNG',e); cb(null); }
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
