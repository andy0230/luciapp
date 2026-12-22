  /* =====================================================================
     NÚCLEO: temporizadores por pantalla, almacenamiento seguro, escape de
     HTML, voz (español/inglés) y efectos de sonido.
     Todos los archivos de src/js comparten este ámbito (ver tools/build.mjs).
     ===================================================================== */

  /* ---------- DIAGNÓSTICO ----------
     Los últimos 30 errores, solo en memoria: no se guardan ni se envían. Se ven en Papás → Datos.
     Uno que se repite seguido suma en vez de ocupar otra línea. */
  var MAX_ERRORES=30;
  function listaErrores(){ return registrarError.lista || (registrarError.lista=[]); }
  function registrarError(donde,e){
    var l=listaErrores(), msg=String((e && (e.name && e.message? e.name+': '+e.message : e.message)) || e || 'sin detalle').slice(0,200);
    var u=l[l.length-1];
    if(u && u.donde===donde && u.msg===msg){ u.veces++; u.hora=Date.now(); return; }
    l.push({donde:donde,msg:msg,veces:1,hora:Date.now()}); if(l.length>MAX_ERRORES) l.shift();
  }
  window.addEventListener('error',function(ev){ registrarError('sin capturar',ev.error||ev.message); });
  window.addEventListener('unhandledrejection',function(ev){ registrarError('promesa',ev.reason); });

  /* ---------- TEMPORIZADORES LIGADOS A LA PANTALLA ----------
     Cada cambio de pantalla incrementa pantallaId; los temporizadores de la pantalla
     anterior simplemente no se ejecutan (evita que una ronda vieja se dibuje encima
     del menú). Lo que debe sobrevivir al cambio (avisos, chispas) usa _setTimeout.
     Los intervalos se registran para cancelarse al cambiar de pantalla. */
  var pantallaId=0;
  var _setTimeout=window.setTimeout.bind(window);
  var _intervalosPantalla=[];
  function setTimeout(fn,ms){ var id=pantallaId; return _setTimeout(function(){ if(id===pantallaId) fn(); }, ms); }
  function intervaloPantalla(fn,ms){ var h=window.setInterval(fn,ms); _intervalosPantalla.push(h); return h; }
  function nuevaPantalla(){
    pantallaId++;
    Array.prototype.forEach.call(document.querySelectorAll('.de-pantalla'),function(n){ n.remove(); });   // ventanas propias de la pantalla que se deja
    document.body.classList.remove('lienzo-libre');   // Pintar oculta la barra; cualquier otra pantalla la muestra
    _intervalosPantalla.forEach(function(h){ window.clearInterval(h); }); _intervalosPantalla=[];
    if('speechSynthesis' in window){ try{ speechSynthesis.cancel(); }catch(e){ registrarError('00-nucleo:nuevaPantalla',e); } }
    detenerEscucha();
  }

  /* ---------- ESCAPE DE HTML (defensa XSS) ----------
     Cualquier texto que venga del almacenamiento o que escriba un adulto (nombres de
     perfil) se escapa antes de entrar en innerHTML o en un atributo. */
  function esc(s){ return String(s==null?'':s).replace(/[&<>"'`]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'}[c]; }); }
  /* Constructor de elementos: el(tag, {clase, texto, html, attrs, on}, hijos) */
  function el(tag,o,hijos){
    var n=document.createElement(tag); o=o||{};
    if(o.clase) n.className=o.clase;
    if(o.texto!=null) n.textContent=o.texto;
    if(o.html!=null) n.innerHTML=o.html;           // solo con HTML construido por la app
    if(o.attrs) Object.keys(o.attrs).forEach(function(k){ n.setAttribute(k,o.attrs[k]); });
    if(o.estilo) n.style.cssText=o.estilo;
    if(o.on) Object.keys(o.on).forEach(function(k){ n.addEventListener(k,o.on[k]); });
    if(tag==='button' && !n.hasAttribute('type')) n.type='button';
    (hijos||[]).forEach(function(h){ if(h) n.appendChild(typeof h==='string'?document.createTextNode(h):h); });
    return n;
  }

  /* ---------- ALMACENAMIENTO RESISTENTE ----------
     iOS puede fallar en silencio (vista previa de Archivos/Mail, modo privado):
     verificamos escribiendo y releyendo. Si falla, usamos memoria para que la sesión
     no se rompa y avisamos SOLO a los adultos. */
  var almacenamientoDisponible = true;
  var _memoriaAlmacen = {};
  function crearAlmacenMemoria(){
    return {
      getItem:function(k){ return Object.prototype.hasOwnProperty.call(_memoriaAlmacen,k) ? _memoriaAlmacen[k] : null; },
      setItem:function(k,v){ _memoriaAlmacen[k]=String(v); },
      removeItem:function(k){ delete _memoriaAlmacen[k]; },
      key:function(i){ return Object.keys(_memoriaAlmacen)[i]||null; },
      get length(){ return Object.keys(_memoriaAlmacen).length; }
    };
  }
  var localStorage=(function(){
    try{
      var k='__lucia_test__', v=String(Date.now());
      window.localStorage.setItem(k,v);
      var leido=window.localStorage.getItem(k);
      window.localStorage.removeItem(k);
      if(leido!==v) throw new Error('no persiste');
      return window.localStorage;
    }catch(e){ almacenamientoDisponible=false; return crearAlmacenMemoria(); }
  })();
  function marcarAlmacenamientoFallido(){
    if(!almacenamientoDisponible) return;
    almacenamientoDisponible=false;
    // Copiamos lo que haya para no perder la sesión en curso.
    try{ for(var i=0;i<window.localStorage.length;i++){ var k=window.localStorage.key(i); if(k&&k.indexOf('lucia_')===0) _memoriaAlmacen[k]=window.localStorage.getItem(k); } }catch(e){ registrarError('00-nucleo:marcarAlmacenamientoFallido',e); }
    localStorage=crearAlmacenMemoria();
  }
  /* Lectura JSON validada: si el dato está corrupto o tiene otra forma, se usa el
     valor por defecto (nunca rompe la app ni deja a la niña sin poder entrar). */
  function leerJSON(clave,defecto,validar){
    try{
      var v=localStorage.getItem(clave);
      if(typeof segObservar==='function') segObservar(clave,v);   // base para fusionar con otras pestañas (01-seguridad.js)
      if(v==null) return defecto;
      var o=JSON.parse(v);
      if(validar && !validar(o)) return defecto;
      return o;
    }catch(e){ return defecto; }
  }
  function escribir(clave,valor){
    var txt=typeof valor==='string'?valor:JSON.stringify(valor), orig=txt;
    // 01-seguridad.js: relee lo guardado y fusiona con otras pestañas; rechaza perfiles que ya no existen.
    if(typeof segAntesDeEscribir==='function'){ var fus=segAntesDeEscribir(clave,txt); if(fus===false) return false; txt=fus; }
    try{
      localStorage.setItem(clave,txt);
      if(localStorage.getItem(clave)!==txt){ marcarAlmacenamientoFallido(); localStorage.setItem(clave,txt); }
      if(typeof segDespuesDeEscribir==='function') segDespuesDeEscribir(clave,txt,orig);
      return true;
    }catch(e){
      // Cuota llena: no marcamos fallo general, quien llama decide (ej. galería recorta).
      if(e && (e.name==='QuotaExceededError' || e.code===22)) return false;
      marcarAlmacenamientoFallido(); try{ localStorage.setItem(clave,txt); }catch(e2){ registrarError('00-nucleo:escribir',e2); }
      return false;
    }
  }
  function esObjeto(o){ return o!==null && typeof o==='object' && !Array.isArray(o); }

  /* ---------- AJUSTES GLOBALES (los cambia un adulto en el panel) ---------- */
  var AJUSTES_DEF={sonido:true, efectos:true, velocidadVoz:0.9, vocesEnLinea:true, generoVoz:'mujer', vozV:2, vozNombre:'', vozNombreEN:'', mic:false, pin:null, modoInglesUI:'bilingue', idioma:'es'};
  var ajustes=(function(){
    var a=leerJSON('lucia_ajustes',{},esObjeto), r={};
    Object.keys(AJUSTES_DEF).forEach(function(k){ r[k]=(a[k]!==undefined && typeof a[k]===typeof AJUSTES_DEF[k] || (k==='pin' && (a[k]===null || typeof a[k]==='string'))) ? a[k] : AJUSTES_DEF[k]; });
    if(r.velocidadVoz<0.6||r.velocidadVoz>1.2) r.velocidadVoz=0.9;
    /* Migración de voz (una sola vez): quien tenía 'auto' pasa a voz de mujer y la velocidad
       «Normal» antigua (0,95) pasa a 0,9. Si luego un adulto elige otra cosa, se respeta. */
    if(a.vozV!==2){ if(r.generoVoz==='auto') r.generoVoz='mujer'; if(r.velocidadVoz===0.95) r.velocidadVoz=0.9; r.vozV=2; if(Object.keys(a).length){ try{ window.localStorage.setItem('lucia_ajustes',JSON.stringify(Object.assign({},a,{generoVoz:r.generoVoz,velocidadVoz:r.velocidadVoz,vozV:2}))); }catch(e){ registrarError('00-nucleo:esObjeto',e); } } }
    return r;
  })();
  function guardarAjustes(){ escribir('lucia_ajustes',ajustes); }

  /* ---------- VOZ (síntesis del propio dispositivo: privada y sin conexión) ----------
     Reglas de elección (no se pueden "oír" desde código: se basan en la calidad conocida
     de cada voz, el género y el idioma):
       1) Se descartan al final de la lista las voces de novedad/robóticas.
       2) Calidad: Premium/Natural/Neural (Edge, iOS Premium) > Mejorada/Enhanced (iOS) >
          Google (Chrome) > estándar.
       3) Español: región latina (es-MX/US/419/CO…) por encima de es-ES; Paulina y Dalia
          (latinas) con un pequeño extra. Inglés: siempre en-US si existe alguna (nunca en-GB/AU).
       4) Género: con "mujer" se excluyen las voces masculinas conocidas (con "hombre", al revés);
          si el dispositivo no tiene ninguna, se usa la mejor voz con el tono cambiado.
       5) Un adulto puede fijar una favorita por idioma (vozNombre / vozNombreEN): manda sobre todo. */
  var vozES=null, vozEN=null;
  var sonido=ajustes.sonido;
  var vocesES=[], vocesEN=[], tonoVoz=1, tonoVozEN=1;
  var RE_NOVEDAD=/(^|[^a-z])(compact|eloquence|espeak|robot|novelty|bad news|good news|bells|whisper|zarvox|trinoids|bahh|boing|bubbles|cellos|jester|organ|superstar|wobble|albert|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|sandy|flo|reed|eddy|hysterical|deranged|princess|agnes|bruce|vicki|victoria)([^a-z]|$)/i;
  var RE_HOMBRE=/(^|[^a-z])(jorge|juan|diego|carlos|pablo|ra[uú]l|[aá]lvaro|alonso|arnau|gonzalo|tom[aá]s|enrique|andr[eé]s|emilio|mateo|sergio|alberto|manuel|miguel|eduardo|francisco|jos[eé]|luis|daniel|alex|jaime|rafael|sa[uú]l|sebasti[aá]n|nicol[aá]s|fred|aaron|guy|evan|tom|thomas|oliver|gordon|lee|nathan|ryan|davis|eric|roger|brian|andrew|mark|george|james|liam|william|christopher|arthur|rishi|reed|eddy|rocko|grandpa|male|hombre|masculin[oa]?)([^a-z]|$)/i;
  var RE_MUJER=/(^|[^a-z])(m[oó]nica|paulina|dalia|elvira|sabina|helena|laura|luc[ií]a|paloma|salom[eé]|ximena|camila|elena|marisol|catalina|marta|isabel|isabela|valentina|angelica|ang[eé]lica|soledad|francisca|luciana|esperanza|carmela|abril|estrella|irene|margarita|lorena|karla|marcela|yolanda|fernanda|mar[ií]a|samantha|ava|allison|susan|zoe|aria|jenny|karen|serena|joelle|noelle|nicky|kate|fiona|moira|tessa|veena|michelle|emma|ana|sara|jane|nancy|amber|ashley|cora|elizabeth|libby|sonia|natasha|clara|mia|hazel|heather|linda|zira|catherine|sandy|shelley|flo|female|mujer|femenin[oa]?)([^a-z]|$)/i;
  function generoDe(v){ var n=(v&&v.name)||'';
    if(RE_MUJER.test(n) && !/(^|[^a-z])(male|hombre)([^a-z]|$)/i.test(n)) return 'mujer';
    if(RE_HOMBRE.test(n)) return 'hombre';
    if(/^google/i.test(n)) return 'mujer';   // «Google español» y «Google US English» son voces femeninas
    return ''; }
  function calidadVoz(v){ var n=((v&&v.name)||'')+' '+((v&&v.voiceURI)||'');
    if(/premium/i.test(n)) return 'Premium';
    if(/natural|neural|wavenet|studio|siri/i.test(n)) return 'Natural';
    if(/mejorad|enhanced/i.test(n)) return 'Mejorada';
    if(/google|online|-network/i.test(n)) return 'Natural';
    return 'Estándar'; }
  function puntosCalidad(v){ var n=((v&&v.name)||'')+' '+((v&&v.voiceURI)||'');
    if(/premium/i.test(n)) return 60;
    if(/natural|neural|wavenet|studio|siri/i.test(n)) return 60;
    if(/mejorad|enhanced/i.test(n)) return 48;
    if(/online|-network/i.test(n)) return 40;
    if(/google/i.test(n)) return 36;
    return 0; }
  function langVoz(v){ return String((v&&v.lang)||'').replace('_','-'); }
  function esVozEnLinea(v){ return !!v && v.localService===false; }
  function puntaje(v,idioma,g){ var n=v.name||'', l=langVoz(v), s=puntosCalidad(v);
    if(RE_NOVEDAD.test(n)) s-=100;
    if(idioma==='es'){
      if(/paulina|dalia/i.test(n)) s+=10; else if(/ximena|salom|sabina|paloma|marisol|m[oó]nica|elvira|helena|camila|catalina|elena|soledad|ang[eé]lica/i.test(n)) s+=5;
      if(/^es-(ES)$/i.test(l)) s+=4; else if(/^es-/i.test(l)) s+=12; else s+=6;
    } else {
      if(/ava|allison|samantha|joelle|nicky|aria|jenny|zoe|susan/i.test(n)) s+=8;
      if(/^en-US$/i.test(l)) s+=20;
    }
    if(g==='mujer'||g==='hombre'){ var gv=generoDe(v); if(gv===g) s+=40; else if(gv) s-=200; }
    return s; }
  function elegirVoz(){ if(!('speechSynthesis' in window))return; var vs=[];
    try{ vs=Array.prototype.slice.call(speechSynthesis.getVoices()||[]); }catch(e){ vs=[]; }
    if(!ajustes.vocesEnLinea){ var loc=vs.filter(function(v){return v.localService!==false;}); if(loc.length) vs=loc; }
    var g=ajustes.generoVoz||'mujer'; tonoVoz=1; tonoVozEN=1;
    function ordenar(re,idioma){ return vs.filter(function(v){return re.test(String(v.lang).replace('_','-'));}).map(function(v){ return {v:v,p:puntaje(v,idioma,g)}; })
      .sort(function(a,b){ return b.p-a.p || String(a.v.name).localeCompare(String(b.v.name)); }).map(function(x){return x.v;}); }
    vocesES=ordenar(/^es/i,'es'); vocesEN=ordenar(/^en/i,'en');
    function sinOpuesto(lista){ if(g!=='mujer'&&g!=='hombre') return lista; var op=g==='mujer'?'hombre':'mujer'; return lista.filter(function(v){return generoDe(v)!==op;}); }
    function porNombre(lista,n){ return (n && lista.filter(function(v){return v.name===n;})[0]) || null; }
    vozES=porNombre(vocesES,ajustes.vozNombre) || sinOpuesto(vocesES)[0] || null;
    if(!vozES){ vozES=vocesES[0]||null; if(g!=='auto' && vozES) tonoVoz=g==='hombre'?0.8:1.15; }
    var us=vocesEN.filter(function(v){return /^en-US$/i.test(langVoz(v)) && puntaje(v,'en',g)>=0;});
    var candEN=us.length?us:vocesEN;
    vozEN=porNombre(vocesEN,ajustes.vozNombreEN) || sinOpuesto(candEN)[0] || null;
    if(!vozEN){ vozEN=candEN[0]||null; if(g!=='auto' && vozEN) tonoVozEN=g==='hombre'?0.8:1.15; }
  }
  if('speechSynthesis' in window){
    elegirVoz(); try{ speechSynthesis.addEventListener('voiceschanged',elegirVoz); }catch(e){ speechSynthesis.onvoiceschanged=elegirVoz; }
    /* Safari/iOS: getVoices() puede devolver [] al cargar y 'voiceschanged' no siempre se
       dispara. Se reintenta unas veces al inicio y en el primer toque (y, además, de forma
       perezosa dentro de hablar() si todavía no hay voz). */
    [250,800,1800,3500,7000].forEach(function(ms){ _setTimeout(function(){ if(!vocesES.length) elegirVoz(); },ms); });
    document.addEventListener('pointerdown',function(){ if(!vocesES.length) elegirVoz(); },{once:true,capture:true});
  }
  var alHablar=null; // gancho: el personaje "habla" mientras suena la voz
  var _genVoz=0;     // sube con cada habla que corta a la anterior: lo viejo no continúa
  var _ultTxt='', _ultT=0;   // último texto hablado y cuándo (evita el doble toque que se pisa)
  function tonoDe(voz,en){ var t=en?tonoVozEN:tonoVoz; if(t!==1) return t;
    return Math.min(2,Math.max(0.5,(voz && generoDe(voz)==='hombre')?1:(en?1.06:1.1))); }   // algo más agudo y cálido (voz de cuento para niños)

  /* ---------- PRONUNCIACIÓN Y PROSODIA (solo lo que va al motor; nunca lo que se muestra) ----------
     Los motores de iOS en español acentúan bien una palabra si está bien escrita (con su tilde) y
     dentro de una frase corta. PRONUNCIACION es una lista [expresión, lo que se le pasa al motor]
     para lo que suelen leer mal: nombres de personajes, nombres de niños escritos sin tilde,
     anglicismos y onomatopeyas. Solo se aplica a texto en ESPAÑOL (con voz inglesa no se toca).
     Para añadir una palabra: [/\bpalabra\b/gi, 'cómo se escribe para que suene bien']. */
  var PRONUNCIACION=[
    /* Personajes (inglés dentro de una frase en español) */
    [/\bOllie\b/g,'Oli'],                                   // «Ollie» se leería «o-llí-e»
    /* Nombres frecuentes que los padres escriben sin tilde: sin ella el motor los lee agudos o llanos al azar */
    [/\bLucia\b/g,'Lucía'], [/\bMaria\b/g,'María'], [/\bSofia\b/g,'Sofía'], [/\bTomas\b/g,'Tomás'],
    [/\bAndres\b/g,'Andrés'], [/\bJose\b/g,'José'], [/\bInes\b/g,'Inés'], [/\bNicolas\b/g,'Nicolás'],
    [/\bSebastian\b/g,'Sebastián'], [/\bJulian\b/g,'Julián'], [/\bAdrian\b/g,'Adrián'], [/\bJoaquin\b/g,'Joaquín'],
    [/\bMartin\b/g,'Martín'], [/\bRamon\b/g,'Ramón'], [/\bAngel\b/g,'Ángel'], [/\bVeronica\b/g,'Verónica'],
    [/\bMonica\b/g,'Mónica'],
    /* Anglicismos y palabras raras para un motor en español */
    [/\b([Ss])tickers\b/g,function(m,c){ return (c==='S'?'E':'e')+'stíkers'; }],
    [/\b([Ss])ticker\b/g,function(m,c){ return (c==='S'?'E':'e')+'stíker'; }],
    [/\bbeige\b/gi,'beis'], [/\bpizza\b/gi,'pitsa'], [/\bs[aá]ndwich\b/gi,'sánguich'], [/\bh[aá]mster\b/gi,'jámster'],
    [/\biPad\b/g,'áipad'], [/\bPIN\b/g,'pin'], [/\bOK\b/g,'vale'], [/\bWi-?Fi\b/gi,'guifi'],
    /* Onomatopeyas: escritas «grrr» o «vrr» se deletrean letra a letra; así se pronuncian */
    [/\bgr{2,}\b/gi,'gruuur'], [/\bb?z{3,}\b/gi,'zzzumm'], [/\bvr{2,}\b/gi,'brrrum'], [/\boink\b/gi,'oinc'],
    [/\bsh+\b/gi,'chist'], [/\bm{2,}\b/gi,'a ver']
  ];
  var RE_PICTO=/[\u{1F000}-\u{1FAFF}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu;
  var RE_ENLACE=/^(y|e|o|u|pero|que|con|para|porque|cuando|donde|mientras|sin|hasta|por|en)$/i;
  /* Frases cortas: una oración de más de ~10 palabras sin comas lleva una coma antes de la
     conjunción/preposición más cercana al centro, para que el motor haga una pausa natural. */
  function trocearFrases(t){
    return t.replace(/[^.!?…]+[.!?…]*/g,function(s){
      var w=s.trim().split(/\s+/); if(w.length<=10 || /[,;:]/.test(s)) return s;
      var mid=w.length/2, best=-1, d=99;
      for(var i=3;i<w.length-2;i++){ if(RE_ENLACE.test(w[i]) && !/[,;:.!?]$/.test(w[i-1]) && Math.abs(i-mid)<d){ best=i; d=Math.abs(i-mid); } }
      if(best<0) return s;
      w[best-1]+=','; return (/^\s/.test(s)?' ':'')+w.join(' ');
    });
  }
  /* Texto → lo que realmente se envía al motor. */
  function prepararHabla(t,en,op){
    var x=String(t).replace(RE_PICTO,' ').replace(/[«»"“”]/g,' ').replace(/\s[—–-]\s/g,', ').replace(/\s+/g,' ').trim();
    if(!x) return '';
    if(!en){
      PRONUNCIACION.forEach(function(r){ x=x.replace(r[0],r[1]); });
      x=trocearFrases(x);
    }
    var sola=x.replace(/[.!?…¡¿,;:]+/g,' ').trim();
    if(!en && sola && !/\s/.test(sola) && !/[¡¿!?]/.test(x)){
      /* palabra suelta («perro», «papá»): con mayúscula y punto el motor la dice como frase completa;
         en Descubrir (op.palabra) se repite con una pausa, la segunda vez ya con contexto */
      var w=sola.charAt(0).toUpperCase()+sola.slice(1);
      return op.palabra ? w+'. '+w+'.' : w+'.';
    }
    if(!/[.!?…]$/.test(x)){
      /* una frase que EMPIEZA con ¿ o ¡ y no se cerró conserva su entonación; si no, se cierra con punto */
      var ult=x.slice(Math.max(x.lastIndexOf('. '),x.lastIndexOf('! '),x.lastIndexOf('? '))+1).trim();
      x+= /^¿/.test(ult)?'?' : /^¡/.test(ult)?'!' : '.';
    }
    return x;
  }
  /* idioma de la expresión cuando no hay voz elegida (con voz, u.lang = voz.lang: es-MX, es-ES, es-US…) */
  function langPorDefecto(en){ return en?'en-US':'es-MX'; }
  /* opciones: encolar, lento, fin, tipo ('palabra'|'frase', solo inglés), voz (probar otra voz), palabra (Descubrir: palabra suelta) */
  function hablar(t,idioma,opciones){ opciones=opciones||{};
    if(!t) return;
    anunciar(t);
    if(!sonido || !('speechSynthesis' in window)){ if(opciones.fin) _setTimeout(opciones.fin,300); return; }
    try{ var en=idioma==='en', synth=speechSynthesis;
      if(!opciones.voz && !(en?vozEN:vozES)) elegirVoz();                     // reintento perezoso (iOS)
      var txt=prepararHabla(t,en,opciones);
      if(!txt){ if(opciones.fin) _setTimeout(opciones.fin,50); return; }
      var ahora=Date.now(), ocupado=false; try{ ocupado=!!(synth.speaking||synth.pending); }catch(e){ registrarError('00-nucleo:hablar',e); }
      if(!opciones.encolar){
        if(ocupado && !opciones.fin && txt===_ultTxt && ahora-_ultT<450) return; // doble toque: no se pisa a sí misma
        _genVoz++; synth.cancel();
      }
      var gen=_genVoz; _ultTxt=txt; _ultT=ahora;
      var u=new SpeechSynthesisUtterance(txt);
      var voz = opciones.voz || (en ? vozEN : vozES);
      u.lang = voz&&voz.lang ? langVoz(voz) : langPorDefecto(en); if(voz)u.voice=voz;   // lang siempre coherente con la voz
      var tipo=opciones.tipo || (en && txt.replace(/[.!?…]+$/,'').split(/\s+/).length<=2 ? 'palabra' : 'frase');
      var r=ajustes.velocidadVoz*(en?(tipo==='palabra'?0.85:0.95):0.94)*(opciones.lento?0.8:1);   // español un poco más pausado para una niña de 3 años
      u.rate=Math.min(1.5,Math.max(0.5,r)); u.pitch=opciones.voz?Math.min(2,Math.max(0.5,generoDe(voz)==='hombre'?1:(en?1.06:1.1))):tonoDe(voz,en); u.volume=1;
      if(alHablar) alHablar(true);
      var fin=function(){ if(gen!==_genVoz) return; if(alHablar) alHablar(false); if(opciones.fin) opciones.fin(); };
      u.onend=fin; u.onerror=function(ev){ if(ev && (ev.error==='interrupted'||ev.error==='canceled')) return; fin(); };
      /* iOS/Safari: un speak() justo después de cancel() a veces se pierde; si había algo sonando se espera un instante */
      if(!opciones.encolar && ocupado){ _setTimeout(function(){ if(gen!==_genVoz) return; try{ synth.speak(u); }catch(e){ registrarError('00-nucleo:hablar',e); } },70); }
      else synth.speak(u); }catch(e){ registrarError('00-nucleo:hablar',e); } }
  /* Habla texto o una lista de pasos [{t,idioma,op}] (para mezclar inglés y español sin que la voz española lea inglés). */
  function decirPasos(x,op){ if(Array.isArray(x)) secuenciaVoz(x); else hablar(x,'es',op); }
  function hablarEN(t,op){ hablar(t,'en',op); }
  /* Varias frases seguidas con pausas ({t,idioma,op,antes:ms}); se corta si algo más habla
     o si cambia la pantalla. */
  function secuenciaVoz(pasos,fin){ var i=0, pid=pantallaId, gen=null;
    function sig(){ if(pid!==pantallaId || (gen!==null && gen!==_genVoz)) return;
      if(i>=pasos.length){ if(fin) fin(); return; }
      var p=pasos[i++], op={}; Object.keys(p.op||{}).forEach(function(k){ op[k]=p.op[k]; });
      function ir(){ if(pid!==pantallaId || (gen!==null && gen!==_genVoz)) return;
        if(gen!==null) op.encolar=true; op.fin=sig; hablar(p.t,p.idioma||'es',op); if(gen===null) gen=_genVoz; }
      if(p.antes) _setTimeout(ir,p.antes); else ir(); }
    sig(); }
  /* Región "aria-live" para lectores de pantalla (adultos con lector). */
  function anunciar(t){ var v=document.getElementById('vivo'); if(v){ v.textContent=''; v.textContent=String(t); } }

  /* Modo bilingüe en Descubrir (muestra/dice la palabra en inglés). Clave original conservada. */
  var modoBilingue=false;
  function cargarBilingue(){ modoBilingue = localStorage.getItem('lucia_bilingue')==='1'; }
  function guardarBilingue(){ escribir('lucia_bilingue', modoBilingue?'1':'0'); }
  function bilingueTag(en){ return (modoBilingue && en) ? '<div class="name-en" lang="en">'+esc(en)+'</div>' : ''; }
  function decirEN(en){ if(modoBilingue && en){ setTimeout(function(){ hablar(en,'en'); },900); } }

  /* ---------- SONIDOS (Web Audio, independientes de la voz) ---------- */
  var audioCtx=null;
  function ctxAudio(){ if(!audioCtx){ try{ audioCtx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ registrarError('00-nucleo:ctxAudio',e); } } return audioCtx; }
  document.addEventListener('pointerdown', function(){ var c=ctxAudio(); if(c && c.state==='suspended'){ try{c.resume();}catch(e){ registrarError('00-nucleo:ctxAudio',e); } } }, {once:true});
  function beep(freq,dur,tipo,vol){ if(!sonido || !ajustes.efectos)return; var c=ctxAudio(); if(!c)return;
    try{ var o=c.createOscillator(), g=c.createGain(); o.type=tipo||'sine'; o.frequency.value=freq;
      var t=c.currentTime; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.14,t+0.012); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+dur+0.03); }catch(e){ registrarError('00-nucleo:beep',e); } }
  function tono(f1,f2,dur,tipo,vol){ if(!sonido || !ajustes.efectos)return; var c=ctxAudio(); if(!c)return;
    try{ var o=c.createOscillator(), g=c.createGain(); o.type=tipo||'sine';
      var t=c.currentTime; o.frequency.setValueAtTime(f1,t); o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+dur);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||0.16,t+0.01); g.gain.exponentialRampToValueAtTime(0.001,t+dur+0.02);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t+dur+0.05); }catch(e){ registrarError('00-nucleo:tono',e); } }
  function sonidoBien(){ beep(660,0.11); _setTimeout(function(){beep(880,0.15);},100); }
  // "Casi": dos notas suaves que bajan (sin zumbidos ni alarmas)
  function sonidoMal(){ beep(392,0.13,'triangle',0.08); _setTimeout(function(){beep(330,0.18,'triangle',0.07);},120); }
  function sonidoGane(){ [660,780,880,1040].forEach(function(f,i){ _setTimeout(function(){beep(f,0.18);},i*110); }); }
  function sonidoTap(){ tono(700,900,0.05,'sine',0.07); }
  function sonidoFlip(){ tono(500,750,0.07,'sine',0.09); }
  function sonidoPop(){ tono(520,1300,0.09,'sine',0.14); }
  /* Notas musicales (para el juego de música/ritmo) */
  var NOTAS={do:261.63,re:293.66,mi:329.63,fa:349.23,sol:392.0,la:440.0,si:493.88,do2:523.25};
  function nota(f,dur){ if(!sonido)return; var c=ctxAudio(); if(!c)return;
    try{ var t=c.currentTime, g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.2,t+0.015); g.gain.exponentialRampToValueAtTime(0.001,t+(dur||0.6)); g.connect(c.destination);
      [1,2].forEach(function(m,i){ var o=c.createOscillator(); o.type=i?'sine':'triangle'; o.frequency.value=f*m; var gg=c.createGain(); gg.gain.value=i?0.25:1; o.connect(gg); gg.connect(g); o.start(t); o.stop(t+(dur||0.6)+0.05); });
    }catch(e){ registrarError('00-nucleo:nota',e); } }

  /* ---------- RECONOCIMIENTO DE VOZ (opcional, apagado por defecto) ----------
     Solo si un adulto lo activa en el panel. No se graba ni se guarda audio: el
     navegador transcribe y descartamos todo menos "¿se parece a la palabra?".
     Aviso: en Safari/Chrome el reconocimiento puede procesarse en servidores de
     Apple/Google; por eso es opcional y se explica en el panel de papás. */
  var _reconocedor=null;
  function micDisponible(){ return !!(window.SpeechRecognition||window.webkitSpeechRecognition); }
  function detenerEscucha(){ if(_reconocedor){ try{ _reconocedor.onresult=_reconocedor.onerror=_reconocedor.onend=null; _reconocedor.abort(); }catch(e){ registrarError('00-nucleo:detenerEscucha',e); } _reconocedor=null; } }
  function escuchar(lang,cb){ // cb({ok:bool, texto:string|null, error?:string})
    detenerEscucha();
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!ajustes.mic || !SR){ cb({ok:false,texto:null,error:'no-disponible'}); return; }
    try{
      var r=new SR(); _reconocedor=r; r.lang=lang||'en-US'; r.interimResults=false; r.maxAlternatives=4; r.continuous=false;
      var hecho=false; function fin(x){ if(hecho)return; hecho=true; _reconocedor=null; cb(x); }
      r.onresult=function(ev){ var alts=[]; try{ for(var i=0;i<ev.results[0].length;i++) alts.push(String(ev.results[0][i].transcript||'').toLowerCase()); }catch(e){ registrarError('00-nucleo:fin',e); } fin({ok:true,texto:alts.join(' | ')}); };
      r.onerror=function(ev){ fin({ok:false,texto:null,error:ev&&ev.error||'error'}); };
      r.onend=function(){ fin({ok:false,texto:null,error:'sin-voz'}); };
      r.start();
      _setTimeout(function(){ if(_reconocedor===r){ try{ r.stop(); }catch(e){ registrarError('00-nucleo:fin',e); } } },6000);
    }catch(e){ cb({ok:false,texto:null,error:'error'}); }
  }

  /* Sonidos sintetizados de instrumentos (sin archivos de audio). */
  function sonidoInstrumento(tipo){ if(!sonido)return; var c=ctxAudio(); if(!c)return;
    try{
      var t=c.currentTime, g=c.createGain(); g.connect(c.destination);
      function osc(type,f,ini,dur,vol,glide){ var o=c.createOscillator(), gg=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t+ini); if(glide) o.frequency.exponentialRampToValueAtTime(glide,t+ini+dur);
        gg.gain.setValueAtTime(0.0001,t+ini); gg.gain.exponentialRampToValueAtTime(vol,t+ini+0.012); gg.gain.exponentialRampToValueAtTime(0.0001,t+ini+dur);
        o.connect(gg); gg.connect(g); o.start(t+ini); o.stop(t+ini+dur+0.05); return o; }
      function ruido(ini,dur,vol,frec){ var n=Math.floor(c.sampleRate*dur), b=c.createBuffer(1,n,c.sampleRate), d=b.getChannelData(0); for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
        var s=c.createBufferSource(); s.buffer=b; var f=c.createBiquadFilter(); f.type='bandpass'; f.frequency.value=frec||1000; var gg=c.createGain(); gg.gain.value=vol; s.connect(f); f.connect(gg); gg.connect(g); s.start(t+ini); }
      g.gain.value=1;
      if(tipo==='tambor'){ [0,0.28,0.42].forEach(function(x){ osc('sine',140,x,0.25,0.5,45); ruido(x,0.08,0.25,180); }); }
      else if(tipo==='piano'){ [261.6,329.6,392].forEach(function(f,i){ osc('triangle',f,i*0.18,0.7,0.22); osc('sine',f*2,i*0.18,0.4,0.05); }); }
      else if(tipo==='guitarra'){ [196,246.9,293.7,392].forEach(function(f,i){ osc('sawtooth',f,i*0.06,0.9,0.07); }); }
      else if(tipo==='trompeta'){ [392,392,523.3].forEach(function(f,i){ osc('square',f,i*0.22,0.2,0.06); osc('sawtooth',f,i*0.22,0.2,0.05); }); }
      else if(tipo==='violin'){ var o=osc('sawtooth',440,0,1.1,0.08); var lfo=c.createOscillator(), lg=c.createGain(); lfo.frequency.value=6; lg.gain.value=6; lfo.connect(lg); lg.connect(o.frequency); lfo.start(t); lfo.stop(t+1.1); }
      else if(tipo==='saxofon'){ [311,349,392].forEach(function(f,i){ osc('sawtooth',f,i*0.25,0.28,0.06); osc('square',f/2,i*0.25,0.28,0.03); }); }
      else if(tipo==='acordeon'){ [261.6,329.6].forEach(function(f){ osc('square',f,0,0.9,0.05); osc('square',f*1.005,0,0.9,0.05); }); }
      else if(tipo==='campana'){ [880,1320,1760].forEach(function(f,i){ osc('sine',f,0,1.4-i*0.3,0.12/(i+1)); }); }
    }catch(e){ registrarError('00-nucleo:ruido',e); } }
