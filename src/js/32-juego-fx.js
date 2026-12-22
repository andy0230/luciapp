  /* =====================================================================
     SENSACIÓN DE JUEGO ("juice"): escenarios animados, frasco de estrellas,
     estrellas que vuelan al acertar, sonidos que suben con la racha y la
     cajita de regalo al terminar. Todo respeta prefers-reduced-motion.
     ===================================================================== */

  /* ---------- ESCENARIOS ----------
     Capa decorativa detrás del juego (no interactiva). Tipos: granja, mar,
     cielo, jardin, noche, cocina. pantallaBase() la quita al cambiar de pantalla. */
  var escenaEl=null;
  var ESCENAS={
    granja:'<div class="esc-sol"></div><div class="esc-nube n1"></div><div class="esc-nube n2"></div><div class="esc-colina c1"></div><div class="esc-colina c2"></div><div class="esc-cerca"></div>',
    jardin:'<div class="esc-nube n1"></div><div class="esc-nube n3"></div><div class="esc-colina c1"></div><div class="esc-colina c2"></div><div class="esc-flores"></div>',
    mar:'<div class="esc-sol"></div><div class="esc-ola o1"></div><div class="esc-ola o2"></div><div class="esc-ola o3"></div><div class="esc-burbuja b1"></div><div class="esc-burbuja b2"></div><div class="esc-burbuja b3"></div>',
    cielo:'<div class="esc-nube n1"></div><div class="esc-nube n2"></div><div class="esc-nube n3"></div><div class="esc-globo"></div>',
    noche:'<div class="esc-luna"></div><div class="esc-estrella e1"></div><div class="esc-estrella e2"></div><div class="esc-estrella e3"></div><div class="esc-estrella e4"></div><div class="esc-colina c1"></div>',
    cocina:'<div class="esc-azulejos"></div><div class="esc-mesa"></div>',
    menu:'<div class="esc-nube n1"></div><div class="esc-nube n2"></div><div class="esc-nube n3"></div><div class="esc-colina c1"></div><div class="esc-colina c2"></div>',
    bano:'<div class="esc-azulejos"></div><div class="esc-burbuja b1"></div><div class="esc-burbuja b2"></div><div class="esc-burbuja b3"></div>'
  };
  function escenario(tipo){
    if(!escenaEl){ escenaEl=el('div',{clase:'escena',attrs:{'aria-hidden':'true'}}); document.body.insertBefore(escenaEl,document.body.firstChild); }
    escenaEl.className='escena'+(tipo?' escena-'+tipo:'');
    escenaEl.innerHTML=tipo?(ESCENAS[tipo]||''):'';
    document.body.classList.toggle('con-escena',!!tipo);
  }

  /* ---------- FRASCO DE ESTRELLAS ----------
     Aparece en los juegos; cada acierto lanza una estrella que vuela al frasco. */
  var frascoEl=null, frascoN=0, rachaJuego=0;
  function frasco(mostrar){
    if(!frascoEl){ frascoEl=el('div',{clase:'frasco',attrs:{'aria-hidden':'true'},html:'<span class="frasco-vidrio"><span class="frasco-lleno"></span></span><span class="frasco-tapa"></span>'}); document.body.appendChild(frascoEl); }
    frascoEl.classList.toggle('visible',!!mostrar);
    if(mostrar){ frascoN=0; rachaJuego=0; pintarFrasco(); }
  }
  function pintarFrasco(){ if(!frascoEl) return; var f=Math.min(1,frascoN/10); frascoEl.querySelector('.frasco-lleno').style.transform='scaleY('+f+')'; }
  var _ultimoToque={x:window.innerWidth/2,y:window.innerHeight/2};
  document.addEventListener('pointerdown',function(e){ _ultimoToque={x:e.clientX,y:e.clientY}; },true);
  function volarEstrella(x,y){
    if(!frascoEl || !frascoEl.classList.contains('visible')) return;
    frascoN++;
    var r=frascoEl.getBoundingClientRect(), dx=r.left+r.width/2, dy=r.top+r.height*0.6;
    if(reduce()){ pintarFrasco(); return; }
    var s=el('div',{clase:'estrella-vuela',texto:'⭐'}); s.style.left=x+'px'; s.style.top=y+'px'; document.body.appendChild(s);
    try{
      var a=s.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(calc(-50% + '+((dx-x)*0.45)+'px), calc(-50% + '+((dy-y)*0.45-90)+'px)) scale(1.5) rotate(160deg)',opacity:1,offset:.5},{transform:'translate(calc(-50% + '+(dx-x)+'px), calc(-50% + '+(dy-y)+'px)) scale(.5) rotate(360deg)',opacity:.9}],{duration:750,easing:'cubic-bezier(.3,.7,.4,1)'});
      a.onfinish=function(){ s.remove(); pintarFrasco(); animarTap(frascoEl,'frasco-salta',450); };
    }catch(e){ s.remove(); pintarFrasco(); }
  }
  /* Llamado desde registrarStat(): cada acierto suma a la racha (el sonido sube de tono)
     y lanza una estrella desde el último toque. */
  function efectoAcierto(bien){
    if(bien){ rachaJuego++; volarEstrella(_ultimoToque.x,_ultimoToque.y); }
    else rachaJuego=0;
  }
  /* "Bien" con tono que sube con la racha (do-mi-sol-do…), muy satisfactorio. */
  var ESCALA=[0,2,4,7,9,12,14,16];
  sonidoBien=function(){ var p=Math.pow(2,ESCALA[Math.min(rachaJuego,ESCALA.length-1)]/12);
    beep(660*p,0.11,'sine',0.13); _setTimeout(function(){beep(880*p,0.16,'sine',0.13);},90); _setTimeout(function(){beep(1320*p,0.08,'triangle',0.05);},170); };

  /* ---------- CAJITA DE REGALO ----------
     Al terminar una actividad se abre una cajita con un premio para la colección
     "Mis regalos". Sin compras, sin azar con presión: siempre hay regalo. */
  var PREMIOS=['🧸','🪀','🪁','🎈','🦄','🐞','🍭','🧁','🍓','🐠','🦋','🌈','🪐','🚀','🎠','🎡','🏰','🌻','🍄','🐚','💎','👑','🎀','🧩','🎨','📚','⛵','🚂','🎪','🍩','🍪','🍉','🦖','🐢','🦊','🐼','🐙','🦩','🌵','⚽'];
  function cargarPremios(){ var o=leerJSON(claves('premios'),{},esObjeto), r={}; Object.keys(o).forEach(function(k){ if(PREMIOS.indexOf(k)>=0 && typeof o[k]==='number') r[k]=o[k]; }); return r; }
  function elegirPremio(){ var tengo=cargarPremios(), faltan=PREMIOS.filter(function(p){return !tengo[p];}); return (faltan.length?faltan:PREMIOS)[rnd((faltan.length?faltan:PREMIOS).length)]; }
  function cajitaRegalo(alAbrir){
    var w=el('div',{clase:'regalo-wrap'});
    var caja=el('button',{clase:'regalo',attrs:{'aria-label':'Abrir el regalo'},html:'<span class="regalo-tapa"></span><span class="regalo-caja"></span><span class="regalo-lazo"></span>'});
    var abierto=false;
    function abrir(){
      if(abierto) return; abierto=true;
      var premio=elegirPremio(), tengo=cargarPremios(); tengo[premio]=(tengo[premio]||0)+1; escribir(claves('premios'),tengo);
      caja.classList.add('abierta'); sonidoPop(); _setTimeout(sonidoGane,180);
      var p=el('div',{clase:'premio',texto:premio,attrs:{'aria-hidden':'true'}}); w.appendChild(p);
      var r=caja.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/3); celebrar(10);
      hablar('¡Un regalo para tu colección!');
      _setTimeout(function(){ if(alAbrir) alAbrir(premio); },900);
    }
    caja.addEventListener('click',abrir);
    w.appendChild(caja);
    w.appendChild(el('p',{clase:'regalo-pista',texto:'¡Toca el regalo!'}));
    // Si no lo toca, se mueve para llamar la atención y al final se abre solo.
    setTimeout(function(){ if(!abierto){ animarTap(caja,'regalo-llama',900); hablar('¡Toca el regalo!'); } },4000);
    setTimeout(function(){ abrir(); },11000);
    return w;
  }
