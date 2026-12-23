  /* =====================================================================
     TALLER DE PERSONAJES: pantalla completa. Personaje grande en su escenario,
     tres caminos (Personajes, Como yo, Adornos), grupos y páginas de 8.
     modoAdulto=false: versión para la niña o el niño (todo por toque y voz; guarda solo).
     alGuardar(pj) solo se llama con «Listo»; «Volver» no cambia nada.
     ===================================================================== */
  function selectorPersonaje(perfil,modoAdulto,alGuardar){
    var PAG=window.innerWidth<=520?6:8, pj=pjLimpio(perfil.pj)||pjInicial('',0), ultimoYo=pj.id==='yo'?pj.x:'', enfocado=document.activeElement, cerrado=false;
    var CAMINOS=[
      ['pjs','Personajes',{id:'gatito'},AV_GRUPOS.map(function(g){ return [g[0],g[1],{id:g[2][1]}]; })],
      ['yo','Como yo',{id:'yo',x:'3.6.0.7.1'},[['0','Piel',{id:'yo',x:'4.12.0.5.0'}],['1','Peinado',{id:'yo',x:'2.3.3.4.0'}],['2','Pelo',{id:'yo',x:'1.4.6.6.0'}],['3','Ropa',{id:'yo',x:'2.0.1.0.0'}],['4','Cara',{id:'yo',x:'2.1.2.3.3'}]]],
      ['ad','Adornos',{id:'nino',s:'diademaConejo'},[['s','Cabeza',{id:'nino',s:'corona'}],['m','Cara',{id:'nina',m:'gafasCorazon'}],['f','Fondo',{id:'pinguino',f:'mar'}]]]
    ];
    function grupoDe(id){ var r=AV_GRUPOS.filter(function(g){ return g[2].indexOf(id)>=0; })[0]; return (r||AV_GRUPOS[0])[0]; }
    var camino=pj.id==='yo'?'yo':'pjs', sub={pjs:grupoDe(pj.id),yo:'0',ad:'s'};

    var ov=el('div',{clase:'overlay taller',attrs:{role:'dialog','aria-modal':'true','aria-label':'Elegir personaje'}});
    var volver=el('button',{clase:'taller-volver',attrs:{'aria-label':'Volver sin cambiar'},html:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 7l-9 9 9 9" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',on:{click:function(){ sonidoTap(); cerrar(); }}});
    var listo=el('button',{clase:'taller-listo',texto:'¡Listo!',on:{click:guardar}});
    var cab=el('div',{clase:'taller-cab'},[volver,el('h2',{texto:perfil.nombre?'El personaje de '+perfil.nombre:'Elige el personaje'}),listo]);
    var retrato=el('div',{clase:'taller-retrato',attrs:{'aria-hidden':'true'}}), nombre=el('p',{clase:'taller-nombre',attrs:{'aria-live':'polite'}});
    var azar=el('button',{clase:'taller-azar',html:'<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="6" width="30" height="30" rx="8" fill="#C9BDF5"/><rect x="5" y="4" width="30" height="30" rx="8" fill="#fff"/><g fill="#F0484A"><circle cx="13" cy="12" r="3"/><circle cx="27" cy="12" r="3"/><circle cx="20" cy="19" r="3"/><circle cx="13" cy="26" r="3"/><circle cx="27" cy="26" r="3"/></g></svg><span>Sorpresa</span>',on:{click:function(){
      var o=AV_PJ[rnd(AV_PJ.length)], fs=Object.keys(AV_FONDOS); poner({id:o.id,s:'',m:'',g:AV_GENERO[o.id]||pj.g,f:rnd(2)?fs[rnd(fs.length)]:''}); camino='pjs'; sub.pjs=grupoDe(o.id); sonidoPop(); hablar(o.n); pintar(true); }}});
    // La guía que acompaña dentro de la app (algunos personajes la fijan solos).
    var guia=el('div',{clase:'taller-guia',attrs:{role:'radiogroup','aria-label':'Quién te acompaña'}});
    [['f','Amiga','guiaf'],['m','Amigo','guiam']].forEach(function(x){
      guia.appendChild(el('button',{clase:'taller-op-guia',attrs:{role:'radio','data-g':x[0],'aria-label':x[1]},html:personajeSVG('feliz',54,x[2],'busto')+'<span>'+x[1]+'</span>',on:{click:function(){ pj.g=x[0]; sonidoPop(); hablar(x[0]==='f'?'Te acompaña tu amiga':'Te acompaña tu amigo'); pintarGuia(); }}})); });
    var escenario=el('div',{clase:'taller-escenario'},[retrato,nombre,azar,guia]);
    var caminos=el('div',{clase:'taller-caminos',attrs:{role:'group','aria-label':'Qué quieres cambiar'}}), grupos=el('div',{clase:'taller-grupos',attrs:{role:'group','aria-label':'Grupos'}}), caja=el('div',{clase:'taller-caja'});
    CAMINOS.forEach(function(c){ caminos.appendChild(el('button',{clase:'taller-camino',attrs:{'data-c':c[0]},html:mini(c[2])+'<span>'+c[1]+'</span>',on:{click:function(){
      camino=c[0]; if(camino==='yo' && pj.id!=='yo') poner({id:'yo',x:ultimoYo,s:pj.s==='-'?'':pj.s,m:pj.m==='-'?'':pj.m,g:pj.g,f:pj.f}); sonidoTap(); hablar(c[1]); pintar(true); }}})); });
    ov.appendChild(cab); ov.appendChild(el('div',{clase:'taller-cuerpo'},[escenario,el('div',{clase:'taller-opciones'},[caminos,grupos,caja])])); document.body.appendChild(ov);

    function mini(x){ return '<span class="taller-mini" aria-hidden="true">'+svgAvatar(avDe(x),x)+'</span>'; }
    function poner(x){ pj=pjLimpio(x)||pj; if(pj.id==='yo') ultimoYo=pj.x; }
    function con(k,v){ var o={}; Object.keys(pj).forEach(function(q){ o[q]=pj[q]; }); o[k]=v; return o; }
    function pintarGuia(){ Array.prototype.forEach.call(guia.children,function(b){ b.setAttribute('aria-checked',String(b.getAttribute('data-g')===pj.g)); }); }
    function pintarRetrato(){ var p=avDe(pj); retrato.innerHTML=svgAvatar(p,pj); animarTap(retrato,'rebota',400); nombre.textContent=pj.id==='yo'?(perfil.nombre||'Como yo'):p.n; }
    /* opciones del grupo abierto: [etiqueta, pj que se vería, elegido, pj nuevo, color] */
    function opciones(){
      var k=sub[camino];
      if(camino==='pjs') return AV_GRUPOS.filter(function(g){ return g[0]===k; })[0][2].map(function(id){ var p=avPorId(id); return [p.n,{id:id},pj.id===id,{id:id,s:'',m:'',g:AV_GENERO[id]||pj.g,f:pj.f}]; });
      if(camino==='yo'){ var a=yoPartes(pj.x), n=+k; return YO_LISTAS[n].map(function(o,i){ var b=a.slice(); b[n]=i; var x=con('x',b.join('.')); return [n===4?o[3]:o[1],x,a[n]===i,x,(n===0||n===2||n===3)?o[0]:null]; }); }
      if(k==='f') return [['Sin fondo',con('f',''),!pj.f,con('f','')]].concat(Object.keys(AV_FONDOS).map(function(f){ var x=con('f',f); return [AV_FONDOS[f][0],x,pj.f===f,x]; }));
      return (k==='s'?AV_OP_SOMBRERO:AV_OP_MASCARA).filter(function(o){ return pj.id!=='yo' || o[0]!=='-'; }).map(function(o){ var x=con(k,o[0]); return [(pj.id==='yo'&&!o[0])?'Sin nada':o[1],x,(pj[k]||'')===o[0],x]; });
    }
    function pintar(irAlElegido){
      var foco=document.activeElement, fk=foco&&ov.contains(foco)?foco.getAttribute('data-k'):null;
      pintarRetrato(); pintarGuia();
      Array.prototype.forEach.call(caminos.children,function(b){ b.setAttribute('aria-pressed',String(b.getAttribute('data-c')===camino)); });
      grupos.innerHTML='';
      CAMINOS.filter(function(c){ return c[0]===camino; })[0][3].forEach(function(g){
        grupos.appendChild(el('button',{clase:'taller-grupo',attrs:{'aria-pressed':String(sub[camino]===g[0]),'data-k':'g'+g[0]},html:mini(g[2])+'<span>'+g[1]+'</span>',on:{click:function(){ sub[camino]=g[0]; sonidoTap(); hablar(g[1]); pintar(true); }}})); });
      caja.innerHTML='';
      var grid=el('div',{clase:'taller-grid'}), clave='taller:'+camino+':'+sub[camino], ops=opciones(); caja.appendChild(grid);
      ops.forEach(function(o,i){
        var b=el('button',{clase:'taller-op'+(o[4]?' color':''),attrs:{'aria-label':o[0],'aria-pressed':String(!!o[2]),'data-k':'o'+i},html:'<span class="taller-cara" aria-hidden="true">'+(o[4]?'':svgAvatar(avDe(o[1]),o[1]))+'</span><span class="taller-et">'+o[0]+'</span>',
          on:{click:function(){ poner(o[3]); sonidoPop(); hablar(o[0]); pintar(); }}});
        if(o[4]) b.firstChild.style.background=o[4];
        grid.appendChild(b); });
      if(irAlElegido){ var e=ops.map(function(o){ return !!o[2]; }).indexOf(true); PAGINA_DE[clave]=Math.floor(Math.max(0,e)/PAG); }
      paginar(grid,clave,PAG);
      if(fk){ var n=ov.querySelector('[data-k="'+fk+'"]'); if(n) n.focus({preventScroll:true}); }
    }
    function tecla(e){
      if(!ov.isConnected){ document.removeEventListener('keydown',tecla); return; }
      if(e.key==='Escape'){ cerrar(); return; }
      if(e.key!=='Tab') return;
      var f=Array.prototype.filter.call(ov.querySelectorAll('button:not(:disabled)'),function(b){ return b.offsetParent!==null; }), a=f[0], z=f[f.length-1];
      if(e.shiftKey && document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey && document.activeElement===z){ e.preventDefault(); a.focus(); }
    }
    function cerrar(){ cerrado=true; document.removeEventListener('keydown',tecla); ov.remove(); if(enfocado && enfocado.isConnected) enfocado.focus({preventScroll:true}); }
    function guardar(){
      if(cerrado) return; cerrar(); sonidoBien();
      if(!modoAdulto){ guardarPersonaje(perfil.id,pj); hablar(pj.id==='yo'?'¡Qué lindo quedó tu personaje!':'¡Qué lindo! Ahora eres '+avPorId(pj.id).n.toLowerCase()); }
      alGuardar(pj);
    }
    document.addEventListener('keydown',tecla);
    pintar(true); volver.focus({preventScroll:true});
    if(!modoAdulto) hablar('Elige tu personaje');
  }
