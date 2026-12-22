  /* =====================================================================
     RESUMEN SEMANAL PARA PAPÁ (pestaña «Semana» + tarjeta en la configuración inicial)
     Se calcula por perfil leyendo directamente su almacenamiento (clavePerfil), así funciona
     aunque no haya un perfil «activo». Semana = hoy y los 6 días anteriores; se compara con los 7
     días previos. Las sesiones guardadas son las últimas 60 por perfil.
     Palabras clave de estado (sin porcentajes): «Va muy bien», «Está aprendiendo»,
     «Conviene practicar», «Recién empieza».
     ===================================================================== */
  var MESES_ES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var RE_FECHA=/^\d{4}-\d\d-\d\d$/;
  /* Ideas concretas SIN pantalla, por categoría de práctica (claves de `stats`). */
  var SIN_PANTALLA={
    color:'Colores: busquen en casa cosas de un color («¡Encuentra algo rojo!») y luego otro color.',
    fruta:'Frutas: en la comida o el mercado, nombren cada fruta, huélanla y díganle de qué color es.',
    animal:'Animales: imiten juntos el sonido y el movimiento de un animal y que adivine cuál es.',
    trans:'Transporte: en la calle o por la ventana, señalen carros, buses o bicis y digan cómo suenan.',
    comida:'Comida: que te ayude a nombrar lo que hay en el plato y a elegir entre dos alimentos.',
    cuerpo:'Cuerpo: en el baño o al vestirse, nombren cada parte («¿dónde está tu codo?»).',
    vocal:'Vocales: canten las cinco vocales y busquen la «A» o la «O» en un cuento o un letrero.',
    numero:'Números: cuenten escalones, cucharas o bocados en voz alta, hasta 5.',
    num20:'Números grandes: cuenten juntos hasta 10 o 20 al caminar o al guardar los juguetes.',
    forma:'Formas: busquen círculos, cuadrados y triángulos en casa (plato, ventana, pañuelo).',
    emo:'Emociones: ante un cuento o una foto, pregúntale «¿cómo se siente?» y pónganle cara a cada emoción.',
    contar:'Contar: que reparta 1, 2 o 3 cosas reales (galletas, medias) y diga cuántas hay.',
    memoria:'Memoria: escondan 3 objetos bajo un pañuelo, quiten uno y que adivine cuál falta.',
    sonidos:'Sonidos: cierren los ojos y adivinen sonidos de la casa (agua, puerta, cuchara).',
    patrones:'Patrones: con cubos o botones armen «rojo, azul, rojo, azul…» y que diga qué sigue.',
    historia:'Historia: cuenten el día en orden («primero… después… al final») con tres dibujos o fotos.',
    clasifica:'Clasificar: que separe los juguetes de la ropa, o las medias grandes de las pequeñas.',
    igualdif:'Igual o diferente: pongan dos objetos casi iguales y busquen juntos en qué se diferencian.',
    instrucciones:'Instrucciones: dale dos pasos seguidos («trae el vaso y ponlo en la mesa») y celébrenlo.',
    emosit:'Emociones en situaciones: al ver un conflicto en el parque, conversen cómo se sintió cada niño.',
    trazado:'Trazado: dibujen líneas y círculos con el dedo en harina, arena o espuma.',
    rompecabezas:'Rompecabezas: armen uno de pocas piezas en el piso, empezando por los bordes.',
    encaja:'Encajar: usen tapas y recipientes de cocina para encontrar cuál encaja en cuál.',
    burbujas:'Burbujas: hagan burbujas de jabón y que las cuente o las toque con un dedo.',
    musica:'Música: marquen el ritmo con cucharas y una olla, rápido y despacio.',
    ingles:'Inglés: nombren en inglés 3 objetos de la rutina (cup, shoes, door) cada vez que los usen.',
    descubrir:'Descubrir: jueguen a «¿dónde está?» con objetos de la casa: «¿dónde está la cuchara?».'
  };
  var SIN_PANTALLA_JUEGO={ memoria:'memoria', contar:'contar', sonidos:'sonidos', patrones:'patrones', historia:'historia', clasifica:'clasifica', igualdif:'igualdif', instrucciones:'instrucciones', situaciones:'emosit', rompecabezas:'rompecabezas', encaja:'encaja', burbujas:'burbujas', musica:'musica' };
  var SIN_PANTALLA_RELLENO=[
    'Contar cosas reales hasta 5 (cucharas, zapatos, escalones) mientras las usan.',
    'Antes de dormir, nombrar cómo se siente un personaje del cuento y por qué.',
    'Un paseo corto para nombrar colores y animales que encuentren en el camino.',
    'Cantar una canción con gestos (los deditos, la cabeza, las manos) para practicar partes del cuerpo.'
  ];

  function semFechaDia(i){ var h=new Date(); return fechaLocal(new Date(h.getFullYear(),h.getMonth(),h.getDate()-i)); }
  function semRango(){
    var a=semFechaDia(6).split('-'), b=semFechaDia(0).split('-'), ma=+a[1]-1, mb=+b[1]-1;
    return ma===mb? 'del '+(+a[2])+' al '+(+b[2])+' de '+MESES_ES[mb] : 'del '+(+a[2])+' de '+MESES_ES[ma]+' al '+(+b[2])+' de '+MESES_ES[mb];
  }
  function semPlural(n,uno,otros){ return n+' '+(n===1?uno:otros); }
  function semMinTexto(m){ return m+(m===1?' minuto':' minutos'); }

  /* Compara esta semana con la anterior, en palabras. */
  function semComparar(act,ant,unidad,unidades){
    var u=function(n){ return n+' '+(n===1?unidad:unidades); };
    if(!act && !ant) return 'No hubo juego registrado en estas dos semanas.';
    if(!ant) return 'La semana anterior no hubo juego registrado; esta semana jugó '+u(act)+'.';
    if(!act) return 'Esta semana no hubo juego registrado (la anterior fueron '+u(ant)+').';
    var d=act-ant, rel=Math.abs(d)/ant;
    if(rel<0.15) return 'Casi igual que la semana anterior ('+u(ant)+' entonces, '+u(act)+' ahora).';
    return (d>0?'Más':'Menos')+' que la semana anterior: '+u(Math.abs(d))+(d>0?' más':' menos')+' ('+u(ant)+' entonces, '+u(act)+' ahora).';
  }
  function semEstadoJuego(p){
    if(p.ult && p.ult.r>0){ var f=p.ult.e/p.ult.r; return f<=0.25?'Va muy bien' : f<=0.6?'Está aprendiendo' : 'Conviene practicar'; }
    return Object.keys(p.hechos).length? 'Está aprendiendo' : 'Recién empieza';
  }
  function semEstadoTema(n,t){ var f=t?n/t:0; return f>=0.7?'Va muy bien' : f>=0.3?'Está aprendiendo' : 'Recién empieza'; }

  /* → objeto con todo lo de la semana de un perfil (id '0'|'1'|'2'). Función pura: no cambia el estado. */
  function resumenSemana(id){
    var rd=function(b,def,val){ return leerJSON(clavePerfil(id,b),def,val); };
    var dias=[], enSemana={}, enAnt={}, i;
    for(i=6;i>=0;i--){ var f=semFechaDia(i); dias.push({f:f,m:0}); enSemana[f]=dias.length-1; }
    for(i=13;i>=7;i--) enAnt[semFechaDia(i)]=true;
    var ses=rd('sesiones',[],Array.isArray).filter(function(s){ return esObjeto(s) && typeof s.fecha==='string' && typeof s.duracion==='number'; });
    var sSem=[], sAnt=[], minAnt=0, conteo={}, diasJugados={};
    ses.forEach(function(s){
      if(enSemana[s.fecha]!==undefined){ sSem.push(s); dias[enSemana[s.fecha]].m+=s.duracion; diasJugados[s.fecha]=true;
        (Array.isArray(s.actividades)?s.actividades:[]).forEach(function(a){ if(typeof a!=='string') return; var v=(esObjeto(s.conteo)&&+s.conteo[a])||1; conteo[a]=(conteo[a]||0)+v; }); }
      else if(enAnt[s.fecha]){ sAnt.push(s); minAnt+=s.duracion; }
    });
    var minSem=dias.reduce(function(a,d){ return a+d.m; },0);
    /* juegos del marco (JUEGOS_DEF): los que aparecen en las sesiones de la semana */
    var porTitulo={}; Object.keys(JUEGOS_DEF).forEach(function(k){ porTitulo[JUEGOS_DEF[k].titulo]=k; });
    var prog=rd('juegos',{},esObjeto), juegos=[];
    Object.keys(conteo).forEach(function(nom){
      var gid=porTitulo[nom]; if(!gid) return; var d=JUEGOS_DEF[gid], p=esObjeto(prog[gid])?prog[gid]:{}, h={};
      if(esObjeto(p.hechos)) Object.keys(p.hechos).forEach(function(k){ k=+k; if(k>=1&&k<=d.niveles) h[k]=true; });
      var ult=esObjeto(p.ult)?{n:+p.ult.n||0,e:+p.ult.e||0,r:+p.ult.r||0}:null;
      var o={id:gid,titulo:d.titulo,ico:d.ico||'🎲',veces:conteo[nom],max:Math.max(1,Math.min(d.niveles,parseInt(p.max,10)||1)),hechos:h,niveles:d.niveles,ult:ult};
      o.nHechos=Object.keys(h).length; o.estado=semEstadoJuego(o); juegos.push(o); });
    juegos.sort(function(a,b){ return b.veces-a.veces; });
    /* Descubrir: temas visitados esta semana */
    var expl=rd('explorado',{},esObjeto), temas=[], vistos={};
    Object.keys(conteo).forEach(function(nom){
      var m=/^(?:Descubrir: |¿Dónde está\? )(.+)$/.exec(nom); if(!m) return;
      categorias.forEach(function(c){ if(c.txt!==m[1] || vistos[c.id]) return; vistos[c.id]=true;
        var n=esObjeto(expl[c.id])?Object.keys(expl[c.id]).length:0, t=TOTALES[c.id]||1;
        temas.push({id:c.id,ico:c.ico,nombre:c.txt,n:Math.min(n,t),total:t,veces:conteo[nom],estado:semEstadoTema(n,t)}); }); });
    temas.sort(function(a,b){ return b.veces-a.veces; });
    /* inglés */
    var ing=rd('ingles',{},esObjeto), pal=esObjeto(ing.palabras)?ing.palabras:{}, nuevas=[], reforzar=[], reconoce=0, vistas=0;
    ENGLISH_TODAS.forEach(function(p){ var w=pal[p.id]; if(!esObjeto(w)) return; vistas++;
      var c=Math.max(0,Math.min(4,+w.c||0)), a=+w.a||0, f=+w.f||0;
      if(c>=3) reconoce++;
      if(typeof w.p==='string' && enSemana[w.p]!==undefined) nuevas.push({en:p.en,es:p.es,e:p.e});
      if(f>a || (a+f>0 && c<2)) reforzar.push({en:p.en,es:p.es,e:p.e}); });
    /* stickers con fecha dentro de la semana */
    var sf=rd('stickersFechas',{},esObjeto), stickers=[];
    Object.keys(sf).forEach(function(k){ if(STICKERS[k] && typeof sf[k]==='string' && enSemana[sf[k]]!==undefined) stickers.push({id:k,f:sf[k],emoji:STICKERS[k].emoji,nombre:STICKERS[k].nombre}); });
    stickers.sort(function(a,b){ return a.f<b.f?-1:a.f>b.f?1:0; });
    /* favoritas de la semana */
    var favoritas=Object.keys(conteo).sort(function(a,b){ return conteo[b]-conteo[a]; }).slice(0,3).map(function(k){ return {nombre:k,veces:conteo[k]}; });
    /* lo que costó: categorías de práctica con pocos aciertos (acumulado) */
    var st=rd('stats',{},esObjeto), debiles=Object.keys(st).filter(function(k){ var s=st[k]; return esObjeto(s) && typeof s.ok==='number' && typeof s.mal==='number' && s.ok+s.mal>=5 && s.ok/(s.ok+s.mal)<0.6; })
      .sort(function(a,b){ return st[a].ok/(st[a].ok+st[a].mal)-st[b].ok/(st[b].ok+st[b].mal); });
    var r={id:id,rango:semRango(),dias:dias,minutos:minSem,minutosAnt:minAnt,sesiones:sSem.length,sesionesAnt:sAnt.length,diasJugados:Object.keys(diasJugados).length,
      juegos:juegos,temas:temas,ingles:{nuevas:nuevas,reforzar:reforzar.slice(0,6),reconoce:reconoce,vistas:vistas},stickers:stickers,favoritas:favoritas,debiles:debiles};
    r.sugerencias=sugerenciasSemana(r);
    return r;
  }

  /* 2–4 ideas concretas sin pantalla, según lo que costó. */
  function sugerenciasSemana(r){
    var out=[];
    function poner(t){ if(t && out.indexOf(t)<0 && out.length<4) out.push(t); }
    r.debiles.slice(0,2).forEach(function(k){ poner(SIN_PANTALLA[k] || 'Jueguen a «'+(CATLABEL[k]||k)+'» con objetos de la casa: nómbrenlos juntos.'); });
    r.juegos.filter(function(j){ return j.estado==='Conviene practicar'; }).slice(0,1).forEach(function(j){ var k=SIN_PANTALLA_JUEGO[j.id]; if(k) poner(SIN_PANTALLA[k]); });
    if(r.ingles.reforzar.length) poner('Inglés en el día a día: usen estas palabras al verlas en casa: '+r.ingles.reforzar.slice(0,3).map(function(x){ return x.en+' ('+x.es+')'; }).join(', ')+'.');
    for(var i=0;i<SIN_PANTALLA_RELLENO.length && out.length<2;i++) poner(SIN_PANTALLA_RELLENO[i]);
    return out;
  }

  /* Texto plano para pegar en un mensaje. */
  function textoResumenSemana(r,nombre){
    var L=[];
    L.push('Resumen de la semana de '+nombre+' ('+r.rango+')'); L.push('');
    L.push('TIEMPO'); L.push('- '+semMinTexto(r.minutos)+' en '+semPlural(r.sesiones,'sesión','sesiones')+', en '+semPlural(r.diasJugados,'día','días')+'.');
    L.push('- '+semComparar(r.minutos,r.minutosAnt,'minuto','minutos'));
    L.push('- Sesiones: '+semComparar(r.sesiones,r.sesionesAnt,'sesión','sesiones'));
    L.push(''); L.push('JUEGOS');
    if(r.juegos.length) r.juegos.forEach(function(j){ L.push('- '+j.titulo+': nivel '+j.max+' de '+j.niveles+', '+semPlural(j.nHechos,'superado','superados')+'. '+j.estado+'.'); }); else L.push('- Esta semana no jugó juegos con niveles.');
    L.push(''); L.push('DESCUBRIR');
    if(r.temas.length) r.temas.forEach(function(t){ L.push('- '+t.nombre+': '+t.n+' de '+t.total+' explorados. '+t.estado+'.'); }); else L.push('- Esta semana no exploró temas.');
    L.push(''); L.push('INGLÉS');
    L.push('- Palabras nuevas: '+(r.ingles.nuevas.length? r.ingles.nuevas.map(function(x){ return x.en+' ('+x.es+')'; }).join(', ') : 'ninguna registrada')+'.');
    L.push('- Por reforzar: '+(r.ingles.reforzar.length? r.ingles.reforzar.map(function(x){ return x.en+' ('+x.es+')'; }).join(', ') : 'ninguna')+'.');
    L.push(''); L.push('STICKERS');
    L.push('- '+(r.stickers.length? r.stickers.map(function(s){ return s.emoji+' '+s.nombre; }).join('; ') : 'Ninguno nuevo esta semana.'));
    L.push(''); L.push('LO QUE MÁS DISFRUTÓ');
    if(r.favoritas.length) r.favoritas.forEach(function(f){ L.push('- '+f.nombre); }); else L.push('- Aún no hay suficiente juego registrado.');
    L.push(''); L.push('PARA PRACTICAR JUNTOS, SIN PANTALLA');
    r.sugerencias.forEach(function(s,i){ L.push((i+1)+'. '+s); });
    return L.join('\n');
  }
  /* Copia al portapapeles; si no hay navigator.clipboard (o falla) usa execCommand; si tampoco,
     muestra el texto seleccionado para copiarlo a mano. cb(modo): 'clipboard' | 'execCommand' | 'manual' */
  function copiarTexto(texto,cb){
    function manual(){
      var ov=el('div',{clase:'overlay',attrs:{role:'dialog','aria-modal':'true','aria-label':'Copiar resumen'}});
      var card=el('div',{clase:'overlay-card adulto'});
      var ta=el('textarea',{clase:'sem-copia',attrs:{readonly:'readonly','aria-label':'Resumen para copiar',rows:'12'}}); ta.value=texto;
      card.appendChild(el('p',{clase:'conf-msg',texto:'No se pudo copiar automáticamente. Selecciona el texto y cópialo.'}));
      card.appendChild(ta);
      card.appendChild(el('div',{clase:'overlay-btns'},[el('button',{clase:'btn-adulto primario',texto:'Cerrar',on:{click:function(){ ov.remove(); }}})]));
      ov.appendChild(card); document.body.appendChild(ov); ta.focus(); ta.select(); cb('manual');
    }
    function viejo(){
      var ta=el('textarea',{attrs:{readonly:'readonly','aria-hidden':'true',tabindex:'-1'}}); ta.value=texto;
      ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0;'; document.body.appendChild(ta);
      var ok=false; try{ ta.focus(); ta.select(); ta.setSelectionRange(0,texto.length); ok=document.execCommand('copy'); }catch(e){ registrarError('95-resumen-semanal:viejo',e); }
      ta.remove(); if(ok) cb('execCommand'); else manual();
    }
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(texto).then(function(){ cb('clipboard'); },viejo); return; }
    }catch(e){ registrarError('95-resumen-semanal:viejo',e); }
    viejo();
  }

  /* ---------- pestaña «Semana» ---------- */
  function semInsignia(txt){
    var clase={'Va muy bien':'ok','Está aprendiendo':'med','Conviene practicar':'prac','Recién empieza':'ini'}[txt]||'ini';
    return el('span',{clase:'sem-estado e-'+clase,texto:txt});
  }
  function semFila(ico,titulo,detalle,estado){
    return el('li',{clase:'sem-fila'},[el('span',{clase:'sem-ico',attrs:{'aria-hidden':'true'},texto:ico}),
      el('div',{clase:'sem-info'},[el('b',{texto:titulo}),detalle?el('span',{texto:detalle}):null]), estado?semInsignia(estado):null]);
  }
  function secSemana(c){
    var nombre=nombrePerfil(), r=resumenSemana(String(perfilActual));
    var sem=el('div',{clase:'sem'});
    var cab=el('div',{clase:'repfila sem-cab'});
    cab.appendChild(el('h2',{texto:'Semana de '+nombre}));
    cab.appendChild(el('p',{clase:'nota',texto:r.rango.charAt(0).toUpperCase()+r.rango.slice(1)+' · lo que aprendió y qué practicar juntos.'}));
    var estadoCopia=el('span',{clase:'sem-copiado',attrs:{role:'status','aria-live':'polite'}});
    cab.appendChild(el('div',{clase:'sem-cab-btns'},[
      el('button',{clase:'btn-adulto primario',texto:'Copiar resumen',attrs:{id:'semCopiar'},on:{click:function(){
        copiarTexto(textoResumenSemana(r,nombre),function(modo){ estadoCopia.textContent=modo==='manual'?'Copia manual: selecciona el texto.':'Resumen copiado.'; if(modo!=='manual') aviso('Resumen copiado'); }); }}}),
      estadoCopia ]));
    sem.appendChild(cab);
    /* tiempo */
    var datos=el('div',{clase:'datos'},[dato(semMinTexto(r.minutos),'esta semana'),dato(r.sesiones,r.sesiones===1?'sesión':'sesiones'),dato(r.diasJugados,r.diasJugados===1?'día jugado':'días jugados')]);
    sem.appendChild(tarjeta('Tiempo de juego',[datos,graficoDias(r.dias),
      el('p',{clase:'sem-compara',texto:'Tiempo: '+semComparar(r.minutos,r.minutosAnt,'minuto','minutos')}),
      el('p',{clase:'sem-compara',texto:'Sesiones: '+semComparar(r.sesiones,r.sesionesAnt,'sesión','sesiones')})]));
    /* juegos */
    sem.appendChild(tarjeta('Juegos de la semana',[ r.juegos.length? el('ul',{clase:'sem-lista'},r.juegos.map(function(j){
      return semFila(j.ico,j.titulo,'Nivel '+j.max+' de '+j.niveles+' · '+semPlural(j.nHechos,'nivel superado','niveles superados')+' · jugó '+semPlural(j.veces,'vez','veces'),j.estado); }))
      : el('p',{clase:'repvacio',texto:'Esta semana no jugó juegos con niveles.'}) ]));
    /* descubrir */
    sem.appendChild(tarjeta('Descubrir: temas explorados',[ r.temas.length? el('ul',{clase:'sem-lista'},r.temas.map(function(t){
      return semFila(t.ico,t.nombre,t.n+' de '+t.total+' explorados en total',t.estado); }))
      : el('p',{clase:'repvacio',texto:'Esta semana no exploró temas de Descubrir.'}) ]));
    /* inglés */
    function pals(a,vacio){ return a.length? el('p',{clase:'sem-palabras',texto:a.map(function(x){ return x.e+' '+x.en+' ('+x.es+')'; }).join(' · ')}) : el('p',{clase:'repvacio',texto:vacio}); }
    sem.appendChild(tarjeta('Inglés',[
      el('p',{clase:'sem-sub',texto:'Palabras nuevas esta semana ('+r.ingles.nuevas.length+')'}), pals(r.ingles.nuevas,'Ninguna palabra nueva registrada esta semana.'),
      el('p',{clase:'sem-sub',texto:'Para reforzar'}), pals(r.ingles.reforzar,'Nada por reforzar por ahora.'),
      el('p',{clase:'nota',texto:'Ya reconoce '+semPlural(r.ingles.reconoce,'palabra','palabras')+' de '+semPlural(r.ingles.vistas,'conocida','conocidas')+'.'}) ]));
    /* stickers */
    sem.appendChild(tarjeta('Stickers de la semana',[ r.stickers.length? el('p',{clase:'sem-palabras',texto:r.stickers.map(function(s){ return s.emoji+' '+s.nombre; }).join(' · ')}) : el('p',{clase:'repvacio',texto:'Ningún sticker nuevo esta semana.'}) ]));
    /* favoritas */
    sem.appendChild(tarjeta('Lo que más disfrutó',[ r.favoritas.length? el('ol',{clase:'lista'},r.favoritas.map(function(f){ return el('li',{texto:f.nombre+' ('+semPlural(f.veces,'vez','veces')+')'}); })) : el('p',{clase:'repvacio',texto:'Aún no hay suficiente juego registrado.'}) ]));
    /* sin pantalla */
    sem.appendChild(tarjeta('Para practicar juntos, sin pantalla',[ el('ul',{clase:'lista sem-sug'},r.sugerencias.map(function(s){ return el('li',{texto:s}); })),
      el('p',{clase:'nota',texto:'Las ideas salen de lo que más le ha costado hasta ahora; no son una calificación.'}) ]));
    c.appendChild(sem);
  }

  /* ---------- tarjeta en la configuración inicial (con el estado del respaldo) ---------- */
  function tarjetaSemanaInicio(perfiles){
    var sec=el('section',{clase:'repfila ip-sec sem-ini',attrs:{'aria-label':'Resumen de la semana',id:'semInicio'}});
    var h=el('div',{clase:'ip-sec-cab'}); h.appendChild(el('span',{clase:'ip-num',attrs:{'aria-hidden':'true'},texto:'★'}));
    var t=el('div'); t.appendChild(el('h2',{texto:'Resumen de la semana'})); t.appendChild(el('p',{texto:'Últimos 7 días, '+semRango()+'.'})); h.appendChild(t); sec.appendChild(h);
    perfiles.forEach(function(p){
      var r=resumenSemana(p.id), juegos=r.juegos.length+r.temas.length;
      var fila=el('div',{clase:'sem-ini-perfil'});
      fila.appendChild(el('div',{clase:'sem-ini-nom'},[avatarPerfil(p,'ip-av'),el('b',{texto:p.nombre})]));
      fila.appendChild(el('div',{clase:'sem-ini-cifras'},[
        el('div',{clase:'sem-cifra'},[el('b',{texto:String(r.minutos)}),el('span',{texto:'minutos'})]),
        el('div',{clase:'sem-cifra'},[el('b',{texto:String(r.sesiones)}),el('span',{texto:r.sesiones===1?'sesión':'sesiones'})]),
        el('div',{clase:'sem-cifra'},[el('b',{texto:String(juegos)}),el('span',{texto:juegos===1?'juego o tema':'juegos y temas'})]) ]));
      fila.appendChild(el('p',{clase:'ip-nota',texto:semComparar(r.minutos,r.minutosAnt,'minuto','minutos')}));
      fila.appendChild(el('button',{clase:'btn-adulto sem-ver',texto:perfiles.length>1?'Ver semana completa de '+p.nombre:'Ver semana completa',attrs:{'data-perfil':p.id},on:{click:function(){ aplicarTiempoJuego(tiempoInicioGuardado()); cambiarPerfilAdulto(p.id); reportePapa('semana'); }}}));
      sec.appendChild(fila);
    });
    sec.appendChild(el('div',{clase:'sem-ini-resp'},[el('b',{texto:'Respaldo automático'}),lineaRespaldoInicio()]));
    return sec;
  }
