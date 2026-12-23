  /* =====================================================================
     MÁS PERSONAJES, «COMO YO» Y FONDOS (amplía 41-avatares.js)
     Un perfil guarda pj:{id,s,m,g} y, solo si se usan:
       x = 'piel.peinado.pelo.ropa.cara' (índices) cuando id es 'yo'
       f = fondo del retrato
     Todo pasa por pjLimpio(): solo valores de las listas.
     ===================================================================== */
  var AV_MECHON=`<path d="M30 34 Q40 27 52 28" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/>`;
  function avCapul(c){ return `<path d="M21 52 Q24 27 50 26 Q76 27 79 52 Q68 37 50 40 Q36 38 21 52 Z" fill="${c}"/>${AV_MECHON}`; }
  function avPar(f){ return f(1)+`<g transform="translate(100 0) scale(-1 1)">${f(-1)}</g>`; }   // dibuja el lado izquierdo y su reflejo
  function avMejillas(y){ return `<circle cx="30" cy="${y}" r="4.6" fill="${AV_ROSA}" opacity=".55"/><circle cx="70" cy="${y}" r="4.6" fill="${AV_ROSA}" opacity=".55"/>`; }
  function avFlor(x,y,c,e){ return `<g transform="translate(${x} ${y}) scale(${e||1})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4.6" rx="3.4" ry="4.6" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2.8" fill="#FFD43B"/></g>`; }
  function avEstrella(x,y,r,c){ var d='',i; for(i=0;i<10;i++){ var a=-Math.PI/2+i*Math.PI/5, q=i%2?r*.5:r; d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`; }
  function avCorazon(x,y,e,c){ return `<path transform="translate(${x} ${y}) scale(${e})" d="M0 7C-9 1-8-6-3.6-6-1.4-6 0-4.4 0-3 0-4.4 1.4-6 3.6-6 8-6 9 1 0 7Z" fill="${c}"/>`; }

  var AV_EXTRA={
    /* --- animales --- */
    hocico:c=>({m:`<ellipse cx="50" cy="73" rx="16" ry="11.5" fill="${c}"/>`,f:`<ellipse cx="50" cy="65.5" rx="5" ry="3.7" fill="${AV_OSC}"/><ellipse cx="48.6" cy="64.4" rx="1.6" ry="1" fill="#fff" opacity=".6"/>`}),
    orejasPerro:c=>({f:avPar(()=>`<path d="M31 34 Q14 32 13 52 Q13 70 22 70 Q31 66 31 50 Z" fill="${avDk(c)}" transform="translate(0 2)"/><path d="M31 34 Q14 32 13 52 Q13 70 22 70 Q31 66 31 50 Z" fill="${c}"/>`)}),
    orejasOso:c=>({b:avPar(()=>`<circle cx="26" cy="35" r="12" fill="${c}"/><circle cx="26" cy="36" r="6.4" fill="${avDk(c,.22)}"/>`)}),
    orejasKoala:c=>({b:avPar(()=>`<circle cx="19" cy="45" r="15" fill="${avDk(c)}" transform="translate(0 2)"/><circle cx="19" cy="45" r="15" fill="${c}"/><circle cx="20" cy="47" r="9" fill="#FFC9D6"/>`),
      f:`<ellipse cx="50" cy="64.5" rx="5.6" ry="6.4" fill="${AV_OSC}"/><ellipse cx="48.4" cy="62" rx="1.6" ry="2" fill="#fff" opacity=".5"/>`}),
    melena:c=>({b:[150,180,210,240,270,300,330,0,30].map(a=>{ var r=a*Math.PI/180; return `<circle cx="${(50+32*Math.cos(r)).toFixed(1)}" cy="${(58+32*Math.sin(r)).toFixed(1)}" r="10.5" fill="${a%60?c:avDk(c,.12)}"/>`; }).join('')+avPar(()=>`<circle cx="30" cy="36" r="7" fill="#FFC861"/>`)}),
    parchesPanda:()=>({m:`<ellipse cx="38" cy="59" rx="9.6" ry="11" fill="#4A4D60" transform="rotate(18 38 59)"/><ellipse cx="62" cy="59" rx="9.6" ry="11" fill="#4A4D60" transform="rotate(-18 62 59)"/>`,f:`<ellipse cx="50" cy="67" rx="4.4" ry="3.2" fill="${AV_OSC}"/>`}),
    zorro:c=>({b:avPar(()=>`<path d="M22 50 L20 14 L46 33 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M20.6 26 L20 14 L29.5 20.6 Z" fill="#5A3A3A"/><path d="M27 39 L27 25 L38 33 Z" fill="#FFE3D0"/>`),
      m:`<path d="M21 63 Q37 61 50 73 Q63 61 79 63 Q75 88 50 89.5 Q25 88 21 63 Z" fill="#FFF4EA"/>${avMejillas(70)}`,f:`<ellipse cx="50" cy="66.5" rx="4.6" ry="3.4" fill="${AV_OSC}"/>`}),
    rana:c=>({b:avPar(()=>`<circle cx="33" cy="33" r="12.5" fill="${c}"/>`),f:avPar(()=>`<circle cx="33" cy="32" r="8.4" fill="#fff"/><circle cx="34.4" cy="33" r="4.8" fill="${AV_OSC}"/>`)+`<circle cx="36" cy="31" r="1.7" fill="#fff"/><circle cx="67" cy="31" r="1.7" fill="#fff"/><circle cx="46.5" cy="62" r="1.2" fill="${avDk(c,.4)}"/><circle cx="53.5" cy="62" r="1.2" fill="${avDk(c,.4)}"/>`}),
    unicornio:()=>({b:avPar(()=>`<path d="M24 46 L23 20 L42 33 Z" fill="#F7F2FF" stroke="#F7F2FF" stroke-width="3" stroke-linejoin="round"/><path d="M28 38 L27.5 27 L36 33 Z" fill="#FFB3C7"/>`)+`<circle cx="80" cy="46" r="10" fill="#FF9EC7"/><circle cx="85" cy="61" r="9" fill="#B79BFF"/><circle cx="82" cy="75" r="8" fill="#8ED8F8"/>`,
      m:`<ellipse cx="50" cy="75" rx="17" ry="11" fill="#FFD9E6"/>`,
      f:`<path d="M44 33 L50 4 L56 33 Z" fill="#FFC83A" stroke="#FFC83A" stroke-width="2" stroke-linejoin="round"/><path d="M46.4 25 L54.6 21 M47.8 17 L53 14" stroke="#E5A61C" stroke-width="2.2" stroke-linecap="round"/><circle cx="38" cy="36" r="7.4" fill="#FF9EC7"/><circle cx="49" cy="34" r="7.4" fill="#B79BFF"/><circle cx="60" cy="36" r="6.6" fill="#8ED8F8"/>`}),
    dino:c=>({b:`<path d="M24 46 L18 28 L36 33 Z M34 34 L38 13 L51 28 Z M49 28 L62 13 L66 34 Z M64 33 L82 28 L76 46 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`,m:`<circle cx="29" cy="48" r="3" fill="#fff" opacity=".28"/><circle cx="70" cy="46" r="3.8" fill="#fff" opacity=".28"/><circle cx="62" cy="39" r="2.4" fill="#fff" opacity=".28"/>`,f:`<circle cx="46" cy="65" r="1.4" fill="${AV_OSC}" opacity=".55"/><circle cx="54" cy="65" r="1.4" fill="${AV_OSC}" opacity=".55"/>`}),
    pinguino:()=>({m:`<circle cx="38.5" cy="60" r="14" fill="#fff"/><circle cx="61.5" cy="60" r="14" fill="#fff"/><ellipse cx="50" cy="74" rx="20" ry="13.5" fill="#fff"/>${avMejillas(70)}`,f:`<path d="M42 66 Q50 61 58 66 Q54 75 50 75 Q46 75 42 66 Z" fill="#FF9F2E"/><path d="M42 66 Q50 69 58 66" stroke="#E07F12" stroke-width="1.8" fill="none"/>`}),
    buho:c=>({b:avPar(()=>`<path d="M21 50 L19 19 L45 32 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`),m:`<circle cx="37.5" cy="58" r="14.5" fill="#FFF0D6"/><circle cx="62.5" cy="58" r="14.5" fill="#FFF0D6"/><path d="M40 80q3 4 6 0M47 84q3 4 6 0M54 80q3 4 6 0" stroke="${avDk(c,.25)}" stroke-width="2" fill="none" stroke-linecap="round"/>`,f:`<path d="M44.5 64 Q50 61 55.5 64 L50 73 Z" fill="#FFB224"/>`}),
    rayasTigre:()=>({m:`<g stroke="#5A3A3A" stroke-width="3.6" stroke-linecap="round"><path d="M50 33v9M41 35l2 7M59 35l-2 7M22 55l8 1.6M21.6 63l7 .4M78 55l-8 1.6M78.4 63l-7 .4"/></g>`}),
    cuernos:c=>({b:avPar(()=>`<path d="M38 36 Q17 31 16 8 Q26 23 47 28 Z" fill="${c}" stroke="${avDk(c,.2)}" stroke-width="1.4" stroke-linejoin="round"/>`)}),

    /* --- peinados --- */
    peloLado:c=>({m:`<path d="M20 55 Q18 25 50 24 Q82 25 80 55 Q78 41 69 36 Q50 45 33 34 Q23 41 20 55 Z" fill="${c}"/>${AV_MECHON}`}),
    peloPuntas:c=>({m:`<path d="M20 53 L20 37 L29 38 L31 23 L41 30 L50 17 L59 30 L69 23 L71 38 L80 37 L80 53 Q69 38 50 41 Q31 38 20 53 Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`}),
    peloRizos:c=>({b:[[19,60,10],[21,45,12],[31,31,13],[50,24,14],[69,31,13],[79,45,12],[81,60,10]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="${c}"/>`).join(''),m:[[29,42,7],[39,37,7.4],[50,35,7.6],[61,37,7.4],[71,42,7]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="${c}"/>`).join('')+`<path d="M34 28Q41 22 48 23" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".22"/>`}),
    peloTrenzas:c=>({b:avPar(()=>`<circle cx="19" cy="58" r="8" fill="${c}"/><circle cx="18" cy="70" r="7.2" fill="${avDk(c,.1)}"/><circle cx="20" cy="81" r="6.2" fill="${c}"/><rect x="15" y="85" width="10" height="4.6" rx="2.3" fill="#FF6F91"/>`),m:avCapul(c)}),
    peloMelena:c=>({b:`<path d="M16 58 Q15 24 50 22 Q85 24 84 58 L85 78 Q77 86 69 80 H31 Q23 86 15 78 Z" fill="${c}"/>`,m:avCapul(c)}),
    peloCola:c=>({b:`<path d="M68 30 Q99 26 93 60 Q90 76 80 76 Q86 58 72 46 Z" fill="${c}"/><circle cx="76" cy="37" r="4.4" fill="#FFC83A"/>`,m:avCapul(c)}),
    peloMono:c=>({b:`<circle cx="50" cy="21" r="12.5" fill="${c}"/><rect x="42" y="29" width="16" height="5" rx="2.5" fill="#FF6F91"/>`,m:avCapul(c)}),
    peloMonitos:c=>({b:avPar(()=>`<circle cx="25" cy="30" r="11.5" fill="${c}"/>`),m:avCapul(c)}),
    peloFleco:c=>({b:`<path d="M17 60 Q15 24 50 22 Q85 24 83 60 L85 94 H15 Z" fill="${avDk(c)}"/>`,m:`<path d="M19 60 Q17 25 50 24 Q83 25 81 60 L77 45 Q50 50 23 45 Z" fill="${c}"/>${AV_MECHON}`}),

    /* --- fantasía y oficios --- */
    alas:c=>({b:avPar(()=>`<ellipse cx="15" cy="56" rx="10" ry="19" fill="${c}" transform="rotate(-24 15 56)"/><ellipse cx="17" cy="76" rx="8" ry="11" fill="${avDk(c,.08)}" transform="rotate(30 17 76)"/>`)}),
    estrellaMar:()=>({f:avEstrella(70,34,9,'#FF9F2E')+`<circle cx="70" cy="34" r="1.5" fill="#fff" opacity=".7"/><circle cx="30" cy="38" r="3.4" fill="#fff"/><circle cx="36" cy="33.5" r="3" fill="#fff"/>`}),
    frente:()=>({f:`<path d="M21 49 Q50 33 79 49 L78 43 Q50 27 22 43 Z" fill="#fff"/><circle cx="50" cy="35" r="8" fill="#C9D2E2"/><circle cx="50" cy="35" r="5.4" fill="#EAF6FF"/><path d="M47 34q2-3 5-2" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}),
    vincha:c=>({f:`<path d="M20.6 52 Q50 34 79.4 52 L78 44 Q50 26 22 44 Z" fill="${c}"/><path d="M24 45.4 Q50 29.6 76 45.4" stroke="#fff" stroke-width="1.8" fill="none" opacity=".7"/>`}),
    balon:()=>({f:`<circle cx="75" cy="80" r="12.4" fill="#C9D2E2"/><circle cx="75" cy="79" r="12" fill="#fff"/><path d="M75 73.6l5 3.7-1.9 5.9h-6.2L70 77.3Z" fill="${AV_OSC}"/><path d="M75 73.6V67M80 77.3l6-2.2M78.1 83.2l3.6 5M71.9 83.2l-3.6 5M70 77.3l-6-2.2" stroke="${AV_OSC}" stroke-width="1.8"/>`}),
    tiara:()=>({f:`<path d="M31 37 Q50 27 69 37 L67 27 L59 31 L50 18 L41 31 L33 27 Z" fill="#FFC83A" stroke="#FFC83A" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="27.4" r="3" fill="#FF6F91"/><circle cx="50" cy="17" r="2.4" fill="#FFF3B0"/>`}),
    piloto:()=>({m:`<path d="M20 60 Q17 25 50 24 Q83 25 80 60 L74 62 Q74 41 50 40 Q26 41 26 62 Z" fill="#8A5A34"/><path d="M20 58v14q0 5 5 4l3-14ZM80 58v14q0 5-5 4l-3-14Z" fill="#7A4D2B"/>`,f:`<rect x="21" y="33" width="58" height="5" rx="2.5" fill="#4A3426"/><circle cx="39" cy="35" r="9.4" fill="#C9D2E2"/><circle cx="61" cy="35" r="9.4" fill="#C9D2E2"/><circle cx="39" cy="35" r="6.6" fill="#8ED8F8"/><circle cx="61" cy="35" r="6.6" fill="#8ED8F8"/><path d="M35 34q2-4 5-3M57 34q2-4 5-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`}),
    bombero:()=>({f:`<path d="M23 44 Q22 15 50 14 Q78 15 77 44 Z" fill="#E03A3C"/><path d="M50 14v28M35 18q-6 10-5 25M65 18q6 10 5 25" stroke="#B82A2E" stroke-width="2.6" fill="none"/><path d="M12 45 Q50 33 88 45 Q86 51 80 50 Q50 41 20 50 Q14 51 12 45 Z" fill="#C93A3A"/><path d="M41 21h18v10q0 7-9 10-9-3-9-10Z" fill="#FFC83A"/>${avEstrella(50,29,5,'#fff')}`}),
    paja:()=>({f:`<path d="M31 36 Q31 14 50 14 Q69 14 69 36 Z" fill="#F2C14E"/><path d="M37 20h26M34 26h32" stroke="#D9A32E" stroke-width="1.8" stroke-dasharray="4 3"/><rect x="31" y="29" width="38" height="6" fill="#F0484A"/><ellipse cx="50" cy="38.6" rx="39" ry="7.6" fill="#D9A32E"/><ellipse cx="50" cy="37" rx="39" ry="7.6" fill="#F7D06B"/><path d="M31 35 Q50 41 69 35 V31 Q50 37 31 31Z" fill="#F0484A"/>`}),
    explorador:()=>({f:`<path d="M30 37 Q30 15 50 15 Q70 15 70 37 Z" fill="#7FA05A"/><path d="M18 43 Q24 32 50 32 Q76 32 82 43 Q66 38 50 38 Q34 38 18 43 Z" fill="#66854A"/><path d="M30 34 Q50 27 70 34 V29 Q50 22 30 29Z" fill="#F2C14E"/><path d="M64 28 Q74 14 80 18 Q76 26 66 31Z" fill="#E84A5F"/>`}),

    /* --- adornos nuevos --- */
    coronaFlores:()=>({f:avFlor(24,44,'#FF8FB0')+avFlor(33,34,'#8ED8F8')+avFlor(44,28.5,'#FFB86B')+avFlor(56,28.5,'#FF8FB0')+avFlor(67,34,'#B79BFF')+avFlor(76,44,'#8ED8F8')}),
    lazoGrande:c=>({f:`<path d="M50 24 L30 11 Q23 24 30 37 Z M50 24 L70 11 Q77 24 70 37 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M33 20q6 1 10 3M67 20q-6 1-10 3" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5" fill="none"/><circle cx="50" cy="24" r="6" fill="${avDk(c)}"/>`}),
    diademaGato:()=>({f:avPar(()=>`<path d="M23 36 L27 11 L44 27 Z" fill="#3B3655" stroke="#3B3655" stroke-width="3" stroke-linejoin="round"/><path d="M29 30 L30.6 20 L38 27 Z" fill="#FF9EC7"/>`)+`<path d="M20 48 Q26 26 50 26 Q74 26 80 48" stroke="#3B3655" stroke-width="4" fill="none" stroke-linecap="round"/>`}),
    diademaConejo:()=>({f:avPar(()=>`<ellipse cx="38" cy="17" rx="7" ry="16" fill="#fff" transform="rotate(-8 38 17)"/><ellipse cx="38" cy="18" rx="3.4" ry="11" fill="#FFB3C7" transform="rotate(-8 38 18)"/>`)+`<path d="M20 48 Q26 28 50 28 Q74 28 80 48" stroke="#FF9EC7" stroke-width="4" fill="none" stroke-linecap="round"/>`}),
    gorroLana:c=>({f:`<path d="M22 42 Q22 16 50 16 Q78 16 78 42 Z" fill="${c}"/><path d="M27 32 L34 25 L41 32 L48 25 L55 32 L62 25 L69 32" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/><rect x="18" y="37" width="64" height="11" rx="5.5" fill="${avDk(c)}"/><circle cx="50" cy="13" r="8" fill="#fff"/>`}),
    gafasColor:c=>({f:`<circle cx="39" cy="58" r="9.8" fill="${c}" opacity=".16"/><circle cx="61" cy="58" r="9.8" fill="${c}" opacity=".16"/><circle cx="39" cy="58" r="9.8" fill="none" stroke="${c}" stroke-width="3.2"/><circle cx="61" cy="58" r="9.8" fill="none" stroke="${c}" stroke-width="3.2"/><path d="M48.6 57h2.8" stroke="${c}" stroke-width="3"/>`}),
    gafasCorazon:()=>({f:avCorazon(38,58,1.6,'#F0484A')+avCorazon(62,58,1.6,'#F0484A')+`<path d="M46 55h8" stroke="#F0484A" stroke-width="3"/><path d="M29 53q2-3 5-2M53 53q2-3 5-2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`}),
    gafasEstrella:()=>({f:avEstrella(38,58,11.5,'#FFB224')+avEstrella(62,58,11.5,'#FFB224')+`<circle cx="38" cy="58" r="5" fill="${AV_OSC}"/><circle cx="62" cy="58" r="5" fill="${AV_OSC}"/><circle cx="39.4" cy="56.4" r="1.6" fill="#fff"/><circle cx="63.4" cy="56.4" r="1.6" fill="#fff"/>`}),
    caritaGato:()=>({f:`<path d="M45.6 64 H54.4 L50 69 Z" fill="#F0567E"/><path d="M36 67 L23 64 M36 71 L23 72 M64 67 L77 64 M64 71 L77 72" stroke="#3B3655" stroke-width="2.4" stroke-linecap="round"/>`}),
    mariposa:()=>({m:avPar(()=>`<path d="M49 52 Q36 36 27 46 Q21 56 30 61 Q24 70 33 74 Q43 74 49 60 Z" fill="#B79BFF"/><circle cx="29" cy="50" r="2.4" fill="#FFE680"/><circle cx="33" cy="69" r="2.6" fill="#FF9EC7"/>`)})
  };
  Object.keys(AV_EXTRA).forEach(function(k){ AV_ACC[k]=AV_EXTRA[k]; });
  AV_OJOS.grandes=[39,61].map(x=>`<circle cx="${x}" cy="58" r="7.6" fill="#fff"/><circle cx="${x}" cy="58.4" r="5" fill="${AV_OSC}"/><circle cx="${x+1.7}" cy="56.4" r="1.9" fill="#fff"/>`).join('');
  AV_OJOS.nada='';
  AV_OJOS.guino=`<circle cx="39" cy="58" r="4.8" fill="${AV_OSC}"/><circle cx="40.6" cy="56.2" r="1.9" fill="#fff"/><path d="M55 59 Q61 53 67 59" stroke="${AV_OSC}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  AV_BOCAS.ancha=`<path d="M35 68 Q50 84 65 68" stroke="${AV_OSC}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  AV_BOCAS.lengua=`<path d="M41 70 Q50 78 59 70" stroke="${AV_OSC}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M47 74.5h8v3.6q0 4-4 4t-4-4Z" fill="${AV_ROSA}"/>`;
  AV_SOMBREROS=AV_SOMBREROS.concat(['tiara','bombero','paja','explorador','coronaFlores','lazoGrande','diademaGato','diademaConejo','gorroLana','audifonos','vincha','frente']);
  AV_MASCARAS=AV_MASCARAS.concat(['gafasColor','gafasCorazon','gafasEstrella','caritaGato','mariposa']);
  AV_OP_SOMBRERO=AV_OP_SOMBRERO.slice(0,2).concat([['coronaFlores','Corona de flores'],['lazoGrande|#FF6F91','Moño rosado'],['lazoGrande|#4DA3FF','Moño azul'],['diademaGato','Orejas de gato'],['diademaConejo','Orejas de conejo'],['tiara','Tiara'],['gorroLana|#3DBE6E','Gorro de lana'],['paja','Sombrero de paja'],['bombero','Casco de bombero'],['audifonos','Audífonos']],AV_OP_SOMBRERO.slice(2));
  AV_OP_MASCARA=AV_OP_MASCARA.slice(0,2).concat([['gafasCorazon','Gafas de corazón'],['gafasEstrella','Gafas de estrella'],['gafasColor|#F0484A','Gafas rojas'],['gafasColor|#1E9E6A','Gafas verdes'],['caritaGato','Carita de gato'],['mariposa','Mariposa']],AV_OP_MASCARA.slice(2));

  AV_PJ=AV_PJ.concat([
    {id:'perrito',n:'Perrito',piel:'#E9B777',bg:'#CDEBFF',ropa:'#F0484A',acc:['hocico|#FFF0DC','orejasPerro|#A8693A'],boca:'lengua',sinCejas:1},
    {id:'osito',n:'Osito',piel:'#B87A4B',bg:'#FFE9B8',ropa:'#3DBE6E',acc:['orejasOso|#B87A4B','hocico|#EBC9A3'],boca:'sonrisa',sinCejas:1},
    {id:'leon',n:'León',piel:'#FFC861',bg:'#D6F0C2',ropa:'#4DA3FF',acc:['melena|#D9742B','hocico|#FFF0DC'],boca:'sonrisa',sinCejas:1},
    {id:'tigre',n:'Tigre',piel:'#FF9F45',bg:'#C9F0D8',ropa:'#8B5CF6',acc:['orejasOso|#FF9F45','rayasTigre','hocico|#FFF4EA'],boca:'abierta',sinCejas:1},
    {id:'panda',n:'Panda',piel:'#FFFFFF',bg:'#BFEBCB',ropa:'#FF8FB0',acc:['orejasOso|#4A4D60','parchesPanda'],ojos:'grandes',boca:'sonrisa',sinCejas:1},
    {id:'zorro',n:'Zorro',piel:'#F58A3C',bg:'#D9E8FF',ropa:'#1E9E8A',acc:['zorro|#F58A3C'],boca:'sonrisa',sinCejas:1},
    {id:'koala',n:'Koala',piel:'#A9B4C6',bg:'#FFE3C9',ropa:'#FFB224',acc:['orejasKoala|#A9B4C6'],boca:'sonrisa',sinCejas:1},
    {id:'rana',n:'Rana',piel:'#6CC95E',bg:'#FFF0A8',ropa:'#FF7A59',acc:['rana|#6CC95E'],ojos:'nada',boca:'ancha',sinCejas:1},
    {id:'pinguino',n:'Pingüino',piel:'#3F5088',bg:'#D3F1FF',ropa:'#F0484A',acc:['pinguino'],boca:'nada',sinCejas:1},
    {id:'buho',n:'Búho',piel:'#9A6B4A',bg:'#DAD6FF',ropa:'#FFB224',acc:['buho|#9A6B4A'],ojos:'grandes',boca:'nada',sinCejas:1},
    {id:'unicornio',n:'Unicornio',piel:'#F7F2FF',bg:'#FFDDF0',ropa:'#8ED8F8',acc:['unicornio'],boca:'sonrisa',sinCejas:1},
    {id:'dinosaurio',n:'Dinosaurio',piel:'#5CC48E',bg:'#FFE3C2',ropa:'#FF7A59',acc:['dino|#2E9C8F'],boca:'risa',sinCejas:1},
    {id:'dragon',n:'Dragón',piel:'#E5646E',bg:'#FFE9A8',ropa:'#6B4BD6',acc:['dino|#FFB224','cuernos|#FFF1CF'],boca:'risa'},
    {id:'hada',n:'Hada',piel:'#F6CFAF',bg:'#DDF7D9',ropa:'#FF8FD0',acc:['alas|#C9F3FF','peloMono|#C0682E','coronaFlores'],boca:'risa'},
    {id:'sirena',n:'Sirena',piel:'#C68A5E',bg:'#B8ECF2',ropa:'#17A9A0',acc:['peloLargo|#8A2F4C','estrellaMar'],boca:'sonrisa'},
    {id:'bombera',n:'Bombera',piel:'#E0A57A',bg:'#FFD9C2',ropa:'#F2B824',acc:['peloMelena|#4A3426','bombero'],boca:'sonrisa'},
    {id:'doctora',n:'Doctora',piel:'#8A5534',bg:'#CFF1F0',ropa:'#FFFFFF',acc:['peloRizos|#2D2F3E','frente'],boca:'sonrisa'},
    {id:'futbolista',n:'Futbolista',piel:'#A86B45',bg:'#C4EFB8',ropa:'#FFD43B',acc:['peloPuntas|#2D2F3E','vincha|#3A7AF0','balon'],boca:'risa'},
    {id:'bailarina',n:'Bailarina',piel:'#6E4429',bg:'#FFD6E7',ropa:'#FF8FB0',acc:['peloMono|#2D2F3E','tiara'],boca:'sonrisa'},
    {id:'piloto',n:'Piloto',piel:'#F6CFAF',bg:'#BFE1FF',ropa:'#B8763A',acc:['piloto'],boca:'risa'},
    {id:'granjera',n:'Granjera',piel:'#F6CFAF',bg:'#DDF0B4',ropa:'#4D8DF5',acc:['peloTrenzas|#C0682E','paja','pecas'],boca:'risa'},
    {id:'exploradora',n:'Exploradora',piel:'#C68A5E',bg:'#E6DDB8',ropa:'#7FA05A',acc:['peloCola|#2D2F3E','explorador'],boca:'abierta'}
  ]);
  AV_GENERO.hada=AV_GENERO.sirena=AV_GENERO.bombera=AV_GENERO.doctora=AV_GENERO.bailarina=AV_GENERO.granjera=AV_GENERO.exploradora='f';

  /* Grupos del taller (orden en que se ven). */
  var AV_GRUPOS=[
    ['animales','Animales',['gatito','perrito','conejito','osito','leon','unicornio','panda','zorro','dinosaurio','rana','koala','tigre','pinguino','buho']],
    ['fantasia','Fantasía',['hada','mago','sirena','dragon','reina','rey','heroe','robot','marciano','pirata','ninja','vikingo']],
    ['oficios','Oficios',['astronauta','bombera','doctora','futbolista','bailarina','chef','piloto','pintor','granjera','exploradora','detective','vaquero','dj','payaso','rockero','fiestero']],
    ['familia','Familia',['nina','nino','bebe','mujer','hombre','abuela','abuelo','graduado']]
  ];

  /* ---------- «COMO YO» ---------- */
  var YO_PIEL=[['#FFE0CC','Piel muy clara'],['#F6CFAF','Piel clara'],['#E8B78E','Piel trigueña'],['#D29A6C','Piel canela'],['#B57A4E','Piel morena clara'],['#96613D','Piel morena'],['#74472B','Piel oscura'],['#54321F','Piel muy oscura']];
  var YO_PEINADO=[['peloCorto','Corto'],['peloLado','De lado'],['peloPuntas','Con puntas'],['peloRizos','Rizos'],['peloLargo','Largo'],['peloMelena','Melena'],['coletas','Colitas'],['peloTrenzas','Trenzas'],['peloCola','Cola de caballo'],['peloMono','Moña'],['peloMonitos','Dos moñitos'],['peloFleco','Con capul'],['','Sin pelo']];
  var YO_PELO=[['#2D2F3E','Negro'],['#4A3426','Castaño oscuro'],['#7A4A24','Castaño'],['#C0682E','Rojizo'],['#E8B04A','Rubio'],['#B8BCCB','Gris'],['#FF7EB6','Rosado'],['#7F62E6','Morado']];
  var YO_ROPA=[['#F0484A','Rojo'],['#FF8A3D','Naranja'],['#FFC83A','Amarillo'],['#3DBE6E','Verde'],['#1FB5AE','Turquesa'],['#3A7AF0','Azul'],['#8B5CF6','Morado'],['#FF7EB6','Rosado']];
  var YO_CARA=[['normal','sonrisa','','Contento'],['normal','risa','','Riendo'],['feliz','risa','','Muy feliz'],['guino','sonrisa','','Guiño'],['normal','lengua','','Con lengua'],['normal','risa','pecas','Con pecas'],['normal','o','','Sorprendido'],['feliz','sonrisa','pecas','Dulce']];
  var YO_LISTAS=[YO_PIEL,YO_PEINADO,YO_PELO,YO_ROPA,YO_CARA];
  function yoPartes(x){ var a=(typeof x==='string' && /^\d{1,2}(\.\d{1,2}){4}$/.test(x))?x.split('.').map(Number):[2,0,1,5,0]; return a.map(function(v,i){ return v<YO_LISTAS[i].length?v:0; }); }
  function avYo(x){
    var a=yoPartes(x), pelo=YO_PELO[a[2]][0], h=YO_PEINADO[a[1]][0], c=YO_CARA[a[4]], acc=[]; if(h) acc.push(h+'|'+pelo); if(c[2]) acc.push(c[2]);
    return {id:'yo'+a.join('.'),n:'Yo',piel:YO_PIEL[a[0]][0],bg:'#CFE6FF',ropa:YO_ROPA[a[3]][0],acc:acc,cejas:h?avDk(pelo,.1):'#5A3A22',ojos:c[0],boca:c[1]};
  }
  /* Personaje dibujable de un pj guardado. */
  function avDe(pj){ if(!pj) return null; return pj.id==='yo'?avYo(pj.x):avPorId(pj.id); }

  /* ---------- FONDOS DEL RETRATO (dentro del círculo de radio 49) ---------- */
  function avSuelo(y,c){ var d=Math.sqrt(49*49-(y-50)*(y-50)); return `<path d="M${(50-d).toFixed(1)} ${y}Q50 ${y-9} ${(50+d).toFixed(1)} ${y}A49 49 0 0 1 ${(50-d).toFixed(1)} ${y}Z" fill="${c}"/>`; }
  var AV_FONDOS={
    estrellas:['Noche','#2F3570',()=>avEstrella(16,40,4,'#FFE680')+avEstrella(82,26,5,'#FFE680')+avEstrella(27,19,3.4,'#fff')+`<circle cx="69" cy="12" r="1.6" fill="#fff"/><circle cx="90" cy="46" r="1.6" fill="#fff"/><circle cx="10" cy="58" r="1.5" fill="#fff"/><circle cx="38" cy="8" r="1.5" fill="#fff"/>`],
    mar:['Mar','#8FDCF5',()=>avSuelo(56,'#3FA9DD')+avSuelo(68,'#2C8AC4')+`<circle cx="80" cy="26" r="7.5" fill="#FFD43B"/><path d="M9 47q5-6 9 0-4 6-9 0l-4-4v8Z" fill="#FF8A3D"/>`],
    selva:['Selva','#C6EFB0',()=>avSuelo(66,'#4FAE5B')+`<path d="M14 66V34M86 66V34" stroke="#8A5A34" stroke-width="4.6"/><circle cx="16" cy="31" r="11" fill="#3E9A50"/><circle cx="84" cy="31" r="11" fill="#3E9A50"/><circle cx="22" cy="24" r="8" fill="#5CC46A"/><circle cx="78" cy="24" r="8" fill="#5CC46A"/>`],
    arcoiris:['Arcoíris','#D6F0FF',()=>[['#F0484A',42],['#FFB224',37],['#3DBE6E',32],['#4DA3FF',27]].map(q=>`<path d="M${50-q[1]} 58A${q[1]} ${q[1]} 0 0 1 ${50+q[1]} 58" stroke="${q[0]}" stroke-width="5.4" fill="none"/>`).join('')],
    corazones:['Corazones','#FFD6E4',()=>avCorazon(17,34,.95,'#FF7E9B')+avCorazon(83,32,1.1,'#FF7E9B')+avCorazon(30,15,.7,'#fff')+avCorazon(70,13,.7,'#fff')+avCorazon(9,56,.6,'#fff')+avCorazon(91,55,.6,'#fff')],
    nieve:['Nieve','#BFDDFF',()=>avSuelo(68,'#fff')+[[18,30,2.6],[30,15,2],[72,13,2.6],[84,32,2],[10,50,2],[91,50,2.6],[50,6,2]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#fff"/>`).join('')],
    castillo:['Castillo','#E9D8FF',()=>`<path d="M9 72V38h5v5h4v-5h5v5h4v-5h5v34ZM68 72V38h5v5h4v-5h5v5h4v-5h5v34Z" fill="#B79BFF"/><path d="M14 36l7-14 7 14ZM72 36l7-14 7 14Z" fill="#FF7EB6"/>`+avSuelo(70,'#8FD19A')],
    fiesta:['Fiesta','#FFF0B0',()=>[[15,36,'#F0484A'],[28,17,'#3A7AF0'],[72,15,'#3DBE6E'],[86,38,'#FF7EB6'],[9,54,'#8B5CF6'],[91,56,'#FF8A3D'],[50,6,'#8B5CF6'],[20,26,'#FFB224'],[80,25,'#8B5CF6']].map((q,i)=>i%2?`<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="${q[2]}"/>`:`<rect x="${q[0]-3}" y="${q[1]-2}" width="6" height="4" rx="1.4" fill="${q[2]}" transform="rotate(${i*37} ${q[0]} ${q[1]})"/>`).join('')]
  };
  /* Único filtro de un personaje guardado, importado o bajado de la nube. */
  function pjLimpio(pj){
    if(!esObjeto(pj) || typeof pj.id!=='string' || !avPorId(pj.id)) return null;
    var r={id:pj.id,s:segAcc('s',pj.s),m:segAcc('m',pj.m),g:generoDePj(pj)};
    if(pj.id==='yo') r.x=yoPartes(pj.x).join('.');
    if(typeof pj.f==='string' && segHasOwn(AV_FONDOS,pj.f)) r.f=pj.f;
    return r;
  }
