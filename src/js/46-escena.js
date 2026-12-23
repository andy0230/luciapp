  /* =====================================================================
     ESCENA DE INICIO, «SIGUE AQUÍ» Y PÁGINAS GRANDES
     Cuatro lugares dibujados (bosque, parque, taller, casa del búho) y un cofre;
     lo último que jugó cada quien; y listas de máximo 6 opciones por página.
     ===================================================================== */
  function svgLugar(dentro){ return '<svg viewBox="0 0 240 180" aria-hidden="true">'+dentro+'</svg>'; }
  function arbolE(x,y,r,color){ return '<rect x="'+(x-5)+'" y="'+y+'" width="10" height="'+(r+14)+'" rx="4" fill="#9C6B43"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/><circle cx="'+(x-r*0.3)+'" cy="'+(y-r*0.35)+'" r="'+(r*0.35)+'" fill="#fff" opacity=".22"/>'; }
  var SUELO_E='<ellipse cx="120" cy="158" rx="114" ry="20" fill="#8FD39B"/>';
  var LUGARES={
    descubrir:svgLugar(SUELO_E+arbolE(48,72,36,'#4FB46A')+arbolE(186,66,40,'#3FA35C')+arbolE(112,56,30,'#6CC57E')+
      '<path d="M146 122l28 28" stroke="#B57A2C" stroke-width="13" stroke-linecap="round"/><circle cx="126" cy="102" r="30" fill="#DFF3FF" stroke="#6E5BD8" stroke-width="9"/>'+
      '<ellipse cx="126" cy="105" rx="11" ry="10" fill="#FF6B7D"/><circle cx="126" cy="92" r="5" fill="#2E2A4A"/><path d="M126 96v19" stroke="#2E2A4A" stroke-width="2"/><circle cx="121" cy="104" r="2.2" fill="#2E2A4A"/><circle cx="131" cy="108" r="2.2" fill="#2E2A4A"/>'),
    jugar:svgLugar(SUELO_E+
      '<path d="M26 152L46 44M66 152L46 44M150 152L130 44M110 152L130 44" stroke="#6E5BD8" stroke-width="7" stroke-linecap="round"/><path d="M46 46h84" stroke="#6E5BD8" stroke-width="8" stroke-linecap="round"/>'+
      '<path d="M70 48v62M104 48v62" stroke="#2E2A4A" stroke-width="3"/><rect x="62" y="108" width="50" height="12" rx="6" fill="#FFB02E"/>'+
      '<path d="M162 150V72h24v78M162 90h24M162 108h24M162 126h24" stroke="#3E8DF3" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M186 76c22 8 20 56 44 74" stroke="#FF6B7D" stroke-width="17" fill="none" stroke-linecap="round"/>'+
      '<circle cx="132" cy="142" r="19" fill="#fff"/><path d="M113 142a19 19 0 0 1 38 0z" fill="#FF6B7D"/><circle cx="132" cy="142" r="6" fill="#FFCB4A"/>'),
    crear:svgLugar(SUELO_E+
      '<rect x="24" y="72" width="104" height="80" rx="8" fill="#FFF3DC"/><path d="M14 78L76 30l62 48z" fill="#E4566B"/><rect x="60" y="108" width="32" height="44" rx="14" fill="#9C6B43"/><circle cx="84" cy="132" r="3" fill="#FFCB4A"/><rect x="34" y="90" width="20" height="20" rx="5" fill="#9ED8F5"/><rect x="98" y="90" width="20" height="20" rx="5" fill="#9ED8F5"/>'+
      '<path d="M152 160l22-96M212 160l-22-96M182 60v80" stroke="#9C6B43" stroke-width="7" stroke-linecap="round"/><rect x="148" y="68" width="68" height="58" rx="6" fill="#fff" stroke="#B9B2D8" stroke-width="3"/>'+
      '<circle cx="167" cy="88" r="10" fill="#FFCB4A"/><circle cx="194" cy="90" r="9" fill="#3E8DF3"/><path d="M158 114q22-18 48-2" stroke="#4FB46A" stroke-width="8" fill="none" stroke-linecap="round"/>'),
    ingles:svgLugar(SUELO_E+
      '<path d="M96 160c6-30 4-60-2-84h56c-6 24-8 54-2 84z" fill="#9C6B43"/><circle cx="72" cy="66" r="42" fill="#3FA35C"/><circle cx="172" cy="68" r="44" fill="#4FB46A"/><circle cx="122" cy="44" r="42" fill="#6CC57E"/>'+
      '<rect x="106" y="118" width="32" height="42" rx="16" fill="#5E3A1F"/><circle cx="132" cy="140" r="3" fill="#FFCB4A"/><circle cx="122" cy="84" r="25" fill="#5E3A1F"/>'+
      '<path d="M104 72l6-12 9 10h6l9-10 6 12v14a18 18 0 0 1-36 0z" fill="#2FA7A0"/><circle cx="114" cy="80" r="8" fill="#fff"/><circle cx="130" cy="80" r="8" fill="#fff"/><circle cx="115" cy="81" r="3.6" fill="#2E2A4A"/><circle cx="129" cy="81" r="3.6" fill="#2E2A4A"/><path d="M118 88h8l-4 7z" fill="#FFB02E"/>'+
      '<path d="M166 92h58a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-40l-16 12 4-13a8 8 0 0 1-14-7v-20a8 8 0 0 1 8-8z" fill="#fff"/><text x="194" y="117" text-anchor="middle" font-size="19" font-weight="800" fill="#1F7C77" font-family="system-ui,sans-serif">Hello!</text>'),
    cofre:'<svg viewBox="0 0 96 72" aria-hidden="true"><path d="M10 34V26C10 10 26 6 48 6s38 4 38 20v8z" fill="#B57A2C"/><rect x="10" y="32" width="76" height="34" rx="6" fill="#9C6B43"/><path d="M10 34h76" stroke="#FFCB4A" stroke-width="6"/><path d="M26 9v57M70 9v57" stroke="#FFCB4A" stroke-width="6"/><rect x="39" y="28" width="18" height="20" rx="5" fill="#FFCB4A"/><circle cx="48" cy="36" r="3.4" fill="#5E3A1F"/><path d="M48 37v6" stroke="#5E3A1F" stroke-width="3"/></svg>'
  };

  /* ---------- lo último que jugó ---------- */
  function recordarUltimo(clave){ if(perfilActual!=null && clave) escribir(clavePerfil(perfilActual,'ultimo'),clave); }
  function actividadDe(clave){
    var p=String(clave||'').split(':'), id=p[1];
    if(p[0]==='juego'){ var j=juegosVisibles().filter(function(x){ return x.id===id; })[0]; return j?{t:j.t,ico:j.ico,go:j.go}:null; }
    if(p[0]==='tema'){ var c=categorias.filter(function(x){ return x.id===id; })[0]; return c?{t:c.txt,ico:c.ico,go:function(){ categoria(c.id); }}:null; }
    if(p[0]==='crear'){ return CREAR_ACTIVIDADES.filter(function(x){ return x.id===id; })[0]||null; }
    if(p[0]==='en'){ var s=SECCIONES_EN.filter(function(x){ return x.k===id; })[0]; return s?{t:s.es,ico:s.ico,go:s.go}:null; }
    return null;
  }
  function ultimaActividad(){ var v=null; try{ v=localStorage.getItem(clavePerfil(perfilActual,'ultimo')); }catch(e){ registrarError('46-escena:ultimaActividad',e); } return v?actividadDe(v):null; }

  /* ---------- páginas grandes: máximo 6 opciones a la vista ---------- */
  var PAGINA_DE={};
  function paginar(caja,clave,porPagina){
    var hijos=Array.prototype.slice.call(caja.children); porPagina=porPagina||6;
    if(hijos.length<=porPagina) return null;
    var total=Math.ceil(hijos.length/porPagina), actual=Math.min(PAGINA_DE[clave]||0,total-1);
    var nav=el('nav',{clase:'paginas',attrs:{'aria-label':'Páginas'}});
    function flecha(d,etiqueta,path){ return el('button',{clase:'pag-flecha',attrs:{'aria-label':etiqueta},html:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',on:{click:function(){ sonidoTap(); ver(actual+d); }}}); }
    var antes=flecha(-1,'Anterior','M20 7l-9 9 9 9'), despues=flecha(1,'Siguiente','M12 7l9 9-9 9'), puntos=[];
    nav.appendChild(antes);
    for(var i=0;i<total;i++) (function(i){ var b=el('button',{clase:'pag-punto',attrs:{'aria-label':'Página '+(i+1),'data-pagina':String(i)},on:{click:function(){ sonidoTap(); ver(i); }}},[el('i')]); puntos.push(b); nav.appendChild(b); })(i);
    nav.appendChild(despues);
    function ver(n){
      actual=Math.max(0,Math.min(total-1,n)); PAGINA_DE[clave]=actual;
      hijos.forEach(function(h,k){ h.hidden=Math.floor(k/porPagina)!==actual; });
      puntos.forEach(function(p,k){ p.setAttribute('aria-current',k===actual?'page':'false'); });
      antes.disabled=actual===0; despues.disabled=actual===total-1;
    }
    ver(actual);
    caja.parentNode.insertBefore(nav,caja.nextSibling);
    return nav;
  }
