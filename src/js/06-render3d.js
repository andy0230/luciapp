  /* ---------- EMOJI 3D (Microsoft Fluent Emoji 3D, MIT) ----------
     Los datos (IMG3D, IMG3D_ALIAS, IMG3D_FALTAN) los genera tools/emoji3d.mjs en 05-img3d.js.
     - img3d(e,cls)            → HTML de la imagen 3D (o el emoji escapado si no hay imagen).
     - reemplazarEmoji(raiz)   → cambia los emoji de los nodos de texto por <img class="e3d">.
       Un MutationObserver sobre <body> lo aplica solo a todo lo que se pinta: el callback
       corre como microtarea ANTES del siguiente pintado, así nunca se ve el emoji del sistema
       (agruparlo con requestAnimationFrame dejaría ver un cuadro con el emoji del sistema).
       No toca: input, textarea, select/option, title, svg, canvas, [contenteditable], [data-no3d].
     - dibujarEmoji(ctx,e,x,y,tam) → dibuja la imagen 3D centrada en (x,y) dentro de un cuadro
       tam×tam. Devuelve una Promise<boolean> (true = imagen 3D, false = texto de respaldo);
       si la imagen ya está decodificada dibuja en el acto. precargarEmoji([…]) la deja lista.
     Las imágenes miden 1em: heredan el font-size del CSS existente (.big, .opt-big, .semoji…). */
  (function(){ for(var k in IMG3D_ALIAS){ if(IMG3D[IMG3D_ALIAS[k]]) IMG3D[k]=IMG3D[IMG3D_ALIAS[k]]; } })();

  var RE_E3D=/\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}️?|[\u{1F3FB}-\u{1F3FF}])*|[0-9#*]️?⃣/gu;
  var E3D_SALTAR={INPUT:1,TEXTAREA:1,SELECT:1,OPTION:1,TITLE:1,SCRIPT:1,STYLE:1,NOSCRIPT:1,CANVAS:1,svg:1,SVG:1,TEMPLATE:1};
  var E3D_SALTAR_SEL='svg,canvas,textarea,select,option,title,[data-no3d],[contenteditable="true"],[contenteditable=""]';

  /* Ilustraciones propias (SVG_PROPIOS, js/06-svg-propios.js) tienen prioridad: si hay una para el emoji se usa
     como imagen SVG (data URI, sin scripts); si no, la Fluent 3D. Las claves no llevan el selector U+FE0F. */
  var SVG_URI={};
  function src3d(e){
    var k=String(e).replace(/️/g,'');
    var u=SVG_URI[k];
    if(u===undefined){
      var s=(typeof SVG_PROPIOS==='object'&&SVG_PROPIOS)?SVG_PROPIOS[k]:null;
      u=s?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s):'';
      if(s||typeof SVG_PROPIOS==='object') SVG_URI[k]=u;
    }
    return u||IMG3D[e]||IMG3D[k]||'';
  }
  function img3d(e,cls){
    var u=src3d(e);
    if(!u) return esc(e);
    return '<img class="e3d'+(cls?' '+esc(cls):'')+'" src="'+u+'" data-e="'+esc(e)+'" alt="" aria-hidden="true" draggable="false">';
  }

  function e3dImg(u,e){
    var im=document.createElement('img');
    im.className='e3d'; im.alt=''; im.setAttribute('data-e',e||''); im.setAttribute('aria-hidden','true'); im.draggable=false; im.src=u;
    return im;
  }
  function e3dTexto(t){
    var s=t.nodeValue, m, ult=0, frag=null;
    RE_E3D.lastIndex=0;
    while((m=RE_E3D.exec(s))){
      var u=src3d(m[0]); if(!u) continue;
      if(!frag) frag=document.createDocumentFragment();
      if(m.index>ult) frag.appendChild(document.createTextNode(s.slice(ult,m.index)));
      frag.appendChild(e3dImg(u,m[0])); ult=m.index+m[0].length;
    }
    if(!frag||!t.parentNode) return 0;
    if(ult<s.length) frag.appendChild(document.createTextNode(s.slice(ult)));
    t.parentNode.replaceChild(frag,t);
    return 1;
  }
  var E3D_FILTRO={acceptNode:function(n){
    if(n.nodeType===1) return (E3D_SALTAR[n.nodeName]||n.hasAttribute('data-no3d')||n.isContentEditable)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_SKIP;
    RE_E3D.lastIndex=0;
    return RE_E3D.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
  }};
  function reemplazarEmoji(raiz){
    if(!raiz||!raiz.isConnected&&raiz.nodeType!==11) return 0;
    var padre=raiz.nodeType===1?raiz:raiz.parentElement;
    if(padre&&padre.closest&&padre.closest(E3D_SALTAR_SEL)) return 0;
    if(raiz.nodeType===3){ RE_E3D.lastIndex=0; return RE_E3D.test(raiz.nodeValue)?e3dTexto(raiz):0; }
    if(raiz.nodeType!==1&&raiz.nodeType!==11) return 0;
    var w=document.createTreeWalker(raiz,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,E3D_FILTRO), lista=[], n;
    while((n=w.nextNode())) lista.push(n);
    var c=0; for(var i=0;i<lista.length;i++) c+=e3dTexto(lista[i]);
    return c;
  }

  var e3dObs=null;
  function observarEmoji(){
    if(e3dObs||!window.MutationObserver||!document.body) return;
    reemplazarEmoji(document.body);
    e3dObs=new MutationObserver(function(muts){
      var pend=[], i, j, m, n;
      for(i=0;i<muts.length;i++){
        m=muts[i];
        if(m.type==='characterData'){ pend.push(m.target); continue; }
        for(j=0;j<m.addedNodes.length;j++){
          n=m.addedNodes[j];
          if(n.nodeType===3||(n.nodeType===1&&n.className!=='e3d')) pend.push(n);
        }
      }
      for(i=0;i<pend.length;i++) if(pend[i].isConnected) reemplazarEmoji(pend[i]);
      e3dObs.takeRecords(); // descarta los registros de nuestros propios cambios
    });
    e3dObs.observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.body) observarEmoji(); else document.addEventListener('DOMContentLoaded',observarEmoji);

  /* ---------- Canvas ---------- */
  var E3D_CACHE={};
  function imagen3d(e){
    var u=src3d(e); if(!u) return null;
    var im=E3D_CACHE[u];
    if(!im){ im=new Image(); im.decoding='async'; im.src=u; E3D_CACHE[u]=im; }
    return im;
  }
  function precargarEmoji(lista){
    (lista||[]).forEach(function(e){ var im=imagen3d(e); if(im&&im.decode) im.decode().catch(function(e){ registrarError('06-render3d:precargarEmoji',e); }); });
  }
  function dibujarEmoji(ctx,e,x,y,tam){
    var im=imagen3d(e);
    function pinta(){ ctx.drawImage(im,x-tam/2,y-tam/2,tam,tam); return true; }
    function texto(){
      ctx.save(); ctx.font=Math.round(tam*0.84)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(e,x,y); ctx.restore(); return false;
    }
    if(!im) return Promise.resolve(texto());
    if(im.complete&&im.naturalWidth) return Promise.resolve(pinta());
    var p=im.decode?im.decode():new Promise(function(ok,mal){ im.addEventListener('load',ok); im.addEventListener('error',mal); });
    return p.then(pinta,texto);
  }
  /* Gancho solo para pruebas (tests/img3d.mjs lo define en un init script); en la app no existe. */
  if(typeof window.__PRUEBAS_E3D==='function') window.__PRUEBAS_E3D({reemplazarEmoji:reemplazarEmoji,dibujarEmoji:dibujarEmoji,img3d:img3d,faltan:IMG3D_FALTAN});
