  /* =====================================================================
     REINO DE INVIERNO Y SUPERHÉROES (personajes originales de esta app)
     ===================================================================== */
  function avCopo(x,y,r,c){ return `<g transform="translate(${x} ${y})" stroke="${c||'#fff'}" stroke-width="${(r*.3).toFixed(1)}" stroke-linecap="round" fill="none">${[0,60,120].map(a=>`<path d="M0 ${-r}V${r}M${-r*.36} ${-r*.8}L0 ${-r*.45}L${r*.36} ${-r*.8}M${-r*.36} ${r*.8}L0 ${r*.45}L${r*.36} ${r*.8}" transform="rotate(${a})"/>`).join('')}</g>`; }
  function avRayo(x,y,e,c){ return `<path transform="translate(${x} ${y}) scale(${e})" d="M2-10L-6 2H-1L-3 10L6-3H1Z" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`; }
  var AV_MUNDOS={
    /* invierno */
    coronaCristal:()=>({f:`<path d="M27 40L32 20L39 32L43 12L50 27L57 12L61 32L68 20L73 40Q50 31 27 40Z" fill="#8FD8F5" stroke="#8FD8F5" stroke-width="2" stroke-linejoin="round"/><path d="M32 20L35 36L39 32ZM43 12L45 33L50 27ZM57 12L58 33L61 32ZM68 20L68 37L73 40Z" fill="#fff" opacity=".65"/><circle cx="50" cy="32" r="3" fill="#B79BFF"/>`}),
    diademaCopos:()=>({f:`<path d="M21 46Q28 28 50 28Q72 28 79 46" stroke="#B79BFF" stroke-width="3.6" fill="none" stroke-linecap="round"/><circle cx="50" cy="25" r="10" fill="#7F62E6"/>${avCopo(50,25,7)}<circle cx="29" cy="35" r="6" fill="#4DA3FF"/>${avCopo(29,35,4)}<circle cx="71" cy="35" r="6" fill="#4DA3FF"/>${avCopo(71,35,4)}`}),
    orejeras:c=>({f:`<path d="M20 55Q20 25 50 25Q80 25 80 55" stroke="#fff" stroke-width="5" fill="none"/>`+avPar(()=>`<circle cx="19" cy="60" r="10.5" fill="${avDk(c)}" transform="translate(0 1.6)"/><circle cx="19" cy="60" r="10.5" fill="${c}"/><circle cx="16" cy="56" r="3" fill="#fff" opacity=".45"/>`)}),
    cuelloPiel:()=>({m:'',f:[20,30,40,50,60,70,80].map((x,i)=>`<circle cx="${x}" cy="${[85,90,93,94,93,90,85][i]}" r="6.4" fill="#fff"/>`).join('')+`<path d="M24 88Q50 99 76 88" stroke="#DCE6F7" stroke-width="2" fill="none"/>`}),
    astas:()=>({b:avPar(()=>`<path d="M37 34Q30 24 27 9M31 22Q21 21 17 12M28.6 15Q34 12 35 6" stroke="#9A6B4A" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="17" cy="43" rx="10" ry="5.6" fill="#A8744B" transform="rotate(18 17 43)"/><ellipse cx="18" cy="43.4" rx="6" ry="3" fill="#FFC9D6" transform="rotate(18 18 43)"/>`)}),
    reno:()=>({m:`<ellipse cx="50" cy="74" rx="18" ry="12.5" fill="#F0D9BF"/>`,f:`<ellipse cx="50" cy="66" rx="6.4" ry="5" fill="#5A3A2E"/><ellipse cx="48" cy="64.4" rx="2" ry="1.3" fill="#fff" opacity=".6"/><path d="M24 85Q50 99 76 85L77 91Q50 104 23 91Z" fill="#7F62E6"/><circle cx="50" cy="93" r="5" fill="#FFC83A"/>`}),
    zorroArtico:()=>({b:avPar(()=>`<path d="M22 50L20 16L46 33Z" fill="#EAF1FC" stroke="#EAF1FC" stroke-width="3" stroke-linejoin="round"/><path d="M27 40L26 25L38 33Z" fill="#B9C8EE"/>`),m:`<path d="M21 63Q37 61 50 73Q63 61 79 63Q75 88 50 89.5Q25 88 21 63Z" fill="#fff"/>${avMejillas(70)}<path d="M44 32Q50 44 56 32Q58 40 50 46Q42 40 44 32Z" fill="#B9C8EE"/>`,f:`<ellipse cx="50" cy="66.5" rx="4.6" ry="3.4" fill="#4A5580"/>`}),
    foca:()=>({m:`<ellipse cx="43" cy="71" rx="9.6" ry="7.6" fill="#EDF2FB"/><ellipse cx="57" cy="71" rx="9.6" ry="7.6" fill="#EDF2FB"/><circle cx="33" cy="42" r="3" fill="#7F8DB0" opacity=".5"/><circle cx="66" cy="40" r="3.6" fill="#7F8DB0" opacity=".5"/><circle cx="58" cy="35" r="2" fill="#7F8DB0" opacity=".5"/>`,f:`<ellipse cx="50" cy="65" rx="5" ry="3.8" fill="${AV_OSC}"/><path d="M36 70L23 67M36 73.6L23 75M64 70L77 67M64 73.6L77 75" stroke="#5C6A90" stroke-width="1.8" stroke-linecap="round"/>`}),
    yeti:()=>({b:[150,180,210,240,270,300,330,0,30].map(a=>{ var r=a*Math.PI/180; return `<circle cx="${(50+29*Math.cos(r)).toFixed(1)}" cy="${(58+29*Math.sin(r)).toFixed(1)}" r="10" fill="#F2EEFF"/>`; }).join('')+avPar(()=>`<path d="M34 33Q22 27 23 15Q31 24 42 27Z" fill="#8C7AC9"/>`),m:`<ellipse cx="50" cy="65" rx="25" ry="20" fill="#C9BBF5"/>${avMejillas(70)}<path d="M36 34Q42 46 46 36Q50 48 54 36Q58 46 64 34Q50 24 36 34Z" fill="#F2EEFF"/>`,f:`<path d="M44.4 71.6h4.4l-2.2 4.4ZM51.2 71.6h4.4l-2.2 4.4Z" fill="#fff"/>`}),

    /* superhéroes */
    capa:c=>({b:`<path d="M14 80Q22 60 34 82L66 82Q78 60 86 80L90 78A49 49 0 0 1 10 78Z" fill="${c}"/>`,f:`<circle cx="50" cy="94.5" r="4.4" fill="#fff"/><circle cx="50" cy="94.5" r="2.4" fill="${avDk(c)}"/>`}),
    antifazRayo:c=>({m:`<path d="M17 47L31 50Q42 46 50 53Q58 46 69 50L83 47L76 58Q77 68 64 67Q55 66 50 60Q45 66 36 67Q23 68 24 58Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,f:avRayo(50,42,.55,'#FFE14D')}),
    visor:c=>({f:`<rect x="16" y="50" width="68" height="17" rx="8.5" fill="#EEF1FA"/><rect x="21" y="52.6" width="58" height="11.8" rx="5.9" fill="${c}"/><path d="M27 57h15" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/><circle cx="60" cy="58.5" r="2" fill="#fff"/><circle cx="67" cy="58.5" r="2" fill="#fff"/>`}),
    cascoCometa:c=>({b:`<path d="M66 27Q40 2 8 14Q28 17 36 30Z" fill="#FF9F2E"/><path d="M66 24Q44 9 22 14Q38 19 46 30Z" fill="#FFE14D"/>`,m:`<path d="M20 58Q18 26 50 25Q82 26 80 58Q70 42 50 43Q30 42 20 58Z" fill="${c}"/><path d="M24 50Q31 36 50 36Q69 36 76 50" stroke="#FF9F2E" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,f:`<circle cx="66" cy="26" r="11" fill="#FF9F2E"/><circle cx="66" cy="26" r="7.6" fill="#FFE14D"/><circle cx="63.6" cy="23.4" r="2.2" fill="#fff"/>`}),
    cristales:()=>({b:`<path d="M27 42L20 21L35 30ZM35 33L37 10L49 29ZM50 29L62 7L64 33ZM64 32L81 22L73 43Z" fill="#54D6C8" stroke="#54D6C8" stroke-width="2" stroke-linejoin="round"/><path d="M37 10L41 30L49 29ZM62 7L59 31L64 33Z" fill="#fff" opacity=".45"/>`,m:`<path d="M27 47l7 4-3 6M72 45l-5 6 5 4M44 34l4 5-3 4M66 79l-5-3" stroke="#6F63A8" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}),
    cascoTurbo:c=>({m:`<path d="M19 60Q17 24 50 23Q83 24 81 60L74 50Q50 42 26 50Z" fill="#F4F6FC"/><path d="M43 23.6Q50 22.6 57 23.6L55 43.6Q50 43 45 43.6Z" fill="${c}"/>`,f:avPar(()=>`<circle cx="19" cy="55" r="9" fill="${avDk(c)}"/><circle cx="19" cy="55" r="5.4" fill="#FFE14D"/><path d="M17 46L11 30" stroke="${avDk(c)}" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="29" r="3.4" fill="${c}"/>`)}),
    llamas:()=>({b:`<path d="M20 58Q10 40 23 26Q24 34 30 35Q28 16 45 5Q44 17 53 22Q60 17 60 10Q76 22 72 35Q79 33 80 26Q90 42 80 58Z" fill="#F2652E"/>`,m:`<path d="M22 53Q22 38 33 31Q34 38 40 38Q41 26 51 21Q51 32 59 36Q65 36 66 30Q78 38 78 53Q66 42 50 43Q34 42 22 53Z" fill="#FFB224"/>`}),
    hojas:()=>({b:[[-62,24,46],[-34,33,30],[0,50,24],[34,67,30],[62,76,46]].map((q,i)=>`<path transform="translate(${q[1]} ${q[2]}) rotate(${q[0]})" d="M0 8Q-11-3 0-19Q11-3 0 8Z" fill="${i%2?'#7BD36A':'#3FA757'}"/><path transform="translate(${q[1]} ${q[2]}) rotate(${q[0]})" d="M0 4V-13" stroke="#fff" stroke-width="1.6" opacity=".5"/>`).join(''),m:avCapul('#2E7D4A'),f:avFlor(68,38,'#FF8FD0',1.1)}),
    galaxia:()=>({b:`<ellipse cx="50" cy="28" rx="40" ry="9" fill="none" stroke="#FFC83A" stroke-width="5" transform="rotate(-12 50 28)"/>`,m:avEstrella(31,46,3.4,'#FFE680')+avEstrella(66,40,4.4,'#FFE680')+`<circle cx="48" cy="37" r="1.6" fill="#fff"/><circle cx="57" cy="47" r="1.3" fill="#fff"/><circle cx="26" cy="57" r="1.3" fill="#fff"/><circle cx="74" cy="60" r="1.5" fill="#fff"/><circle cx="38" cy="39" r="1.2" fill="#fff"/><circle cx="62" cy="83" r="1.4" fill="#fff"/>`}),
    nubarron:()=>({f:avRayo(24,48,.95,'#FFD43B')+avRayo(77,48,.95,'#FFD43B')+`<g fill="#55597A"><circle cx="28" cy="33" r="12"/><circle cx="43" cy="22" r="14"/><circle cx="60" cy="22" r="13.4"/><circle cx="73" cy="33" r="12"/><rect x="27" y="28" width="47" height="17" rx="8.5"/></g><path d="M33 24Q38 13 48 14" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".3"/>`}),
    cejasVillano:()=>({m:`<path d="M31 47L45 52M69 47L55 52" stroke="#3A2F5C" stroke-width="4" stroke-linecap="round"/>`,f:`<path d="M50 80l4 8-4 5-4-5Z" fill="#3A2F5C"/>`})
  };
  Object.keys(AV_MUNDOS).forEach(function(k){ AV_ACC[k]=AV_MUNDOS[k]; });
  AV_BOCAS.picara=`<path d="M40 73Q52 80 61 69" stroke="${AV_OSC}" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M58 67.6l5 1.6" stroke="${AV_OSC}" stroke-width="2.6" stroke-linecap="round"/>`;
  AV_SOMBREROS=AV_SOMBREROS.concat(['coronaCristal','diademaCopos','orejeras']);
  AV_MASCARAS=AV_MASCARAS.concat(['antifazRayo','visor']);
  AV_OP_SOMBRERO=AV_OP_SOMBRERO.slice(0,2).concat([['coronaCristal','Corona de cristal'],['diademaCopos','Diadema de copos'],['orejeras|#FF7EB6','Orejeras']],AV_OP_SOMBRERO.slice(2));
  AV_OP_MASCARA=AV_OP_MASCARA.slice(0,2).concat([['antifazRayo|#8B3FD0','Antifaz de rayo'],['visor|#17A9C4','Visor']],AV_OP_MASCARA.slice(2));

  AV_PJ=AV_PJ.concat([
    {id:'princesaHielo',n:'Princesa de hielo',piel:'#C68A5E',bg:'#CDEBFF',ropa:'#7F62E6',acc:['peloRizos|#4B3A8C','coronaCristal'],boca:'sonrisa'},
    {id:'principeInvierno',n:'Príncipe del invierno',piel:'#F6CFAF',bg:'#D7DBFF',ropa:'#1F7FA8',acc:['peloLado|#1FA39A','coronaCristal','cuelloPiel'],boca:'sonrisa'},
    {id:'hadaNieve',n:'Hada de la nieve',piel:'#8A5534',bg:'#E3F5FF',ropa:'#FF9EC7',acc:['alas|#FFFFFF','peloMonitos|#F07AB0','diademaCopos'],boca:'risa'},
    {id:'reno',n:'Reno',piel:'#B9835A',bg:'#D9F0E6',ropa:'#5537B8',acc:['astas','reno'],boca:'sonrisa',sinCejas:1},
    {id:'osoPolar',n:'Osito polar',piel:'#FFFFFF',bg:'#A9D8FA',ropa:'#F0484A',acc:['orejasOso|#FFFFFF','hocico|#E6EEFA','orejeras|#F0484A'],boca:'sonrisa',sinCejas:1},
    {id:'zorroArtico',n:'Zorrito ártico',piel:'#EAF1FC',bg:'#C6CEFF',ropa:'#FF8A3D',acc:['zorroArtico'],boca:'sonrisa',sinCejas:1},
    {id:'foquita',n:'Foquita',piel:'#B4C1DC',bg:'#D3F6F4',ropa:'#FFC83A',acc:['foca'],ojos:'normal',boca:'nada',sinCejas:1},
    {id:'yeti',n:'Yeti',piel:'#F2EEFF',bg:'#B9E3F7',ropa:'#3DBE6E',acc:['yeti'],boca:'sonrisa',sinCejas:1},
    {id:'centella',n:'Centella',piel:'#8A5534',bg:'#FFEFA0',ropa:'#8B3FD0',acc:['capa|#FFC83A','peloRizos|#D6338A','antifazRayo|#8B3FD0'],boca:'risa'},
    {id:'cometa',n:'Cometa',piel:'#E0A57A',bg:'#BFEFF0',ropa:'#E8622C',acc:['capa|#E8622C','cascoCometa|#12808C'],boca:'risa',sinCejas:1},
    {id:'cuarzo',n:'Cuarzo',piel:'#A99BD9',bg:'#FFD9E8',ropa:'#3B3F78',forma:'cuadrada',acc:['cristales'],cejas:'#5E5296',boca:'risa'},
    {id:'turbina',n:'Turbina',piel:'#F6CFAF',bg:'#FFD9BD',ropa:'#E0457B',acc:['cascoTurbo|#E0457B','visor|#17A9C4'],boca:'risa',sinCejas:1},
    {id:'brasa',n:'Brasa',piel:'#C68A5E',bg:'#CFE6FF',ropa:'#1B4F9C',acc:['llamas','antifaz|#1B4F9C'],boca:'abierta'},
    {id:'hojaverde',n:'Dama del Bosque',piel:'#E0A57A',bg:'#E4F7C4',ropa:'#A8693A',acc:['hojas','antifaz|#3FA757'],boca:'sonrisa'},
    {id:'galaxia',n:'Galaxia',piel:'#4A4FB0',bg:'#E3D4FF',ropa:'#17A9A0',acc:['galaxia'],ojos:'grandes',boca:'risa',sinCejas:1},
    {id:'nubarron',n:'Doctor Nubarrón',piel:'#C9B6E8',bg:'#B9C2DD',ropa:'#2D2F3E',acc:['capa|#7A2E6B','cejasVillano','nubarron'],boca:'picara',sinCejas:1}
  ]);
  AV_GENERO.princesaHielo=AV_GENERO.hadaNieve=AV_GENERO.centella=AV_GENERO.turbina=AV_GENERO.hojaverde='f'; AV_GENERO.principeInvierno=AV_GENERO.cometa=AV_GENERO.brasa='m';
  AV_GRUPOS.splice(1,0,
    ['invierno','Invierno',['princesaHielo','hadaNieve','reno','osoPolar','principeInvierno','zorroArtico','foquita','yeti']],
    ['heroes','Superhéroes',['cometa','centella','cuarzo','turbina','brasa','hojaverde','galaxia','nubarron']]);
  AV_FONDOS.aurora=['Aurora','#27406F',()=>`<path d="M4 38Q24 12 46 26T96 34" stroke="#54D6A8" stroke-width="8" fill="none" opacity=".75"/><path d="M7 28Q30 8 52 18T92 24" stroke="#B79BFF" stroke-width="6" fill="none" opacity=".75"/>`+avSuelo(68,'#EAF4FF')+avCopo(14,52,4)+avCopo(86,50,4)+avCopo(50,7,3)];
  AV_FONDOS.hielo=['Palacio de hielo','#D5EEFF',()=>`<path d="M9 72V36L16 20L23 36V72ZM77 72V36L84 20L91 36V72Z" fill="#8CC8EE"/><path d="M23 72V28L30 12L37 28V72ZM63 72V28L70 12L77 28V72Z" fill="#B3DDF6"/>`+avSuelo(70,'#fff')];
  AV_FONDOS.ciudad=['Ciudad','#FFD2A8',()=>`<circle cx="50" cy="26" r="17" fill="#FFF0B0"/><path d="M4 70V42H16V30H27V46H36V70ZM64 70V44H73V26H84V40H96V70Z" fill="#7B6BB8"/><path d="M9 48h3M9 55h3M20 36h3M20 43h3M77 32h3M77 39h3M88 46h3M88 53h3" stroke="#FFE680" stroke-width="3"/>`+avSuelo(70,'#54488C')];
