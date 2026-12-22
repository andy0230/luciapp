  /* ---------- TRAZAR ---------- */
  function trazar(){
    pantallaBase(mundoCrear,{mundo:'crear',escena:'jardin'}); marcarActividad('Trazar');
    var setL='ABC', idx=0, color='#4D8BFF', W=0,H=0,ctx=null;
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
    function calcularMascara(){
      var pts=[]; if(!ctx)return pts;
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
      }catch(e){}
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
      if(trazoPuntos.length<6) return {nivel:'bajo',score:0};
      var hol=configPerfil.dificultad==='reto'?1:1.4; var tolGuia=fsActual*0.17*hol, tolIni=fsActual*0.32*hol, tolFin=fsActual*0.36*hol, tolCobertura=fsActual*0.22*hol;
      var dentro=0;
      trazoPuntos.forEach(function(p){ var min=Infinity;
        for(var i=0;i<mascara.length;i++){ var d=distancia(p,mascara[i]); if(d<min)min=d; if(min<tolGuia)break; }
        if(min<tolGuia) dentro++;
      });
      var pctGuia = dentro/trazoPuntos.length;
      var cubiertos=0;
      mascara.forEach(function(m){ var min=Infinity;
        for(var i=0;i<trazoPuntos.length;i++){ var d=distancia(m,trazoPuntos[i]); if(d<min)min=d; if(min<tolCobertura)break; }
        if(min<tolCobertura) cubiertos++;
      });
      var pctCobertura = mascara.length? cubiertos/mascara.length : 0;
      var inicioOk = inicioPt ? distancia(trazoPuntos[0],inicioPt) < tolIni : true;
      var finOk = finPt ? distancia(trazoPuntos[trazoPuntos.length-1],finPt) < tolFin : true;
      var score = pctCobertura*0.45 + pctGuia*0.30 + (inicioOk?0.125:0) + (finOk?0.125:0);
      var nivel = score>=0.55 ? 'alto' : (score>=0.28 ? 'medio' : 'bajo');
      return {nivel:nivel,score:score};
    }
    function guia(){ if(!ctx)return; ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,W,H);
      var ch=lista()[idx]; var fs=Math.min(H*0.82,W*0.82); fsActual=fs;
      ctx.fillStyle='#E7E1F2';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='700 '+fs+'px Fredoka, sans-serif'; ctx.fillText(ch,W/2,H/2+fs*0.03);
      inicioPt={x:W/2-fs*0.32,y:H/2-fs*0.32};
      // punto de inicio: ayuda a saber por dónde empezar a trazar, sin exigir precisión.
      ctx.beginPath(); ctx.arc(inicioPt.x,inicioPt.y,7,0,Math.PI*2); ctx.fillStyle='#3FC46B'; ctx.fill();
      puntoDom.style.left=inicioPt.x+'px'; puntoDom.style.top=inicioPt.y+'px'; puntoDom.style.display='block';
      mascara=calcularMascara(); finPt=calcularFin(mascara,inicioPt); trazoPuntos=[];
    }
    function ir(d){var L=lista();idx=(idx+d+L.length)%L.length;guia();decir();}
    tb('<span aria-hidden="true">⬅️</span><span class="solo-lector">Anterior</span>',function(){ir(-1);}); tb('<span aria-hidden="true">🧽</span><span class="solo-lector">Borrar</span>',function(){guia();}); tb('<span aria-hidden="true">➡️</span><span class="solo-lector">Siguiente</span>',function(){ir(1);});
    tb('<span aria-hidden="true">✅</span><span class="solo-lector">Listo</span>',function(){
      var r=validarTrazo();
      registrarStat('trazado', r.nivel==='alto');
      if(r.nivel==='alto'){ sonidoGane(); hablar('¡Muy bien!'); if(!reduce()){var rc=wrap.getBoundingClientRect(); chispas(rc.left+rc.width/2,rc.top+rc.height/2);} setTimeout(function(){ir(1);},900); }
      else if(r.nivel==='medio'){ sonidoBien(); hablar('¡Muy bien! Probemos otra vez'); setTimeout(function(){guia();decir();},900); }
      else { sonidoBien(); hablar('¡Lo intentaste! Hagámoslo otra vez juntas'); setTimeout(function(){guia();decir();},900); }
    });
    tA.addEventListener('click',function(){setL='ABC';idx=0;tA.classList.add('sel');tN.classList.remove('sel');guia();decir();});
    tN.addEventListener('click',function(){setL='123';idx=0;tN.classList.add('sel');tA.classList.remove('sel');guia();decir();});
    function iniciar(){var w=wrap.clientWidth,h=wrap.clientHeight,dpr=window.devicePixelRatio||1;
      if(!w||!h){setTimeout(iniciar,50);return;}
      cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';
      W=w;H=h;guia();setTimeout(guia,300);
      var dib=false,lx=0,ly=0,gr=Math.max(16,Math.round(w*0.035));
      function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
      function registrarPunto(p){ var u=trazoPuntos[trazoPuntos.length-1]; if(!u || distancia(u,p)>=4) trazoPuntos.push(p); }
      cv.addEventListener('pointerdown',function(e){dib=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}var p=pos(e);lx=p.x;ly=p.y;registrarPunto(p);ctx.fillStyle=color;ctx.beginPath();ctx.arc(lx,ly,gr/2,0,Math.PI*2);ctx.fill();});
      cv.addEventListener('pointermove',function(e){if(!dib)return;e.preventDefault();var p=pos(e);ctx.strokeStyle=color;ctx.lineWidth=gr;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(p.x,p.y);ctx.stroke();lx=p.x;ly=p.y;registrarPunto(p);});
      cv.addEventListener('pointerup',function(){dib=false;});cv.addEventListener('pointercancel',function(){dib=false;});cv.addEventListener('pointerleave',function(){dib=false;});
    }
    setTimeout(function(){iniciar();decir();},30);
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
    var TITULOS={dibujar:['Pintar','Pinta lo que quieras'],colorear:['Colorear','Elige un dibujo y píntalo'],crear:['Dibuja conmigo','Paso a paso, juntas'],galeria:['Mi exposición','Tus dibujos colgados']};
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
    function limpiarBanner(){ var b=cont.querySelector('.crea-banner'); if(b) b.remove(); colorearCerrar(cont); }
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
      var ctx; function limpiar(){ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,cv.clientWidth,cv.clientHeight);}
      toolBtnDoble(ICO_LIMPIAR,function(){limpiar();_crea.dib=false;hablar('Hoja limpia');},fh);
      toolBtn(ICO_GUARDAR,function(ev){ try{ guardarEnExposicion(cv.toDataURL('image/png'),ev,function(){ _crea.dib=false; }); }catch(e){} },fh);
      function iniciar(){ var w=wrap.clientWidth,h=wrap.clientHeight,dpr=window.devicePixelRatio||1;
        if(!w||!h){setTimeout(iniciar,50);return;}
        cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';limpiar();
        var dib=false,lx=0,ly=0; function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
        cv.addEventListener('pointerdown',function(e){dib=true;_crea.dib=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}var p=pos(e);lx=p.x;ly=p.y;ctx.fillStyle=color;ctx.beginPath();ctx.arc(lx,ly,grosor/2,0,Math.PI*2);ctx.fill();});
        cv.addEventListener('pointermove',function(e){if(!dib)return;e.preventDefault();var p=pos(e);ctx.strokeStyle=color;ctx.lineWidth=grosor;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(p.x,p.y);ctx.stroke();lx=p.x;ly=p.y;});
        cv.addEventListener('pointerup',function(){dib=false;});cv.addEventListener('pointercancel',function(){dib=false;});cv.addEventListener('pointerleave',function(){dib=false;});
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
      var pasoIdx=0, ctx=null;
      function actualizarBanner(){ banner.innerHTML='<span class="sp" aria-hidden="true">'+ICONO_ALTAVOZ+'</span><span class="prompt-t">'+PASOS_CREAR[pasoIdx]+'</span>'; hablar(PASOS_CREAR[pasoIdx]); }
      banner.addEventListener('click',function(){hablar(PASOS_CREAR[pasoIdx]);});
      function limpiar(){ if(ctx){ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,cv.clientWidth,cv.clientHeight);} }
      var fh=grupo('🧰','Pasos','herr-acciones');
      var btnListo=toolBtn('<span aria-hidden="true">✅</span><span class="solo-lector">Listo, sigo</span>',function(){
        if(pasoIdx<PASOS_CREAR.length-1){ sonidoBien(); pasoIdx++; actualizarBanner(); }
        else { sonidoGane(); hablar('¡Mira tu dibujo! Qué bonito');
          if(!reduce()){ var r=btnListo.getBoundingClientRect(); chispas(r.left+r.width/2,r.top+r.height/2); }
          try{ var url=cv.toDataURL('image/png'); agregarAGaleria(url,function(){ desbloquear('crea_win'); }); _crea.crear=false; }catch(e){}
          btnListo.disabled=true; btnListo.style.opacity='.5';
        }
      },fh);
      toolBtnDoble(ICO_LIMPIAR,function(){ pasoIdx=0; limpiar(); _crea.crear=false; actualizarBanner(); btnListo.disabled=false; btnListo.style.opacity='1'; },fh);
      function iniciar(){ var w=wrap.clientWidth,h=wrap.clientHeight,dpr=window.devicePixelRatio||1;
        if(!w||!h){setTimeout(iniciar,50);return;}
        cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx=cv.getContext('2d');ctx.scale(dpr,dpr);ctx.lineCap='round';ctx.lineJoin='round';limpiar();
        var dib=false,lx=0,ly=0,gr=14; function pos(e){var r=cv.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
        cv.addEventListener('pointerdown',function(e){dib=true;_crea.crear=true;try{cv.setPointerCapture(e.pointerId);}catch(_){}var p=pos(e);lx=p.x;ly=p.y;ctx.fillStyle=color;ctx.beginPath();ctx.arc(lx,ly,gr/2,0,Math.PI*2);ctx.fill();});
        cv.addEventListener('pointermove',function(e){if(!dib)return;e.preventDefault();var p=pos(e);ctx.strokeStyle=color;ctx.lineWidth=gr;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(p.x,p.y);ctx.stroke();lx=p.x;ly=p.y;});
        cv.addEventListener('pointerup',function(){dib=false;});cv.addEventListener('pointercancel',function(){dib=false;});cv.addEventListener('pointerleave',function(){dib=false;});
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
