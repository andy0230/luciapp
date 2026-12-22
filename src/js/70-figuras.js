  /* ---------- FIGURAS PARA COLOREAR ----------
     40 dibujos estilo libro infantil: contorno grueso y amable, formas redondeadas y regiones
     cerradas de tamaño de dedo. Cada región es class="region"; los adornos (.linea, .linea2,
     .sonrisa, .fina, .brillo) no reciben toques. vb = lado del viewBox cuadrado (200 o 300).
     `art` es cómo se nombra al hablar. Los `id` se conservan: el progreso guardado depende de ellos. */
  var ESTILO_SVG='<style>.region{fill:#FFFFFF;stroke:#3A2E4D;stroke-width:4.5;stroke-linejoin:round;stroke-linecap:round;cursor:pointer}.linea{fill:none;stroke:#3A2E4D;stroke-width:4.5;stroke-linecap:round}.linea2{fill:#3A2E4D;stroke:none}.sonrisa{fill:none;stroke:#3A2E4D;stroke-width:4.5;stroke-linecap:round}</style>';
  function figTrazo(vb){ return vb===300?6.5:4.5; }
  function fgC(x,y,r){ return '<circle class="region" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'; }
  function fgE(x,y,rx,ry,rot){ return '<ellipse class="region" cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+(rot?' transform="rotate('+rot+' '+x+' '+y+')"':'')+'/>'; }
  function fgR(x,y,w,h,rx){ return '<rect class="region" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rx==null?4:rx)+'"/>'; }
  function fgP(d){ return '<path class="region" d="'+d+'"/>'; }
  function fgG(pts){ return '<polygon class="region" points="'+pts+'"/>'; }
  function fgL(d){ return '<path class="linea" d="'+d+'"/>'; }
  function fgF(d){ return '<path class="fina" d="'+d+'"/>'; }
  function fgD(x,y,r){ return '<circle class="linea2" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'; }
  function fgOjo(x,y,r){ r=r||5.5; return fgD(x,y,r)+'<circle class="brillo" cx="'+(x+r*0.32).toFixed(1)+'" cy="'+(y-r*0.36).toFixed(1)+'" r="'+(r*0.38).toFixed(1)+'"/>'; }
  function fgSonrisa(x,y,w){ return '<path class="sonrisa" d="M'+(x-w)+' '+y+' Q'+x+' '+(y+w*0.95).toFixed(1)+' '+(x+w)+' '+y+'"/>'; }
  function fgMej(x,y,r){ return fgE(x,y,r,r*0.8); }
  function fgCorazon(x,y,s){ var f=function(a,b){ return (x+a*s).toFixed(1)+' '+(y+b*s).toFixed(1); };
    return 'M'+f(0,1)+' C'+f(-1.25,0.1)+' '+f(-0.95,-0.95)+' '+f(0,-0.4)+' C'+f(0.95,-0.95)+' '+f(1.25,0.1)+' '+f(0,1)+' Z'; }
  function fgGota(x,y){ return 'M'+x+' '+(y-10)+' Q'+(x+9)+' '+(y+2)+' '+x+' '+(y+9)+' Q'+(x-9)+' '+(y+2)+' '+x+' '+(y-10)+' Z'; }
  function _estrella(cx,cy,R,r,n){ n=n||5; var p=[]; for(var i=0;i<n*2;i++){ var a=-Math.PI/2+i*Math.PI/n, rr=i%2?r:R; p.push((cx+rr*Math.cos(a)).toFixed(1)+','+(cy+rr*Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function _flor(cx,cy,R,n){ n=n||6; var r=R*0.55, d='';
    for(var i=0;i<=n;i++){ var a=-Math.PI/2+i*2*Math.PI/n+Math.PI/n, x=cx+r*Math.cos(a), y=cy+r*Math.sin(a);
      if(i===0){ d+='M'+x.toFixed(1)+' '+y.toFixed(1); continue; }
      var am=a-Math.PI/n, k=R*1.32; d+=' Q'+(cx+k*Math.cos(am)).toFixed(1)+' '+(cy+k*Math.sin(am)).toFixed(1)+' '+x.toFixed(1)+' '+y.toFixed(1); }
    return d+' Z'; }
  var _fgV3=[
    {id:'lucia',name:'Lucía',art:'a Lucía',vb:200,svg:
      '<circle class="region" cx="54" cy="52" r="21"/><circle class="region" cx="146" cy="52" r="21"/>'+
      '<ellipse class="region" cx="83" cy="187" rx="15" ry="9"/><ellipse class="region" cx="117" cy="187" rx="15" ry="9"/>'+
      '<ellipse class="region" cx="57" cy="159" rx="9.5" ry="20" transform="rotate(34 57 159)"/><ellipse class="region" cx="143" cy="159" rx="9.5" ry="20" transform="rotate(-34 143 159)"/>'+
      '<circle class="region" cx="45" cy="177" r="9"/><circle class="region" cx="155" cy="177" r="9"/>'+
      '<path class="region" d="M58 180 Q60 138 100 133 Q140 138 142 180 Z"/>'+
      '<path class="region" d="M100 172 C88 164 84 156 90 152 C94 149 99 151 100 156 C101 151 106 149 110 152 C116 156 112 164 100 172 Z"/>'+
      '<path class="region" d="M100 141 L79 135 Q76 152 94 153 Z"/><path class="region" d="M100 141 L121 135 Q124 152 106 153 Z"/>'+
      '<circle class="region" cx="100" cy="92" r="44"/>'+
      '<path class="region" d="M57 89 Q61 47 100 47 Q139 47 143 89 Q126 68 103 74 Q87 60 57 89 Z"/>'+
      '<circle class="region" cx="73" cy="110" r="8"/><circle class="region" cx="127" cy="110" r="8"/>'+
      '<path class="region" d="M158 28 L138 14 L140 42 Z"/><path class="region" d="M158 28 L178 14 L176 42 Z"/><circle class="region" cx="158" cy="28" r="7.5"/>'+
      '<ellipse class="linea2" cx="83" cy="97" rx="6" ry="7.5"/><ellipse class="linea2" cx="117" cy="97" rx="6" ry="7.5"/>'+
      '<circle class="brillo" cx="85" cy="94" r="2.2"/><circle class="brillo" cx="119" cy="94" r="2.2"/>'+
      '<path class="linea" d="M70 80 Q83 72 96 79"/><path class="linea" d="M104 79 Q117 72 130 80"/>'+
      '<path class="sonrisa" d="M89 112 Q100 123 111 112"/>'},
    {id:'cami',name:'Cami',art:'a Cami',vb:200,svg:
      '<path class="region" d="M36 174 Q16 194 40 198 Q60 192 36 174 Z"/><path class="region" d="M156 174 Q138 194 162 198 Q180 190 156 174 Z"/>'+
      '<rect class="region" x="6" y="164" width="188" height="16" rx="8"/>'+
      '<circle class="region" cx="44" cy="126" r="24"/><circle class="region" cx="44" cy="126" r="10"/>'+
      '<rect class="region" x="70" y="136" width="18" height="34" rx="9"/><rect class="region" x="122" y="136" width="18" height="34" rx="9"/>'+
      '<ellipse class="region" cx="104" cy="122" rx="52" ry="34"/>'+
      '<circle class="region" cx="84" cy="112" r="9"/><circle class="region" cx="110" cy="102" r="8"/><circle class="region" cx="104" cy="134" r="9"/>'+
      '<path class="region" d="M132 80 Q146 50 178 66 Q162 80 136 84 Z"/>'+
      '<ellipse class="region" cx="157" cy="99" rx="31" ry="27"/>'+
      '<circle class="region" cx="164" cy="94" r="13"/>'+
      '<circle class="linea2" cx="166" cy="95" r="6"/><circle class="brillo" cx="168" cy="92" r="2"/>'+
      '<path class="linea" d="M150 78 Q165 68 180 78"/><ellipse class="region" cx="143" cy="110" rx="8" ry="6"/>'+
      '<path class="fina" d="M86 146 q10 8 20 0 M110 146 q10 8 20 0"/><path class="fina" d="M30 126 q6 -6 12 0"/>'+
      '<path class="sonrisa" d="M148 113 Q164 122 180 110"/>'},
    {id:'ollie',name:'Ollie',art:'a Ollie',vb:200,svg:
      '<ellipse class="region" cx="36" cy="124" rx="16" ry="36" transform="rotate(18 36 124)"/><ellipse class="region" cx="164" cy="124" rx="16" ry="36" transform="rotate(-18 164 124)"/>'+
      '<path class="region" d="M60 64 L48 20 L88 46 Z"/><path class="region" d="M140 64 L152 20 L112 46 Z"/>'+
      '<ellipse class="region" cx="100" cy="112" rx="60" ry="74"/>'+
      '<ellipse class="region" cx="100" cy="142" rx="38" ry="38"/>'+
            '<circle class="region" cx="76" cy="80" r="22"/><circle class="region" cx="124" cy="80" r="22"/>'+
      '<circle class="linea2" cx="79" cy="82" r="9"/><circle class="linea2" cx="121" cy="82" r="9"/><circle class="brillo" cx="82" cy="78" r="3"/><circle class="brillo" cx="124" cy="78" r="3"/>'+
      '<path class="region" d="M89 100 L111 100 L100 118 Z"/>'+
      '<ellipse class="region" cx="56" cy="108" rx="9" ry="6"/><ellipse class="region" cx="144" cy="108" rx="9" ry="6"/>'+
      '<path class="linea" d="M58 52 Q76 42 94 54"/><path class="linea" d="M142 52 Q124 42 106 54"/>'+
      '<path class="fina" d="M82 136 q6 6 12 0 M100 136 q6 6 12 0 M90 150 q6 6 12 0"/>'+
      '<path class="region" d="M100 124 L80 113 L80 135 Z"/><path class="region" d="M100 124 L120 113 L120 135 Z"/><circle class="region" cx="100" cy="124" r="6"/>'+
      '<path class="region" d="M10 184 Q2 166 16 156 Q28 170 22 184 Z"/>'+
      '<rect class="region" x="12" y="180" width="176" height="14" rx="7"/>'+
      '<ellipse class="region" cx="80" cy="180" rx="12" ry="8"/><ellipse class="region" cx="120" cy="180" rx="12" ry="8"/>'},
    {id:'gato',name:'gato',vb:200,svg:
      '<path class="region" d="M136 170 Q188 172 182 124 Q180 108 168 112 Q160 116 166 128 Q172 152 136 154 Z"/>'+
      '<ellipse class="region" cx="100" cy="150" rx="46" ry="42"/>'+
      '<ellipse class="region" cx="100" cy="162" rx="24" ry="26"/>'+
      '<ellipse class="region" cx="80" cy="188" rx="15" ry="9"/><ellipse class="region" cx="120" cy="188" rx="15" ry="9"/>'+
      '<path class="region" d="M52 66 L56 8 L98 42 Z"/><path class="region" d="M148 66 L144 8 L102 42 Z"/>'+
      '<ellipse class="region" cx="100" cy="78" rx="52" ry="42"/>'+
      '<path class="region" d="M62 40 L63 20 L82 33 Z"/><path class="region" d="M138 40 L137 20 L118 33 Z"/>'+
      '<ellipse class="region" cx="80" cy="74" rx="10" ry="12"/><ellipse class="region" cx="120" cy="74" rx="10" ry="12"/>'+
      '<ellipse class="linea2" cx="80" cy="75" rx="3.5" ry="7"/><ellipse class="linea2" cx="120" cy="75" rx="3.5" ry="7"/>'+
      '<path class="region" d="M89 89 Q100 85 111 89 L100 101 Z"/>'+
      '<path class="sonrisa" d="M100 101 Q92 111 84 105 M100 101 Q108 111 116 105"/>'+
      '<path class="fina" d="M58 92 L30 88 M58 100 L30 104 M142 92 L170 88 M142 100 L170 104"/>'+
      '<path class="region" d="M62 114 Q100 132 138 114 L138 124 Q100 144 62 124 Z"/>'+
      '<circle class="region" cx="100" cy="138" r="9"/>'},
    {id:'perro',name:'perro',vb:200,svg:
      '<path class="region" d="M62 162 Q28 152 30 122 Q38 116 44 124 Q46 144 66 148 Z"/>'+
      '<ellipse class="region" cx="100" cy="156" rx="44" ry="36"/>'+
      '<ellipse class="region" cx="126" cy="166" rx="13" ry="10"/>'+
      '<ellipse class="region" cx="80" cy="188" rx="15" ry="9"/><ellipse class="region" cx="120" cy="188" rx="15" ry="9"/>'+
      '<ellipse class="region" cx="100" cy="82" rx="48" ry="44"/>'+
      '<circle class="region" cx="122" cy="74" r="17"/>'+
      '<path class="region" d="M60 52 Q28 46 30 96 Q34 120 54 110 Q64 84 68 60 Z"/><path class="region" d="M140 52 Q172 46 170 96 Q166 120 146 110 Q136 84 132 60 Z"/>'+
      '<circle class="linea2" cx="82" cy="76" r="6.5"/><circle class="linea2" cx="120" cy="76" r="6.5"/><circle class="brillo" cx="84" cy="73.5" r="2"/><circle class="brillo" cx="122" cy="73.5" r="2"/>'+
      '<ellipse class="region" cx="100" cy="104" rx="26" ry="19"/>'+
      '<path class="region" d="M92 112 Q100 134 108 112 Z"/>'+
      '<ellipse class="region" cx="100" cy="96" rx="11" ry="7.5"/>'+
      '<path class="sonrisa" d="M100 103 L100 109 M86 108 Q100 118 114 108"/>'+
      '<path class="region" d="M60 124 Q100 144 140 124 L140 134 Q100 154 60 134 Z"/>'+
      '<circle class="region" cx="100" cy="150" r="9"/>'},
    {id:'pecera',name:'pez en la pecera',vb:200,svg:
      '<rect class="region" x="44" y="176" width="112" height="18" rx="7"/>'+
      '<circle class="region" cx="100" cy="112" r="68"/>'+
      '<path class="region" d="M33.9 96 Q50 86 67 96 Q84 106 100 96 Q116 86 133 96 Q150 106 166.1 96 A68 68 0 0 1 33.9 96 Z"/>'+
      '<path class="region" d="M56 168 Q44 150 56 136 Q66 124 56 110 Q74 118 70 138 Q62 152 70 170 Z"/>'+
      '<path class="region" d="M146 170 Q156 152 144 134 Q160 138 162 154 Q162 164 158 170 Z"/>'+
      '<ellipse class="region" cx="88" cy="172" rx="10" ry="6.5"/><ellipse class="region" cx="110" cy="174" rx="10" ry="6.5"/><ellipse class="region" cx="130" cy="171" rx="8" ry="6"/>'+
      '<path class="region" d="M122 130 L150 110 L150 150 Z"/>'+
      '<path class="region" d="M78 116 Q92 86 116 114 Z"/>'+
      '<ellipse class="region" cx="96" cy="130" rx="31" ry="20"/>'+
      '<path class="region" d="M100 111 Q108 130 100 149 L113 147 Q120 130 113 113 Z"/>'+
      '<circle class="linea2" cx="80" cy="126" r="4.5"/><circle class="brillo" cx="81.5" cy="124.5" r="1.5"/>'+
      '<path class="sonrisa" d="M68 134 Q74 138 80 136"/>'+
      '<circle class="region" cx="112" cy="76" r="8"/><circle class="region" cx="128" cy="60" r="10"/>'+
      '<rect class="region" x="62" y="36" width="76" height="16" rx="7"/>'},
    {id:'mariposa2',name:'mariposa de colores',vb:200,svg:
      '<path class="linea" d="M100 52 Q92 30 78 24 M100 52 Q108 30 122 24"/><circle class="linea2" cx="78" cy="24" r="5"/><circle class="linea2" cx="122" cy="24" r="5"/>'+
      '<path class="region" d="M96 92 Q62 18 26 38 Q8 68 40 100 Q70 110 96 102 Z"/><path class="region" d="M104 92 Q138 18 174 38 Q192 68 160 100 Q130 110 104 102 Z"/>'+
      '<path class="region" d="M96 110 Q50 110 38 140 Q34 178 70 172 Q94 160 98 122 Z"/><path class="region" d="M104 110 Q150 110 162 140 Q166 178 130 172 Q106 160 102 122 Z"/>'+
      '<circle class="region" cx="56" cy="64" r="15"/><circle class="region" cx="144" cy="64" r="15"/>'+
      '<circle class="region" cx="40" cy="84" r="8"/><circle class="region" cx="160" cy="84" r="8"/>'+
      '<circle class="region" cx="66" cy="146" r="13"/><circle class="region" cx="134" cy="146" r="13"/>'+
      '<circle class="region" cx="84" cy="124" r="7.5"/><circle class="region" cx="116" cy="124" r="7.5"/>'+
      '<ellipse class="region" cx="100" cy="112" rx="10" ry="44"/>'+
      '<circle class="region" cx="100" cy="58" r="13"/>'+
      '<circle class="linea2" cx="95" cy="56" r="2.4"/><circle class="linea2" cx="105" cy="56" r="2.4"/><path class="fina" d="M95 63 Q100 67 105 63"/>'},
    {id:'helado',name:'helado',vb:200,svg:
      '<rect class="region" x="132" y="16" width="16" height="54" rx="6" transform="rotate(24 140 43)"/>'+
      '<path class="region" d="M66 104 L134 104 L100 194 Z"/>'+
      '<path class="fina" d="M76 120 L112 168 M90 110 L120 150 M124 120 L88 168 M110 110 L80 150"/>'+
      '<path class="region" d="M72 130 L128 130 L116 162 L84 162 Z"/>'+
      '<polygon class="region" points="'+_estrella(100,145,11,5)+'"/>'+
      '<circle class="region" cx="74" cy="80" r="27"/><circle class="region" cx="126" cy="80" r="27"/>'+
      '<circle class="region" cx="100" cy="52" r="30"/>'+
      '<path class="region" d="M56 98 Q100 86 144 98 Q148 112 138 112 Q132 126 122 112 Q112 122 100 112 Q88 124 78 112 Q68 122 62 112 Q52 110 56 98 Z"/>'+
      '<circle class="region" cx="106" cy="20" r="11"/><path class="linea" d="M108 10 Q112 0 124 2"/>'+
      '<circle class="linea2" cx="89" cy="52" r="3.5"/><circle class="linea2" cx="111" cy="52" r="3.5"/><path class="sonrisa" d="M92 62 Q100 69 108 62"/>'},
    {id:'globo-aire',name:'globo aerostático',art:'el globo aerostático',vb:200,svg:
      '<path class="region" d="M8 48 Q4 36 16 36 Q18 24 30 28 Q40 26 40 38 Q46 42 42 48 Z"/>'+
      '<path class="region" d="M150 180 Q146 168 158 168 Q162 156 174 160 Q186 158 186 170 Q194 174 190 180 Z"/>'+
      '<path class="region" d="M100 14 C50 14 24 50 30 92 C34 118 60 132 72 146 L84 146 C54 100 62 24 100 14 Z"/>'+
      '<path class="region" d="M100 14 C62 24 54 100 84 146 L94 146 C82 100 86 26 100 14 Z"/>'+
      '<path class="region" d="M100 14 C86 26 82 100 94 146 L106 146 C118 100 114 26 100 14 Z"/>'+
      '<path class="region" d="M100 14 C114 26 118 100 106 146 L116 146 C146 100 138 24 100 14 Z"/>'+
      '<path class="region" d="M100 14 C138 24 146 100 116 146 L128 146 C140 132 166 118 170 92 C176 50 150 14 100 14 Z"/>'+
      '<path class="region" d="M70 144 L130 144 L123 158 L77 158 Z"/>'+
      '<path class="linea" d="M80 158 L84 168 M120 158 L116 168"/>'+
      '<rect class="region" x="78" y="170" width="44" height="24" rx="5"/>'+
      '<rect class="region" x="73" y="164" width="54" height="10" rx="5"/>'},
    {id:'cohete2',name:'cohete con estrellas',art:'el cohete con estrellas',vb:200,svg:
      '<polygon class="region" points="'+_estrella(32,40,17,8)+'"/><polygon class="region" points="'+_estrella(168,40,15,7)+'"/><polygon class="region" points="'+_estrella(30,150,15,7)+'"/>'+
      '<circle class="region" cx="168" cy="166" r="20"/>'+
      '<path class="region" d="M140 172 Q166 150 196 158 Q198 164 194 166 Q168 160 142 180 Q136 178 140 172 Z"/>'+
      '<path class="region" d="M74 104 L44 148 L48 160 L74 144 Z"/><path class="region" d="M126 104 L156 148 L152 160 L126 144 Z"/>'+
      '<path class="region" d="M100 18 C128 40 134 80 130 140 L70 140 C66 80 72 40 100 18 Z"/>'+
      '<path class="region" d="M100 18 C114 29 122 42 126 56 L74 56 C78 42 86 29 100 18 Z"/>'+
      '<path class="region" d="M69 110 L131 110 L131 124 L69 124 Z"/>'+
      '<circle class="region" cx="100" cy="84" r="19"/><circle class="region" cx="100" cy="84" r="12"/>'+
      '<path class="brillo-l" d="M93 80 Q95 76 99 75"/>'+
      '<path class="region" d="M80 140 L120 140 L114 152 L86 152 Z"/>'+
      '<path class="region" d="M85 152 Q82 174 100 196 Q118 174 115 152 Z"/>'+
      '<path class="region" d="M93 152 Q93 168 100 182 Q107 168 107 152 Z"/>'},
    {id:'jardin',name:'jardín',vb:300,svg:
      '<rect class="region" x="6" y="6" width="288" height="230" rx="16"/>'+
      '<path class="linea" d="M244 14 L244 22 M244 98 L244 106 M198 60 L206 60 M282 60 L290 60 M211 27 L217 33 M271 87 L277 93 M277 27 L271 33 M217 87 L211 93"/>'+
      '<circle class="region" cx="244" cy="60" r="28"/>'+
      '<path class="region" d="M50 72 Q44 52 64 52 Q70 34 90 40 Q104 28 118 46 Q136 44 134 62 Q142 74 126 80 L62 80 Q44 80 50 72 Z"/>'+
      '<path class="region" d="M6 196 Q90 146 170 184 Q230 158 294 184 L294 250 L6 250 Z"/>'+
      '<rect class="region" x="44" y="150" width="26" height="100" rx="6"/>'+
      '<ellipse class="region" cx="57" cy="126" rx="47" ry="40"/>'+
      '<circle class="region" cx="40" cy="116" r="9"/><circle class="region" cx="76" cy="138" r="9"/>'+
      '<path class="region" d="M6 240 Q150 212 294 240 L294 282 Q294 294 282 294 L18 294 Q6 294 6 282 Z"/>'+
      '<path class="linea" d="M136 196 L136 276 M200 214 L200 280 M258 186 L258 256"/>'+
      '<path class="region" d="M136 248 Q110 238 106 216 Q130 218 136 248 Z"/><path class="region" d="M200 262 Q226 254 230 232 Q206 234 200 262 Z"/>'+
      '<path class="region" d="'+_flor(136,186,26,6)+'"/><circle class="region" cx="136" cy="186" r="11"/>'+
      '<path class="region" d="'+_flor(200,206,24,5)+'"/><circle class="region" cx="200" cy="206" r="10"/>'+
      '<path class="region" d="'+_flor(258,178,24,6)+'"/><circle class="region" cx="258" cy="178" r="10"/>'+
      '<ellipse class="region" cx="190" cy="104" rx="15" ry="19" transform="rotate(-22 190 104)"/><ellipse class="region" cx="214" cy="104" rx="15" ry="19" transform="rotate(22 214 104)"/>'+
      '<ellipse class="linea2" cx="202" cy="108" rx="4" ry="15"/><path class="linea" d="M200 94 Q194 82 188 80 M204 94 Q210 82 216 80"/>'+
      '<circle class="region" cx="84" cy="264" r="17"/><circle class="linea2" cx="68" cy="262" r="7"/>'+
      '<path class="linea" d="M84 248 L84 280"/><circle class="linea2" cx="77" cy="258" r="3.5"/><circle class="linea2" cx="91" cy="270" r="3.5"/>'},
    {id:'mar',name:'fondo del mar',art:'el fondo del mar',vb:300,svg:
      '<rect class="region" x="6" y="6" width="288" height="288" rx="16"/>'+
      '<path class="region" d="M6 240 Q80 222 150 236 Q220 250 294 232 L294 282 Q294 294 282 294 L18 294 Q6 294 6 282 Z"/>'+
      '<path class="region" d="M42 250 Q24 210 44 180 Q60 150 40 118 Q68 134 64 172 Q52 206 62 248 Z"/>'+
      '<path class="region" d="M270 244 Q288 214 268 190 Q256 170 270 148 Q292 170 286 196 Q278 220 288 242 Z"/>'+
      '<path class="region" d="M140 248 L144 214 Q130 206 128 190 Q128 180 136 182 Q140 196 148 204 L150 180 Q148 166 158 166 Q166 168 162 182 L160 206 Q172 198 174 186 Q180 178 186 186 Q184 202 166 216 L168 248 Z"/>'+
      '<path class="region" d="M54 268 L40 246 Q66 224 92 246 L78 268 Z"/><path class="fina" d="M66 268 L66 236 M60 268 L50 242 M72 268 L82 242"/>'+
      '<polygon class="region" points="'+_estrella(234,260,27,12)+'"/>'+
      '<path class="region" d="M154 110 L184 86 L184 134 Z"/>'+
      '<path class="region" d="M90 90 Q110 50 138 90 Z"/>'+
      '<ellipse class="region" cx="112" cy="110" rx="46" ry="30"/>'+
      '<path class="region" d="M106 84 Q118 110 106 136 L120 136 Q132 110 120 84 Z"/>'+
      '<circle class="linea2" cx="84" cy="102" r="5.5"/><circle class="brillo" cx="86" cy="100" r="2"/><path class="sonrisa" d="M72 116 Q80 122 88 118"/>'+
      '<path class="region" d="M242 176 L266 160 L266 192 Z"/>'+
      '<ellipse class="region" cx="220" cy="176" rx="26" ry="17"/>'+
      '<circle class="linea2" cx="206" cy="172" r="4"/><circle class="brillo" cx="207.5" cy="170.5" r="1.4"/>'+
      '<circle class="region" cx="66" cy="58" r="11"/><circle class="region" cx="88" cy="34" r="9"/><circle class="region" cx="246" cy="64" r="12"/>'}
  ];
  var FIGURAS_NUEVAS=[
    /* ---------- casa ---------- */
    {id:'casa',name:'casa',vb:200,svg:
      fgP('M6 184 Q50 172 100 180 Q150 188 194 176 L194 197 L6 197 Z')+
      fgP('M10 52 Q4 40 16 38 Q18 24 34 28 Q44 20 54 32 Q68 32 66 46 Q66 54 56 54 L18 54 Q10 56 10 52 Z')+
      fgR(126,36,20,40,4)+
      fgR(34,100,132,82,6)+
      fgP('M20 106 L100 36 L180 106 Z')+
      fgC(100,76,13)+
      fgP('M82 182 L82 146 Q82 126 100 126 Q118 126 118 146 L118 182 Z')+
      fgD(109,156,4)+
      fgR(44,116,28,26,5)+fgR(128,116,28,26,5)+
      fgF('M58 116 L58 142 M44 129 L72 129 M142 116 L142 142 M128 129 L156 129')+
      fgP('M86 182 L114 182 L132 197 L68 197 Z')+
      fgP(_flor(22,168,14,5))+fgC(22,168,6.5)+fgP(_flor(176,166,14,5))+fgC(176,166,6.5)+
      fgC(166,28,15)},
    /* ---------- flor (margarita en maceta) ---------- */
    {id:'flor',name:'flor',vb:200,svg:
      fgP('M100 150 Q66 154 54 122 Q90 118 100 150 Z')+fgP('M100 142 Q134 146 148 114 Q110 110 100 142 Z')+
      fgR(93,80,14,84,6)+
      [0,1,2,3,4,5,6,7].map(function(k){ var a=k*Math.PI/4; return fgE((100+32*Math.sin(a)).toFixed(1),(66-32*Math.cos(a)).toFixed(1),13,19,k*45); }).join('')+
      fgC(100,66,22)+
      fgOjo(92,62,4.2)+fgOjo(108,62,4.2)+fgSonrisa(100,72,6)+
      fgP('M62 158 L138 158 L128 196 L72 196 Z')+
      fgR(56,148,88,16,8)+
      fgP(fgCorazon(100,179,9))},
    /* ---------- mariposa ---------- */
    {id:'mariposa',name:'mariposa',vb:200,svg:
      fgL('M100 66 Q92 40 76 30 M100 66 Q108 40 124 30')+fgD(76,30,5)+fgD(124,30,5)+
      fgP('M96 98 Q60 16 22 40 Q8 74 44 100 Q74 108 96 104 Z')+fgP('M104 98 Q140 16 178 40 Q192 74 156 100 Q126 108 104 104 Z')+
      fgP('M96 112 Q50 108 38 138 Q36 176 72 172 Q96 160 98 122 Z')+fgP('M104 112 Q150 108 162 138 Q164 176 128 172 Q104 160 102 122 Z')+
      fgC(52,66,16)+fgC(148,66,16)+fgC(62,146,13)+fgC(138,146,13)+
      fgE(100,126,11,40)+fgC(100,70,14)+
      fgOjo(95,68,3)+fgOjo(105,68,3)+fgSonrisa(100,76,4.5)},
    /* ---------- pez ---------- */
    {id:'pez',name:'pez',vb:200,svg:
      fgP('M20 196 Q8 160 24 140 Q30 168 40 196 Z')+fgP('M40 196 Q40 170 56 156 Q56 180 62 196 Z')+
      fgP('M142 100 Q164 68 190 62 Q180 100 190 138 Q164 132 142 100 Z')+
      fgP('M64 64 Q94 28 128 60 Z')+
      fgP('M92 140 Q100 168 128 160 Q122 148 120 134 Z')+
      fgE(90,100,62,44)+
      fgP('M98 58 Q116 100 98 142 L116 138 Q134 100 116 62 Z')+
      fgC(64,92,10)+fgD(64,92,4.5)+
      fgMej(70,114,7)+fgSonrisa(54,112,6)+
      fgC(30,50,9)+fgC(52,30,7.5)+fgC(18,78,7.5)},
    /* ---------- sol ---------- */
    {id:'sol',name:'sol',vb:200,svg:
      [0,1,2,3,4,5,6,7,8,9,10,11].map(function(k){ var a=k*Math.PI/6, ca=Math.cos(a), sa=Math.sin(a), p=function(r,w){ return (100+ca*r-sa*w).toFixed(1)+','+(100+sa*r+ca*w).toFixed(1); };
        return fgG(p(58,-13)+' '+p(96,0)+' '+p(58,13)); }).join('')+
      fgC(100,100,52)+
      fgOjo(82,92,6.5)+fgOjo(118,92,6.5)+fgMej(68,112,8.5)+fgMej(132,112,8.5)+fgSonrisa(100,108,12)},
    /* ---------- carro ---------- */
    {id:'carro',name:'carro',vb:200,svg:
      fgP('M8 176 Q100 168 192 176 L192 197 L8 197 Z')+
      fgP('M10 54 Q4 44 16 40 Q18 28 32 32 Q42 24 52 36 Q66 36 62 50 Q62 58 52 58 L16 58 Q8 60 10 54 Z')+
      fgC(168,34,15)+
      fgP('M64 116 L84 80 Q86 76 92 76 L128 76 Q134 76 138 82 L158 116 Z')+
      fgP('M76 112 L90 86 L108 86 L108 112 Z')+fgP('M116 86 L116 112 L146 112 L130 86 Z')+
      fgP('M16 152 Q14 120 44 116 L166 116 Q192 118 192 150 Q192 160 182 160 L24 160 Q16 160 16 152 Z')+
      fgC(180,136,7)+fgR(18,130,10,14,4)+
      fgP(fgCorazon(104,138,9))+
      fgC(56,158,21)+fgC(56,158,9)+fgC(146,158,21)+fgC(146,158,9)},
    /* ---------- árbol ---------- */
    {id:'arbol',name:'árbol',vb:200,svg:
      fgP('M6 176 Q60 160 110 172 Q160 184 194 168 L194 197 L6 197 Z')+
      fgP('M84 190 Q90 170 90 126 L110 126 Q110 170 116 190 Z')+
      fgC(62,88,30)+fgC(138,88,30)+fgC(100,52,34)+fgC(100,96,34)+
      fgC(78,66,8)+fgC(122,62,8)+fgC(100,102,8)+fgC(144,92,8)+fgC(54,96,8)+
      fgP(_flor(40,182,12,5))+fgC(40,182,5.5)+fgP(_flor(162,184,12,5))+fgC(162,184,5.5)},
    /* ---------- dinosaurio ---------- */
    {id:'dinosaurio',name:'dinosaurio',vb:200,svg:
      fgP('M6 186 Q60 178 110 184 Q160 190 194 182 L194 197 L6 197 Z')+
      fgR(64,140,18,38,8)+fgR(86,142,18,36,8)+fgR(112,142,18,36,8)+fgR(134,140,18,38,8)+
      fgP('M58 108 Q24 106 10 140 Q8 150 18 148 Q42 142 62 138 Z')+
      fgP('M66 84 Q72 52 90 62 Q92 86 80 90 Z')+fgP('M92 72 Q100 36 120 52 Q120 82 106 86 Z')+fgP('M122 80 Q134 46 150 62 Q146 90 134 94 Z')+
      fgE(100,118,56,38)+
      fgC(86,114,9)+fgC(112,128,8)+fgC(122,108,7.5)+fgC(70,128,7.5)+
      fgC(160,100,27)+
      fgOjo(170,92,5.5)+fgD(177,106,3.5)+fgMej(152,113,8.5)+fgSonrisa(164,114,9)},
    /* ---------- castillo ---------- */
    {id:'castillo',name:'castillo',vb:200,svg:
      fgP('M6 182 Q100 172 194 182 L194 197 L6 197 Z')+
      fgP('M12 40 Q6 30 18 26 Q20 14 34 18 Q44 12 54 24 Q66 24 62 38 Q62 44 52 44 L18 44 Q10 46 12 40 Z')+
      fgP('M150 28 Q144 18 156 14 Q158 4 172 8 Q182 2 190 14 Q198 16 194 28 L156 28 Z')+
      fgR(18,100,40,82,5)+fgR(142,100,40,82,5)+
      fgG('12,102 38,64 64,102')+fgG('136,102 162,64 188,102')+
      fgR(64,84,72,98,5)+fgR(76,56,48,46,5)+
      fgG('68,58 100,20 132,58')+fgL('M100 20 L100 6')+fgG('100,6 120,12 100,19')+
      fgP('M84 182 L84 152 Q84 130 100 130 Q116 130 116 152 L116 182 Z')+
      fgC(100,82,11)+fgR(30,118,16,24,8)+fgR(154,118,16,24,8)+
      fgC(80,112,7.5)+fgC(120,112,7.5)},
    /* ---------- unicornio ---------- */
    {id:'unicornio',name:'unicornio',vb:200,svg:
      fgP('M56 66 Q16 80 24 134 Q28 168 58 176 Q58 136 72 112 Z')+fgP('M144 66 Q184 80 176 134 Q172 168 142 176 Q142 136 128 112 Z')+
      fgP('M62 197 Q64 150 100 146 Q136 150 138 197 Z')+
      fgP('M66 80 Q38 70 33 44 Q64 40 90 62 Z')+fgP('M134 80 Q162 70 167 44 Q136 40 110 62 Z')+
      fgE(100,100,46,42)+
      fgG('100,4 114,50 86,50')+fgF('M91 38 L109 32 M94 24 L106 19')+
      fgP('M60 82 Q70 50 100 56 Q130 50 140 82 Q118 68 100 82 Q82 68 60 82 Z')+
      fgOjo(78,102,6.5)+fgOjo(122,102,6.5)+fgMej(62,120,8.5)+fgMej(138,120,8.5)+
      fgE(100,124,20,13)+fgD(93,122,2.6)+fgD(107,122,2.6)+fgSonrisa(100,127,7)+
      fgG(_estrella(34,128,11,5))+fgG(_estrella(166,128,11,5))+fgP(fgCorazon(100,172,12))},
    /* ---------- cohete ---------- */
    {id:'cohete',name:'cohete',vb:200,svg:
      fgG(_estrella(30,36,14,6))+fgG(_estrella(172,28,12,5))+fgG(_estrella(174,100,11,5))+
      fgP('M6 186 Q50 170 100 180 Q150 190 194 174 L194 197 L6 197 Z')+fgC(36,184,9)+fgC(160,182,8)+
      fgP('M72 108 L40 150 L46 162 L74 146 Z')+fgP('M128 108 L160 150 L154 162 L126 146 Z')+
      fgP('M100 14 C132 38 138 84 134 138 L66 138 C62 84 68 38 100 14 Z')+
      fgP('M100 14 C116 26 124 40 128 54 L72 54 C76 40 84 26 100 14 Z')+
      fgR(66,112,68,14,5)+
      fgC(100,84,20)+fgC(100,84,12)+
      fgP('M78 138 L122 138 L116 152 L84 152 Z')+
      fgP('M82 152 Q80 176 100 196 Q120 176 118 152 Z')+fgP('M92 152 Q92 168 100 182 Q108 168 108 152 Z')},
    /* ---------- robot ---------- */
    {id:'robot',name:'robot',vb:200,svg:
      fgL('M100 38 L100 24')+fgC(100,22,9)+
      fgR(24,68,16,32,7)+fgR(160,68,16,32,7)+
      fgR(42,40,116,76,22)+
      fgR(56,56,88,42,16)+
      fgOjo(80,72,6.5)+fgOjo(120,72,6.5)+fgSonrisa(100,82,9)+
      fgR(60,120,80,58,16)+
      fgC(80,138,9)+fgC(120,138,9)+fgP(fgCorazon(100,158,10))+
      fgR(26,124,26,16,8)+fgR(148,124,26,16,8)+
      fgP('M30 140 Q22 150 30 160 L50 160 Q56 150 48 140 Z')+fgP('M152 140 Q144 150 152 160 L172 160 Q180 150 170 140 Z')+
      fgR(66,178,26,16,8)+fgR(108,178,26,16,8)},
    /* ---------- torta ---------- */
    {id:'torta',name:'torta',vb:200,svg:
      fgG(_estrella(30,50,10,4.5,4))+fgG(_estrella(170,46,10,4.5,4))+fgG(_estrella(166,100,9,4,4))+
      fgE(100,188,80,10)+
      fgR(36,128,128,56,12)+
      fgP('M36 144 Q36 128 52 128 L148 128 Q164 128 164 144 Q158 160 148 148 Q140 168 130 148 Q122 164 112 148 Q104 168 94 148 Q86 164 76 148 Q66 168 58 148 Q46 160 36 144 Z')+
      fgR(56,92,88,40,12)+
      fgP('M56 106 Q56 92 70 92 L130 92 Q144 92 144 106 Q138 120 128 108 Q120 126 110 108 Q100 124 92 108 Q84 124 76 108 Q64 118 56 106 Z')+
      fgC(78,168,8)+fgC(100,168,8)+fgC(122,168,8)+
      fgR(96,50,8,36,3)+fgP('M100 26 Q112 38 100 48 Q88 38 100 26 Z')+
      fgR(76,56,8,32,3)+fgP('M80 36 Q90 46 80 54 Q70 46 80 36 Z')+
      fgR(116,56,8,32,3)+fgP('M120 36 Q130 46 120 54 Q110 46 120 36 Z')},
    /* ---------- payaso ---------- */
    {id:'payaso',name:'payaso',vb:200,svg:
      fgC(34,98,20)+fgC(166,98,20)+
      fgC(30,170,15)+fgC(62,178,15)+fgC(100,181,15)+fgC(138,178,15)+fgC(170,170,15)+
      fgC(100,104,52)+
      fgG('64,62 100,8 136,62')+fgR(62,56,76,13,6)+fgC(100,10,10)+fgG(_estrella(100,36,11,5))+
      fgC(80,92,13)+fgC(120,92,13)+fgD(82,94,5)+fgD(118,94,5)+
      fgF('M66 74 Q80 64 94 72 M106 72 Q120 64 134 74')+
      fgC(100,112,14)+
      fgMej(70,116,8)+fgMej(130,116,8)+
      fgP('M72 130 Q100 168 128 130 Q100 142 72 130 Z')},
    /* ---------- globos ---------- */
    {id:'globos',name:'globos',vb:200,svg:
      fgE(52,72,32,40,-8)+fgE(104,50,30,38,0)+fgE(152,76,28,36,10)+fgE(100,94,24,31,0)+
      fgP('M44 110 L62 108 L54 122 Z')+fgP('M92 85 L110 85 L101 99 Z')+
      fgG('142,110 160,112 150,123')+fgG('91,121 109,121 100,134')+
      fgL('M54 122 Q74 146 98 162 M150 123 Q130 148 104 162 M100 131 Q100 146 100 160 M101 99 Q92 120 100 131')+
      fgR(66,168,68,28,5)+fgR(94,162,12,34,3)+fgP('M100 162 Q80 148 80 160 Q84 168 100 162 Z')+fgP('M100 162 Q120 148 120 160 Q116 168 100 162 Z')},
    /* ---------- corona ---------- */
    {id:'corona',name:'corona',vb:200,svg:
      fgG(_estrella(28,38,13,5.5,4))+fgG(_estrella(172,36,13,5.5,4))+fgG(_estrella(30,150,10,4.5,4))+fgG(_estrella(170,156,12,5,4))+
      fgE(100,180,76,14)+
      fgP('M44 132 L34 74 L72 106 L100 56 L128 106 L166 74 L156 132 Z')+
      fgR(42,122,116,44,12)+
      fgC(68,144,10)+fgC(100,144,11)+fgC(132,144,10)+
      fgC(34,70,10)+fgC(100,52,11)+fgC(166,70,10)+
      fgP(fgCorazon(100,92,11))},
    /* ---------- oso peluche ---------- */
    {id:'oso',name:'oso peluche',vb:200,svg:
      fgC(64,34,18)+fgC(136,34,18)+fgC(64,36,8)+fgC(136,36,8)+
      fgE(100,150,50,42)+
      fgE(46,134,15,24,32)+fgE(154,134,15,24,-32)+
      fgE(72,184,18,12)+fgE(128,184,18,12)+fgC(72,186,7)+fgC(128,186,7)+
      fgE(100,156,30,28)+
      fgC(100,72,44)+
      fgE(100,86,19,14)+fgD(100,82,5.5)+
      fgOjo(80,66,6)+fgOjo(120,66,6)+fgMej(68,84,8)+fgMej(132,84,8)+
      fgSonrisa(100,92,7)+
      fgG('100,118 80,108 80,128')+fgG('100,118 120,108 120,128')+fgC(100,118,6.5)+
      fgP(fgCorazon(100,160,12))},
    /* ---------- conejo ---------- */
    {id:'conejo',name:'conejo',vb:200,svg:
      fgE(74,44,16,40,-8)+fgE(126,44,16,40,8)+fgE(74,46,7,28,-8)+fgE(126,46,7,28,8)+
      fgC(160,160,16)+
      fgE(100,160,46,38)+
      fgE(100,168,26,24)+
      fgE(76,190,18,8)+fgE(124,190,18,8)+
      fgE(52,152,12,22,28)+fgE(148,152,12,22,-28)+
      fgC(100,100,42)+
      fgOjo(82,94,6)+fgOjo(118,94,6)+
      fgMej(66,108,8)+fgMej(134,108,8)+
      fgG('92,103 108,103 100,114')+
      fgSonrisa(91,114,9)+fgSonrisa(109,114,9)+
      fgR(93,119,14,14,5)+
      fgP(_flor(154,64,12,5))+fgC(154,64,5.5)+
      fgP(fgCorazon(100,160,11))},
    /* ---------- velero ---------- */
    {id:'velero',name:'velero',vb:200,svg:
      fgC(166,34,17)+
      fgP('M10 52 Q4 42 16 38 Q18 26 32 30 Q42 22 52 34 Q66 34 62 48 Q62 56 52 56 L16 56 Q8 58 10 52 Z')+
      fgR(95,28,10,130,4)+
      fgG('105,34 105,128 166,128')+fgG('95,52 95,128 46,128')+
      fgG('105,18 130,26 105,34')+
      fgP('M30 140 L170 140 Q164 172 142 182 L58 182 Q36 172 30 140 Z')+
      fgC(70,156,8)+fgC(100,156,8)+fgC(130,156,8)+
      fgP('M6 168 Q27 154 48 168 Q69 182 90 168 Q111 154 132 168 Q153 182 174 168 Q184 162 194 168 L194 197 L6 197 Z')+
      fgP('M6 186 Q27 176 48 186 Q69 196 90 186 Q111 176 132 186 Q153 196 174 186 Q184 182 194 186 L194 197 L6 197 Z')},
    /* ---------- paraguas ---------- */
    {id:'paraguas',name:'paraguas',art:'el paraguas',vb:200,svg:
      [[16,48],[48,80],[80,120],[120,152],[152,184]].map(function(a){ var m=(a[0]+a[1])/2;
        return fgP('M100 40 Q '+a[0]+' 40 '+a[0]+' 118 Q '+m+' 100 '+a[1]+' 118 Q '+a[1]+' 40 100 40 Z'); }).join('')+
      fgG('95,40 100,22 105,40')+
      fgR(93,116,14,56,7)+
      fgL('M100 168 Q100 190 82 190 Q68 190 68 176')+
      fgP(fgGota(24,140))+fgP(fgGota(176,150))+fgP(fgGota(52,176))+fgP(fgGota(150,180))+fgP(fgGota(130,140))+fgP(fgGota(70,146))}
  ];
  var FIGURAS_EXTRA=[
    {id:'tortuga',name:'tortuga',vb:200,svg:
      fgP('M6 186 Q60 178 110 184 Q160 190 194 182 L194 197 L6 197 Z')+
      fgE(64,172,16,11)+fgE(134,172,16,11)+fgG('36,156 16,164 36,170')+
      fgP('M32 160 Q32 78 98 78 Q164 78 164 160 Z')+
      fgR(28,150,140,18,9)+
      fgC(66,126,13)+fgC(98,106,14)+fgC(130,126,13)+fgC(98,138,13)+
      fgC(168,120,26)+
      fgOjo(176,112,5.5)+fgMej(164,130,7)+fgSonrisa(178,128,6)},
    {id:'elefante',name:'elefante',vb:200,svg:
      fgC(40,86,32)+fgC(160,86,32)+fgC(40,88,16)+fgC(160,88,16)+
      fgE(100,152,46,40)+fgR(64,168,34,26,12)+fgR(102,168,34,26,12)+
      fgC(100,86,46)+
      fgP('M84 98 L116 98 Q124 142 112 158 Q96 168 88 152 Q100 148 100 130 Q92 118 84 98 Z')+
      fgOjo(78,76,6.5)+fgOjo(122,76,6.5)+fgMej(62,98,8.5)+fgMej(138,98,8.5)+
      fgP(_flor(100,44,13,5))+fgC(100,44,6.5)},
    {id:'abeja',name:'abeja',vb:200,svg:
      fgE(66,70,22,36,-28)+fgE(134,70,22,36,28)+
      fgG('100,176 88,196 112,196')+
      fgE(100,142,46,38)+
      fgP('M70 118 Q100 126 130 118 L134 134 Q100 142 66 134 Z')+fgP('M62 148 Q100 156 138 148 L132 166 Q100 174 68 166 Z')+
      fgL('M88 56 Q82 38 70 34 M112 56 Q118 38 130 34')+fgD(70,34,5.5)+fgD(130,34,5.5)+
      fgC(100,86,34)+
      fgOjo(86,82,6.5)+fgOjo(114,82,6.5)+fgMej(74,98,7.5)+fgMej(126,98,7.5)+fgSonrisa(100,96,8)},
    {id:'rana',name:'rana',vb:200,svg:
      fgE(100,184,90,12)+
      fgE(38,158,24,20,-24)+fgE(162,158,24,20,24)+fgE(32,182,20,9)+fgE(168,182,20,9)+
      fgE(100,148,56,42)+fgE(100,160,34,26)+
      fgC(62,56,23)+fgC(138,56,23)+
      fgE(100,94,60,40)+
      fgC(62,56,13)+fgC(138,56,13)+fgD(64,57,6)+fgD(136,57,6)+
      fgD(92,84,3)+fgD(108,84,3)+fgMej(56,106,9)+fgMej(144,106,9)+fgSonrisa(100,100,24)},
    {id:'pinguino',name:'pingüino',art:'el pingüino',vb:200,svg:
      fgE(80,190,18,8)+fgE(120,190,18,8)+
      fgE(44,124,14,38,16)+fgE(156,124,14,38,-16)+
      fgE(100,116,56,76)+fgE(100,132,38,54)+
      fgP('M128 140 L146 172 L120 166 Z')+fgR(48,122,104,16,8)+
      fgP('M60 60 Q100 20 140 60 Z')+fgC(100,26,10)+
      fgOjo(82,86,6.5)+fgOjo(118,86,6.5)+fgG('90,100 110,100 100,114')+fgMej(66,102,8)+fgMej(134,102,8)},
    {id:'tren',name:'tren',vb:200,svg:
      fgP('M10 40 Q4 30 16 26 Q18 14 32 18 Q42 10 52 22 Q66 22 62 36 Q62 44 52 44 L16 44 Q8 46 10 40 Z')+
      fgR(6,176,188,14,6)+
      fgR(144,62,22,34,4)+fgR(138,52,34,14,7)+fgC(170,26,14)+
      fgR(36,66,56,78,8)+fgR(30,58,68,14,7)+fgR(46,80,36,30,7)+
      fgP('M88 146 L88 98 Q88 92 96 92 L170 92 Q190 92 190 116 L190 146 Z')+
      fgR(122,92,12,54,3)+fgC(176,112,9)+
      fgR(30,142,164,16,7)+
      fgC(62,160,20)+fgC(62,160,8)+fgC(118,164,15)+fgC(118,164,7)+fgC(158,164,15)+fgC(158,164,7)}
  ];
  var FIGURAS_V3=[];
  var _fgOrden=['lucia','cami','ollie','gato','perro','conejo','oso','unicornio','dinosaurio','tortuga','elefante','abeja','rana','pinguino','mariposa2','mariposa','pez','pecera','mar','flor','arbol','jardin','sol','casa','castillo','carro','tren','velero','cohete','cohete2','globo-aire','robot','payaso','helado','torta','globos','corona','paraguas'];
  var FIGURAS=(function(){ var todas=_fgV3.concat(FIGURAS_NUEVAS).concat(typeof FIGURAS_EXTRA!=='undefined'?FIGURAS_EXTRA:[]);
    todas.sort(function(a,b){ var i=_fgOrden.indexOf(a.id), j=_fgOrden.indexOf(b.id); return (i<0?99:i)-(j<0?99:j); }); return todas; })();
  /* Estilo para exportar (al guardar el PNG el SVG va solo, sin el CSS de la página). */
  /* Grupos de la galería. «Fantasía» recoge todo lo que no esté en los demás. */
  var FIG_GRUPOS=[
    ['Animales',['gato','perro','conejo','oso','dinosaurio','tortuga','elefante','abeja','rana','pinguino','mariposa2','mariposa','pez','pecera']],
    ['Transporte',['carro','tren','velero','cohete','cohete2','globo-aire']],
    ['Naturaleza',['flor','arbol','jardin','sol','mar']],
    ['Fantasía',null]
  ];
  function figGrupo(id){ for(var i=0;i<FIG_GRUPOS.length;i++){ var l=FIG_GRUPOS[i][1]; if(!l || l.indexOf(id)>=0) return FIG_GRUPOS[i][0]; } }
  function estiloExportSVG(vb){ var w=figTrazo(vb);
    return '<style>.region{stroke:#3A2E4D;stroke-width:'+w+';stroke-linejoin:round;stroke-linecap:round}.linea{fill:none;stroke:#3A2E4D;stroke-width:'+w+';stroke-linecap:round}.linea2{fill:#3A2E4D;stroke:none}.sonrisa{fill:none;stroke:#3A2E4D;stroke-width:'+w+';stroke-linecap:round}.fina{fill:none;stroke:#3A2E4D;stroke-width:'+(w-2)+';stroke-linecap:round}.brillo{fill:#fff;stroke:none}.brillo-l{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round}.col-x{display:none}</style>'; }
