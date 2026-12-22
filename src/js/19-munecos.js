  /* =====================================================================
     MUÑECOS en estilo plano «Duo» v3, más expresivo (vectores planos, sin contornos negros, sin degradados).
     Cada color base lleva UN segundo tono plano (color oscurecido ~18 %) desplazado hacia abajo
     como sombra, más pequeños brillos blancos. Lienzo 120×140; se pintan dentro de personajeSVG().
       munecoGuia(g,mood)   → g 'f' (niña: dos moñitos, vestido coral) | 'm' (niño: pelo corto, camiseta verde)
       munecoOllie(mood) · munecoCami(mood)  (Cami toma el color de --cami)
     Moods: feliz · contenta · animando (brazos arriba, boca abierta) · piensa · sorpresa · aplaude (manos juntas) · rie (risa con dientes, ojos en arco) · guina (guiño con lengüita).
       Todos llevan cejas; los ojos llevan dos brillos. Un mood desconocido se dibuja como «feliz».
     Partes animables (las manipula el CSS de 30-rediseno.css / 50-algodon.css):
       .pj-ojos (parpadeo) · .pj-brazo-i / .pj-brazo-d (saludar, celebrar, señalar; pivote = hombro, fijado en línea
       con transform-box:view-box) · .pj-boca (hablar).
     ===================================================================== */
  var MU_INK='#2B2350', MU_BOCA='#7A2E3E';
  function muDk(h,p){ p=p==null?0.18:p; if(h.length===4) h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
    var o='#'; for(var i=1;i<7;i+=2){ var v=Math.round(parseInt(h.substr(i,2),16)*(1-p)); o+=(v<16?'0':'')+v.toString(16); } return o; }
  /* forma en dos tonos: sombra plana desplazada hacia abajo + color base (acepta var(--x) para Cami) */
  function muT(tag,a,c,dy){
    dy=dy==null?4:dy; var tr=' transform="translate(0 '+dy+')"', s;
    if(c.charAt(0)==='#') s='<'+tag+' '+a+' fill="'+muDk(c)+'"'+tr+'/>';
    else s='<'+tag+' '+a+' fill="'+c+'"'+tr+'/><'+tag+' '+a+' fill="#000" opacity=".18"'+tr+'/>';
    return s+'<'+tag+' '+a+' fill="'+c+'"/>';
  }
  function muTubo(d,c,w,dy){
    dy=dy==null?3:dy; var b=' fill="none" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"', tr=' transform="translate(0 '+dy+')"';
    var s=c.charAt(0)==='#'?'<path d="'+d+'" stroke="'+muDk(c)+'"'+b+tr+'/>':'<path d="'+d+'" stroke="'+c+'"'+b+tr+'/><path d="'+d+'" stroke="#000" opacity=".18"'+b+tr+'/>';
    return s+'<path d="'+d+'" stroke="'+c+'"'+b+'/>';
  }
  function muSombra(cx,cy,rx){ return '<ellipse class="guia-sombra" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="4" fill="#5E4FB0" opacity=".14"/>'; }
  function muOjo(x,y,rx,ry,dx,dy){
    dx=dx||0; dy=dy||0;
    return '<ellipse cx="'+(x+dx)+'" cy="'+(y+dy)+'" rx="'+rx+'" ry="'+ry+'" fill="'+MU_INK+'"/><circle cx="'+(x+dx+rx*0.34)+'" cy="'+(y+dy-ry*0.36)+'" r="'+(rx*0.42)+'" fill="#fff"/><circle cx="'+(x+dx-rx*0.38)+'" cy="'+(y+dy+ry*0.42)+'" r="'+(rx*0.2)+'" fill="#fff"/>';
  }
  /* Boca de la guía/animal: según el ánimo. cx,cy = comisura central; w = medio ancho. */
  function muBoca(mood,cx,cy,w){
    if(mood==='rie')
      return '<g class="pj-boca"><path d="M'+(cx-w)+' '+cy+'H'+(cx+w)+'Q'+(cx+w*0.7)+' '+(cy+w*1.4)+' '+cx+' '+(cy+w*1.4)+'Q'+(cx-w*0.7)+' '+(cy+w*1.4)+' '+(cx-w)+' '+cy+'Z" fill="'+MU_BOCA+'"/><path d="M'+(cx-w+1.5)+' '+cy+'H'+(cx+w-1.5)+'V'+(cy+3)+'H'+(cx-w+1.5)+'Z" fill="#fff"/><ellipse cx="'+cx+'" cy="'+(cy+w*1.08)+'" rx="'+(w*0.5)+'" ry="'+(w*0.28)+'" fill="#FF7E9B"/></g>';
    if(mood==='guina')
      return '<g class="pj-boca"><path d="M'+(cx-w)+' '+cy+'Q'+cx+' '+(cy+w*1.1)+' '+(cx+w)+' '+cy+'" fill="none" stroke="'+MU_BOCA+'" stroke-width="3.4" stroke-linecap="round"/><path d="M'+(cx+w*0.1)+' '+(cy+w*0.62)+'h'+(w*0.62)+'v'+(w*0.38)+'a'+(w*0.31)+' '+(w*0.31)+' 0 0 1 '+(-w*0.62)+' 0z" fill="#FF7E9B"/></g>';
    if(mood==='contenta'||mood==='animando'||mood==='aplaude')
      return '<g class="pj-boca"><path d="M'+(cx-w)+' '+cy+'Q'+cx+' '+(cy+2)+' '+(cx+w)+' '+cy+'Q'+(cx+w*0.8)+' '+(cy+w*1.35)+' '+cx+' '+(cy+w*1.35)+'Q'+(cx-w*0.8)+' '+(cy+w*1.35)+' '+(cx-w)+' '+cy+'Z" fill="'+MU_BOCA+'"/><ellipse cx="'+cx+'" cy="'+(cy+w*1.02)+'" rx="'+(w*0.5)+'" ry="'+(w*0.28)+'" fill="#FF7E9B"/></g>';
    if(mood==='sorpresa') return '<g class="pj-boca"><ellipse cx="'+cx+'" cy="'+(cy+4)+'" rx="'+(w*0.42)+'" ry="'+(w*0.58)+'" fill="'+MU_BOCA+'"/></g>';
    if(mood==='piensa') return '<path class="pj-boca" d="M'+(cx-w*0.55)+' '+(cy+3)+'Q'+(cx+w*0.1)+' '+(cy-1)+' '+(cx+w*0.7)+' '+(cy+2)+'" fill="none" stroke="'+MU_BOCA+'" stroke-width="3.4" stroke-linecap="round"/>';
    return '<path class="pj-boca" d="M'+(cx-w)+' '+cy+'Q'+cx+' '+(cy+w*0.95)+' '+(cx+w)+' '+cy+'" fill="none" stroke="'+MU_BOCA+'" stroke-width="3.4" stroke-linecap="round"/>';
  }
  /* ceja: trazo con inclinación (tilt>0 = el extremo exterior sube); lado -1 izquierda, 1 derecha */
  function muCeja(x,y,w,tilt,c,lado){
    var a=lado<0?tilt:-tilt;
    return '<path d="M'+(x-w)+' '+(y+a)+'Q'+x+' '+(y-3)+' '+(x+w)+' '+(y-a)+'" fill="none" stroke="'+c+'" stroke-width="3.2" stroke-linecap="round"/>';
  }
  /* ojos en arco: feliz «^» y guiño «‿» */
  function muOjoArco(x,y,w,abajo){
    return abajo?'<path d="M'+(x-w)+' '+(y-1)+'Q'+x+' '+(y+w*0.9)+' '+(x+w)+' '+(y-1)+'" fill="none" stroke="'+MU_INK+'" stroke-width="3.4" stroke-linecap="round"/>'
                :'<path d="M'+(x-w)+' '+(y+3)+'Q'+x+' '+(y-w*1.1)+' '+(x+w)+' '+(y+3)+'" fill="none" stroke="'+MU_INK+'" stroke-width="3.4" stroke-linecap="round"/>';
  }
  /* cejas por ánimo para una cara con ojos en (xi,xd,y): devuelve el SVG de las dos cejas */
  function muCejas(mood,xi,xd,y,w,c){
    var t=1.4, yi=y, yd=y, ti=t, td=t;
    if(mood==='contenta'||mood==='aplaude'){ yi-=1; yd-=1; }
    if(mood==='animando'){ yi-=3; yd-=3; ti=td=2.4; }
    if(mood==='sorpresa'){ yi-=5; yd-=5; ti=td=0.2; }
    if(mood==='piensa'){ yd-=4; td=-0.8; ti=-1.4; }
    if(mood==='rie'){ yi-=1; yd-=1; ti=td=1.8; }
    if(mood==='guina'){ yd-=3; td=0.4; }
    return muCeja(xi,yi,w,ti,c,-1)+muCeja(xd,yd,w,td,c,1);
  }
  /* par de ojos según el ánimo (dentro de .pj-ojos): rie = dos arcos, guina = derecho en arco */
  function muOjos(mood,xi,xd,y,rx,ry,dx,dy){
    if(mood==='rie') return muOjoArco(xi,y,rx*0.95,false)+muOjoArco(xd,y,rx*0.95,false);
    if(mood==='guina') return muOjo(xi,y,rx,ry,dx,dy)+muOjoArco(xd,y+2,rx*0.95,true);
    return muOjo(xi,y,rx,ry,dx,dy)+muOjo(xd,y,rx,ry,dx,dy);
  }
  function muBrazo(cls,hx,hy,arriba,lado,cuerpo,ang){
    /* brazo colgando desde el hombro (hx,hy); si arriba, se gira sobre el hombro. Pivote fijado en el hombro. */
    ang=ang||115; var inner=lado<0?'rotate('+ang+' '+hx+' '+hy+')':'rotate('+(-ang)+' '+hx+' '+hy+')';
    return '<g class="'+cls+'" style="transform-box:view-box;transform-origin:'+hx+'px '+hy+'px"><g'+(arriba?' transform="'+inner+'"':'')+'>'+cuerpo+'</g></g>';
  }

  /* ---------- GUÍAS ---------- */
  function munecoGuia(g,mood){
    var f=g==='f', piel=f?'#F7C59F':'#C68A5E', pelo=f?'#5B3426':'#2F2A33', arriba=mood==='animando', aplaude=mood==='aplaude';
    var ropa=f?'#FF7A59':'#3DBE6E', zap=f?'#4C6FE8':'#FF8A2B', pant=f?piel:'#4D8DF5';
    var ojos={dx:0,dy:0}; if(mood==='piensa'){ ojos.dx=1.8; ojos.dy=-2; }
    var s=muSombra(60,136,32);
    /* piernas + zapatos */
    s+=muTubo('M50 112V126',pant,12,0)+muTubo('M70 112V126',pant,12,0);
    if(f) s+='<rect x="44" y="123" width="12" height="6" fill="#fff"/><rect x="64" y="123" width="12" height="6" fill="#fff"/><path d="M44 126h12M64 126h12" stroke="#FFC933" stroke-width="2"/>';
    s+=muT('ellipse','cx="49" cy="131" rx="11" ry="6.5"',zap,2)+muT('ellipse','cx="71" cy="131" rx="11" ry="6.5"',zap,2);
    if(f) s+='<path d="M41 129h16M63 129h16" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>';
    else s+='<rect x="39" y="134" width="20" height="3" rx="1.5" fill="#fff"/><rect x="61" y="134" width="20" height="3" rx="1.5" fill="#fff"/><path d="M46 126l5 2M52 126l-1 3M74 126l-5 2M68 126l1 3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>';
    /* torso */
    if(f){
      s+=muT('path','d="M39 90Q60 82 81 90L92 120Q60 128 28 120Z"',ropa,3)+'<path d="M30 113Q60 121 90 113L92 120Q60 128 28 120Z" fill="#FFC933"/>'+
         '<path d="M46 88Q60 98 74 88L72 84Q60 90 48 84Z" fill="#fff"/>'+
         '<circle cx="42" cy="106" r="2.6" fill="#fff" opacity=".85"/><circle cx="78" cy="108" r="2.6" fill="#fff" opacity=".85"/><circle cx="36" cy="97" r="2.2" fill="#fff" opacity=".85"/><circle cx="84" cy="98" r="2.2" fill="#fff" opacity=".85"/>'+
         '<path d="M60 96l3 6 6.5 1-4.8 4.5 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5-4.8-4.5 6.5-1z" fill="#FFE9A8"/>';
    } else {
      s+=muT('rect','x="36" y="86" width="48" height="30" rx="13"',ropa,3)+'<rect x="36" y="94" width="48" height="4" fill="#fff" opacity=".85"/><rect x="36" y="102" width="48" height="4" fill="#fff" opacity=".85"/>'+
         '<path d="M52 86Q60 94 68 86L66 83Q60 88 54 83Z" fill="#2E9E58"/>'+
         '<path d="M36 112H84V118Q84 122 80 122H40Q36 122 36 118Z" fill="#4D8DF5"/><rect x="62" y="113" width="12" height="8" rx="2" fill="#3F78DB"/><path d="M36 112H84" stroke="#fff" stroke-width="2" opacity=".6"/>';
    }
    /* brazos (piel + manga + mano) */
    function brazo(lado){
      var hx=lado<0?36:84, d=lado<0?'M36 94L26 114':'M84 94L94 114', m=lado<0?'M36 94L32 102':'M84 94L88 102', hm=lado<0?[26,115]:[94,115];
      if(aplaude){ d=lado<0?'M36 94L55 108':'M84 94L65 108'; m=lado<0?'M36 94L41 98':'M84 94L79 98'; hm=lado<0?[57,108]:[63,108]; }
      return muBrazo(lado<0?'pj-brazo-i':'pj-brazo-d',hx,94,arriba,lado,
        muTubo(d,piel,10,0)+'<path d="'+m+'" fill="none" stroke="'+ropa+'" stroke-width="14" stroke-linecap="round"/><circle cx="'+hm[0]+'" cy="'+hm[1]+'" r="6.4" fill="'+piel+'"/>');
    }
    var brs=brazo(-1)+brazo(1); if(!arriba) s+=brs;
    if(aplaude) s+='<path d="M60 98v-6M52 98l-4-5M68 98l4-5" fill="none" stroke="#FFC933" stroke-width="3" stroke-linecap="round"/>';
    /* orejas, pelo de atrás (moñitos) y cabeza: todo sube 5 px; rie inclina la cabeza */
    s+='<g transform="translate(0 -5)'+(mood==='rie'?' rotate(-4 60 88)':mood==='piensa'?' rotate(3 60 88)':mood==='guina'?' rotate(3 60 88)':'')+'">';
    if(f) s+=muT('circle','cx="26" cy="22" r="13"',pelo,3)+muT('circle','cx="94" cy="22" r="13"',pelo,3)+
              '<ellipse cx="33" cy="31" rx="7" ry="4.2" fill="#8B5CF6" transform="rotate(35 33 31)"/><ellipse cx="87" cy="31" rx="7" ry="4.2" fill="#8B5CF6" transform="rotate(-35 87 31)"/><circle cx="31" cy="30" r="1.2" fill="#fff"/><circle cx="35" cy="33" r="1.2" fill="#fff"/><circle cx="89" cy="30" r="1.2" fill="#fff"/><circle cx="85" cy="33" r="1.2" fill="#fff"/><path d="M20 16Q24 12 30 13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".3"/>';
    s+=muT('ellipse','cx="23" cy="56" rx="6.5" ry="7.5"',piel,2)+muT('ellipse','cx="97" cy="56" rx="6.5" ry="7.5"',piel,2);
    s+=muT('circle','cx="60" cy="52" r="37"',piel,4);
    /* pelo: casquete con flequillo */
    if(f) s+='<path d="M23 54C18 20 42 12 60 12C80 12 102 22 97 54C94 44 90 38 84 35C74 46 62 44 56 31C50 42 40 42 34 37C28 41 25 47 23 54Z" fill="'+pelo+'"/><path d="M34 22Q44 14 56 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".28"/><path d="M82 20l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6z" fill="#FFC933"/>';
    else s+='<path d="M23 54C17 22 38 11 60 11C84 11 103 22 97 54C94 44 90 37 82 34C70 40 52 38 44 28C40 36 30 40 23 54Z" fill="'+pelo+'"/><path d="M52 12Q60 0 72 9Q66 12 62 19Z" fill="'+pelo+'"/><path d="M36 20Q46 13 58 14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25"/>';
    /* cara: cejas, ojos, mejillas, boca */
    s+=muCejas(mood,45,75,42,6.5,f?'#3A2118':'#17141C');
    s+='<g class="pj-ojos">'+muOjos(mood,45,75,57,6.4,7.8,ojos.dx,ojos.dy)+'</g>'+
       '<ellipse cx="34" cy="68" rx="'+(mood==='rie'?7.5:6.5)+'" ry="4.2" fill="#FF7E9B" opacity=".55"/><ellipse cx="86" cy="68" rx="'+(mood==='rie'?7.5:6.5)+'" ry="4.2" fill="#FF7E9B" opacity=".55"/>'+
       muBoca(mood,60,68,9)+'</g>';
    if(arriba) s+=brs;
    return s;
  }

  /* ---------- OLLIE (búho turquesa) ---------- */
  function munecoOllie(mood){
    var c='#34B8A8', ala='#2A9488', arriba=mood==='animando', aplaude=mood==='aplaude';
    var dx=mood==='piensa'?1.5:0, dy=mood==='piensa'?-2:0;
    function a(cls,lado){ var x=lado<0?27:93, r=lado*14, cy=98;
      if(aplaude){ r=lado*-26; }
      var cuerpo='<g transform="rotate('+r+' '+x+' 78)">'+muT('ellipse','cx="'+x+'" cy="'+cy+'" rx="11" ry="25"',ala,3)+'<path d="M'+(x-4)+' 92v10M'+(x+1)+' 90v14M'+(x+5)+' 92v10" stroke="#1F7A6E" stroke-width="2" stroke-linecap="round" opacity=".5"/></g>';
      return muBrazo(cls,x,76,arriba,lado,cuerpo); }
    var boca=(mood==='rie'?'<g class="pj-boca"><path d="M52 90H68Q66 100 60 100Q54 100 52 90Z" fill="'+MU_BOCA+'"/><path d="M53.5 90H66.5V93H53.5Z" fill="#fff"/></g>':
      mood==='contenta'||mood==='animando'||mood==='aplaude'?'<g class="pj-boca"><path d="M52 90H68Q66 100 60 100Q54 100 52 90Z" fill="'+MU_BOCA+'"/><ellipse cx="60" cy="97.5" rx="3.6" ry="2" fill="#FF7E9B"/></g>':
      mood==='guina'?'<g class="pj-boca"><path d="M53 91Q60 98 67 91" fill="none" stroke="'+MU_INK+'" stroke-width="3" stroke-linecap="round"/><path d="M61 95h5v3a2.5 2.5 0 0 1-5 0z" fill="#FF7E9B"/></g>':
      mood==='sorpresa'?'<ellipse class="pj-boca" cx="60" cy="93" rx="3.4" ry="4.4" fill="'+MU_INK+'"/>':
      mood==='piensa'?'<path class="pj-boca" d="M55 93H65" stroke="'+MU_INK+'" stroke-width="3" stroke-linecap="round"/>':
      '<path class="pj-boca" d="M53 91Q60 98 67 91" fill="none" stroke="'+MU_INK+'" stroke-width="3" stroke-linecap="round"/>');
    var oj=mood==='rie'?muOjoArco(45,64,7,false)+muOjoArco(75,64,7,false):
           mood==='guina'?muOjo(45,63,8,8.6,dx,dy)+muOjoArco(75,65,7,true):muOjo(45,63,8,8.6,dx,dy)+muOjo(75,63,8,8.6,dx,dy);
    return muSombra(60,137,34)+
      '<path d="M44 128v8M52 128v8M68 128v8M76 128v8" stroke="#FFA83A" stroke-width="5" stroke-linecap="round"/>'+
      muT('path','d="M26 52L20 14Q20 10 24 12L52 32Z M94 52L100 14Q100 10 96 12L68 32Z"',c,3)+
      '<path d="M26 40L23 22L38 32ZM94 40L97 22L82 32Z" fill="#1F8C7F"/>'+
      muT('ellipse','cx="60" cy="84" rx="41" ry="48"',c,4)+
      '<ellipse cx="60" cy="104" rx="26" ry="26" fill="#DDF7F1"/><path d="M48 98q4 4 8 0M64 98q4 4 8 0M52 110q4 4 8 0M60 110q4 4 8 0M44 108q3 3 6 0M70 108q3 3 6 0" fill="none" stroke="#A9DCD3" stroke-width="2.4" stroke-linecap="round"/>'+
      '<path d="M50 112Q60 106 70 112L66 120Q60 116 54 120Z" fill="#F5484B"/><circle cx="60" cy="113" r="3.6" fill="#C93036"/>'+
      a('pj-brazo-i',-1)+a('pj-brazo-d',1)+
      muCejas(mood,43,77,42,7,'#1F7A6E')+
      '<circle cx="43" cy="62" r="17" fill="#fff"/><circle cx="77" cy="62" r="17" fill="#fff"/>'+
      '<g class="pj-ojos">'+oj+'</g>'+
      '<path d="M52 72Q60 68 68 72L60 86Z" fill="#FFA83A"/><path d="M52 72Q60 68 68 72L66 75Q60 72 54 75Z" fill="#F08A1E"/>'+
      '<ellipse cx="31" cy="78" rx="5.5" ry="3.6" fill="#FF7E9B" opacity=".55"/><ellipse cx="89" cy="78" rx="5.5" ry="3.6" fill="#FF7E9B" opacity=".55"/>'+boca;
  }

  /* ---------- CAMI (camaleón; toma el color de --cami) ---------- */
  function munecoCami(mood){
    var c='var(--cami,#5DBB63)', arriba=mood==='animando', aplaude=mood==='aplaude';
    var cola='M34 118C8 124 4 92 22 90C36 89 38 104 28 105';
    function b(cls,x,lado){
      var d=lado<0?'M'+x+' 108L'+(x-6)+' 124':'M'+x+' 108L'+(x+6)+' 124', hx=lado<0?x-6:x+6;
      if(aplaude){ d=lado<0?'M'+x+' 108L'+(x+14)+' 118':'M'+x+' 108L'+(x-12)+' 118'; hx=lado<0?x+16:x-14; }
      return muBrazo(cls,x,108,arriba,lado,muTubo(d,c,10,2)+'<circle cx="'+hx+'" cy="'+(aplaude?119:125)+'" r="6" fill="'+c+'"/>',125);
    }
    var piensa=mood==='piensa', ex=piensa?-2:0, ey=piensa?-2:0;
    var ojo=mood==='rie'?'<path d="M72 59Q82 48 92 59" fill="none" stroke="'+MU_INK+'" stroke-width="3.4" stroke-linecap="round"/>':
            mood==='guina'?'<path d="M72 56Q82 66 92 56" fill="none" stroke="'+MU_INK+'" stroke-width="3.4" stroke-linecap="round"/>':muOjo(82,57,8,8.6,ex,ey);
    var cejaC=muCeja(82,38,8,mood==='sorpresa'?0.2:mood==='piensa'?-1:1.8,'rgba(30,60,30,.75)',1);
    if(mood==='animando'||mood==='sorpresa') cejaC=muCeja(82,33,8,mood==='sorpresa'?0.2:2.4,'rgba(30,60,30,.75)',1);
    return muSombra(64,136,40)+
      muTubo(cola,c,11,3)+'<path d="M14 100q4 2 6 6M10 110q5 0 8 4" stroke="#000" stroke-width="3" stroke-linecap="round" fill="none" opacity=".16"/>'+
      muTubo('M48 122V132M82 122V132',c,10,0)+
      muT('ellipse','cx="64" cy="106" rx="40" ry="24"',c,4)+
      '<ellipse cx="64" cy="118" rx="26" ry="9" fill="#fff" opacity=".3"/><circle cx="48" cy="100" r="3.4" fill="#fff" opacity=".35"/><circle cx="64" cy="96" r="3" fill="#fff" opacity=".35"/><circle cx="80" cy="100" r="3.4" fill="#fff" opacity=".35"/>'+
      '<ellipse cx="38" cy="108" rx="5" ry="4" fill="#000" opacity=".12"/><ellipse cx="90" cy="110" rx="4.4" ry="3.6" fill="#000" opacity=".12"/>'+
      b('pj-brazo-i',50,-1)+b('pj-brazo-d',82,1)+
      '<circle cx="52" cy="30" r="7" fill="#FF7A59"/><circle cx="66" cy="25" r="8" fill="#FFC933"/><circle cx="80" cy="30" r="7" fill="#8B5CF6"/><circle cx="64" cy="23" r="2" fill="#fff" opacity=".6"/>'+
      muT('ellipse','cx="64" cy="62" rx="38" ry="33"',c,4)+
      '<ellipse cx="38" cy="50" rx="6" ry="9" fill="#fff" opacity=".22" transform="rotate(25 38 50)"/><circle cx="44" cy="40" r="3" fill="#000" opacity=".12"/><circle cx="54" cy="48" r="2.2" fill="#000" opacity=".12"/>'+
      '<circle cx="80" cy="56" r="19" fill="'+c+'"/><circle cx="80" cy="56" r="19" fill="#fff" opacity=".28"/><circle cx="80" cy="56" r="14.5" fill="#fff"/>'+
      cejaC+'<g class="pj-ojos">'+ojo+'</g>'+
      '<circle cx="104" cy="66" r="1.8" fill="'+MU_INK+'" opacity=".6"/>'+
      '<ellipse cx="56" cy="74" rx="'+(mood==='rie'?8:6.5)+'" ry="4.2" fill="#FF7E9B" opacity=".55"/>'+
      muBoca(mood==='animando'?'contenta':mood,76,79,11);
  }
