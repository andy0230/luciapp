  /* =====================================================================
     SEGURIDAD Y DATOS SEPARADOS (v2.3)
     Todo lo de este archivo es invisible para la niña. Se carga justo después de
     00-nucleo.js; los demás archivos no cambian su forma de guardar: toda escritura
     pasa por escribir() (00-nucleo.js), que consulta segAntesDeEscribir() y avisa a
     segDespuesDeEscribir().

     1) VARIAS PESTAÑAS / VENTANAS (mismo almacenamiento, perfiles iguales o distintos)
        · Escritura segura: justo antes de escribir se relee lo que hay guardado y se
          FUSIONA con lo que esta pestaña quiere guardar (fusión de tres vías: base que
          esta pestaña leyó por última vez · lo que hay ahora · lo que quiere escribir).
          Conjuntos (stickers, niveles, temas explorados, palabras…) se unen; contadores
          (stats, intentos, premios) suman SOLO lo que esta pestaña añadió desde su base,
          así dos pestañas jugando a la vez no se pisan ni cuentan doble.
        · Evento `storage`: si otra pestaña cambió datos del MISMO perfil, esta pestaña
          los recarga; ajustes y lista de perfiles también se refrescan.
        · Una escritura a un perfil que ya no existe (o cuya ranura se reutilizó para otro
          niño) se rechaza; la pestaña vuelve a «¿Quién va a jugar?» con un aviso amable.
        · Los datos de perfiles distintos nunca se tocan entre sí (cada clave lleva su
          ranura lucia_p0_… / p1 / p2 y se valida que la ranura exista).
        · Presencia: BroadcastChannel (con respaldo por `storage`). Solo se muestra una
          insignia discreta dentro del panel de papás (body.modo-papas).
     2) PIN: PBKDF2-SHA256 (WebCrypto; respaldo en JavaScript puro si no hay
        crypto.subtle), bloqueo por intentos persistente y cierre automático del panel.
     3) Importación de respaldos con validación estricta de formas y tamaños.
     OJO: este archivo se ejecuta ANTES que 10-… y 40-…; por eso no toca nada de esos
     archivos al cargarse (solo declara funciones y registra escuchas).
     ===================================================================== */

  function segEstado(){ return segEstado.e || (segEstado.e={ base:{}, peers:{}, id:Math.random().toString(36).slice(2,10), gen:null, saliendo:false, ult:Date.now(), canal:null, abierto:false }); }
  function segJSON(t,def){ if(t==null) return def; try{ return JSON.parse(t); }catch(e){ return def; } }
  function segObj(o){ return o!==null && typeof o==='object' && !Array.isArray(o); }
  function segNuevoId(){ return segAleatorios(6).reduce(function(s,b){ return s+('0'+b.toString(16)).slice(-2); },''); }
  function segMismos(a,b){ return JSON.stringify(a)===JSON.stringify(b); }

  /* ---------- Hooks que llama 00-nucleo.js ---------- */
  function segObservar(clave,txt){
    if(typeof clave==='string' && clave.indexOf('lucia_')===0) segEstado().base[clave]=(txt==null?null:txt);
  }
  function segAntesDeEscribir(clave,txt){
    try{
      if(typeof clave!=='string' || clave.indexOf('lucia_')!==0) return txt;
      if(clave==='lucia_perfiles') return segFusPerfiles(txt);
      if(clave==='lucia_ajustes') return segFusAjustes(txt);
      var m=/^lucia_p([012])_([a-z]+)$/.exec(clave);
      if(!m) return txt;
      if(!segPerfilExiste(m[1])){ segPerfilDesaparecio(m[1]); return false; }
      if(perfilActual!=null && String(perfilActual)===m[1] && !segPerfilVigente()){ segPerfilDesaparecio(m[1]); return false; }
      return segFusionarClave(m[2],segEstado().base[clave],localStorage.getItem(clave),txt);
    }catch(e){ return txt; }
  }
  function segDespuesDeEscribir(clave,txt,original){
    try{
      if(typeof clave!=='string' || clave.indexOf('lucia_')!==0) return;
      segEstado().base[clave]=txt;
      if(txt===original) return;                     // nada ajeno que traer a la memoria
      if(clave==='lucia_ajustes'){ segAplicarAjustes(segJSON(txt,{})); return; }
      var m=/^lucia_p([012])_([a-z]+)$/.exec(clave);
      if(m && perfilActual!=null && String(perfilActual)===m[1]) segRecargar(m[2]);
    }catch(e){ registrarError('01-seguridad:segDespuesDeEscribir',e); }
  }
  /* Recarga en memoria el dato de UN perfil activo (después de fusionar o de un evento). */
  function segRecargar(base){
    try{
      if(base==='stats') cargarStats();
      else if(base==='niveles' || base==='completados') cargarProg();
      else if(base==='explorado') cargarExplorado();
      else if(base==='adapt') cargarAdapt();
      else if(base==='ingles') cargarIngles();
      else if(base==='config') cargarConfigPerfil();
      else if(base==='limite') cargarLimite();
    }catch(e){ registrarError('01-seguridad:segRecargar',e); }
  }

  /* ---------- Perfiles: existencia y "generación" de la ranura ----------
     Cada perfil nuevo recibe un campo oculto `g` (aleatorio). Si otra pestaña borra el
     perfil y crea otro en la misma ranura, `g` cambia y esta pestaña lo detecta. */
  function segListaPerfilesDisco(){ var a=segJSON(localStorage.getItem('lucia_perfiles'),[]); return Array.isArray(a)?a.filter(segObj):[]; }
  function segPerfilExiste(id){ return segListaPerfilesDisco().some(function(p){ return String(p.id)===String(id); }); }
  function segPerfilVigente(){
    var est=segEstado();
    if(perfilActual==null){ est.gen=null; return true; }
    var id=String(perfilActual), d=segListaPerfilesDisco().filter(function(p){ return String(p.id)===id; })[0];
    if(!d) return false;
    var g=typeof d.g==='string'?d.g:'';
    if(!est.gen || est.gen.id!==id){ est.gen={id:id,g:g}; return true; }
    return est.gen.g===g;
  }
  function segPerfilDesaparecio(id){
    if(perfilActual==null || (id!=null && String(perfilActual)!==String(id))) return;
    var est=segEstado(); if(est.saliendo) return; est.saliendo=true;
    _setTimeout(function(){
      est.saliendo=false; est.gen=null;
      if(perfilActual==null) return;
      perfilActual=null;
      try{ if(typeof detenerVigilanciaLimite==='function') detenerVigilanciaLimite(); }catch(e){ registrarError('01-seguridad:segPerfilDesaparecio',e); }
      try{
        document.querySelectorAll('body > .overlay').forEach(function(n){ n.remove(); });
        if(document.body.classList.contains('modo-papas')) reportePapa('perfiles'); else pantallaPerfiles();
        aviso('Ese perfil ya no está en este dispositivo. ¿Quién va a jugar?');
      }catch(e){ registrarError('01-seguridad:segPerfilDesaparecio',e); }
    },0);
  }

  /* ---------- Fusión de tres vías ---------- */
  function segFusionarClave(base,bTxt,dTxt,txt){
    if(dTxt==null) return txt;
    var m=segJSON(txt,undefined), d=segJSON(dTxt,undefined), b=segJSON(bTxt,undefined);
    if(m===undefined || d===undefined) return txt;
    var r=m;
    switch(base){
      case 'niveles': if(Array.isArray(m)&&Array.isArray(d)) r=segUnionArr(d,m).sort(function(x,y){ return x-y; }); break;
      case 'stickers': if(Array.isArray(m)&&Array.isArray(d)) r=segUnionArr(d,m); break;
      case 'completados': if(typeof m==='number'&&typeof d==='number') r=Math.max(m,d); break;
      case 'descanso': if(typeof m==='number'&&typeof d==='number') r=Math.max(m,d); break;
      case 'limite': r=(bTxt!=null && txt===bTxt) ? d : m; break;
      case 'config': if(segObj(m)&&segObj(d)) r=segFus3Escalares(segObj(b)?b:null,d,m); break;
      case 'stats': if(segObj(m)&&segObj(d)) r=segFusContadores2(segObj(b)?b:null,d,m,['ok','mal']); break;
      case 'adapt': if(segObj(m)&&segObj(d)) r=segFusAdapt(segObj(b)?b:null,d,m); break;
      case 'explorado': case 'colorear': if(segObj(m)&&segObj(d)) r=segUnionObj(d,m); break;
      case 'premios': if(segObj(m)&&segObj(d)) r=segFusPlano(segObj(b)?b:null,d,m); break;
      case 'ingles': if(segObj(m)&&segObj(d)) r=segFusIngles(segObj(b)?b:null,d,m); break;
      case 'juegos': if(segObj(m)&&segObj(d)) r=segFusJuegos(d,m); break;
      case 'extra': if(segObj(m)&&segObj(d)) r=(m.fecha===d.fecha && typeof m.base==='number' && typeof d.base==='number') ? {fecha:m.fecha,base:Math.max(m.base,d.base)} : m; break;
      case 'galeria': if(Array.isArray(m)&&Array.isArray(d)) r=segFusGaleria(Array.isArray(b)?b:null,d,m); break;
      case 'sesiones': if(Array.isArray(m)&&Array.isArray(d)) r=segFusSesiones(Array.isArray(b)?b:null,d,m); break;
      default: break;
    }
    var out=JSON.stringify(r);
    return out===txt ? txt : out;
  }
  function segUnionArr(a,b){ var out=[], v={}; a.concat(b).forEach(function(x){ var k=typeof x+':'+x; if(!v[k]){ v[k]=1; out.push(x); } }); return out; }
  function segUnionObj(d,m){ var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(k){
      if(out.hasOwnProperty(k)) return;
      if(segObj(d[k]) && segObj(m[k])) out[k]=segUnionObj(d[k],m[k]); else out[k]=(m[k]!==undefined?m[k]:d[k]); });
    return out; }
  function segNum(x){ return typeof x==='number' && isFinite(x) ? x : 0; }
  /* contador: suma lo que ESTA pestaña añadió desde su base; sin base → el mayor */
  function segSuma(b,d,m){ return b===null ? Math.max(segNum(d),segNum(m)) : Math.max(0,segNum(d)+(segNum(m)-segNum(b))); }
  function segFusContadores2(b,d,m,campos){
    var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(k){
      if(out.hasOwnProperty(k)) return;
      var x=m[k], y=d[k], z=b?b[k]:undefined;
      if(!segObj(x)){ out[k]=y; return; } if(!segObj(y)){ out[k]=x; return; }
      var o={}; Object.keys(y).forEach(function(c){ o[c]=y[c]; }); Object.keys(x).forEach(function(c){ if(o[c]===undefined) o[c]=x[c]; });
      campos.forEach(function(c){ o[c]=segSuma(b?(segObj(z)?segNum(z[c]):0):null,y[c],x[c]); });
      out[k]=o; });
    return out; }
  function segFusPlano(b,d,m){
    var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(k){ if(out.hasOwnProperty(k)) return;
      out[k]=(typeof m[k]==='number'||typeof d[k]==='number') ? segSuma(b?segNum(b[k]):null,d[k],m[k]) : (m[k]!==undefined?m[k]:d[k]); });
    return out; }
  function segFus3Escalares(b,d,m){
    var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(k){ if(out.hasOwnProperty(k)) return;
      var cambiado=!b || !segMismos(m[k],b[k]); out[k]=(cambiado && m[k]!==undefined) ? m[k] : (d[k]!==undefined?d[k]:m[k]); });
    return out; }
  function segFusAdapt(b,d,m){
    var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(k){
      if(out.hasOwnProperty(k)) return;
      var x=m[k], y=d[k], z=b?b[k]:undefined;
      if(!segObj(x)){ out[k]=y; return; } if(!segObj(y)){ out[k]=x; return; }
      var o={}; Object.keys(x).forEach(function(c){ o[c]=x[c]; });          // racha, tiempos… : manda esta pestaña
      o.n=Math.max(segNum(x.n),segNum(y.n));
      ['intentos','aciertos'].forEach(function(c){ o[c]=segSuma(b?(segObj(z)?segNum(z[c]):0):null,y[c],x[c]); });
      out[k]=o; });
    return out; }
  function segFusIngles(b,d,m){
    var out={}; Object.keys(m).forEach(function(k){ out[k]=m[k]; });
    var pm=segObj(m.palabras)?m.palabras:{}, pd=segObj(d.palabras)?d.palabras:{}, pb=b&&segObj(b.palabras)?b.palabras:null, pal={};
    Object.keys(pd).concat(Object.keys(pm)).forEach(function(id){
      if(pal.hasOwnProperty(id)) return;
      var x=pm[id], y=pd[id], z=pb?pb[id]:undefined;
      if(!segObj(x)){ pal[id]=y; return; } if(!segObj(y)){ pal[id]=x; return; }
      var o={}; Object.keys(x).forEach(function(c){ o[c]=x[c]; });
      ['v','a','f'].forEach(function(c){ o[c]=segSuma(pb?(segObj(z)?segNum(z[c]):0):null,y[c],x[c]); });
      var ux=String(x.u||''), uy=String(y.u||'');
      o.u=ux>=uy?ux:uy; o.c=(uy>ux)?y.c:x.c; var px=String(x.p||''), py=String(y.p||''); if(px||py) o.p=(px&&py)?(px<py?px:py):(px||py); pal[id]=o; });
    out.palabras=pal;
    out.historias=segUnionObj(segObj(d.historias)?d.historias:{},segObj(m.historias)?m.historias:{});
    var hm=segObj(m.hoy)?m.hoy:null, hd=segObj(d.hoy)?d.hoy:null;
    if(hm && hd){ if(hm.fecha===hd.fecha) out.hoy={fecha:hm.fecha,nuevas:segUnionArr(Array.isArray(hd.nuevas)?hd.nuevas:[],Array.isArray(hm.nuevas)?hm.nuevas:[])}; else out.hoy=(String(hd.fecha)>String(hm.fecha))?hd:hm; }
    if(b && segMismos(m.soporte,b.soporte) && d.soporte!==undefined) out.soporte=d.soporte;
    return out; }
  /* Marco de juegos: {id:{max:n, hechos:{1:true…}}} → máximo del nivel desbloqueado y unión de hechos. */
  function segFusJuegos(d,m){
    var out={}; Object.keys(d).concat(Object.keys(m)).forEach(function(id){
      if(out.hasOwnProperty(id)) return;
      var x=m[id], y=d[id];
      if(!segObj(x)){ out[id]=y; return; } if(!segObj(y)){ out[id]=x; return; }
      var o={}; Object.keys(y).forEach(function(c){ o[c]=y[c]; }); Object.keys(x).forEach(function(c){ if(x[c]!==undefined && x[c]!==null) o[c]=x[c]; else if(o[c]===undefined) o[c]=x[c]; });   // rec, ult…: manda el escritor local
      o.max=Math.max(segNum(+x.max),segNum(+y.max)); o.hechos=segUnionObj(segObj(y.hechos)?y.hechos:{},segObj(x.hechos)?x.hechos:{}); out[id]=o; });
    return out; }
  function segFusGaleria(b,d,m){
    var idsB={}, idsM={}, idsD={};
    (b||[]).forEach(function(g){ if(segObj(g)) idsB[g.id]=1; }); m.forEach(function(g){ if(segObj(g)) idsM[g.id]=1; }); d.forEach(function(g){ if(segObj(g)) idsD[g.id]=1; });
    var out=[];
    d.forEach(function(g){ if(!segObj(g)) return; if(b && idsB[g.id] && !idsM[g.id]) return; out.push(g); });      // las que borré yo salen
    m.forEach(function(g){ if(!segObj(g) || idsD[g.id]) return; if(b && idsB[g.id]) return; out.push(g); });        // las que añadí yo entran
    out.sort(function(x,y){ return segNum(x.id)-segNum(y.id); });
    return out; }
  /* Sesiones: una fila por inicio de sesión; si dos pestañas se solapan en el tiempo, el
     tramo común se cuenta UNA vez (la sesión que empezó después se recorta). */
  function segFusSesiones(b,d,m){
    function k(r){ return String(r.inicioMs!=null ? r.inicioMs : r.fecha+'|'+r.duracion); }
    var enB={}; (b||[]).forEach(function(r){ if(segObj(r)) enB[k(r)]=JSON.stringify(r); });
    var res={}, orden=[], cambiados={};
    d.forEach(function(r){ if(!segObj(r)) return; var kk=k(r); if(!res.hasOwnProperty(kk)) orden.push(kk); res[kk]=r; });
    m.forEach(function(r){ if(!segObj(r)) return; var kk=k(r), cambio=!b || enB[kk]!==JSON.stringify(r);
      if(!res.hasOwnProperty(kk)){ if(!b || enB[kk]===undefined){ res[kk]=r; orden.push(kk); cambiados[kk]=1; } }
      else if(cambio){ res[kk]=r; cambiados[kk]=1; } });
    var lista=orden.map(function(kk){ var r=JSON.parse(JSON.stringify(res[kk])); if(typeof r.inicioMs==='number' && typeof r.ms==='number' && (cambiados[kk] || typeof r.finMs!=='number')) r.finMs=r.inicioMs+r.ms; return r; });
    lista.sort(function(x,y){ return segNum(x.inicioMs)-segNum(y.inicioMs); });
    if(lista.length>60) lista=lista.slice(lista.length-60);
    var cub=[];
    lista.forEach(function(r){
      if(typeof r.inicioMs!=='number' || typeof r.finMs!=='number' || r.finMs<=r.inicioMs) return;
      var solap=0; cub.forEach(function(iv){ var s=Math.max(r.inicioMs,iv[0]), e=Math.min(r.finMs,iv[1]); if(e>s) solap+=e-s; });
      if(solap>0){ var util=Math.max(0,(r.finMs-r.inicioMs)-solap); r.ms=util; r.duracion=Math.round(util/60000); }
      cub.push([r.inicioMs,r.finMs]); cub.sort(function(x,y){ return x[0]-y[0]; });
      var u=[]; cub.forEach(function(iv){ var l=u[u.length-1]; if(l && iv[0]<=l[1]) l[1]=Math.max(l[1],iv[1]); else u.push([iv[0],iv[1]]); }); cub=u;
    });
    return lista; }

  /* Lista de perfiles: tres vías por ranura (agregar / editar / borrar desde distintas pestañas). */
  function segCanonPerfil(p){ var pj=segObj(p.pj)?p.pj:{}; return [p.id,p.nombre,p.avatar,pj.id,pj.s||'',pj.m||''].join('\u0001'); }
  function segFusPerfiles(txt){
    var est=segEstado(), m=segJSON(txt,null); if(!Array.isArray(m)) return txt;
    var d=segJSON(localStorage.getItem('lucia_perfiles'),null), b=segJSON(est.base['lucia_perfiles'],null);
    d=Array.isArray(d)?d.filter(segObj):[]; b=Array.isArray(b)?b.filter(segObj):null;
    function idx(a){ var o={}; a.forEach(function(p){ if(segObj(p)) o[String(p.id)]=p; }); return o; }
    var mp=idx(m), dp=idx(d), bp=b?idx(b):null, out=[];
    ['0','1','2'].forEach(function(id){
      var x=mp[id], y=dp[id], z=bp?bp[id]:undefined, r=null, nuevaGen=false;
      if(x){
        if(!bp) r=x;
        else if(!z){ r=x; nuevaGen=!!y; }                                          // lo agregué yo
        else if(segCanonPerfil(x)!==segCanonPerfil(z)) r=y?x:null;                 // lo edité yo (si otra pestaña lo borró, gana el borrado)
        else r=y||null;                                                            // no lo toqué: vale lo guardado
      } else r=(bp && bp[id]) ? null : (y||null);                                  // lo borré yo / lo agregó otra pestaña
      if(!r) return;
      r=JSON.parse(JSON.stringify(r));
      if(r===y){ } else if(y && typeof y.g==='string' && !nuevaGen) r.g=y.g; else if(!y || nuevaGen) r.g=segNuevoId();
      out.push(r);
    });
    return JSON.stringify(out);
  }

  /* ---------- Ajustes globales ---------- */
  function segAjustesValidos(o){
    var r={}; o=segObj(o)?o:{};
    Object.keys(AJUSTES_DEF).forEach(function(k){
      var v=o[k], def=AJUSTES_DEF[k];
      if(k==='pin') r[k]=(v===null || (typeof v==='string' && v.length<=120 && (/^p2\$\d{5,7}\$[0-9a-f]{32}\$[0-9a-f]{64}$/.test(v) || /^[a-z0-9]{1,16}:[a-z0-9]{1,16}$/.test(v)))) ? v : null;
      else r[k]=(v!==undefined && typeof v===typeof def) ? v : def;
    });
    if(!(r.velocidadVoz>=0.6 && r.velocidadVoz<=1.2)) r.velocidadVoz=0.9;
    return r;
  }
  function segFusAjustes(txt){
    var est=segEstado(), m=segJSON(txt,null); if(!segObj(m)) return txt;
    var dRaw=localStorage.getItem('lucia_ajustes'), d=segJSON(dRaw,null); if(!segObj(d)) return txt;
    var b=segJSON(est.base['lucia_ajustes'],null), bn={};
    Object.keys(AJUSTES_DEF).forEach(function(k){ bn[k]=(segObj(b)&&b[k]!==undefined)?b[k]:AJUSTES_DEF[k]; });
    var dn=segAjustesValidos(d), out={};
    Object.keys(AJUSTES_DEF).forEach(function(k){
      var cambiado=!segMismos(m[k],bn[k]);
      out[k]=cambiado ? m[k] : (d[k]!==undefined ? dn[k] : m[k]); });
    return JSON.stringify(out);
  }
  /* Vuelca en la memoria (objeto `ajustes`, sin reemplazarlo) lo que haya guardado. */
  function segAplicarAjustes(o){
    var v=segAjustesValidos(o), vozCambio=false;
    Object.keys(v).forEach(function(k){
      if(!segMismos(ajustes[k],v[k])){ ajustes[k]=v[k]; if(/^voz|^generoVoz|^vocesEnLinea/.test(k)) vozCambio=true; } });
    sonido=ajustes.sonido;
    try{ actualizarBtnSon(); }catch(e){ registrarError('01-seguridad:segAplicarAjustes',e); }
    if(vozCambio){ try{ elegirVoz(); }catch(e){ registrarError('01-seguridad:segAplicarAjustes',e); } }
  }
  function segRefrescarAjustes(){
    var raw=localStorage.getItem('lucia_ajustes'); if(raw==null) return;
    var o=segJSON(raw,null); if(!segObj(o)) return;
    segEstado().base['lucia_ajustes']=raw; segAplicarAjustes(o);
  }

  /* ---------- Evento `storage`: lo que cambian las otras pestañas ---------- */
  window.addEventListener('storage',function(e){
    try{
      if(e.storageArea && e.storageArea!==window.localStorage) return;
      var k=e.key, est=segEstado();
      if(k==='lucia_presencia'){ if(!est.canal && e.newValue) segRecibirPresencia(segJSON(e.newValue,null)); return; }
      if(k!==null && String(k).indexOf('lucia_')!==0) return;
      if(k!==null) est.base[k]=e.newValue;
      if(k===null){                                     // se vació todo el almacenamiento
        est.base={};
        if(perfilActual!=null) segPerfilDesaparecio(perfilActual);
        segActualizarInsignia(); return;
      }
      if(k==='lucia_perfiles'){
        if(perfilActual!=null && !segPerfilVigente()) { segPerfilDesaparecio(perfilActual); return; }
        segRefrescarListaPerfiles(); return;
      }
      if(k==='lucia_ajustes'){ segRefrescarAjustes(); return; }
      if(k==='lucia_bilingue'){ try{ cargarBilingue(); actualizarBtnIdioma(); }catch(x){ registrarError('01-seguridad:segRefrescarAjustes',x); } return; }
      var m=/^lucia_p([012])_([a-z]+)$/.exec(k);
      if(m){
        if(perfilActual!=null && String(perfilActual)===m[1]){
          if(!segPerfilExiste(m[1])){ segPerfilDesaparecio(m[1]); return; }
          segRecargar(m[2]);
        }
      }
    }catch(x){ registrarError('01-seguridad:segRefrescarAjustes',x); }
  });
  /* Si otra pestaña cambió quiénes son los jugadores y esta muestra «¿Quién va a jugar?», se repinta. */
  function segRefrescarListaPerfiles(){
    try{
      if(perfilActual!=null) return;
      if(!document.querySelector('#app .perfiles') || document.querySelector('body > .overlay')) return;
      if(document.body.classList.contains('modo-papas')) return;
      pantallaPerfiles();
    }catch(e){ registrarError('01-seguridad:segRefrescarListaPerfiles',e); }
  }

  /* ---------- Presencia entre pestañas ---------- */
  function segEnviarPresencia(t){
    var est=segEstado(), msg={t:t,id:est.id,ts:Date.now(),p:perfilActual==null?null:String(perfilActual)};
    try{
      if(est.canal) est.canal.postMessage(msg);
      else if(almacenamientoDisponible){ window.localStorage.setItem('lucia_presencia',JSON.stringify(msg)); window.localStorage.removeItem('lucia_presencia'); }
    }catch(e){ registrarError('01-seguridad:segEnviarPresencia',e); }
  }
  function segRecibirPresencia(m){
    if(!segObj(m) || typeof m.id!=='string') return;
    var est=segEstado(); if(m.id===est.id) return;
    if(m.t==='bye'){ delete est.peers[m.id]; }
    else { est.peers[m.id]={ts:Date.now(),p:m.p}; if(m.t==='hola') segEnviarPresencia('aqui'); }
    segActualizarInsignia();
  }
  function segHayOtrasPestanas(){
    var est=segEstado(), ahora=Date.now(), n=0;
    Object.keys(est.peers).forEach(function(id){ if(ahora-est.peers[id].ts>15000) delete est.peers[id]; else n++; });
    return n;
  }
  function segActualizarInsignia(){
    var n=segHayOtrasPestanas(), b=document.getElementById('segInsignia');
    if(!b){
      b=document.createElement('div'); b.id='segInsignia'; b.className='seg-insignia'; b.setAttribute('role','status');
      document.body.appendChild(b);
    }
    var txt=n>0?'La app está abierta en otra ventana. Cada jugador guarda su progreso por separado; si es el mismo jugador, el progreso se une solo.':'';
    if(b.textContent!==txt) b.textContent=txt;
    b.classList.toggle('on',n>0);
  }
  (function iniciarPresencia(){
    var est=segEstado();
    try{ if(typeof BroadcastChannel!=='undefined'){ est.canal=new BroadcastChannel('lucia-presencia'); est.canal.onmessage=function(ev){ segRecibirPresencia(ev.data); }; } }catch(e){ est.canal=null; }
    segEnviarPresencia('hola');
    window.setInterval(function(){ segEnviarPresencia('latido'); segActualizarInsignia(); },5000);
    window.addEventListener('pagehide',function(){ segEnviarPresencia('bye'); });
  })();

  /* ---------- Cierre automático del panel de papás (5 min sin actividad) ---------- */
  var SEG_INACTIVIDAD_MS=5*60*1000;
  (function vigilarInactividad(){
    var est=segEstado();
    function actividad(){ est.ult=Date.now(); }
    ['pointerdown','keydown','input','touchstart','wheel'].forEach(function(t){ document.addEventListener(t,actividad,true); });
    document.addEventListener('scroll',actividad,true);
    window.setInterval(function(){
      var abierto=document.body.classList.contains('modo-papas');
      if(abierto && !est.abierto) est.ult=Date.now();
      est.abierto=abierto;
      if(abierto && Date.now()-est.ult>=SEG_INACTIVIDAD_MS){
        est.abierto=false;
        try{
          var enInicio=!!document.querySelector('#app .ip');   // pantalla de inicio de papá: al cerrarse vuelve a ella (nunca se salta a jugar sin tiempo configurado)
          document.querySelectorAll('body > .overlay').forEach(function(n){ n.remove(); });
          document.body.classList.remove('modo-papas');
          if(enInicio && typeof inicioPadres==='function') inicioPadres(); else pantallaPerfiles();
          aviso('La zona de adultos se cerró por inactividad.');
        }catch(e){ registrarError('01-seguridad:actividad',e); }
      }
    },4000);
  })();

  /* ---------- PIN: PBKDF2-SHA256 ----------
     Principal: crypto.subtle (WebCrypto). Respaldo: la misma función en JavaScript puro
     (SHA-256 + HMAC + PBKDF2 escritos aquí, verificados contra WebCrypto en tests/seguridad.mjs),
     para navegadores donde crypto.subtle no existe (p. ej. algunos file:// o contextos no
     seguros). Ambos dan EXACTAMENTE el mismo resultado, así que un PIN creado con uno
     sirve con el otro. La sal sale de crypto.getRandomValues; si tampoco existe (no ocurre en
     navegadores actuales) se usa Math.random mezclado con la hora: respaldo débil, pero la sal
     no es secreta, solo debe ser distinta en cada dispositivo. */
  var SEG_IV=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var SEG_K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function segComprimir(h,w){
    var K=segComprimir.k || (segComprimir.k=new Int32Array(SEG_K)), i, a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7],t1,t2,x,y;
    for(i=16;i<64;i++){ x=w[i-15]; y=w[i-2];
      w[i]=(((y>>>17)|(y<<15))^((y>>>19)|(y<<13))^(y>>>10))+w[i-7]+(((x>>>7)|(x<<25))^((x>>>18)|(x<<14))^(x>>>3))+w[i-16]|0; }
    for(i=0;i<64;i++){
      t1=hh+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K[i]+w[i]|0;
      t2=(((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b)^(a&c)^(b&c))|0;
      hh=g; g=f; f=e; e=d+t1|0; d=c; c=b; b=a; a=t1+t2|0; }
    h[0]=h[0]+a|0; h[1]=h[1]+b|0; h[2]=h[2]+c|0; h[3]=h[3]+d|0; h[4]=h[4]+e|0; h[5]=h[5]+f|0; h[6]=h[6]+g|0; h[7]=h[7]+hh|0;
  }
  function segBloque(w,p,o){ for(var i=0;i<16;i++) w[i]=(p[o+4*i]<<24)|(p[o+4*i+1]<<16)|(p[o+4*i+2]<<8)|p[o+4*i+3]; }
  function segSha256Bytes(msg){
    var n=msg.length, tot=((n+9+63)>>6)<<6, p=new Uint8Array(tot), bits=n*8, i;
    p.set(msg); p[n]=0x80; p[tot-4]=(bits>>>24)&255; p[tot-3]=(bits>>>16)&255; p[tot-2]=(bits>>>8)&255; p[tot-1]=bits&255;
    var h=new Int32Array(SEG_IV), w=new Int32Array(64);
    for(var o=0;o<tot;o+=64){ segBloque(w,p,o); segComprimir(h,w); }
    var out=new Uint8Array(32); for(i=0;i<8;i++){ out[4*i]=h[i]>>>24; out[4*i+1]=(h[i]>>>16)&255; out[4*i+2]=(h[i]>>>8)&255; out[4*i+3]=h[i]&255; }
    return out;
  }
  /* PBKDF2-HMAC-SHA256, 32 bytes de salida (un solo bloque). Devuelve Uint8Array(32). */
  function segPbkdf2Js(clave,sal,iter){
    var key=clave.length>64?segSha256Bytes(clave):clave, ip=new Uint8Array(64), op=new Uint8Array(64), i, j;
    for(i=0;i<64;i++){ ip[i]=(key[i]||0)^0x36; op[i]=(key[i]||0)^0x5c; }
    var m1=new Uint8Array(64+sal.length+4); m1.set(ip); m1.set(sal,64); m1[m1.length-1]=1;
    var m2=new Uint8Array(96); m2.set(op); m2.set(segSha256Bytes(m1),64);
    var u0=segSha256Bytes(m2), w=new Int32Array(64), hi=new Int32Array(SEG_IV), ho=new Int32Array(SEG_IV);
    segBloque(w,ip,0); segComprimir(hi,w); w=new Int32Array(64); segBloque(w,op,0); segComprimir(ho,w); w=new Int32Array(64);
    var U=new Int32Array(8), T=new Int32Array(8), s=new Int32Array(8);
    for(i=0;i<8;i++){ U[i]=(u0[4*i]<<24)|(u0[4*i+1]<<16)|(u0[4*i+2]<<8)|u0[4*i+3]; T[i]=U[i]; }
    w[8]=0x80000000|0; w[15]=768;
    for(i=1;i<iter;i++){
      s.set(hi); for(j=0;j<8;j++) w[j]=U[j]; segComprimir(s,w);
      for(j=0;j<8;j++) w[j]=s[j]; s.set(ho); segComprimir(s,w);
      for(j=0;j<8;j++){ U[j]=s[j]; T[j]^=s[j]; } }
    var out=new Uint8Array(32); for(i=0;i<8;i++){ out[4*i]=T[i]>>>24; out[4*i+1]=(T[i]>>>16)&255; out[4*i+2]=(T[i]>>>8)&255; out[4*i+3]=T[i]&255; }
    return out;
  }
  function segHex(u8){ var s=''; for(var i=0;i<u8.length;i++) s+=('0'+u8[i].toString(16)).slice(-2); return s; }
  function segDeHex(h){ var o=new Uint8Array(h.length>>1); for(var i=0;i<o.length;i++) o[i]=parseInt(h.substr(2*i,2),16); return o; }
  function segUtf8(s){ if(typeof TextEncoder!=='undefined') return new TextEncoder().encode(String(s));
    var e=unescape(encodeURIComponent(String(s))), o=new Uint8Array(e.length); for(var i=0;i<e.length;i++) o[i]=e.charCodeAt(i); return o; }
  function segAleatorios(n){
    var u=new Uint8Array(n);
    try{ if(window.crypto && window.crypto.getRandomValues){ window.crypto.getRandomValues(u); return Array.prototype.slice.call(u); } }catch(e){ registrarError('01-seguridad:segAleatorios',e); }
    for(var i=0;i<n;i++) u[i]=(Math.floor(Math.random()*256) ^ (Date.now()>>>(i%24)))&255;
    return Array.prototype.slice.call(u);
  }
  function segSalHex(n){ return segAleatorios(n).map(function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); }
  /* Promesa → hex de 64 caracteres. */
  function segPbkdf2Hex(pin,salHex,iter){
    var enc=segUtf8(pin), sal=segDeHex(salHex);
    function enJs(){ return new Promise(function(ok){ _setTimeout(function(){ ok(segHex(segPbkdf2Js(enc,sal,iter))); },30); }); }
    var sub=window.crypto && window.crypto.subtle;
    if(sub && sub.importKey && sub.deriveBits){
      try{
        return sub.importKey('raw',enc,'PBKDF2',false,['deriveBits'])
          .then(function(k){ return sub.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:iter},k,256); })
          .then(function(buf){ return segHex(new Uint8Array(buf)); })
          .catch(enJs);
      }catch(e){ registrarError('01-seguridad:enJs',e); }
    }
    return enJs();
  }
  /* Comparación en tiempo constante (recorre siempre la longitud mayor). */
  function segIgualesCT(a,b){
    a=String(a); b=String(b); var d=a.length^b.length, n=Math.max(a.length,b.length);
    for(var i=0;i<n;i++) d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);
    return d===0;
  }

  /* ---------- Bloqueo por intentos (persistente) ----------
     3 fallos seguidos → 30 s; 3 más → 2 min; 3 más → 10 min (y se queda en 10 min).
     Se guarda en lucia_seg: recargar la página NO lo reinicia. Un PIN correcto lo limpia. */
  var SEG_ESPERAS=[30000,120000,600000];
  function segLeerBloqueo(){ var o=leerJSON('lucia_seg',null,segObj)||{}; return {f:Math.max(0,+o.f||0), n:Math.max(0,+o.n||0), h:+o.h||0}; }
  function segBloqueoMs(){ var o=segLeerBloqueo(), r=o.h-Date.now(); if(r>SEG_ESPERAS[2]+2000) r=SEG_ESPERAS[2]; return r>0?r:0; }
  function segRegistrarFallo(){
    var o=segLeerBloqueo(); o.f++;
    if(o.f>=3){ o.n++; o.f=0; o.h=Date.now()+SEG_ESPERAS[Math.min(o.n,3)-1]; }
    escribir('lucia_seg',o); return segBloqueoMs();
  }
  function segLimpiarBloqueo(){ escribir('lucia_seg',{f:0,n:0,h:0}); }

  /* ---------- Sanitización de datos que llegan de fuera del código ---------- */
  /* Sombrero/máscara del personaje: solo valores de la lista blanca (evita inyectar SVG). */
  function segAcc(tipo,v){
    if(typeof v!=='string' || !v) return '';
    var lista=tipo==='s' ? (typeof AV_OP_SOMBRERO!=='undefined'?AV_OP_SOMBRERO:[]) : (typeof AV_OP_MASCARA!=='undefined'?AV_OP_MASCARA:[]);
    for(var i=0;i<lista.length;i++) if(lista[i][0]===v) return v;
    return '';
  }

  /* ---------- Importación: validación estricta por clave ---------- */
  function segInt(v,min,max,def){ v=+v; if(!isFinite(v)) return def; v=Math.round(v); return v<min?min:(v>max?max:v); }
  function segTexto(v,max){ return typeof v==='string' ? v.replace(/[\u0000-\u001F<>]/g,'').slice(0,max) : ''; }
  function segIdOk(k){ return typeof k==='string' && /^[A-Za-z0-9_\-]{1,40}$/.test(k); }
  function segHasOwn(o,k){ return Object.prototype.hasOwnProperty.call(o,k); }
  /* Devuelve el texto saneado o null (descartar la clave). */
  function segLimpiarClave(clave,txt){
    if(clave==='lucia_bilingue') return (txt==='0'||txt==='1')?txt:null;
    var base=clave==='lucia_perfiles'?'perfiles':clave.replace(/^lucia_(?:p[012]_)?/,'');
    var o; try{ o=JSON.parse(txt); }catch(e){ return null; }
    var r, k;
    switch(base){
      case 'perfiles':
        if(!Array.isArray(o) || o.length>3) return null; r=[]; var vistos={};
        o.forEach(function(p){
          if(!segObj(p) || ['0','1','2'].indexOf(String(p.id))<0 || vistos[String(p.id)]) return; vistos[String(p.id)]=1;
          var pj=segObj(p.pj)?p.pj:null, q={id:String(p.id), nombre:segTexto(p.nombre,14).trim()||'Peque',
            avatar:(typeof AVATARES!=='undefined' && AVATARES.indexOf(p.avatar)>=0)?p.avatar:'🌟'};
          if(pj && typeof avPorId==='function' && avPorId(pj.id)) q.pj={id:pj.id,s:segAcc('s',pj.s),m:segAcc('m',pj.m),g:(pj.g==='m'?'m':'f')};
          if(typeof p.g==='string' && /^[a-f0-9]{4,24}$/.test(p.g)) q.g=p.g;
          r.push(q); });
        return JSON.stringify(r);
      case 'niveles':
        if(!Array.isArray(o) || o.length>200) return null; r=[]; var max=typeof NIVELES!=='undefined'?NIVELES.length-1:99;
        o.forEach(function(i){ i=+i; if(i>=0 && i<=max && Math.floor(i)===i && r.indexOf(i)<0) r.push(i); }); return JSON.stringify(r);
      case 'completados': return (typeof o==='number' && isFinite(o))?String(segInt(o,0,100,0)):null;
      case 'limite': return (typeof o==='number' && isFinite(o))?String(segInt(o,0,180,0)):null;
      case 'descanso': return (typeof o==='number' && isFinite(o) && o>=0 && o<4e12)?String(Math.round(o)):null;
      case 'config': return segObj(o)?JSON.stringify({dificultad:(o.dificultad==='facil'||o.dificultad==='reto')?o.dificultad:'normal'}):null;
      case 'stickers':
        if(!Array.isArray(o) || o.length>400) return null; r=[];
        o.forEach(function(id){ if(typeof id==='string' && typeof STICKERS!=='undefined' && segHasOwn(STICKERS,id) && r.indexOf(id)<0) r.push(id); }); return JSON.stringify(r);
      case 'stats':
        if(!segObj(o)) return null; r={}; k=Object.keys(o); if(k.length>120) return null;
        k.forEach(function(c){ var s=o[c]; if(segIdOk(c) && segObj(s) && typeof s.ok==='number' && typeof s.mal==='number') r[c]={ok:segInt(s.ok,0,1e7,0),mal:segInt(s.mal,0,1e7,0)}; }); return JSON.stringify(r);
      case 'explorado':
        if(!segObj(o)) return null; r={}; k=Object.keys(o); if(k.length>80) return null;
        k.forEach(function(c){ if(!segIdOk(c) || !segObj(o[c])) return; var ks=Object.keys(o[c]); if(ks.length>400) return; r[c]={}; ks.forEach(function(i){ if(segIdOk(i) && o[c][i]) r[c][i]=true; }); }); return JSON.stringify(r);
      case 'adapt':
        if(!segObj(o)) return null; r={}; k=Object.keys(o); if(k.length>120) return null;
        k.forEach(function(c){ var a=o[c]; if(!segIdOk(c) || !segObj(a) || typeof a.n!=='number') return;
          r[c]={n:segInt(a.n,0,30,0),racha:segInt(a.racha,-50,50,0),intentos:segInt(a.intentos,0,1e7,0),aciertos:segInt(a.aciertos,0,1e7,0),
            tiempos:(Array.isArray(a.tiempos)?a.tiempos.slice(-5):[]).map(function(t){ return segInt(t,0,3600000,0); })}; }); return JSON.stringify(r);
      case 'sesiones':
        if(!Array.isArray(o)) return null; r=[];
        o.slice(-60).forEach(function(s){ if(!segObj(s) || typeof s.fecha!=='string' || !/^\d{4}-\d\d-\d\d$/.test(s.fecha) || typeof s.duracion!=='number') return;
          var q={fecha:s.fecha,duracion:segInt(s.duracion,0,1440,0)};
          if(typeof s.inicioMs==='number' && isFinite(s.inicioMs)) q.inicioMs=Math.round(s.inicioMs);
          if(typeof s.finMs==='number' && isFinite(s.finMs)) q.finMs=Math.round(s.finMs);
          if(typeof s.ms==='number' && isFinite(s.ms)) q.ms=segInt(s.ms,0,864e5,0);
          q.actividades=(Array.isArray(s.actividades)?s.actividades.slice(0,40):[]).map(function(a){ return segTexto(a,60); }).filter(Boolean);
          q.conteo={}; if(segObj(s.conteo)) Object.keys(s.conteo).slice(0,40).forEach(function(a){ q.conteo[segTexto(a,60)]=segInt(s.conteo[a],0,1e6,0); });
          q.aciertos=segInt(s.aciertos,0,1e6,0); q.intentos=segInt(s.intentos,0,1e6,0); r.push(q); }); return JSON.stringify(r);
      case 'galeria':
        if(!Array.isArray(o)) return null; r=[];
        o.slice(0,100).forEach(function(g){ if(segObj(g) && typeof urlImagenValida==='function' && urlImagenValida(g.url) && typeof g.id==='number' && isFinite(g.id)){
          var q={id:g.id,url:g.url,fecha:/^\d{4}-\d\d-\d\d$/.test(String(g.fecha))?g.fecha:''};
          if(g.w>0 && g.h>0){ q.w=segInt(g.w,1,4000,1); q.h=segInt(g.h,1,4000,1); } if(g.hd===true) q.hd=true; r.push(q); } }); return JSON.stringify(r);
      case 'ingles':
        if(!segObj(o)) return null; r={palabras:{},historias:{},hoy:{fecha:'',nuevas:[]},soporte:o.soporte==='en'?'en':'es'};
        if(segObj(o.palabras)){ k=Object.keys(o.palabras); if(k.length>2000) return null;
          k.forEach(function(id){ var w=o.palabras[id]; if(segIdOk(id) && segObj(w)) r.palabras[id]={v:segInt(w.v,0,1e6,0),a:segInt(w.a,0,1e6,0),f:segInt(w.f,0,1e6,0),c:segInt(w.c,0,4,0),u:/^\d{4}-\d\d-\d\d$/.test(String(w.u))?w.u:''}; if(/^\d{4}-\d\d-\d\d$/.test(String(w.p))) r.palabras[id].p=w.p; }); }
        if(segObj(o.historias)) Object.keys(o.historias).slice(0,200).forEach(function(id){ if(segIdOk(id) && o.historias[id]) r.historias[id]=true; });
        if(segObj(o.hoy)){ r.hoy.fecha=/^\d{4}-\d\d-\d\d$/.test(String(o.hoy.fecha))?o.hoy.fecha:''; r.hoy.nuevas=(Array.isArray(o.hoy.nuevas)?o.hoy.nuevas.slice(0,50):[]).filter(segIdOk); }
        return JSON.stringify(r);
      case 'stickersFechas':
        if(!segObj(o)) return null; r={}; Object.keys(o).slice(0,400).forEach(function(c){ if(segIdOk(c) && /^\d{4}-\d\d-\d\d$/.test(String(o[c]))) r[c]=o[c]; }); return JSON.stringify(r);
      case 'premios':
        if(!segObj(o)) return null; r={}; Object.keys(o).slice(0,60).forEach(function(c){ if((segIdOk(c) || /^[^\x00-\x7F]{1,12}$/.test(c)) && typeof o[c]==='number') r[c]=segInt(o[c],0,1e6,0); }); return JSON.stringify(r);   /* las claves de los premios son emoji (🧸, 🎈…): segIdOk solo admite ASCII y borraba «Mis regalos» al importar */
      case 'juegos':
        if(!segObj(o)) return null; r={}; k=Object.keys(o); if(k.length>80) return null;
        k.forEach(function(c){ var p=o[c]; if(!segIdOk(c) || !segObj(p)) return; var h={};
          if(segObj(p.hechos)) Object.keys(p.hechos).slice(0,200).forEach(function(i){ if(/^\d{1,3}$/.test(i) && p.hechos[i]) h[i]=true; });
          r[c]={max:segInt(p.max,1,200,1),hechos:h};
          if(p.rec!==undefined) r[c].rec=segInt(p.rec,1,200,1);
          if(segObj(p.ult)) r[c].ult={n:segInt(p.ult.n,0,200,0),e:segInt(p.ult.e,0,1000,0),r:segInt(p.ult.r,0,1000,0)}; else if(p.ult===null) r[c].ult=null; }); return JSON.stringify(r);
      case 'colorear':
        if(!segObj(o)) return null; r={}; k=Object.keys(o); if(k.length>400) return null; k.forEach(function(c){ if(segIdOk(c) && segObj(o[c])) r[c]={hecho:!!o[c].hecho}; }); return JSON.stringify(r);
      case 'extra':
        if(!segObj(o)) return null; return JSON.stringify({fecha:/^\d{4}-\d\d-\d\d$/.test(String(o.fecha))?o.fecha:'',base:(typeof o.base==='number'&&isFinite(o.base))?Math.max(0,Math.min(1440,o.base)):0});
      default: return null;
    }
  }
  /* datos: {clave:texto}. Devuelve {clave:texto saneado} con solo lo permitido.
     lucia_ajustes (y con él el PIN) y lucia_seg (bloqueo) NUNCA se importan. */
  function segLimpiarImportacion(datos,reValida){
    var out={}, total=0, perfiles=null;
    Object.keys(datos).forEach(function(k){
      if(k==='lucia_ajustes' || k==='lucia_seg' || k==='lucia_nube' || !reValida.test(k)) return;
      var v=datos[k]; if(typeof v!=='string' || v.length>5*1024*1024) return;
      var l=segLimpiarClave(k,v); if(l==null) return;
      total+=l.length; if(total>14*1024*1024) return;
      out[k]=l; });
    if(out.lucia_perfiles){ perfiles=segJSON(out.lucia_perfiles,[]).map(function(p){ return String(p.id); }); }
    Object.keys(out).forEach(function(k){ var m=/^lucia_p([012])_/.exec(k); if(m && (!perfiles || perfiles.indexOf(m[1])<0)) delete out[k]; });
    return out;
  }
