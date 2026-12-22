  /* =====================================================================
     PERSONAJES — tres compañeros con identidad propia (SVG en línea + CSS).
       · Lucía  (guía, niña)        → acompaña en todo, saluda al entrar.
       · Ollie  (búho, turquesa)    → vive en English World, habla inglés.
       · Cami   (camaleón, verde)   → vive en Crear, cambia de color (--cami).
     Estilo «Algodón» (juguete suave 3D): cada forma se pinta en 3 capas
       base de color  →  sombra interior (abajo-derecha)  →  luz (arriba-izquierda)
     con degradados COMPARTIDOS que viven en un único <svg> oculto (#pj-defs).
     Así los ids nunca se repiten aunque haya varios personajes en pantalla, y
     la capa de volumen funciona sobre cualquier color (Cami sigue a --cami).
     Partes animables por clase: .pj-todo, .pj-ojos (parpadeo), .pj-brazo-d
     (saludar/señalar), .pj-brazo-i, .pj-boca (hablar). Las poses se aplican con
     animarPersonaje(el,'saluda'|'rebota'|'celebra'|'senala'|'gira'|'piensa').
     Todo respeta prefers-reduced-motion (ver CSS).
     ===================================================================== */
  var TINTA='#2E2A5A';            /* índigo profundo (ojos, bocas) */
  var OL='rgba(46,42,90,.42)';    /* contorno suave, nunca negro */

  /* Forma plana v3: color base + segundo tono plano (−18 %) desplazado hacia abajo. Sin degradados ni contornos.
     fill puede ser 'url(#ilu-xxx)' (se traduce al color plano de ILU_PLANO) o un color. o = {borde:'#color', w}: trazo del mismo color (estrellas redondeadas). */
  var ILU_PLANO={'ilu-nube':'#F1EEFF','ilu-verde1':'#BDEBBE','ilu-verde2':'#8AD79C','ilu-madera':'#EFCB8A','ilu-mango':'#E8AE50','ilu-coral':'#F58A78','ilu-azul':'#7DB2F5','ilu-verde':'#55C47F','ilu-oro':'#FFCB4A','ilu-rosa':'#F28DB8','ilu-morado':'#A486F0','ilu-lila':'#8574EA','ilu-crema':'#FFF0DA','ilu-blanco':'#F7F4FF','ilu-agua':'#A8E4D8','ilu-metal':'#DAD6EA','ilu-menta':'#3FB3A4','ilu-sol':'#FFD35C','ilu-vidrio':'#DCEBFF'};
  function iluColor(f){ var m=/url\(#([a-z0-9-]+)\)/.exec(f); return m?(ILU_PLANO[m[1]]||'#F7F4FF'):f; }
  function iluOscuro(h){ if(h.charAt(0)!=='#'||h.length!==7) return h; var o='#'; for(var i=1;i<7;i+=2){ var v=Math.round(parseInt(h.substr(i,2),16)*0.82); o+=(v<16?'0':'')+v.toString(16); } return o; }
  function vol(tag,attrs,fill,o){
    o=o||{}; var c=iluColor(fill), d=iluOscuro(c);
    var tr=o.sombra===false?'':'<'+tag+' '+attrs+' fill="'+d+'"'+(o.borde&&o.borde!==true?' stroke="'+d+'" stroke-width="'+(o.w||2.2)+'" stroke-linejoin="round"':'')+' transform="translate(0 3)"/>';
    var bd=(o.borde&&o.borde!==true)?' stroke="'+c+'" stroke-width="'+(o.w||2.2)+'" stroke-linejoin="round"':'';
    return tr+'<'+tag+' '+attrs+' fill="'+c+'"'+bd+'/>';
  }
  /* Limpia lo que queda de una ilustración: urls de degradado → colores planos; las capas de luz/sombra translúcidas sobre toda la forma se quitan. */
  function iluPlano(s){
    return s.replace(/<[a-z]+ [^>]*fill="url\(#pjv-(?:sombra|luz)\)"[^>]*\/>/g,'')
      .replace(/fill="url\(#ilu-halo\)"/g,'fill="#FFE29A" fill-opacity=".45"')
      .replace(/fill="url\(#ilu-suelo\)"/g,'fill="#5E4FB0" fill-opacity=".12"')
      .replace(/url\(#(ilu-[a-z0-9]+)\)/g,function(m,id){ return ILU_PLANO[id]||'#F7F4FF'; });
  }
  function sombraSuelo(cx,cy,rx,ry){ return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="url(#ilu-suelo)"/>'; }

  function bocaSVG(mood,cx,cy,w){
    w=w||11;
    if(mood==='contenta'||mood==='animando')
      return '<g class="pj-boca"><path d="M'+(cx-w)+' '+cy+' Q'+cx+' '+(cy+w*1.55)+' '+(cx+w)+' '+cy+' Q'+cx+' '+(cy+w*0.25)+' '+(cx-w)+' '+cy+' Z" fill="#8C3A55" stroke="'+TINTA+'" stroke-width="2" stroke-linejoin="round"/>'+
        '<path d="M'+(cx-w*0.5)+' '+(cy+w*0.95)+' Q'+cx+' '+(cy+w*0.45)+' '+(cx+w*0.5)+' '+(cy+w*0.95)+' Q'+cx+' '+(cy+w*1.25)+' '+(cx-w*0.5)+' '+(cy+w*0.95)+' Z" fill="#FF8FA3"/>'+
        '<path d="M'+(cx-w*0.7)+' '+(cy+1.2)+' Q'+cx+' '+(cy+w*0.42)+' '+(cx+w*0.7)+' '+(cy+1.2)+'" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".95"/></g>';
    if(mood==='piensa') return '<path class="pj-boca" d="M'+(cx-w*0.6)+' '+(cy+3)+' Q'+cx+' '+(cy+1)+' '+(cx+w*0.6)+' '+(cy+4)+'" fill="none" stroke="'+TINTA+'" stroke-width="3.2" stroke-linecap="round"/>';
    if(mood==='sorpresa') return '<g class="pj-boca"><ellipse cx="'+cx+'" cy="'+(cy+3)+'" rx="5" ry="6" fill="#8C3A55" stroke="'+TINTA+'" stroke-width="2"/><ellipse cx="'+cx+'" cy="'+(cy+6)+'" rx="3" ry="2" fill="#FF8FA3"/></g>';
    return '<path class="pj-boca" d="M'+(cx-w)+' '+cy+' Q'+cx+' '+(cy+w*0.95)+' '+(cx+w)+' '+cy+'" fill="none" stroke="'+TINTA+'" stroke-width="3.2" stroke-linecap="round"/>';
  }
  /* Ojo brillante (dos reflejos, como los juguetes de vinilo). */
  function ojo(cx,cy,rx,ry){
    return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#2E2A5A"/>'+
      '<circle cx="'+(cx+rx*0.32)+'" cy="'+(cy-ry*0.38)+'" r="'+(rx*0.42)+'" fill="#fff"/>'+
      '<circle cx="'+(cx-rx*0.38)+'" cy="'+(cy+ry*0.42)+'" r="'+(rx*0.18)+'" fill="#fff" opacity=".8"/>';
  }
  /* Brazo como un tubo blando: contorno suave + color + brillo. */
  function brazo(cls,d,piel){
    return '<g class="'+cls+'"><path d="'+d+'" fill="none" stroke="'+OL+'" stroke-width="10.5" stroke-linecap="round"/>'+
      '<path d="'+d+'" fill="none" stroke="'+piel+'" stroke-width="7" stroke-linecap="round"/>'+
      '<path d="'+d+'" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".45" transform="translate(-1 -1)"/></g>';
  }

  /* ---------- GUÍAS (niña y niño) y compañeros ----------
     Muñecos vectoriales planos (src/js/19-munecos.js). 'lucia' = la guía del perfil activo: niña si es
     mujer, niño si es hombre (g:'f'/'m'). Poses/animaciones (rebota, celebra, gira, saluda, piensa…) y
     ánimos funcionan igual que siempre; partes animables: .pj-ojos, .pj-brazo-i/d, .pj-boca. */
  function generoGuiaActual(){ var p=null; try{ p=(perfilActual!=null)?perfilActivo():null; }catch(e){ registrarError('20-personajes:generoGuiaActual',e); } return generoDePj(p&&p.pj); }
  var PERSONAJES={
    lucia:{nombre:'Tu guía', guia:true, dibujar:function(mood){ return munecoGuia(generoGuiaActual(),mood); }},
    guiaf:{nombre:'Tu amiga', guia:true, dibujar:function(mood){ return munecoGuia('f',mood); }},
    guiam:{nombre:'Tu amigo', guia:true, dibujar:function(mood){ return munecoGuia('m',mood); }},
    ollie:{nombre:'Ollie', dibujar:function(mood){ return munecoOllie(mood); }},
    cami:{nombre:'Cami', dibujar:function(mood){ return munecoCami(mood); }}
  };
  /* personajeSVG(mood,size) se conserva para compatibilidad (Lucía). */
  function personajeSVG(mood,size,quien,vista){
    quien=PERSONAJES[quien]?quien:'lucia'; size=size||110;
    var etq=PERSONAJES[quien].nombre; if(quien==='lucia' && generoGuiaActual()==='m') etq='Tu amigo';
    var bu=vista==='busto', vb=bu?'8 0 104 96':'0 0 120 140', alto=bu?Math.round(size*96/104):Math.round(size*140/120);
    return '<svg class="personaje pj-'+quien+(PERSONAJES[quien].guia?' guia':'')+'" data-pj="'+quien+'" width="'+size+'" height="'+alto+'" viewBox="'+vb+'" role="img" aria-label="'+etq+'">'+
      '<g class="pj-todo">'+PERSONAJES[quien].dibujar(mood||'feliz')+'</g></svg>';
  }
  /* Nodo de personaje listo para insertar, con su "globo" de diálogo opcional. */
  function personaje(quien,mood,size,globo){
    var w=el('div',{clase:'pj-wrap',html:personajeSVG(mood,size,quien)});
    if(globo){ w.appendChild(el('div',{clase:'globo',texto:globo})); }
    var svg=w.querySelector('svg');
    svg.addEventListener('click',function(){ animarPersonaje(svg,'rebota'); sonidoTap(); });
    return w;
  }
  function animarPersonaje(svg,pose){
    if(!svg) return; var c='pose-'+pose;
    svg.classList.remove('pose-saluda','pose-rebota','pose-celebra','pose-senala','pose-gira','pose-piensa');
    void svg.getBoundingClientRect(); svg.classList.add(c);
    _setTimeout(function(){ svg.classList.remove(c); }, pose==='celebra'?1400:1100);
  }
  /* Cambia el ánimo (cara) de un personaje ya dibujado, p. ej. tras un acierto. */
  function animoPersonaje(svg,mood,pose){
    if(!svg) return; var q=svg.getAttribute('data-pj')||'lucia';
    svg.querySelector('.pj-todo').innerHTML=PERSONAJES[q].dibujar(mood);
    if(pose) animarPersonaje(svg,pose);
  }
  /* La boca se mueve mientras la voz habla (solo el personaje visible más reciente). */
  alHablar=function(on){ var s=document.querySelectorAll('#app .personaje'); var u=s[s.length-1]; if(u) u.classList.toggle('hablando',on); };


  /* ---------- ILUSTRACIONES DE LOS MUNDOS (escenas planas v3) ----------
     Sin contornos ni degradados: color sólido + un segundo tono plano (ver vol()). */
  var SL={borde:false};
  function estrellaPath(cx,cy,R,r,rot){
    var p=[]; rot=rot||0;
    for(var i=0;i<10;i++){ var a=(Math.PI/5)*i-Math.PI/2+rot, rr=i%2?r:R; p.push((cx+Math.cos(a)*rr).toFixed(1)+','+(cy+Math.sin(a)*rr).toFixed(1)); }
    return 'M'+p.join(' L')+' Z';
  }
  function nube(x,y,s){
    var d='M'+x+' '+(y+18*s)+' q-2 -'+(14*s)+' '+(14*s)+' -'+(14*s)+' q'+(4*s)+' -'+(12*s)+' '+(18*s)+' -'+(10*s)+' q'+(12*s)+' -'+(6*s)+' '+(20*s)+' '+(6*s)+' q'+(12*s)+' 0 '+(12*s)+' '+(12*s)+' q0 '+(6*s)+' -'+(8*s)+' '+(6*s)+' h-'+(56*s)+' q-'+(8*s)+' 0 -'+(8*s)+' -'+(6*s)+'z';
    return '<path d="'+d+'" fill="#5E4FB0" opacity=".10" transform="translate(0 5)"/>'+vol('path','d="'+d+'"','url(#ilu-nube)',SL);
  }
  var ILU={
    descubrir:'<svg viewBox="0 0 240 160" aria-hidden="true">'+
      '<circle cx="200" cy="36" r="30" fill="url(#ilu-halo)"/>'+vol('circle','cx="200" cy="36" r="19"','url(#ilu-sol)',{borde:false,sombra:false})+
      nube(18,30,1)+
      vol('path','d="M-4 118 Q60 78 122 110 T244 98 V164 H-4Z"','url(#ilu-verde1)',SL)+
      vol('path','d="M-4 140 Q82 110 160 134 T244 128 V164 H-4Z"','url(#ilu-verde2)',SL)+
      '<path d="M62 126 V100" stroke="#5DBB7A" stroke-width="3.5" stroke-linecap="round"/>'+vol('circle','cx="62" cy="94" r="9"','url(#ilu-rosa)',SL)+'<circle cx="62" cy="94" r="3.6" fill="#FFE07A"/>'+
      '<path d="M206 122 V106" stroke="#5DBB7A" stroke-width="3" stroke-linecap="round"/>'+vol('circle','cx="206" cy="101" r="7"','url(#ilu-blanco)',SL)+'<circle cx="206" cy="101" r="2.8" fill="#FFCB4A"/>'+
      sombraSuelo(150,128,40,6)+
      '<path d="M153 93 L178 120" stroke="#B57A2C" stroke-width="15" stroke-linecap="round" opacity=".35" transform="translate(1 3)"/>'+
      '<path d="M153 93 L178 120" stroke="url(#ilu-mango)" stroke-width="13" stroke-linecap="round"/>'+
      '<path d="M156 93 L174 113" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>'+
      '<circle cx="128" cy="68" r="31" fill="url(#ilu-vidrio)"/>'+
      vol('ellipse','cx="128" cy="72" rx="13" ry="12"','url(#ilu-coral)',SL)+
      '<path d="M128 61 V83" stroke="#2E2A5A" stroke-width="2" opacity=".55"/><circle cx="122" cy="70" r="2.6" fill="#2E2A5A"/><circle cx="134" cy="76" r="2.6" fill="#2E2A5A"/><circle cx="133" cy="66" r="2" fill="#2E2A5A"/>'+
      vol('circle','cx="128" cy="58" r="5.5"','#3B3570',SL)+
      '<circle cx="128" cy="68" r="34" fill="none" stroke="#4A3BA8" stroke-opacity=".25" stroke-width="10" transform="translate(1 3)"/>'+
      '<circle cx="128" cy="68" r="34" fill="none" stroke="url(#ilu-lila)" stroke-width="9"/>'+
      '<path d="M104 54 A28 28 0 0 1 124 37" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>'+
      '<path d="M110 76 A20 20 0 0 1 108 62" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>'+
      '</svg>',
    jugar:'<svg viewBox="0 0 240 160" aria-hidden="true">'+
      vol('rect','x="10" y="136" width="220" height="22" rx="11"','url(#ilu-madera)',SL)+
      sombraSuelo(76,138,58,6)+sombraSuelo(172,139,30,5)+
      '<path d="'+estrellaPath(196,40,22,10,0.15)+'" fill="#C98A12" opacity=".2" transform="translate(1 4)" stroke="#C98A12" stroke-width="5" stroke-linejoin="round" stroke-opacity=".2"/>'+
      vol('path','d="'+estrellaPath(196,40,22,10,0.15)+'"','url(#ilu-oro)',{borde:'#F4B63A',w:5})+
      '<ellipse cx="190" cy="32" rx="5" ry="3" fill="#fff" opacity=".8" transform="rotate(-30 190 32)"/>'+
      '<path d="M222 70 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="#B7A9FF"/>'+
      vol('rect','x="28" y="90" width="46" height="46" rx="10"','url(#ilu-azul)',SL)+
      vol('rect','x="78" y="90" width="46" height="46" rx="10"','url(#ilu-coral)',SL)+
      vol('rect','x="53" y="42" width="46" height="46" rx="10"','url(#ilu-verde)',SL)+
      '<g font-family="ui-rounded,SF Pro Rounded,Nunito,Arial Rounded MT Bold,sans-serif" font-weight="900" font-size="30" text-anchor="middle">'+
      '<text x="51" y="126" fill="#2E2A5A" opacity=".25" dy="2">A</text><text x="51" y="126" fill="#fff">A</text>'+
      '<text x="101" y="126" fill="#2E2A5A" opacity=".25" dy="2">B</text><text x="101" y="126" fill="#fff">B</text>'+
      '<text x="76" y="78" fill="#2E2A5A" opacity=".25" dy="2">C</text><text x="76" y="78" fill="#fff">C</text></g>'+
      '<circle cx="172" cy="108" r="28" fill="url(#ilu-blanco)"/>'+
      '<path d="M145 100 Q172 113 199 100 L200 108 Q172 121 144 108 Z" fill="#F27D6B"/>'+
      '<path d="M147 120 Q172 131 197 120 L194 127 Q172 137 150 127 Z" fill="#6FA8F2"/>'+
      '<circle cx="172" cy="108" r="28" fill="url(#pjv-sombra)"/><circle cx="172" cy="108" r="28" fill="url(#pjv-luz)"/>'+
      '</svg>',
    crear:'<svg viewBox="0 0 240 160" aria-hidden="true">'+
      sombraSuelo(112,146,80,9)+
      vol('path','d="M36 102 C26 62 78 40 130 50 C182 60 202 92 182 116 C166 134 142 118 132 130 C120 144 128 152 98 152 C66 152 44 132 36 102Z"','url(#ilu-crema)',SL)+
      '<ellipse cx="150" cy="113" rx="11" ry="9" fill="#E9DDF3"/><ellipse cx="150" cy="113" rx="11" ry="9" fill="url(#pjv-sombra)" transform="rotate(180 150 113)"/>'+
      vol('circle','cx="74" cy="84" r="13"','url(#ilu-azul)',SL)+vol('circle','cx="106" cy="70" r="13"','url(#ilu-oro)',SL)+vol('circle','cx="142" cy="76" r="13"','url(#ilu-verde)',SL)+
      vol('circle','cx="70" cy="120" r="13"','url(#ilu-rosa)',SL)+vol('circle','cx="104" cy="124" r="11"','url(#ilu-morado)',SL)+
      '<path d="M222 18 L178 80" stroke="#8A5A1C" stroke-width="12" stroke-linecap="round" opacity=".18" transform="translate(2 4)"/>'+
      '<path d="M222 18 L178 80" stroke="url(#ilu-mango)" stroke-width="11" stroke-linecap="round"/>'+
      '<path d="M219 20 L190 61" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>'+
      '<g transform="rotate(35 174 84)">'+vol('rect','x="165" y="77" width="18" height="14" rx="4"','url(#ilu-metal)',SL)+'</g>'+
      vol('path','d="M168 92 Q150 104 148 124 Q168 120 178 104 Z"','url(#ilu-coral)',SL)+
      vol('circle','cx="30" cy="34" r="8"','url(#ilu-oro)',SL)+vol('circle','cx="50" cy="20" r="5.5"','url(#ilu-azul)',SL)+
      '</svg>',
    coleccion:'<svg viewBox="0 0 120 100" aria-hidden="true">'+
      sombraSuelo(60,94,52,6)+
      vol('path','d="M4 20 Q4 16 8 16 L60 24 L112 16 Q116 16 116 20 L116 88 L60 96 L4 88 Z"','url(#ilu-lila)',SL)+
      vol('path','d="M9 18 L58 26 L58 90 L9 82Z"','url(#ilu-blanco)',{borde:false,luz:false})+
      vol('path','d="M111 18 L62 26 L62 90 L111 82Z"','url(#ilu-blanco)',{borde:false,luz:false})+
      vol('path','d="'+estrellaPath(32,46,13,6,0)+'"','url(#ilu-oro)',{borde:'#F4B63A',w:3})+
      vol('circle','cx="32" cy="72" r="8"','url(#ilu-azul)',SL)+
      vol('path','d="M86 66 C72 56 70 46 76 40 C80 36 86 38 86 44 C86 38 92 36 96 40 C102 46 100 56 86 66Z"','url(#ilu-coral)',SL)+
      '<rect x="74" y="72" width="22" height="8" rx="4" fill="none" stroke="#8574EA" stroke-width="2" stroke-dasharray="4 3"/>'+
      '</svg>'
  };
  ILU.ingles='<svg viewBox="0 0 240 160" aria-hidden="true">'+
    vol('path','d="M-4 128 Q70 100 130 122 T244 112 V164 H-4Z"','url(#ilu-agua)',SL)+
    '<path d="M24 26 h96 a14 14 0 0 1 14 14 v30 a14 14 0 0 1 -14 14 h-58 l-18 16 l2 -16 h-22 a14 14 0 0 1 -14 -14 v-30 a14 14 0 0 1 14 -14z" fill="#5E4FB0" opacity=".12" transform="translate(0 4)"/>'+
    vol('path','d="M24 22 h96 a14 14 0 0 1 14 14 v30 a14 14 0 0 1 -14 14 h-58 l-18 16 l2 -16 h-22 a14 14 0 0 1 -14 -14 v-30 a14 14 0 0 1 14 -14z"','url(#ilu-blanco)',SL)+
    '<text x="72" y="62" text-anchor="middle" font-family="ui-rounded,SF Pro Rounded,Nunito,Arial Rounded MT Bold,sans-serif" font-weight="900" font-size="30" fill="#1C7C70">Hello!</text>'+
    '<g transform="translate(150 40) scale(.62)">'+PERSONAJES.ollie.dibujar('contenta')+'</g>'+
    vol('circle','cx="34" cy="128" r="9"','url(#ilu-oro)',SL)+vol('circle','cx="58" cy="134" r="7"','url(#ilu-coral)',SL)+
    '</svg>';
  for(var _k in ILU){ if(Object.prototype.hasOwnProperty.call(ILU,_k)) ILU[_k]=iluPlano(ILU[_k]); }
