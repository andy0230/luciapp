  /* =====================================================================
     PARA PAPÁS — puerta con PIN de 4 dígitos + panel sobrio para adultos.
     El PIN se guarda con sal y hash (no en texto plano). Su objetivo es evitar
     que una niña de 3 años entre por accidente; NO es una protección contra un
     adulto con acceso al dispositivo (cualquiera puede borrar los datos del sitio).
     ===================================================================== */
  /* v2.3: PBKDF2-SHA256 (WebCrypto, con respaldo en JS puro; ver 01-seguridad.js).
     Formato nuevo: 'p2$<iteraciones>$<sal hex 16 B>$<hash hex 32 B>'.
     Formato viejo 'sal:hash' (FNV): se sigue aceptando y se migra al nuevo tras un PIN correcto. */
  var PIN_ITER=210000;
  function hashPinLegado(sal,pin){ var h=2166136261>>>0, s=sal+'|'+pin+'|lucia';
    for(var r=0;r<2000;r++){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } s=h.toString(36)+s.slice(0,24); }
    return h.toString(36); }
  function hashPin(salHex,pin,iter){ return segPbkdf2Hex(pin,salHex,iter||PIN_ITER); }   // promesa → hex
  function pinEsLegado(p){ return typeof p==='string' && /^[a-z0-9]{1,16}:[a-z0-9]{1,16}$/.test(p); }
  function pinEsNuevo(p){ var m=typeof p==='string' && /^p2\$(\d{5,7})\$[0-9a-f]{32}\$[0-9a-f]{64}$/.exec(p); return !!m && +m[1]>=100000 && +m[1]<=2000000; }
  var ESPERA_PIN_S=60;
  function pinGuardado(){ var p=ajustes.pin; return (pinEsNuevo(p) || pinEsLegado(p)) ? p : null; }
  /* Promesa<boolean>. Comparación en tiempo constante. */
  function verificarPin(pin){
    var p=pinGuardado(); if(!p) return Promise.resolve(false);
    pin=String(pin);
    if(pinEsLegado(p)){
      var x=p.split(':');
      if(!segIgualesCT(hashPinLegado(x[0],pin),x[1])) return Promise.resolve(false);
      return fijarPin(pin).then(function(){ return true; },function(){ return true; });   // migración automática
    }
    var y=p.split('$');
    return hashPin(y[2],pin,+y[1]).then(function(h){ return segIgualesCT(h,y[3]); });
  }
  function fijarPin(pin){
    var sal=segSalHex(16);
    return hashPin(sal,String(pin),PIN_ITER).then(function(h){ ajustes.pin='p2$'+PIN_ITER+'$'+sal+'$'+h; guardarAjustes(); });
  }

  /* puertaPadres(alAbrir, alCancelar, opciones): teclado numérico en un diálogo.
     opciones.cambiar=true: pide un PIN nuevo (dos veces) SIN quitar el actual hasta terminar.
     La verificación es asíncrona pero la API no cambia. Bloqueo por intentos: persistente (01-seguridad.js). */
  function puertaPadres(alAbrir,alCancelar,opciones){
    opciones=opciones||{};
    try{ segRefrescarAjustes(); }catch(e){ registrarError('90-padres:puertaPadres',e); }
    var creando=!!opciones.cambiar || !pinGuardado(), primero=null, valor='', ocupado=false, abierta=true, reloj=null;
    var ov=el('div',{clase:'overlay puerta',attrs:{role:'dialog','aria-modal':'true','aria-labelledby':'puerta-t'}});
    var card=el('div',{clase:'overlay-card adulto puerta-card'});
    var tit=el('h2',{attrs:{id:'puerta-t'}}), sub=el('p',{clase:'puerta-sub'});
    var puntos=el('div',{clase:'pin-puntos',attrs:{'aria-hidden':'true'}},[el('i'),el('i'),el('i'),el('i')]);
    var msg=el('p',{clase:'pin-msg',attrs:{role:'alert'}});
    card.appendChild(tit); card.appendChild(sub); card.appendChild(puntos); card.appendChild(msg);
    var teclado=el('div',{clase:'pin-teclado'});
    ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(function(k){
      if(!k){ teclado.appendChild(el('span')); return; }
      teclado.appendChild(el('button',{clase:'pin-tecla',texto:k,attrs:{'aria-label':k==='⌫'?'Borrar dígito':k},on:{click:function(){ tecla(k); }}}));
    });
    card.appendChild(teclado);
    var pie=el('div',{clase:'overlay-btns'});
    pie.appendChild(el('button',{clase:'btn-adulto',texto:'Cancelar',on:{click:function(){ cerrar(); if(alCancelar) alCancelar(); }}}));
    if(!creando) pie.appendChild(el('button',{clase:'btn-adulto link',texto:'¿Olvidaste el PIN?',on:{click:recuperar}}));
    card.appendChild(pie);
    ov.appendChild(card); document.body.appendChild(ov);
    function onKey(e){ if(/^[0-9]$/.test(e.key)) tecla(e.key); else if(e.key==='Backspace') tecla('⌫'); else if(e.key==='Escape'){ cerrar(); if(alCancelar) alCancelar(); } }
    document.addEventListener('keydown',onKey);
    function cerrar(){ abierta=false; if(reloj){ window.clearInterval(reloj); reloj=null; } document.removeEventListener('keydown',onKey); ov.remove(); }
    /* Bloqueo persistente: se lee del almacenamiento, así recargar la página no lo reinicia. */
    function textoEspera(ms){ var s=Math.ceil(ms/1000); if(s<60) return 'Espera '+s+' segundos.'; var m=Math.ceil(s/60); return 'Espera '+m+(m===1?' minuto.':' minutos.'); }
    function revisarBloqueo(){
      var ms=creando?0:segBloqueoMs();
      if(ms>0){ msg.textContent='Demasiados intentos. '+textoEspera(ms); if(!reloj) reloj=window.setInterval(revisarBloqueo,1000); return true; }
      if(reloj){ window.clearInterval(reloj); reloj=null; msg.textContent=''; }
      return false;
    }
    function textos(){
      if(creando){ tit.textContent=primero?'Repite el PIN':'Crea un PIN para adultos'; sub.textContent='4 dígitos. Se pedirá al elegir jugador y en la zona de adultos.'; }
      else { tit.textContent=opciones.titulo||'Zona de adultos'; sub.textContent=opciones.texto||'Escribe el PIN de 4 dígitos.'; }
    }
    function pintarPuntos(){ Array.prototype.forEach.call(puntos.children,function(p,i){ p.className=i<valor.length?'on':''; }); }
    function tecla(k){
      if(ocupado || revisarBloqueo()) return;
      if(k==='⌫'){ valor=valor.slice(0,-1); pintarPuntos(); return; }
      if(valor.length>=4) return;
      valor+=k; pintarPuntos();
      if(valor.length===4) _setTimeout(completo,120);
    }
    function completo(){
      if(creando){
        if(!primero){ primero=valor; valor=''; msg.textContent=''; textos(); pintarPuntos(); return; }
        if(primero!==valor){ primero=null; valor=''; msg.textContent='No coinciden. Empecemos de nuevo.'; textos(); pintarPuntos(); return; }
        ocupado=true; msg.textContent='Guardando…';
        fijarPin(valor).then(function(){ ocupado=false; if(!abierta) return; segLimpiarBloqueo(); cerrar(); aviso('PIN guardado'); alAbrir(); },
          function(){ ocupado=false; primero=null; valor=''; msg.textContent='No se pudo guardar el PIN. Inténtalo de nuevo.'; textos(); pintarPuntos(); });
        return;
      }
      if(revisarBloqueo()){ valor=''; pintarPuntos(); return; }
      ocupado=true; msg.textContent='';
      verificarPin(valor).then(function(ok){
        ocupado=false; if(!abierta) return;
        if(ok){ segLimpiarBloqueo(); cerrar(); alAbrir(); return; }
        valor=''; pintarPuntos(); animarTap(puntos,'mal',450);
        if(segRegistrarFallo()>0) revisarBloqueo(); else msg.textContent='PIN incorrecto.';
      },function(){ ocupado=false; if(abierta){ valor=''; pintarPuntos(); msg.textContent='No se pudo comprobar el PIN. Inténtalo de nuevo.'; } });
    }
    /* Recuperación sin cuenta: una multiplicación (distinta cada vez) y 60 s de espera.
       Solo quita el PIN; no borra ningún dato. Cancelar o recargar obliga a empezar de nuevo. */
    function recuperar(){
      card.innerHTML=''; document.removeEventListener('keydown',onKey);
      var a, b;
      function cancelar(){ cerrar(); if(alCancelar) alCancelar(); }
      card.appendChild(el('h2',{texto:'Restablecer PIN'}));
      var sub2=el('p',{clase:'puerta-sub',texto:'Resuelve la cuenta. Después habrá una espera de '+ESPERA_PIN_S+' segundos. Los datos no se borran.'});
      var cuenta=el('p',{clase:'puerta-cuenta'});
      var inp=el('input',{attrs:{type:'text',inputmode:'numeric',pattern:'[0-9]*',autocomplete:'off',maxlength:'4','aria-label':'Resultado de la multiplicación'}});
      var campo=el('label',{clase:'campo'},[inp]);
      var m2=el('p',{clase:'pin-msg',attrs:{role:'alert'}});
      function nueva(){ a=12+rnd(88); b=3+rnd(7); cuenta.textContent='¿Cuánto es '+a+' × '+b+'?'; inp.value=''; }
      var comprobar=el('button',{clase:'btn-adulto primario',texto:'Comprobar',on:{click:function(){
        if(!cuenta.isConnected) return; if(inp.value.trim()===String(a*b)) esperar(); else { m2.textContent='No es correcto. Prueba con esta otra.'; nueva(); inp.focus(); } }}});
      var botones=el('div',{clase:'overlay-btns'},[el('button',{clase:'btn-adulto',texto:'Cancelar',on:{click:cancelar}}),comprobar]);
      [sub2,cuenta,campo,m2,botones].forEach(function(n){ card.appendChild(n); });
      function esperar(){
        var fin=Date.now()+ESPERA_PIN_S*1000;
        cuenta.remove(); campo.remove(); comprobar.disabled=true; comprobar.textContent='Crear PIN nuevo';
        function paso(){
          var s=Math.ceil((fin-Date.now())/1000);
          if(s>0){ m2.textContent='Espera '+s+' s…'; return; }
          window.clearInterval(reloj); reloj=null; m2.textContent='Ya puedes crear un PIN nuevo.'; comprobar.disabled=false;
          listo=true;
        }
        var listo=false;
        comprobar.addEventListener('click',function(){ if(!listo) return; ajustes.pin=null; guardarAjustes(); segLimpiarBloqueo(); cerrar(); puertaPadres(alAbrir,alCancelar); });
        if(reloj) window.clearInterval(reloj);
        reloj=window.setInterval(paso,500); paso();
      }
      nueva(); inp.focus();
      // con cuenta: la contraseña de la cuenta también permite crear un PIN nuevo
      var cuentaAd=nubeSesion();
      if(cuentaAd){
        var clv=el('input',{attrs:{type:'password',autocomplete:'current-password','aria-label':'Contraseña de la cuenta'}});
        card.appendChild(el('label',{clase:'campo'},[el('span',{texto:'O con la contraseña de '+cuentaAd.email}),clv]));
        card.appendChild(el('button',{clase:'btn-adulto',texto:'Usar mi contraseña',on:{click:function(){
          nubeEntrar(cuentaAd.email,clv.value).then(function(){ ajustes.pin=null; guardarAjustes(); segLimpiarBloqueo(); cerrar(); puertaPadres(alAbrir,alCancelar); },function(e){ m2.textContent=nubeMensaje(e); }); }}}));
      }
    }
    textos(); revisarBloqueo();
    var t1=card.querySelector('.pin-tecla'); if(t1) t1.focus();
  }

  /* ---------- PANEL ---------- */
  var SECCIONES_PADRES=[
    {k:'resumen',t:'Resumen'},{k:'semana',t:'Semana'},{k:'progreso',t:'Progreso'},{k:'ingles',t:'Inglés'},
    {k:'ajustes',t:'Ajustes'},{k:'perfiles',t:'Perfiles'},{k:'datos',t:'Datos'},{k:'cuenta',t:'Cuenta'}
  ];
  function reportePapa(seccion){
    guardarSesionActual();
    var hayPerfil=perfilActual!=null;
    pantallaBase(hayPerfil?function(){ inicio(); }:pantallaPerfiles,{mundo:'padres'});
    document.body.classList.add('modo-papas');
    detenerEscuchaPadres();
    var cont=el('div',{clase:'padres'});
    var cab=el('header',{clase:'padres-cab'});
    cab.appendChild(el('h1',{texto:'Para papás'}));
    // selector de perfil
    var perfiles=cargarPerfiles();
    if(perfiles.length){
      var sel=el('div',{clase:'chips',attrs:{role:'group','aria-label':'Perfil'}});
      perfiles.forEach(function(p){
        sel.appendChild(el('button',{clase:'chip'+(String(p.id)===String(perfilActual)?' sel':''),texto:p.nombre,attrs:{'aria-pressed':String(String(p.id)===String(perfilActual))},
          on:{click:function(){ cambiarPerfilAdulto(p.id); reportePapa(seccion); }}}));
      });
      cab.appendChild(sel);
    }
    cont.appendChild(cab);
    if(!almacenamientoDisponible) cont.appendChild(bannerAlmacenamiento());
    var nav=el('nav',{clase:'tabs-adulto',attrs:{'aria-label':'Secciones'}});
    var cuerpo=el('section',{clase:'padres-cuerpo'});
    seccion=seccion||'resumen';
    if(!hayPerfil && ['resumen','semana','progreso','ingles'].indexOf(seccion)>=0) seccion='perfiles';
    SECCIONES_PADRES.forEach(function(s){
      nav.appendChild(el('button',{clase:'tab-a'+(s.k===seccion?' sel':''),texto:s.t,attrs:{'aria-current':s.k===seccion?'page':'false'},on:{click:function(){ reportePapa(s.k); }}}));
    });
    cont.appendChild(nav); cont.appendChild(cuerpo);
    cont.appendChild(el('button',{clase:'btn-adulto primario volver-juego',texto:hayPerfil?'Volver al juego':'Ir a ¿Quién va a jugar?',on:{click:function(){ document.body.classList.remove('modo-papas'); if(!hayPerfil){ pantallaPerfiles(); return; } if(enDescanso()){ pantallaDescanso(); return; } if(sesionEnPausa){ sesionEnPausa=false; sesionInicio=Date.now(); sesionActividades={}; } iniciarVigilanciaLimite(); inicio(); }}}));
    app.appendChild(cont);
    ({resumen:secResumen,semana:secSemana,progreso:secProgreso,ingles:secIngles,ajustes:secAjustes,perfiles:secPerfiles,datos:secDatos,cuenta:secCuenta}[seccion]||secResumen)(cuerpo);
  }
  function detenerEscuchaPadres(){ if('speechSynthesis' in window){ try{ speechSynthesis.cancel(); }catch(e){ registrarError('90-padres:detenerEscuchaPadres',e); } } }
  function cambiarPerfilAdulto(id){ guardarSesionActual(); perfilActual=String(id); cargarTodoPerfil(); sesionInicio=Date.now(); sesionEnPausa=false; sesionActividades={}; sesionAciertos=0; sesionIntentos=0; }
  function tarjeta(titulo,hijos){ var c=el('div',{clase:'repfila'}); if(titulo) c.appendChild(el('h3',{texto:titulo})); (hijos||[]).forEach(function(h){ if(h) c.appendChild(h); }); return c; }
  function dato(n,lbl){ return el('div',{clase:'dato'},[el('b',{texto:String(n)}),el('span',{texto:lbl})]); }
  function nombrePerfil(){ var p=perfilActivo(); return p?p.nombre:''; }

  function secResumen(c){
    var ses=cargarSesiones(), hoy=fechaLocal();
    var minHoy=ses.filter(function(s){return s.fecha===hoy;}).reduce(function(a,s){return a+s.duracion;},0);
    var dias=[]; for(var i=6;i>=0;i--){ var d=fechaLocal(new Date(Date.now()-i*86400000)); dias.push({f:d,m:ses.filter(function(s){return s.fecha===d;}).reduce(function(a,s){return a+s.duracion;},0)}); }
    var min7=dias.reduce(function(a,d){return a+d.m;},0);
    var datos=el('div',{clase:'datos'},[dato(minHoy+' min','hoy'),dato(min7+' min','últimos 7 días'),dato(hechosVisibles()+'/'+nivelesVisibles().length,'retos'),dato(cargarStickers().length,'stickers'),dato(palabrasInglesVistas().length,'palabras en inglés')]);
    c.appendChild(tarjeta('Tiempo de uso de '+nombrePerfil(),[datos,graficoDias(dias)]));
    var fav=actividadesFavoritas(4);
    c.appendChild(tarjeta('Actividades favoritas',[ fav.length? el('ol',{clase:'lista'},fav.map(function(f){ return el('li',{texto:f.nombre+' ('+f.veces+')'}); })) : el('p',{clase:'repvacio',texto:'Aún no hay suficiente juego registrado.'}) ]));
    var sug=sugerenciasAdulto();
    c.appendChild(tarjeta('Para practicar juntos (sin pantalla)',[ el('ul',{clase:'lista'},sug.map(function(s){return el('li',{texto:s});})) ]));
    var rec=ses.slice().reverse().slice(0,6);
    c.appendChild(tarjeta('Sesiones recientes',[ rec.length? el('ul',{clase:'lista'},rec.map(function(s){ return el('li',{texto:formatoFecha(s.fecha)+' · '+s.duracion+' min · '+((s.actividades||[]).slice(0,5).join(', ')||'—')}); })) : el('p',{clase:'repvacio',texto:'Sin sesiones todavía.'}) ]));
  }
  function graficoDias(dias){
    var max=Math.max(10,Math.max.apply(null,dias.map(function(d){return d.m;})));
    var g=el('div',{clase:'grafico',attrs:{role:'img','aria-label':'Minutos por día, últimos 7 días: '+dias.map(function(d){return formatoFecha(d.f)+' '+d.m;}).join(', ')}});
    var nombres=['D','L','M','M','J','V','S'];
    dias.forEach(function(d){ var p=d.f.split('-'); var dt=new Date(+p[0],+p[1]-1,+p[2]);
      g.appendChild(el('div',{clase:'g-col'},[el('span',{clase:'g-v',texto:d.m?String(d.m):''}),el('i',{estilo:'height:'+Math.round(100*d.m/max)+'%'}),el('small',{texto:nombres[dt.getDay()]})])); });
    return g;
  }
  function sugerenciasAdulto(){
    var out=[], debil=categoriasPorReforzar()[0];
    if(debil) out.push('Jueguen a "'+debil+'" con objetos de la casa: nómbrenlos juntos.');
    var w=palabrasPorReforzar(2);
    if(w.length) out.push('Usen en el día estas palabras en inglés: '+w.map(function(x){return x.en+' ('+x.es+')';}).join(', ')+'.');
    out.push('Contar cosas reales hasta 5 (cucharas, zapatos, escalones).');
    out.push('Nombrar cómo se siente un personaje de un cuento antes de dormir.');
    return out.slice(0,4);
  }
  function categoriasPorReforzar(){
    return Object.keys(stats).filter(function(k){ var s=stats[k]; return s.ok+s.mal>=5 && s.ok/(s.ok+s.mal)<0.6; })
      .sort(function(a,b){ return stats[a].ok/(stats[a].ok+stats[a].mal)-stats[b].ok/(stats[b].ok+stats[b].mal); }).map(function(k){return CATLABEL[k]||k;});
  }

  function secProgreso(c){
    var desc=el('div',{clase:'reporte'});
    categorias.forEach(function(cat){ var n=explorado[cat.id]?Object.keys(explorado[cat.id]).length:0, t=TOTALES[cat.id];
      desc.appendChild(filaBarra(cat.ico+' '+cat.txt, n+' de '+t, n/t)); });
    c.appendChild(tarjeta('Descubrir: temas explorados',[desc]));
    var keys=Object.keys(stats).sort(function(a,b){ return (stats[b].ok+stats[b].mal)-(stats[a].ok+stats[a].mal); });
    var pr=el('div',{clase:'reporte'});
    keys.forEach(function(k){ var s=stats[k], tot=s.ok+s.mal, f=tot?s.ok/tot:0;
      var estado= tot<5?'Empezando a explorarlo' : f>=0.8?'Ya lo reconoce' : f>=0.6?'Lo está aprendiendo' : 'Conviene practicarlo más';
      pr.appendChild(filaBarra(CATLABEL[k]||k, estado+' · '+s.ok+' aciertos, '+s.mal+' intentos de práctica', f)); });
    c.appendChild(tarjeta('Juegos: cómo va',[ keys.length? pr : el('p',{clase:'repvacio',texto:'Todavía no hay datos de práctica.'}) ]));
    c.appendChild(tarjeta('Camino de retos',[ filaBarra('Retos ganados (dificultad '+configPerfil.dificultad+')', hechosVisibles()+' de '+nivelesVisibles().length, hechosVisibles()/nivelesVisibles().length) ]));
    var stk=cargarStickers();
    c.appendChild(tarjeta('Stickers ('+stk.length+' de '+Object.keys(STICKERS).length+')',[ el('p',{clase:'stk-lista',texto:stk.map(function(id){return STICKERS[id].emoji+' '+STICKERS[id].nombre;}).join(' · ')||'—'}) ]));
  }
  function filaBarra(t,detalle,f){ var d=el('div',{clase:'fila-barra'}); d.appendChild(el('div',{clase:'fb-t'},[el('b',{texto:t}),el('span',{texto:detalle})])); d.appendChild(barraProgreso(f,'var(--pasto)',String(t).replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu,''))); return d; }

  function secIngles(c){
    var vistas=palabrasInglesVistas(), aprendidas=palabrasAprendidas(), reforzar=palabrasPorReforzar(12);
    c.appendChild(tarjeta('English World',[ el('div',{clase:'datos'},[dato(vistas.length,'palabras descubiertas'),dato(aprendidas.length,'reconoce'),dato(reforzar.length,'por reforzar'),dato(ENGLISH_TODAS.length,'en total')]) ]));
    var porCat=el('div',{clase:'reporte'});
    ENGLISH.categorias.forEach(function(cat){ var v=cat.palabras.filter(function(p){return progIngles.palabras[p.id];}).length;
      porCat.appendChild(filaBarra(cat.ico+' '+cat.en+' — '+cat.es, v+' de '+cat.palabras.length, v/cat.palabras.length)); });
    c.appendChild(tarjeta('Por tema',[porCat]));
    function listaPal(arr){ return arr.length? el('p',{clase:'stk-lista',texto:arr.map(function(p){return p.e+' '+p.en+' ('+p.es+')';}).join(' · ')}) : el('p',{clase:'repvacio',texto:'—'}); }
    c.appendChild(tarjeta('Ya las reconoce',[listaPal(aprendidas)]));
    c.appendChild(tarjeta('Para reforzar (aparecerán más seguido)',[listaPal(reforzar)]));
    c.appendChild(tarjeta('Cómo enseñamos',[ el('ul',{clase:'lista'},ENGLISH.metodologia.map(function(m){return el('li',{texto:m});})) ]));
  }

  function secAjustes(c){
    function interruptor(t,desc,val,cb){ var id='sw'+Math.random().toString(36).slice(2,7);
      var inp=el('input',{attrs:{type:'checkbox',id:id,role:'switch'}}); inp.checked=!!val; inp.addEventListener('change',function(){ cb(inp.checked); });
      return el('div',{clase:'ajuste'},[el('label',{attrs:{for:id}},[el('b',{texto:t}),desc?el('span',{texto:desc}):null]),inp]); }
    function opciones(t,desc,ops,actual,cb){ var g=el('div',{clase:'chips',attrs:{role:'radiogroup','aria-label':t}});
      ops.forEach(function(o){ var b=el('button',{clase:'chip'+(o.v===actual?' sel':''),texto:o.t,attrs:{role:'radio','aria-checked':String(o.v===actual)},on:{click:function(){ Array.prototype.forEach.call(g.children,function(x){x.classList.remove('sel');x.setAttribute('aria-checked','false');}); b.classList.add('sel'); b.setAttribute('aria-checked','true'); cb(o.v); }}}); g.appendChild(b); });
      return el('div',{clase:'ajuste col'},[el('div',{},[el('b',{texto:t}),desc?el('span',{texto:desc}):null]),g]); }
    c.appendChild(tarjeta('Sonido',[
      interruptor('Voz y sonido','Apaga todo el audio de la app.',ajustes.sonido,function(v){ ajustes.sonido=sonido=v; guardarAjustes(); actualizarBtnSon(); }),
      interruptor('Efectos de sonido','Pitidos de acierto, burbujas, etc.',ajustes.efectos,function(v){ ajustes.efectos=v; guardarAjustes(); })
    ]));
    c.appendChild(tarjeta('Voz',[seccionVoz()]));
    c.appendChild(tarjeta('Idioma',[
      interruptor('Mostrar inglés en Descubrir','Cada tarjeta muestra y dice también la palabra en inglés. (Botón ES/EN arriba a la derecha.)',modoBilingue,function(v){ modoBilingue=v; guardarBilingue(); actualizarBtnIdioma(); })
    ]));
    if(perfilActual!=null){
      c.appendChild(tarjeta('Para '+nombrePerfil(),[
        opciones('Dificultad',"Fácil: 3 opciones. Normal: hasta 4 (recomendado a los 3 años). Reto: todos los niveles y juegos originales.",[{v:'facil',t:'Fácil'},{v:'normal',t:'Normal'},{v:'reto',t:'Reto'}],configPerfil.dificultad,function(v){ configPerfil.dificultad=v; guardarConfigPerfil(); }),
        opciones('Tiempo de juego de hoy','Al llegar, una pantalla amable invita a descansar '+DESCANSO_MIN+' min (aviso 2 min antes). Mientras juega se ve un cronómetro arriba. Al cambiarlo, el tiempo cuenta desde ahora.',[{v:0,t:'Sin límite'},{v:10,t:'10 min'},{v:15,t:'15 min'},{v:20,t:'20 min'},{v:30,t:'30 min'},{v:45,t:'45 min'},{v:60,t:'60 min'}],limiteSesion,function(v){ aplicarTiempoJuego(v,perfilActual); cargarLimite(); fijarBaseLimite(); limiteMostrado=false; avisoPrevio=false; }),
        enDescanso()? el('button',{clase:'btn-adulto',texto:'Terminar el descanso ahora',on:{click:function(){ levantarDescanso(); aviso('Descanso terminado'); reportePapa('ajustes'); }}}) : null
      ]));
    } else {
      /* Panel abierto sin jugador elegido (candado de «¿Quién va a jugar?»): dificultad y tiempo de cada uno */
      var tiemposPanel=[{v:10,t:'10 min'},{v:15,t:'15 min'},{v:20,t:'20 min'},{v:30,t:'30 min'},{v:45,t:'45 min'},{v:60,t:'60 min'},{v:0,t:'Sin límite'}];
      var filasJug=[];
      cargarPerfiles().forEach(function(p){
        filasJug.push(opciones('Dificultad de '+p.nombre,'Fácil: 3 opciones. Normal: hasta 4 (recomendado a los 3 años). Reto: todos los niveles y juegos originales.',DIFICULTADES_INICIO,dificultadDe(p.id),function(v){ guardarDificultadDe(p.id,v); }));
        filasJug.push(opciones('Tiempo de juego de '+p.nombre,'Al cambiarlo, cuenta desde ahora. Al llegar, una pantalla amable invita a descansar '+DESCANSO_MIN+' min.',tiemposPanel,tiempoDe(p.id),function(v){ aplicarTiempoJuego(v,p.id); }));
      });
      c.appendChild(tarjeta('Jugadores',filasJug));
    }
    c.appendChild(tarjeta('Micrófono en "Repeat with me" (opcional)',[
      interruptor('Permitir usar el micrófono','Apagado por defecto. Nunca se guarda audio. Aviso de privacidad: en Safari y Chrome el reconocimiento de voz puede procesarse en servidores de Apple o Google. La app solo compara el texto reconocido con la palabra y lo descarta.',ajustes.mic,function(v){ ajustes.mic=v; guardarAjustes(); }),
      el('p',{clase:'nota',texto:micDisponible()?'Este navegador permite reconocimiento de voz.':'Este navegador no ofrece reconocimiento de voz: el juego funcionará solo escuchando y repitiendo.'})
    ]));
    c.appendChild(tarjeta('PIN de adultos',[
      el('button',{clase:'btn-adulto',texto:'Cambiar PIN',on:{click:function(){ puertaPadres(function(){ reportePapa('ajustes'); },function(){ reportePapa('ajustes'); },{cambiar:true}); }}})
    ]));
    c.appendChild(el('p',{clase:'nota',texto:'Versión '+VERSION_APP+' · Todo se guarda solo en este dispositivo.'}));
  }

  function secPerfiles(c){
    var perfiles=cargarPerfiles(), porId={}; perfiles.forEach(function(p){porId[p.id]=p;});
    var form=el('div',{clase:'repfila form-perfil'}); form.style.display='none';
    RANURAS.forEach(function(id){
      var p=porId[id];
      if(p){
        c.appendChild(tarjeta(null,[ el('div',{clase:'perfil-fila'},[
          avatarPerfil(p,'pf-av'), el('b',{texto:p.nombre+(nombrePj(p)?' · '+nombrePj(p):'')}),
          el('button',{clase:'btn-adulto',texto:'Editar',on:{click:function(){ form.style.display=''; formularioPerfil(form,id,p,function(){ reportePapa('perfiles'); }); form.scrollIntoView({block:'center'}); }}}),
          el('button',{clase:'btn-adulto peligro',texto:'Borrar',on:{click:function(){
            confirmar('¿Borrar el perfil de '+p.nombre+' y TODO su progreso, stickers y dibujos? No se puede deshacer (exporta una copia antes si quieres).','Borrar perfil',function(){
              borrarDatosPerfil(id); guardarPerfiles(cargarPerfiles().filter(function(x){return x.id!==id;}));
              if(String(perfilActual)===id){ perfilActual=null; }
              aviso('Perfil borrado'); reportePapa('perfiles'); }); }}})
        ]) ]));
      }
    });
    var libre=RANURAS.filter(function(id){return !porId[id];})[0];
    if(libre!=null) c.appendChild(el('button',{clase:'btn-adulto primario',texto:'+ Agregar jugador',on:{click:function(){ form.style.display=''; formularioPerfil(form,libre,null,function(){ reportePapa('perfiles'); }); }}}));
    else c.appendChild(el('p',{clase:'nota',texto:'Máximo 3 perfiles.'}));
    c.appendChild(form);
  }

  /* ---------- DATOS: exportar, importar, reiniciar ---------- */
  function clavesApp(){ var r=[]; try{ for(var i=0;i<localStorage.length;i++){ var k=localStorage.key(i); if(k && k.indexOf('lucia_')===0) r.push(k); } }catch(e){ registrarError('90-padres:clavesApp',e); } return r; }
  function descargarRespaldo(dibujos){
    var datos=respaldoInstantanea();   // todo menos el PIN y el bloqueo por intentos
    var paquete={app:'lucia-aprende-jugando',formato:1,version:VERSION_APP,fecha:new Date().toISOString(),datos:datos};
    if(dibujos) paquete.dibujos=dibujos;
    var blob=new Blob([JSON.stringify(paquete)],{type:'application/json'});
    var url=URL.createObjectURL(blob), a=el('a',{attrs:{href:url,download:'lucia-respaldo-'+fechaLocal()+'.json'}});
    document.body.appendChild(a); a.click(); a.remove(); _setTimeout(function(){ URL.revokeObjectURL(url); },4000);
    aviso('Respaldo descargado');
  }
  /* Las versiones grandes pesan: se pregunta. Las miniaturas van siempre. */
  function exportarDatos(){
    var claves=[];
    ['0','1','2'].forEach(function(p){ leerJSON('lucia_p'+p+'_galeria',[],Array.isArray).forEach(function(g){ if(esObjeto(g) && g.hd) claves.push('p'+p+':'+g.id); }); });
    if(!claves.length){ descargarRespaldo(); return; }
    function con(){
      var dibujos={}, faltan=claves.length;
      claves.forEach(function(c){ galeriaLeerGrande(c,function(u){ if(u) dibujos[c]=u; if(--faltan===0) descargarRespaldo(dibujos); }); });
    }
    var ov=el('div',{clase:'overlay',attrs:{role:'dialog','aria-modal':'true','aria-label':'Incluir los dibujos'}});
    ov.appendChild(el('div',{clase:'overlay-card adulto'},[
      el('p',{clase:'conf-msg',texto:'¿Incluir los '+claves.length+' dibujos en tamaño grande? El archivo pesará más. Las miniaturas van siempre.'}),
      el('div',{clase:'overlay-btns'},[
        el('button',{clase:'btn-adulto primario',texto:'Sí, incluirlos',on:{click:function(){ ov.remove(); con(); }}}),
        el('button',{clase:'btn-adulto',texto:'Solo miniaturas',on:{click:function(){ ov.remove(); descargarRespaldo(); }}}),
        el('button',{clase:'btn-adulto',texto:'Cancelar',on:{click:function(){ ov.remove(); }}})
      ])]));
    document.body.appendChild(ov);
  }
  function importarDibujos(dibujos){   // nunca borra los que ya hay en el dispositivo
    if(!esObjeto(dibujos)) return;
    Object.keys(dibujos).slice(0,300).forEach(function(c){ if(/^p[012]:\d{1,16}$/.test(c) && urlGrandeValida(dibujos[c])) galeriaPonerGrande(c,dibujos[c],function(){}); });
  }
  var CLAVE_VALIDA=/^lucia_(perfiles|bilingue|ajustes|completados|stats|galeria|explorado|stickers|p[012]_(niveles|config|completados|stats|explorado|stickers|stickersFechas|adapt|limite|sesiones|galeria|ingles|descanso|premios|colorear|extra|juegos))$/;
  /* Validación y reemplazo compartidos por importarDatos y la restauración automática (94-respaldo-auto.js). */
  function validarPaquete(p){
    if(!esObjeto(p) || p.app!=='lucia-aprende-jugando' || !esObjeto(p.datos)) return {error:'El archivo no es un respaldo de esta app.'};
    var datos=respaldoRecuperarNuevos(p.datos,segLimpiarImportacion(p.datos,CLAVE_VALIDA));   // forma y tamaño por clave; jamás ajustes/PIN/bloqueo (01-seguridad.js)
    var claves=Object.keys(datos);
    if(!claves.length) return {error:'El respaldo no contiene datos.'};
    return {datos:datos,claves:claves};
  }
  function reemplazarDatos(datos,claves){   // → null si salió bien, o el texto del error
    var previas=clavesApp(), copia={}; previas.forEach(function(k){ copia[k]=localStorage.getItem(k); });
    try{
      previas.forEach(function(k){ if(k!=='lucia_ajustes' && k!=='lucia_seg' && k!=='lucia_nube') localStorage.removeItem(k); });
      claves.forEach(function(k){ if(k==='lucia_ajustes') return; localStorage.setItem(k,datos[k]); }); segEstado().base={}; nubeOlvidarRanura();
      borradorOlvidar('');
      return null;
    }catch(e){ // si falla (cuota), se restaura lo anterior
      try{ clavesApp().forEach(function(k){ localStorage.removeItem(k); }); Object.keys(copia).forEach(function(k){ localStorage.setItem(k,copia[k]); }); }catch(e2){ registrarError('90-padres:reemplazarDatos',e2); }
      return 'No hay espacio suficiente para importar. No se cambió nada.';
    }
  }
  function importarDatos(archivo,cb){
    if(!archivo || archivo.size>120*1024*1024){ cb('El archivo no es válido o es demasiado grande.'); return; }
    var lector=new FileReader();
    lector.onload=function(){
      var p; try{ p=JSON.parse(String(lector.result)); }catch(e){ cb('El archivo no es un respaldo de esta app.'); return; }
      var v=validarPaquete(p); if(v.error){ cb(v.error); return; }
      confirmar('Se reemplazará el progreso actual de este dispositivo por el del respaldo ('+v.claves.length+' datos, del '+String(p.fecha||'').slice(0,10)+'). ¿Continuar?','Importar',function(){
        var err=reemplazarDatos(v.datos,v.claves); if(!err) importarDibujos(p.dibujos); cb(err);
      });
    };
    lector.onerror=function(){ cb('No se pudo leer el archivo.'); };
    lector.readAsText(archivo);
  }
  function tarjetaDiagnostico(){
    var caja=el('div',{clase:'diag',attrs:{'aria-live':'polite'}});
    var b=el('button',{clase:'btn-adulto',texto:'Ver diagnóstico',attrs:{'aria-expanded':'false'},on:{click:function(){
      var abrir=!caja.firstChild; caja.innerHTML=''; b.setAttribute('aria-expanded',String(abrir)); if(!abrir) return;
      var l=listaErrores().slice().reverse();
      caja.appendChild(l.length? el('ul',{clase:'lista'},l.map(function(x){ return el('li',{texto:new Date(x.hora).toLocaleTimeString('es')+' · '+x.donde+' · '+x.msg+(x.veces>1?' (×'+x.veces+')':'')}); }))
        : el('p',{clase:'repvacio',texto:'Sin errores desde que se abrió la app.'}));
    }}});
    return tarjeta('Diagnóstico',[ el('p',{clase:'nota',texto:'Errores de esta sesión (versión '+VERSION_APP+'). No se envían a ningún lado.'}), b, caja ]);
  }
  function secDatos(c){
    c.appendChild(tarjetaDiagnostico());
    c.appendChild(tarjeta('Respaldo',[
      el('p',{clase:'nota',texto:'Descarga un archivo con perfiles, progreso, stickers, palabras en inglés y dibujos. Sirve para pasar el progreso a otro dispositivo o a la versión publicada (GitHub Pages).'}),
      el('button',{clase:'btn-adulto primario',texto:'Exportar progreso',on:{click:exportarDatos}})
    ]));
    c.appendChild(tarjeta('Que no se pierda el progreso',[
      el('p',{clase:'nota',texto:'Para que el iPad no borre los datos por falta de uso, agrega la app a la pantalla de inicio (Safari → Compartir → «Añadir a pantalla de inicio») y descarga una copia de vez en cuando. El archivo de respaldo contiene el progreso del niño: no lo compartas.'})
    ]));
    c.appendChild(tarjetaRespaldosAuto());
    var inp=el('input',{attrs:{type:'file',accept:'application/json,.json','aria-label':'Archivo de respaldo'}});
    var msg=el('p',{clase:'pin-msg',attrs:{role:'status'}});
    inp.addEventListener('change',function(){ importarDatos(inp.files&&inp.files[0],function(err){ if(err){ msg.textContent=err; } else { perfilActual=null; aviso('Progreso importado'); pantallaPerfiles(); } inp.value=''; }); });
    c.appendChild(tarjeta('Importar un respaldo',[ el('p',{clase:'nota',texto:'Reemplaza los datos de este dispositivo. Los ajustes y el PIN actuales se conservan.'}), inp, msg ]));
    if(perfilActual!=null){
      c.appendChild(tarjeta('Reiniciar a '+nombrePerfil(),[
        el('p',{clase:'nota',texto:'Borra retos, stickers, estadísticas, temas explorados y palabras en inglés SOLO de este perfil. Los dibujos de la exposición se conservan.'}),
        el('button',{clase:'btn-adulto peligro',texto:'Reiniciar progreso del perfil',on:{click:function(){
          confirmar('¿Reiniciar el progreso de '+nombrePerfil()+'? Los dibujos se conservan.','Reiniciar',function(){
            ['niveles','completados','stats','explorado','stickers','stickersFechas','adapt','sesiones','ingles','descanso','premios','colorear','extra','juegos'].forEach(function(b){ try{ localStorage.removeItem(claves(b)); }catch(e){ registrarError('90-padres:secDatos',e); } });
            cargarTodoPerfil(); aviso('Progreso reiniciado'); reportePapa('datos'); }); }}})
      ]));
    }
    c.appendChild(tarjeta('Borrar todo',[
      el('p',{clase:'nota',texto:'Elimina todos los perfiles, el progreso, los dibujos, los ajustes y el PIN de este dispositivo.'}),
      el('button',{clase:'btn-adulto peligro',texto:'Borrar toda la información',on:{click:function(){
        confirmar('¿Eliminar TODA la información de la app en este dispositivo? No se puede deshacer.','Eliminar todo',function(){
          clavesApp().forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){ registrarError('90-padres:secDatos',e); } });
          borradorOlvidar(''); galeriaOlvidar('');
          ajustes=JSON.parse(JSON.stringify(AJUSTES_DEF)); sonido=true; perfilActual=null; pantallaPerfiles(); }); }}})
    ]));
    c.appendChild(tarjeta('Privacidad',[ el('ul',{clase:'lista'},[
      'Todo se guarda en este dispositivo. Solo si creas una cuenta de adulto (pestaña Cuenta) se sube una copia del apodo, el personaje y el progreso.',
      'Se guarda: el nombre o apodo del niño, su personaje, el progreso, los stickers, los dibujos y el PIN de adultos (de forma protegida, no se puede leer).',
      'Sin publicidad ni rastreadores. Sin cuenta, la app no se conecta a ningún servidor.',
      'No se graban ni guardan voces. El micrófono es opcional y está apagado por defecto.',
      'Solo se pide el nombre (o apodo) del niño; no se piden otros datos personales.',
      'Para borrar todo: «Reiniciar» en esta pestaña, o borrar los datos del sitio en el navegador. Los archivos de respaldo que descargues quedan en tu dispositivo: guárdalos tú y no los compartas.'
    ].map(function(t){return el('li',{texto:t});})) ]));
    var ayuda=[
      ['¿Cómo la instalo en el iPad?','En Safari: Compartir → «Añadir a pantalla de inicio». Así se abre como una app y el iPad no borra el progreso por falta de uso.'],
      ['¿Cómo pongo el tiempo de juego?','Al tocar la carita de un jugador se pide el PIN y ahí eliges cuánto puede jugar hoy.'],
      ['Se perdió el progreso','En esta pestaña: «Respaldos automáticos» → Restaurar, o «Importar» un archivo que hayas exportado.'],
      ['Quiero pasar el progreso a otro dispositivo','Exporta el progreso aquí y, en el otro dispositivo, usa «Importar» (o «Ya tengo una copia de seguridad» en la pantalla de bienvenida).'],
      ['Olvidé el PIN','En la pantalla del PIN toca «¿Olvidaste el PIN?» y sigue los pasos.'],
      ['La voz suena distinto o rara','Las voces las pone el dispositivo. Puedes elegir otra en Ajustes → Voz y probarla con ▶.']
    ];
    var filas=ayuda.map(function(p){ return el('li',{},[el('b',{texto:p[0]+' '}),document.createTextNode(p[1])]); });
    if(CONTACTO_SOPORTE) filas.push(el('li',{},[el('b',{texto:'¿Algo no funciona? '}),document.createTextNode('Escríbenos a '+CONTACTO_SOPORTE+'.')]));
    c.appendChild(tarjeta('Ayuda para papás',[ el('ul',{clase:'lista'},filas) ]));
  }
  /* Correo de ayuda que se muestra a los papás. Vacío = no se muestra la línea de contacto. */
  var CONTACTO_SOPORTE='perez8566@gmail.com';

  /* Ajustes de voz: tipo (mujer/hombre), velocidad, lista de TODAS las voces del dispositivo
     en español y en inglés con ▶ Escuchar, calidad, género, en línea/local y favorita. */
  var MUESTRA_VOZ={es:'¡Hola! Soy tu voz. Vamos a jugar y a aprender juntos.', en:'Hello! I am Ollie. Dog! Cat! One, two, three.'};
  function seccionVoz(){
    var cont=el('div'), filtro=ajustes.generoVoz==='hombre'?'hombre':ajustes.generoVoz==='auto'?'todas':'mujer';
    var info=el('p',{clase:'nota',attrs:{role:'status'}});
    function etiqueta(t,clase){ return el('span',{clase:'voz-tag'+(clase?' '+clase:''),texto:t}); }
    function pasaFiltro(v){ var g=generoDe(v); return filtro==='todas' || !g || g===filtro; }
    function fila(v,idioma){
      var favN=idioma==='es'?ajustes.vozNombre:ajustes.vozNombreEN, fav=favN===v.name, enUso=(idioma==='es'?vozES:vozEN)===v, g=generoDe(v), q=calidadVoz(v);
      var tags=[etiqueta(q,'cal-'+q.toLowerCase().replace('á','a').replace('é','e')), etiqueta(g==='mujer'?'Mujer':g==='hombre'?'Hombre':'Género no indicado','g-'+(g||'nd')), etiqueta(esVozEnLinea(v)?'En línea':'En el dispositivo',esVozEnLinea(v)?'red':'local'), etiqueta(langVoz(v))];
      if(enUso) tags.push(etiqueta('En uso','en-uso'));
      return el('li',{clase:'voz-fila'+(enUso?' sel':'')},[
        el('div',{clase:'voz-datos'},[el('b',{texto:v.name}),el('div',{clase:'voz-tags'},tags)]),
        el('button',{clase:'btn-adulto voz-play',texto:'▶ Escuchar',attrs:{'aria-label':'Escuchar la voz '+v.name},on:{click:function(){ hablar(MUESTRA_VOZ[idioma],idioma,{voz:v}); }}}),
        el('button',{clase:'btn-adulto voz-fav'+(fav?' primario':''),texto:fav?'★ Favorita':'☆ Fijar favorita',attrs:{'aria-pressed':String(fav),'aria-label':(fav?'Quitar como favorita la voz ':'Fijar como favorita la voz ')+v.name},on:{click:function(){
          if(idioma==='es') ajustes.vozNombre=fav?'':v.name; else ajustes.vozNombreEN=fav?'':v.name;
          guardarAjustes(); elegirVoz(); pintar(); if(!fav) hablar(MUESTRA_VOZ[idioma],idioma); }}})
      ]);
    }
    function lista(vs,idioma,titulo){
      var ul=el('ul',{clase:'voz-lista',attrs:{'aria-label':titulo}}), n=0;
      vs.forEach(function(v){ if(pasaFiltro(v)){ ul.appendChild(fila(v,idioma)); n++; } });
      var caja=el('div',{clase:'voz-bloque'},[el('b',{texto:titulo+' ('+n+(n!==vs.length?' de '+vs.length:'')+')'})]);
      if(n) caja.appendChild(ul); else caja.appendChild(el('p',{clase:'nota',texto:vs.length?'Ninguna voz coincide con este filtro: toca «Todas».':'Este dispositivo no muestra voces en este idioma (puede tardar unos segundos en cargarlas).'}));
      return caja;
    }
    function avisoFemenina(){
      if((ajustes.generoVoz||'mujer')!=='mujer') return null;
      var buenas=vocesES.filter(function(v){ return generoDe(v)==='mujer' && calidadVoz(v)!=='Estándar'; });
      if(buenas.length) return null;
      var hay=vocesES.some(function(v){ return generoDe(v)==='mujer'; });
      var d=el('div',{clase:'aviso-voz',attrs:{role:'note'}},[
        el('b',{texto:hay?'La voz femenina de este dispositivo es de calidad básica.':'Este dispositivo no tiene ninguna voz femenina buena en español.'}),
        el('p',{texto:'Para una voz más natural: en iPhone/iPad, Ajustes › Accesibilidad › Contenido leído › Voces › Español, y descarguen Paulina o Mónica en versión «Mejorada» o «Premium». En Microsoft Edge, una voz «Online (Natural)» como Dalia, Elvira, Sabina, Salome o Paloma (activen «Permitir voces en línea»). Después toquen «Actualizar lista».'})
      ]);
      return d;
    }
    function pintar(){
      cont.innerHTML='';
      cont.appendChild(opcionesVoz('Tipo de voz',[{v:'mujer',t:'Mujer'},{v:'hombre',t:'Hombre'},{v:'auto',t:'Automática'}],ajustes.generoVoz||'mujer',function(v){ ajustes.generoVoz=v; ajustes.vozNombre=''; ajustes.vozNombreEN=''; guardarAjustes(); elegirVoz(); filtro=v==='auto'?'todas':v; pintar(); probar(); }));
      var vel=[0.8,0.9,1.05].reduce(function(a,b){ return Math.abs(b-ajustes.velocidadVoz)<Math.abs(a-ajustes.velocidadVoz)?b:a; });
      cont.appendChild(opcionesVoz('Velocidad de la voz',[{v:0.8,t:'Despacio'},{v:0.9,t:'Normal'},{v:1.05,t:'Rápida'}],vel,function(v){ ajustes.velocidadVoz=v; guardarAjustes(); probar(); }));
      var sw=el('input',{attrs:{type:'checkbox',id:'swEnLinea',role:'switch'}}); sw.checked=ajustes.vocesEnLinea!==false;
      sw.addEventListener('change',function(){ ajustes.vocesEnLinea=sw.checked; guardarAjustes(); elegirVoz(); pintar(); });
      cont.appendChild(el('div',{clase:'ajuste'},[el('label',{attrs:{for:'swEnLinea'}},[el('b',{texto:'Permitir voces en línea (más naturales)'}),el('span',{texto:'Algunas voces de Google o Microsoft funcionan por internet: el texto que se lee (por ejemplo, el nombre del niño) se envía a ese servicio. En iPad las voces "Mejorada" y "Premium" funcionan sin internet.'})]),sw]));
      cont.appendChild(el('div',{clase:'ajuste-fila'},[
        el('button',{clase:'btn-adulto primario',html:'🔊 Probar voz',on:{click:probar}}),
        el('button',{clase:'btn-adulto',texto:'↻ Actualizar lista de voces',on:{click:function(){ elegirVoz(); pintar(); }}})
      ]));
      cont.appendChild(info); pintarInfo();
      cont.appendChild(el('p',{clase:'nota nota-ipad',texto:'Para mejor voz en el iPad: Ajustes → Accesibilidad → Contenido hablado → Voces → Español → descarga una voz «Mejorada».'}));
      var av=avisoFemenina(); if(av) cont.appendChild(av);
      cont.appendChild(opcionesVoz('Mostrar voces',[{v:'mujer',t:'Mujer'},{v:'hombre',t:'Hombre'},{v:'todas',t:'Todas'}],filtro,function(v){ filtro=v; pintar(); }));
      cont.appendChild(lista(vocesES,'es','Voces en español'));
      cont.appendChild(lista(vocesEN,'en','Voces en inglés'));
      cont.appendChild(el('p',{clase:'nota',texto:'La favorita manda sobre la elección automática. En inglés, la app prefiere voces de Estados Unidos (en-US).'}));
      var ayuda=el('details',{clase:'ayuda-voz'},[el('summary',{texto:'¿La voz suena robótica? Así se consigue una más natural'})]);
      ayuda.appendChild(el('ul',{clase:'lista'},[
        'iPhone o iPad: Ajustes › Accesibilidad › Contenido leído › Voces › Español. Descarguen una voz "Mejorada" o "Premium" (Paulina o Mónica de mujer, Jorge o Juan de hombre) y luego elíjanla aquí. Para inglés: Ava, Allison o Samantha (Mejorada/Premium).',
        'Computador: en Microsoft Edge elijan una voz que diga "Natural" (Dalia de mujer, Jorge de hombre; Aria o Jenny en inglés). En Chrome, "Google español de Estados Unidos" y "Google US English".',
        'Android: Ajustes › Accesibilidad › Texto a voz › Servicios de voz de Google, y descarguen el español (Estados Unidos o México) y el inglés de alta calidad.'
      ].map(function(x){return el('li',{texto:x});})));
      cont.appendChild(ayuda);
    }
    function pintarInfo(){ var n=vozES?vozES.name:'la del dispositivo';
      info.textContent=tonoVoz!==1?('Este dispositivo no tiene una voz de '+ajustes.generoVoz+' en español: uso '+n+' con un tono '+(ajustes.generoVoz==='hombre'?'más grave':'más agudo')+'.'):('Voz en uso: '+n+(vozEN?' · Inglés: '+vozEN.name:'')+'.'); }
    function probar(){ var p=perfilActivo(); hablar('¡Hola'+(p?', '+p.nombre:'')+'! Vamos a jugar y aprender juntos.'); }
    elegirVoz(); pintar();
    if('speechSynthesis' in window){ try{ speechSynthesis.addEventListener('voiceschanged',function(){ if(document.body.contains(cont)) pintar(); }); }catch(e){ registrarError('90-padres:probar',e); } }
    [600,1800,4000].forEach(function(ms){ _setTimeout(function(){ if(document.body.contains(cont) && !vocesES.length){ elegirVoz(); if(vocesES.length) pintar(); } },ms); });
    return cont;
  }
  function opcionesVoz(t,ops,actual,cb){ var g=el('div',{clase:'chips',attrs:{role:'radiogroup','aria-label':t}});
    ops.forEach(function(o){ var b=el('button',{clase:'chip'+(o.v===actual?' sel':''),texto:o.t,attrs:{role:'radio','aria-checked':String(o.v===actual)},on:{click:function(){ Array.prototype.forEach.call(g.children,function(x){x.classList.remove('sel');x.setAttribute('aria-checked','false');}); b.classList.add('sel'); b.setAttribute('aria-checked','true'); cb(o.v); }}}); g.appendChild(b); });
    return el('div',{clase:'ajuste col'},[el('div',{},[el('b',{texto:t})]),g]); }
