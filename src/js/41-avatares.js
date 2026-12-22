  /* =====================================================================
     PERSONAJES PARA LOS PERFILES (traídos de la app ¡A Girar!, MIT, mismos autores).
     Cara redonda + accesorios; se puede cambiar el sombrero y la máscara.
     Un perfil guarda pj:{id, s (sombrero), m (máscara)}. Los perfiles antiguos con
     emoji siguen funcionando (se muestra el emoji si no hay personaje).
     ===================================================================== */
  var AV_OSC='#2D2F3E';
  var AV_ROSA='#FF7E9B';
  /* Estilo plano v3: color base + un segundo tono plano (−18 %), sin degradados ni contornos negros. */
  function avDk(h,p){ p=p==null?0.18:p; var o='#'; for(var i=1;i<7;i+=2){ var v=Math.round(parseInt(h.substr(i,2),16)*(1-p)); o+=(v<16?'0':'')+v.toString(16); } return o; }
  function avDest(x,y,r,c){ return `<path d="M${x} ${y-r}Q${x+r*0.18} ${y-r*0.18} ${x+r} ${y}Q${x+r*0.18} ${y+r*0.18} ${x} ${y+r}Q${x-r*0.18} ${y+r*0.18} ${x-r} ${y}Q${x-r*0.18} ${y-r*0.18} ${x} ${y-r}Z" fill="${c||'#fff'}"/>`; }
  // Cada accesorio devuelve capas: b = detrás de la cabeza, m = sobre la cara (bajo ojos y boca), f = encima de todo
  var AV_ACC={
    copa:()=>({f:`<rect x="31" y="9" width="38" height="26" rx="5" fill="${AV_OSC}"/><rect x="31" y="24" width="38" height="6" fill="#E84A5F"/><rect x="35" y="12" width="5" height="10" rx="2.5" fill="#fff" opacity=".25"/><rect x="21" y="32" width="58" height="8" rx="4" fill="#1B1D29"/><rect x="21" y="30" width="58" height="8" rx="4" fill="${AV_OSC}"/>`}),
    gorra:c=>({f:`<path d="M22 46 Q21 18 50 17 Q79 18 78 46 Z" fill="${avDk(c)}" transform="translate(0 2)"/><path d="M22 46 Q21 18 50 17 Q79 18 78 46 Z" fill="${c}"/><path d="M22 44 Q50 36 82 42 L94 48 Q60 48 22 50 Z" fill="${avDk(c,.3)}"/><circle cx="50" cy="18" r="3.6" fill="#fff" opacity=".8"/><path d="M50 26l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill="#FFE680"/>`}),
    corona:()=>({f:`<path d="M29 40 L29 15 L40 27 L50 8 L60 27 L71 15 L71 40 Z" fill="#E5A61C" transform="translate(0 2)"/><path d="M29 40 L29 15 L40 27 L50 8 L60 27 L71 15 L71 40 Z" fill="#FFC83A" stroke="#FFC83A" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="31" r="3.8" fill="#F0484A"/><circle cx="38" cy="33" r="2.8" fill="#3A7AF0"/><circle cx="62" cy="33" r="2.8" fill="#3DBE6E"/><circle cx="29" cy="14" r="2.6" fill="#FFF3B0"/><circle cx="50" cy="7" r="2.6" fill="#FFF3B0"/><circle cx="71" cy="14" r="2.6" fill="#FFF3B0"/>`}),
    fiesta:c=>({f:`<path d="M50 5 L35 38 L65 38 Z" fill="${avDk(c)}" transform="translate(0 2)"/><path d="M50 5 L35 38 L65 38 Z" fill="${c}"/><path d="M45 17 L55 17 M41 27 L59 27" stroke="#fff" stroke-width="4"/><circle cx="50" cy="6" r="5.4" fill="#FFC83A"/><circle cx="44" cy="22" r="1.6" fill="#FFE680"/><circle cx="56" cy="32" r="1.6" fill="#FFE680"/>`}),
    vaquero:()=>({f:`<path d="M33 36 Q34 12 50 16 Q66 12 67 36 Z" fill="#9A5F2E"/><rect x="33" y="28" width="34" height="5" fill="#6B3F1E"/><ellipse cx="50" cy="37" rx="38" ry="8" fill="#B8763A" transform="translate(0 2)"/><ellipse cx="50" cy="36" rx="38" ry="8" fill="#C98A4E"/><path d="M50 22l1.8 3.8 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6z" fill="#FFD43B"/>`}),
    vikingo:()=>({b:`<path d="M26 38 Q6 30 11 8 Q17 25 32 30 Z" fill="#F3E6C8"/><path d="M74 38 Q94 30 89 8 Q83 25 68 30 Z" fill="#F3E6C8"/>`,
      f:`<path d="M21 49 Q21 18 50 18 Q79 18 79 49 Z" fill="#7C889C"/><path d="M21 47 Q21 18 50 18 Q79 18 79 47 Z" fill="#9AA6B8"/><rect x="21" y="41" width="58" height="8" rx="4" fill="#7C889C"/><rect x="47" y="18" width="6" height="30" fill="#7C889C"/><circle cx="35" cy="45" r="1.8" fill="#C9D2E2"/><circle cx="65" cy="45" r="1.8" fill="#C9D2E2"/><path d="M28 28 Q34 21 42 20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".35"/>`}),
    chef:()=>({f:`<g fill="#E3DDF8" transform="translate(0 2)"><circle cx="36" cy="19" r="11"/><circle cx="50" cy="13" r="12.5"/><circle cx="64" cy="19" r="11"/><rect x="31" y="20" width="38" height="17" rx="3"/></g><circle cx="36" cy="19" r="11" fill="#fff"/><circle cx="50" cy="13" r="12.5" fill="#fff"/><circle cx="64" cy="19" r="11" fill="#fff"/><rect x="31" y="20" width="38" height="17" rx="3" fill="#fff"/><rect x="31" y="32" width="38" height="5" fill="#E3DDF8"/><path d="M40 16Q44 10 50 12" stroke="#E3DDF8" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}),
    mago:()=>({f:`<path d="M27 38 Q45 22 53 1 Q60 22 73 38 Z" fill="#6B4BD6"/><path d="M27 38 Q45 22 53 1 Q47 30 36 38Z" fill="#7F62E6"/><ellipse cx="50" cy="38" rx="34" ry="6.5" fill="#4B31A8"/><ellipse cx="50" cy="37" rx="34" ry="6.5" fill="#5537B8"/><path d="M52 15 l2 4.2 4.6 .6 -3.4 3.2 .9 4.5 -4.1 -2.2 -4.1 2.2 .9 -4.5 -3.4 -3.2 4.6 -.6z" fill="#FFC83A"/>${avDest(42,28,3.2,'#FFE680')}${avDest(61,26,2.6,'#FFE680')}`}),
    barba:c=>({m:`<path d="M22 60 Q24 95 50 95 Q76 95 78 60 Q72 76 50 78 Q28 76 22 60 Z" fill="${avDk(c,.14)}" transform="translate(0 2)"/><path d="M22 60 Q24 95 50 95 Q76 95 78 60 Q72 76 50 78 Q28 76 22 60 Z" fill="${c}"/><path d="M36 84 Q42 90 50 88" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".3"/>`}),
    antifaz:c=>({m:`<path d="M21 55 Q35 45 50 52 Q65 45 79 55 Q79 68 64 67 Q55 65 50 60 Q45 65 36 67 Q21 68 21 55 Z" fill="${c}"/><path d="M26 54 Q35 48 44 54" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".3"/>`}),
    ninja:()=>({b:`<path d="M74 50 L95 42 L90 54 L97 62 L76 60 Z" fill="#E84A5F"/>`,m:`<rect x="22" y="47" width="56" height="21" rx="10.5" fill="#F2C7A5"/><rect x="21" y="41" width="58" height="6" rx="3" fill="#E84A5F"/><path d="M26 44h10M64 44h10" stroke="#fff" stroke-width="1.8" opacity=".4"/>`}),
    astronauta:()=>({b:`<line x1="50" y1="24" x2="50" y2="7" stroke="#C9D2E2" stroke-width="3"/><circle cx="50" cy="7" r="4.6" fill="#F0484A"/>`,
      f:`<circle cx="50" cy="60" r="36" fill="#BEE1FF" opacity=".22"/><circle cx="50" cy="60" r="36" fill="none" stroke="#E3E8F8" stroke-width="6"/><circle cx="50" cy="60" r="36" fill="none" stroke="#fff" stroke-width="3"/><path d="M28 46 Q35 32 50 29" stroke="#fff" stroke-width="3.6" fill="none" opacity=".85" stroke-linecap="round"/>`}),
    fedora:()=>({f:`<path d="M30 36 Q30 15 50 18 Q70 15 70 36 Z" fill="#7A6A58"/><rect x="30" y="29" width="40" height="5" fill="#4A3F33"/><ellipse cx="50" cy="38" rx="34" ry="6.5" fill="#54483B"/><ellipse cx="50" cy="37" rx="34" ry="6.5" fill="#6A5B4A"/><path d="M38 22 Q44 18 50 20" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".25"/>`}),
    monoculo:()=>({f:`<circle cx="61" cy="58" r="9.5" fill="#fff" opacity=".18"/><circle cx="61" cy="58" r="9.5" fill="none" stroke="#D2A64A" stroke-width="2.8"/><path d="M69 63 Q74 76 67 88" stroke="#D2A64A" stroke-width="1.8" fill="none"/>`}),
    pirata:()=>({f:`<path d="M21 49 Q22 20 50 19 Q78 20 79 49 Q50 40 21 49 Z" fill="#C93A4E" transform="translate(0 2)"/><path d="M21 47 Q22 20 50 19 Q78 20 79 47 Q50 38 21 47 Z" fill="#E84A5F"/><circle cx="36" cy="32" r="2.4" fill="#fff"/><circle cx="50" cy="26" r="2.4" fill="#fff"/><circle cx="64" cy="32" r="2.4" fill="#fff"/><path d="M77 40 L93 33 L89 47 Z" fill="#E84A5F"/>`}),
    parche:()=>({f:`<path d="M22 47 L80 67" stroke="${AV_OSC}" stroke-width="2.6"/><ellipse cx="61" cy="58" rx="9.5" ry="10" fill="${AV_OSC}"/><path d="M56 54 Q60 51 64 52" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".3"/>`}),
    nariz:()=>({f:`<circle cx="50" cy="67" r="6.8" fill="#D8302F"/><circle cx="50" cy="66" r="6.8" fill="#F0484A"/><circle cx="48" cy="64" r="2.2" fill="#fff" opacity=".7"/>`}),
    cresta:c=>({b:`<path d="M37 36 L41 9 L46 31 L51 4 L55 31 L60 10 L64 36 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`}),
    gafasSol:()=>({f:`<rect x="28" y="50" width="20" height="14" rx="6" fill="${AV_OSC}"/><rect x="52" y="50" width="20" height="14" rx="6" fill="${AV_OSC}"/><rect x="47" y="54" width="6" height="3" fill="${AV_OSC}"/><path d="M32 54 l6 0 M56 54 l6 0" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55"/>`}),
    gafas:()=>({f:`<circle cx="39" cy="58" r="9.5" fill="#fff" opacity=".18"/><circle cx="61" cy="58" r="9.5" fill="#fff" opacity=".18"/><circle cx="39" cy="58" r="9.5" fill="none" stroke="#7A4BD6" stroke-width="2.8"/><circle cx="61" cy="58" r="9.5" fill="none" stroke="#7A4BD6" stroke-width="2.8"/><path d="M48.5 58 L51.5 58" stroke="#7A4BD6" stroke-width="2.6"/>`}),
    payaso:()=>({b:`<circle cx="21" cy="50" r="12" fill="#E8691F"/><circle cx="79" cy="50" r="12" fill="#E8691F"/><circle cx="27" cy="35" r="10" fill="#E8691F"/><circle cx="73" cy="35" r="10" fill="#E8691F"/><circle cx="21" cy="48" r="12" fill="#FF8A3D"/><circle cx="79" cy="48" r="12" fill="#FF8A3D"/><circle cx="27" cy="33" r="10" fill="#FF8A3D"/><circle cx="73" cy="33" r="10" fill="#FF8A3D"/>`,
      f:`<circle cx="50" cy="67" r="6.8" fill="#D8302F"/><circle cx="50" cy="66" r="6.8" fill="#F0484A"/><circle cx="48" cy="64" r="2.2" fill="#fff" opacity=".7"/><path d="M38 30 L50 12 L62 30 Z" fill="#2F66D0" transform="translate(0 2)"/><path d="M38 30 L50 12 L62 30 Z" fill="#3A7AF0"/><circle cx="50" cy="12" r="4.4" fill="#FFC83A"/>`}),
    antenas:c=>({b:`<path d="M39 34 L30 10 M61 34 L70 10" stroke="${c}" stroke-width="3.6" stroke-linecap="round"/><circle cx="30" cy="10" r="5.4" fill="#FFC83A"/><circle cx="70" cy="10" r="5.4" fill="#FFC83A"/><circle cx="28.6" cy="8.6" r="1.6" fill="#fff" opacity=".7"/><circle cx="68.6" cy="8.6" r="1.6" fill="#fff" opacity=".7"/>`}),
    robot:()=>({b:`<line x1="50" y1="30" x2="50" y2="10" stroke="#8C98AE" stroke-width="3.6"/><circle cx="50" cy="9" r="5.4" fill="#F0484A"/>`,
      f:`<rect x="12" y="52" width="9" height="18" rx="3.4" fill="#8C98AE"/><rect x="79" y="52" width="9" height="18" rx="3.4" fill="#8C98AE"/><circle cx="25" cy="66" r="1.8" fill="#F0484A"/><circle cx="75" cy="66" r="1.8" fill="#F0484A"/>`}),
    orejasGato:c=>({b:`<path d="M23 46 L25 15 L46 32 Z" fill="${c}"/><path d="M77 46 L75 15 L54 32 Z" fill="${c}"/><path d="M28 38 L29 23 L40 31 Z" fill="#FFB3C7"/><path d="M72 38 L71 23 L60 31 Z" fill="#FFB3C7"/>`,
      f:`<path d="M46.5 66 L53.5 66 L50 69.5 Z" fill="#F07A9A"/><path d="M28 66 L41 67 M28 72 L41 70 M72 66 L59 67 M72 72 L59 70" stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".85"/>`}),
    orejasConejo:c=>({b:`<ellipse cx="38" cy="18" rx="7.5" ry="19" fill="${c}"/><ellipse cx="62" cy="18" rx="7.5" ry="19" fill="${c}"/><ellipse cx="38" cy="20" rx="3.6" ry="13" fill="#FFB3C7"/><ellipse cx="62" cy="20" rx="3.6" ry="13" fill="#FFB3C7"/>`,
      f:`<rect x="46" y="72" width="8" height="7" rx="1.6" fill="#fff"/><path d="M50 72 V79" stroke="#D9D4EE"/>`}),
    peloLargo:c=>({b:`<path d="M17 64 Q15 25 50 23 Q85 25 83 64 L85 96 L15 96 Z" fill="${avDk(c)}" transform="translate(0 2)"/><path d="M17 64 Q15 25 50 23 Q85 25 83 64 L85 96 L15 96 Z" fill="${c}"/>`,m:`<path d="M21 52 Q24 27 50 26 Q76 27 79 52 Q68 37 50 40 Q36 38 21 52 Z" fill="${c}"/><path d="M30 34 Q40 27 52 28" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/>`}),
    peloCorto:c=>({m:`<path d="M20 54 Q18 25 50 24 Q82 25 80 54 Q77 39 63 36 Q50 41 37 36 Q23 39 20 54 Z" fill="${c}"/><path d="M30 33 Q40 27 52 28" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/>`}),
    coletas:c=>({b:`<circle cx="15" cy="52" r="11" fill="${avDk(c)}" transform="translate(0 2)"/><circle cx="85" cy="52" r="11" fill="${avDk(c)}" transform="translate(0 2)"/><circle cx="15" cy="52" r="11" fill="${c}"/><circle cx="85" cy="52" r="11" fill="${c}"/>`,m:`<path d="M21 52 Q24 27 50 26 Q76 27 79 52 Q66 38 50 40 Q34 38 21 52 Z" fill="${c}"/><path d="M30 34 Q40 27 52 28" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".25"/><circle cx="21" cy="52" r="3" fill="#8B5CF6"/><circle cx="79" cy="52" r="3" fill="#8B5CF6"/>`}),
    monito:()=>({f:`<path d="M62 30 L74 23 L74 37 Z M62 30 L50 23 L50 37 Z" fill="#E0567E"/><path d="M62 29 L74 22 L74 36 Z M62 29 L50 22 L50 36 Z" fill="#F07A9A"/><circle cx="62" cy="29" r="3.6" fill="#E0567E"/>`}),
    canas:()=>({f:`<ellipse cx="21" cy="54" rx="5.6" ry="10" fill="#E8EAF0"/><ellipse cx="79" cy="54" rx="5.6" ry="10" fill="#E8EAF0"/>`}),
    mono:()=>({b:`<circle cx="50" cy="25" r="11" fill="#B8BCCB"/><circle cx="50" cy="23" r="11" fill="#D7DAE3"/>`,m:`<path d="M21 53 Q21 28 50 28 Q79 28 79 53 Q70 37 50 39 Q30 37 21 53 Z" fill="#D7DAE3"/>`}),
    rulito:()=>({f:`<path d="M50 31 Q43 23 49 18 Q56 15 56 22" stroke="#7A4A24" stroke-width="3.4" fill="none" stroke-linecap="round"/>`}),
    audifonos:()=>({b:`<path d="M19 60 Q19 22 50 22 Q81 22 81 60" stroke="${AV_OSC}" stroke-width="6" fill="none"/>`,f:`<rect x="11" y="52" width="15" height="23" rx="7" fill="#2F66D0"/><rect x="11" y="50" width="15" height="23" rx="7" fill="#3A7AF0"/><rect x="74" y="52" width="15" height="23" rx="7" fill="#2F66D0"/><rect x="74" y="50" width="15" height="23" rx="7" fill="#3A7AF0"/><path d="M15 56v8M85 56v8" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".45"/>`}),
    boina:()=>({f:`<ellipse cx="45" cy="33" rx="27" ry="9.5" fill="#C93A4E" transform="rotate(-10 45 33)"/><ellipse cx="45" cy="31" rx="27" ry="9.5" fill="#E84A5F" transform="rotate(-10 45 31)"/><circle cx="47" cy="21" r="3.4" fill="#C93A4E"/>`}),
    birrete:()=>({f:`<path d="M33 30 L33 40 Q50 46 67 40 L67 30 Z" fill="${AV_OSC}"/><path d="M50 15 L87 27 L50 39 L13 27 Z" fill="#1B1D29"/><path d="M50 13 L87 25 L50 37 L13 25 Z" fill="${AV_OSC}"/><path d="M75 29 L77 47" stroke="#FFC83A" stroke-width="2.4"/><circle cx="77" cy="48" r="3.6" fill="#FFC83A"/>`}),
    flor:c=>({f:`<g transform="translate(70 30)">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-5.4" rx="3.6" ry="5.2" fill="${c||'#FF8FB0'}" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="#FFD43B"/></g>`}),
    lazo:c=>({f:`<path d="M50 26 L38 19 Q35 26 38 33 Z M50 26 L62 19 Q65 26 62 33 Z" fill="${c||'#FF6F91'}"/><circle cx="50" cy="26" r="3.6" fill="${avDk(c||'#FF6F91')}"/>`}),
    pecas:()=>({f:`<g fill="#B8763A" opacity=".55"><circle cx="33" cy="66" r="1.2"/><circle cx="37" cy="68.5" r="1.2"/><circle cx="31" cy="70" r="1.2"/><circle cx="67" cy="66" r="1.2"/><circle cx="63" cy="68.5" r="1.2"/><circle cx="69" cy="70" r="1.2"/></g>`}),
    bufanda:c=>({f:`<path d="M24 82 Q50 96 76 82 L78 90 Q50 104 22 90 Z" fill="${avDk(c)}"/><path d="M24 80 Q50 94 76 80 L78 88 Q50 102 22 88 Z" fill="${c}"/><path d="M34 86 L30 98 L40 96 Z" fill="${avDk(c)}"/>`})
  };
  var AV_OJOS={
    normal:`<circle cx="39" cy="58" r="4.8" fill="${AV_OSC}"/><circle cx="61" cy="58" r="4.8" fill="${AV_OSC}"/><circle cx="40.6" cy="56.2" r="1.9" fill="#fff"/><circle cx="62.6" cy="56.2" r="1.9" fill="#fff"/><circle cx="37.6" cy="60.2" r=".9" fill="#fff"/><circle cx="59.6" cy="60.2" r=".9" fill="#fff"/>`,
    feliz:`<path d="M33 60 Q39 51 45 60 M55 60 Q61 51 67 60" stroke="${AV_OSC}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    tres:`<circle cx="33" cy="57" r="3.8" fill="${AV_OSC}"/><circle cx="50" cy="54" r="3.8" fill="${AV_OSC}"/><circle cx="67" cy="57" r="3.8" fill="${AV_OSC}"/><circle cx="34.2" cy="55.6" r="1.4" fill="#fff"/><circle cx="51.2" cy="52.6" r="1.4" fill="#fff"/><circle cx="68.2" cy="55.6" r="1.4" fill="#fff"/>`,
    pantalla:`<rect x="30" y="51" width="16" height="13" rx="4" fill="#1E2A3A"/><rect x="54" y="51" width="16" height="13" rx="4" fill="#1E2A3A"/><rect x="34" y="55" width="8" height="5" rx="2" fill="#5CF2E0"/><rect x="58" y="55" width="8" height="5" rx="2" fill="#5CF2E0"/>`
  };
  var AV_BOCAS={
    sonrisa:`<path d="M42 71 Q50 78.5 58 71" stroke="${AV_OSC}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`,
    abierta:`<path d="M41 70 Q50 84 59 70 Z" fill="#7A2E3E"/><ellipse cx="50" cy="77" rx="4.2" ry="2.4" fill="${AV_ROSA}"/>`,
    risa:`<path d="M40 70 H60 Q58 83 50 83 Q42 83 40 70 Z" fill="#7A2E3E"/><path d="M41.6 70 H58.4 V73.4 H41.6 Z" fill="#fff"/><ellipse cx="50" cy="79.4" rx="4" ry="2.2" fill="${AV_ROSA}"/>`,
    o:`<ellipse cx="50" cy="73" rx="3.8" ry="4.8" fill="#7A2E3E"/>`,
    bigote:`<path d="M37 69 Q44 63 50 67.5 Q56 63 63 69 Q56 73 50 70 Q44 73 37 69 Z" fill="#4A3426"/><path d="M44 75 Q50 79 56 75" stroke="${AV_OSC}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    bigoteBlanco:`<path d="M37 69 Q44 63 50 67.5 Q56 63 63 69 Q56 73 50 70 Q44 73 37 69 Z" fill="#F1F2F6"/><path d="M44 75 Q50 79 56 75" stroke="${AV_OSC}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    robot:`<rect x="39" y="69" width="22" height="7" rx="2.5" fill="#1E2A3A"/><path d="M44.5 69 V76 M50 69 V76 M55.5 69 V76" stroke="#8C98AE" stroke-width="1.4"/>`,
    nada:''
  };
  var AV_CACHE={};
  var AV_SOMBREROS=['copa','gorra','corona','fiesta','vaquero','vikingo','chef','mago','fedora','pirata','boina','birrete','astronauta','cresta','rulito','mono'];
  var AV_MASCARAS=['antifaz','gafasSol','gafas','parche','nariz','monoculo'];
  var AV_OP_SOMBRERO=[['','Original'],['-','Sin sombrero'],['copa','Copa'],['gorra|#F0484A','Gorra'],['corona','Corona'],['fiesta|#3A7AF0','Fiesta'],['vaquero','Vaquero'],['mago','Mago'],['chef','Chef'],['vikingo','Vikingo'],['fedora','Detective'],['pirata','Pañoleta'],['boina','Boina'],['birrete','Birrete']];
  var AV_OP_MASCARA=[['','Original'],['-','Sin máscara'],['antifaz|#3A7AF0','Antifaz azul'],['antifaz|#F0484A','Antifaz rojo'],['antifaz|#2D2F3E','Antifaz negro'],['gafasSol','Gafas de sol'],['gafas','Gafas'],['parche','Parche'],['nariz','Nariz de payaso'],['monoculo','Monóculo']];
  function svgAvatar(p,x){
    x=x||{};const clave=`${p.id}|${x.s||''}|${x.m||''}`;
    if(AV_CACHE[clave])return AV_CACHE[clave];
    let lista=p.acc.slice();
    if(x.s){lista=lista.filter(a=>!AV_SOMBREROS.includes(a.split('|')[0]));if(x.s!=='-')lista.push(x.s)}
    if(x.m){lista=lista.filter(a=>!AV_MASCARAS.includes(a.split('|')[0]));if(x.m!=='-')lista.push(x.m)}
    var capas={b:'',m:'',f:''};
    lista.forEach(a=>{const [t,c]=a.split('|');const r=AV_ACC[t](c);for(const k in r)capas[k]+=r[k]});
    /* Estilo plano v3: fondo de color, ropa asomando, cabeza en dos tonos, cejas, ojos con dos brillos, mejillas y boca. */
    var bg=p.bg||'#EEEAFB', pd=avDk(p.piel,.16), ropa=p.ropa||'#8B5CF6';
    var formaCab=p.forma==='cuadrada'?'rect x="20" y="31" width="60" height="58" rx="15"':'circle cx="50" cy="60" r="30"';
    var fondo=`<circle cx="50" cy="50" r="49" fill="${bg}"/><path d="M50 1A49 49 0 0 0 4 66Q20 40 50 36Q78 34 96 62A49 49 0 0 0 50 1Z" fill="#fff" opacity=".22"/>${avDest(84,17,5.4,'#fff')}`;
    var traje=`<path d="M10 78Q50 66 90 78A49 49 0 0 1 10 78Z" fill="${avDk(ropa)}" transform="translate(0 1.6)"/><path d="M10 78Q50 66 90 78A49 49 0 0 1 10 78Z" fill="${ropa}"/><path d="M36 82Q50 94 64 82" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`;
    var cabeza=`<${formaCab} fill="${pd}" transform="translate(0 3)"/><${formaCab} fill="${p.piel}"/>`;
    var brillo=`<ellipse cx="38" cy="44" rx="9" ry="4.6" fill="#fff" opacity=".3" transform="rotate(-20 38 44)"/>`;
    var cej=p.ojos==='pantalla'?'':(()=>{ const c=p.cejas||'#5A3A22', t=p.ojos==='feliz'?2.4:1.6; return `<path d="M33 ${48.5-t}Q39 ${45.5} 45 ${48.5}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M55 48.5Q61 45.5 67 ${48.5-t}" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; })();
    var mejillas=p.ojos==='pantalla'?'':`<circle cx="31" cy="69" r="${(p.mejillas||4)+1.2}" fill="${AV_ROSA}" opacity=".5"/><circle cx="69" cy="69" r="${(p.mejillas||4)+1.2}" fill="${AV_ROSA}" opacity=".5"/>`;
    return AV_CACHE[clave]=`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">${fondo}${traje}${capas.b}${cabeza}${brillo}${mejillas}${capas.m}${cej}${AV_OJOS[p.ojos||'normal']}${AV_BOCAS[p.boca||'sonrisa']}${capas.f}</svg>`;
  }
  var AV_PJ=[
    {id:'mago',n:'Mago',piel:'#8ED8F8',bg:'#DCD3FF',ropa:'#6B4BD6',acc:['barba|#F1F2F6','mago'],boca:'sonrisa'},
    {id:'pirata',n:'Pirata',piel:'#F6CFAF',bg:'#BFE6FF',ropa:'#3A3C78',acc:['pirata','parche'],boca:'abierta'},
    {id:'chef',n:'Chef',piel:'#E0A57A',bg:'#FFE1B8',ropa:'#EEF0FA',acc:['chef'],boca:'bigote'},
    {id:'vaquero',n:'Vaquero',piel:'#C68A5E',bg:'#FFE6A3',ropa:'#C98A4E',acc:['vaquero'],boca:'sonrisa'},
    {id:'rey',n:'Rey',piel:'#F6CFAF',bg:'#FFD98A',ropa:'#C93A4E',acc:['barba|#8A5A2B','corona'],boca:'sonrisa'},
    {id:'reina',n:'Reina',piel:'#A86B45',bg:'#F7C6FF',ropa:'#8B5CF6',acc:['peloLargo|#2D2F3E','corona'],boca:'sonrisa'},
    {id:'robot',n:'Robot',piel:'#C3CCDB',bg:'#C9F0FF',ropa:'#8C98AE',forma:'cuadrada',acc:['robot'],ojos:'pantalla',boca:'robot'},
    {id:'ninja',n:'Ninja',piel:'#2D2F3E',bg:'#B6F09C',ropa:'#3B3655',acc:['ninja'],boca:'nada'},
    {id:'heroe',n:'Superhéroe',piel:'#F6CFAF',bg:'#FFB0A3',ropa:'#F0484A',acc:['peloCorto|#2D2F3E','antifaz|#3A7AF0'],boca:'abierta'},
    {id:'astronauta',n:'Astronauta',piel:'#E0A57A',bg:'#C8D4FF',ropa:'#E3E8F8',acc:['astronauta'],boca:'o'},
    {id:'detective',n:'Detective',piel:'#F6CFAF',bg:'#E4D6C2',ropa:'#8A7A68',acc:['fedora','monoculo'],boca:'bigote'},
    {id:'fiestero',n:'Fiestero',piel:'#FF9EC7',bg:'#FFF0A8',ropa:'#4DA3FF',acc:['fiesta|#3A7AF0'],boca:'risa'},
    {id:'rockero',n:'Rockero',piel:'#A6E39A',bg:'#FFC1C1',ropa:'#3B3655',acc:['cresta|#F0484A','gafasSol'],boca:'abierta'},
    {id:'vikingo',n:'Vikingo',piel:'#F6CFAF',bg:'#BFE4FF',ropa:'#B8763A',acc:['barba|#E08A3C','vikingo'],boca:'sonrisa'},
    {id:'payaso',n:'Payaso',piel:'#FFFFFF',bg:'#FFE08A',ropa:'#4DA3FF',acc:['payaso'],boca:'risa'},
    {id:'marciano',n:'Marciano',piel:'#7EDB7E',bg:'#E3D4FF',ropa:'#3DAA64',acc:['antenas|#5BB85B'],ojos:'tres',boca:'o'},
    {id:'gatito',n:'Gatito',piel:'#FFB86B',bg:'#FFE3EC',ropa:'#FF8FB0',acc:['orejasGato|#FFB86B'],boca:'sonrisa'},
    {id:'conejito',n:'Conejito',piel:'#F3F3F8',bg:'#D6F5E3',ropa:'#A58BFF',acc:['orejasConejo|#F3F3F8'],boca:'sonrisa'},
    {id:'abuelo',n:'Abuelo',piel:'#F6CFAF',bg:'#CFE0B4',ropa:'#3DBE6E',acc:['canas','gafas'],cejas:'#B8BCCB',boca:'bigoteBlanco'},
    {id:'abuela',n:'Abuela',piel:'#E0A57A',bg:'#E7C6F0',ropa:'#FF6F91',acc:['mono','gafas','bufanda|#FF8FB0'],cejas:'#9AA0B4',boca:'sonrisa'},
    {id:'bebe',n:'Bebé',piel:'#FFD9C2',bg:'#FFE3EC',ropa:'#FFD43B',acc:['rulito'],boca:'o',mejillas:6},
    {id:'dj',n:'DJ',piel:'#A86B45',bg:'#C8F59A',ropa:'#3A7AF0',acc:['peloCorto|#2D2F3E','audifonos'],ojos:'feliz',boca:'risa'},
    {id:'pintor',n:'Pintor',piel:'#F6CFAF',bg:'#B4E7C2',ropa:'#FFB224',acc:['boina'],boca:'bigote'},
    {id:'graduado',n:'Graduado',piel:'#6E4429',bg:'#D5DDF0',ropa:'#3B3655',acc:['birrete'],boca:'sonrisa'},
    {id:'mujer',n:'Mujer',piel:'#E0A57A',bg:'#FFC2A8',ropa:'#FF6F91',acc:['peloLargo|#5A3A22','flor|#FF8FB0'],boca:'sonrisa'},
    {id:'nina',n:'Niña',piel:'#F6CFAF',bg:'#FFE08A',ropa:'#FF7A59',acc:['coletas|#C0682E','monito','pecas'],boca:'risa'},
    {id:'hombre',n:'Hombre',piel:'#C68A5E',bg:'#A8D8FF',ropa:'#4D8DF5',acc:['peloCorto|#2D2F3E','barba|#2D2F3E'],boca:'sonrisa'},
    {id:'nino',n:'Niño',piel:'#A86B45',bg:'#9FE3D0',ropa:'#3DBE6E',acc:['gorra|#F0484A','pecas'],boca:'risa'}
  ];

  /* Personajes pensados para niños pequeños primero (los demás también se pueden elegir). */
  var AV_ORDEN=['nina','nino','gatito','conejito','bebe','astronauta','reina','rey','mago','pirata','superheroe','heroe','payaso','marciano','robot','chef','pintor','fiestero','dj','vaquero','detective','vikingo','ninja','rockero','abuela','abuelo','mujer','hombre','graduado'];
  AV_PJ.sort(function(a,b){ var ia=AV_ORDEN.indexOf(a.id), ib=AV_ORDEN.indexOf(b.id); return (ia<0?99:ia)-(ib<0?99:ib); });
  function avPorId(id){ return AV_PJ.filter(function(p){return p.id===id;})[0]||null; }
  function avValido(pj){ return esObjeto(pj) && !!avPorId(pj.id) && (pj.s==null||typeof pj.s==='string') && (pj.m==null||typeof pj.m==='string'); }
  /* Nodo de avatar de un perfil: personaje dibujado si lo tiene; si no, su emoji. */
  function avatarPerfil(perfil,clase){
    var s=el('span',{clase:'av-pj'+(clase?' '+clase:''),attrs:{'aria-hidden':'true'}});
    var p=perfil&&perfil.pj&&avPorId(perfil.pj.id);
    if(p){ s.style.background=p.bg; s.innerHTML=svgAvatar(p,{s:perfil.pj.s,m:perfil.pj.m}); }
    else { s.classList.add('av-emoji'); s.textContent=(perfil&&perfil.avatar)||'🌟'; }
    return s;
  }
  function nombrePj(perfil){ var p=perfil&&perfil.pj&&avPorId(perfil.pj.id); return p?p.n:''; }

  /* Género de los personajes que lo tienen claro (decide si la guía es la niña o el niño).
     Los demás (robot, mago, gatito…) usan el género que elija el adulto/la niña en el perfil. */
  var AV_GENERO={nina:'f',reina:'f',mujer:'f',abuela:'f',nino:'m',rey:'m',hombre:'m',abuelo:'m'};
  function generoDePj(pj){ if(!pj) return 'f'; if(pj.g==='f'||pj.g==='m') return pj.g; return AV_GENERO[pj.id]||'f'; }
