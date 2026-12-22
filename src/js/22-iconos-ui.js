  /* =====================================================================
     ICONOS DE INTERFAZ «Algodón» — juego propio, original, de iconos planos v3.
     Estilo plano v3 (48×48): color sólido + un segundo tono plano de sombra desplazado
     hacia abajo + brillo blanco pequeño. Sin degradados ni contornos; las cadenas de ICO
     se pueden repetir en pantalla sin conflictos de ids.
       ICO.nombre       → '<svg …>' listo para innerHTML
       icoUI(nombre,c)  → igual, con una clase extra opcional
     ===================================================================== */
  var ICO=(function(){
    var COL={lila:'#8B5CF6',oro:'#FFC933',menta:'#2CC6A0',coral:'#FF6F91',cielo:'#4DA3FF',blanco:'#FFFFFF',vacia:'#E4DDF7',rosa:'#FF9DB5'};
    var SOMBRA={lila:'#724BCA',oro:'#D1A52A',menta:'#24A283',coral:'#D15B77',cielo:'#3F86D1',blanco:'#D9D2F2',vacia:'#BDB7CD',rosa:'#D18195'};
    function svg(cuerpo,extra){ return '<svg class="ico'+(extra?' '+extra:'')+'" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+cuerpo+'</svg>'; }
    /* forma plana en dos tonos: sombra del color desplazada + color base */
    function F(d,c,o){ o=o||{}; var sj=o.sj?' stroke="'+COL[c]+'" stroke-width="'+o.sj+'" stroke-linejoin="round"':'';
      var ssj=o.sj?' stroke="'+SOMBRA[c]+'" stroke-width="'+o.sj+'" stroke-linejoin="round"':'';
      return '<path d="'+d+'" fill="'+SOMBRA[c]+'"'+ssj+' transform="translate(0 2.6)"/>'+
             '<path d="'+d+'" fill="'+COL[c]+'"'+sj+'/>'; }
    /* trazo grueso redondeado en dos tonos */
    function T(d,c,w){
      return '<path d="'+d+'" fill="none" stroke="'+SOMBRA[c]+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2.6)"/>'+
             '<path d="'+d+'" fill="none" stroke="'+COL[c]+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'; }
    /* brillo elíptico plano (blanco al 50 %) */
    function B(cx,cy,rx,ry,rot,op){ return '<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="#fff"'+(rot?' transform="rotate('+rot+' '+cx+' '+cy+')"':'')+' opacity="'+(op||'.5')+'"/>'; }
    function estrella(cx,cy,R,r){ var p=[]; for(var i=0;i<10;i++){ var a=Math.PI/5*i-Math.PI/2, rr=i%2?r:R; p.push((cx+Math.cos(a)*rr).toFixed(1)+' '+(cy+Math.sin(a)*rr).toFixed(1)); } return 'M'+p.join(' L')+'Z'; }

    var ALTAVOZ='M8 20.5a3.5 3.5 0 0 1 3.5-3.5h5l8.4-7c1.7-1.4 4.1-.2 4.1 2v24c0 2.2-2.4 3.4-4.1 2l-8.4-7h-5A3.5 3.5 0 0 1 8 27.5z';
    var ONDAS='M34.5 18c2.6 3.6 2.6 8.4 0 12M39.5 13c5 6.2 5 15.8 0 22';
    var STAR=estrella(24,25.5,19,9.6);
    var I={
      atras:svg(T('M28.5 11.5 L16 24 L28.5 36.5','lila',7.4)),
      anterior:svg(T('M28.5 11.5 L16 24 L28.5 36.5','lila',7.4)),
      siguiente:svg(T('M19.5 11.5 L32 24 L19.5 36.5','lila',7.4)),
      altavoz:svg(F(ALTAVOZ,'lila',{sj:1.5})+B(16,18,5,2.6,-25)+T(ONDAS,'lila',4)),
      altavozClaro:svg(F(ALTAVOZ,'blanco',{sj:1.5})+T(ONDAS,'blanco',4)),
      sonido:svg('<g class="son-cuerpo">'+F(ALTAVOZ,'lila',{sj:1.5})+B(16,18,5,2.6,-25)+'</g><g class="son-ondas">'+T(ONDAS,'lila',4)+'</g><g class="son-x">'+T('M34 19 L43 28 M43 19 L34 28','coral',4.2)+'</g>'),
      sonidoNo:svg(F(ALTAVOZ,'lila',{sj:1.5})+B(16,18,5,2.6,-25)+T('M34 19 L43 28 M43 19 L34 28','coral',4.2)),
      candado:svg(T('M16.5 22 V17 a7.5 7.5 0 0 1 15 0 V22','lila',4.6)+F('M10 26.5a5.5 5.5 0 0 1 5.5-5.5h17a5.5 5.5 0 0 1 5.5 5.5v9a6.5 6.5 0 0 1-6.5 6.5h-15A6.5 6.5 0 0 1 10 35.5z','lila')+'<path d="M24 28.5a2.8 2.8 0 0 1 1.6 5.1V37h-3.2v-3.4A2.8 2.8 0 0 1 24 28.5z" fill="#fff" opacity=".85"/>'+B(17,25.5,6,2.4,0,'.9')),
      play:svg(F('M17 13.5Q17 9 21 11.3L37.2 21.3Q41 24 37.2 26.7L21 36.7Q17 39 17 34.5Z','lila',{sj:2})+B(21.5,17,3.4,2,30)),
      playClaro:svg(F('M17 13.5Q17 9 21 11.3L37.2 21.3Q41 24 37.2 26.7L21 36.7Q17 39 17 34.5Z','blanco',{sj:2})),
      otraVez:svg(T('M35.6 25 A12 12 0 1 1 30.4 14.3','lila',6.2)+F('M27.6 9.2 L37.2 13.2 L31.1 21.2 Z','lila',{sj:3})),
      deshacer:svg(T('M17 18.5 H29 a9 9 0 0 1 0 18 H21','lila',6.2)+F('M8.8 18.5 L18 11 L18 26 Z','lila',{sj:3.4})),
      estrella:svg(F(STAR,'oro',{sj:3.6})+B(17.5,17.5,4.6,2.6,-35)),
      estrellaVacia:svg(F(STAR,'vacia',{sj:3.6})+B(17.5,17.5,4.6,2.6,-35,'.7')),
      check:svg(T('M12.5 25.5 L20.5 33.5 L36 15.5','menta',7.6)),
      checkClaro:svg(T('M12.5 25.5 L20.5 33.5 L36 15.5','blanco',7.2)),
      casa:svg(F('M11 23.2a3 3 0 0 1 1-2.2l10-8.8a3 3 0 0 1 4 0l10 8.8a3 3 0 0 1 1 2.2V36a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z','lila',{sj:2})+F('M20.5 40V31a3.5 3.5 0 0 1 7 0v9z','oro')+B(18,21,5,2.4,-35)),
      mas:svg(F('M20.5 10.5h7a1 1 0 0 1 1 1v9h9a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-9v9a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-9h-9a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h9v-9a1 1 0 0 1 1-1z','lila',{sj:2.6})+B(23.2,15,2,3.4)),
      basura:svg(F('M12.5 17h23l-2 19.5a4.5 4.5 0 0 1-4.5 4h-10a4.5 4.5 0 0 1-4.5-4z','coral',{sj:1.6})+F('M10 12.5a2.5 2.5 0 0 1 2.5-2.5h7a3 3 0 0 1 3-2.5h3a3 3 0 0 1 3 2.5h7a2.5 2.5 0 0 1 2.5 2.5v.5a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z','coral')+'<path d="M19.5 22.5l.6 13M28.5 22.5l-.6 13" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>'+B(16.5,21,2.4,5)),
      guardar:svg(T('M10.5 29 v5 a5 5 0 0 0 5 5 h17 a5 5 0 0 0 5 -5 v-5','lila',5.4)+F('M21 8.5h6a1 1 0 0 1 1 1V20h5.2c.9 0 1.3 1 .7 1.7l-9.2 9.6a1 1 0 0 1-1.4 0l-9.2-9.6c-.6-.7-.2-1.7.7-1.7H20V9.5a1 1 0 0 1 1-1z','menta',{sj:2})+B(23,13,1.6,3)),
      borrador:svg('<g transform="rotate(-38 24 24)">'+F('M9 18a5 5 0 0 1 5-5h9v22h-9a5 5 0 0 1-5-5z','rosa')+F('M23 13h11a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5H23z','blanco')+B(15,17,4,1.8,0)+'</g>'),
      chispa:svg(F('M24 5.5c1.3 10.6 6 15.4 18.5 18.5C30 27.1 25.3 31.9 24 42.5 22.7 31.9 18 27.1 5.5 24 18 20.9 22.7 16.1 24 5.5z','oro')+B(21,17,1.6,4,0,'.9')+'<path d="M39 6.5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#B7A9FF"/>'),
      es:svg(F('M6 15a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7H22l-7 6v-6h-2a7 7 0 0 1-7-7z','lila')+'<text x="24" y="27.5" text-anchor="middle" font-family="ui-rounded,SF Pro Rounded,Nunito,Arial Rounded MT Bold,sans-serif" font-weight="900" font-size="15" fill="#fff">ES</text>'),
      en:svg(F('M6 15a7 7 0 0 1 7-7h22a7 7 0 0 1 7 7v14a7 7 0 0 1-7 7h-2v6l-7-6H13a7 7 0 0 1-7-7z','menta')+'<text x="24" y="27.5" text-anchor="middle" font-family="ui-rounded,SF Pro Rounded,Nunito,Arial Rounded MT Bold,sans-serif" font-weight="900" font-size="15" fill="#fff">EN</text>')
    };
    return I;
  })();
  function icoUI(nombre,clase){
    var s=ICO[nombre]; if(!s) return '';
    return clase? s.replace('class="ico"','class="ico '+clase+'"') : s;
  }
