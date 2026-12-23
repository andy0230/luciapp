  /* =====================================================================
     MENÚ DE NAVEGACIÓN
     Botón de menú arriba (junto a «Volver») que abre un panel con todas las secciones:
     Inicio, Descubrir, Jugar, Crear, English, Mi colección, cambiar de jugador y Para papás.
     Permite pasar de una sección a otra SIN tener que devolverse paso a paso, también
     desde dentro de un juego. Todo cambio pasa por irA() (aviso «¿Seguro que quieres
     salir?» si hay un dibujo sin guardar).
     ===================================================================== */
  var NAV_ITEMS=[
    {k:'inicio',t:'Inicio',e:'🏠',go:function(){ inicio(); }},
    {k:'descubrir',t:'Descubrir',e:'🔎',go:function(){ mundoDescubrir(); }},
    {k:'jugar',t:'Jugar',e:'⭐',go:function(){ mundoJugar(); }},
    {k:'crear',t:'Crear',e:'🖍️',go:function(){ mundoCrear(); }},
    {k:'ingles',t:'English',e:'🦉',go:function(){ mundoIngles(); }},
    {k:'coleccion',t:'Mi colección',e:'📒',go:function(){ album(); }},
    {k:'noche',t:'Buenas noches',e:'🌙',go:function(){ if(typeof mundoNoche==='function') mundoNoche(); }}
  ];
  var NAV_MUNDOS=['inicio','descubrir','jugar','crear','ingles','coleccion','noche'];
  var btnMenu=el('button',{clase:'pastilla',attrs:{id:'btnMenu','aria-label':'Menú','aria-haspopup':'dialog'},
    html:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 10h18M7 16h18M7 22h18" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',
    on:{click:function(){ sonidoTap(); abrirMenuNav(); }}});
  (function(){
    var barra=document.querySelector('.barra'); if(!barra) return;
    var izq=el('div',{clase:'barra-izq'}); barra.insertBefore(izq,barra.firstChild); izq.appendChild(btnAtras); izq.appendChild(btnMenu);
    btnMenu.hidden=true;
    function sincronizar(){
      var m=document.body.getAttribute('data-mundo')||'';
      btnMenu.hidden=!(perfilActual!=null && NAV_MUNDOS.indexOf(m)>=0 && !document.body.classList.contains('modo-papas'));
    }
    try{ new MutationObserver(sincronizar).observe(document.body,{attributes:true,attributeFilter:['data-mundo','class']}); }catch(e){ registrarError('34-menu:sincronizar',e); }
    sincronizar();
  })();

  function cerrarMenuNav(){ var o=document.getElementById('menuNav'); if(o) o.remove(); document.removeEventListener('keydown',_teclaMenuNav); }
  function _teclaMenuNav(e){ if(e.key==='Escape') cerrarMenuNav(); }
  function abrirMenuNav(){
    cerrarMenuNav();
    var actual=document.body.getAttribute('data-mundo')||'';
    var ov=el('div',{clase:'overlay menu-nav',attrs:{id:'menuNav',role:'dialog','aria-modal':'true','aria-label':'Menú de secciones'}});
    var panel=el('nav',{clase:'menu-panel'});
    var cab=el('div',{clase:'menu-cab'});
    cab.appendChild(el('h2',{texto:'¿A dónde vamos?'}));
    var cerrar=el('button',{clase:'menu-cerrar',attrs:{'aria-label':'Cerrar el menú'},html:'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 9l14 14M23 9L9 23" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',on:{click:function(){ sonidoTap(); cerrarMenuNav(); }}});
    cab.appendChild(cerrar); panel.appendChild(cab);
    var grid=el('div',{clase:'menu-grid'});
    NAV_ITEMS.forEach(function(it,i){
      if(it.k==='noche' && typeof mundoNoche!=='function') return;
      var b=el('button',{clase:'menu-op menu-'+it.k+(it.k===actual?' sel':''),attrs:{'aria-label':it.t,'aria-current':it.k===actual?'page':'false'}});
      b.style.animationDelay=(i*40)+'ms';
      b.innerHTML='<span class="menu-ico" aria-hidden="true">'+it.e+'</span><span class="menu-txt"></span>';
      b.querySelector('.menu-txt').textContent=it.t;
      b.addEventListener('click',function(){ sonidoTap(); cerrarMenuNav(); hablar(it.k==='ingles'?'English World':it.t,it.k==='ingles'?'en':'es'); irA(it.go); });
      grid.appendChild(b);
    });
    panel.appendChild(grid);
    var pie=el('div',{clase:'menu-pie'});
    pie.appendChild(el('button',{clase:'menu-sec',html:'<span aria-hidden="true">👥</span> Cambiar de jugador',
      on:{click:function(){ sonidoTap(); cerrarMenuNav(); irA(function(){ hablar('¿Quién va a jugar?'); pantallaPerfiles(); }); }}}));
    pie.appendChild(el('button',{clase:'menu-sec',html:'<span aria-hidden="true">🔒</span> Para papás',
      on:{click:function(){ sonidoTap(); cerrarMenuNav(); irA(function(){ puertaPadres(function(){ reportePapa(); }); }); }}}));
    pie.appendChild(el('button',{clase:'menu-sec menu-idioma',texto:modoBilingue?'Idioma: español + inglés':'Idioma: español',attrs:{'aria-pressed':String(modoBilingue)},
      on:{click:function(){ btnIdioma.click(); this.textContent=modoBilingue?'Idioma: español + inglés':'Idioma: español'; this.setAttribute('aria-pressed',String(modoBilingue)); }}}));
    panel.appendChild(pie);
    ov.appendChild(panel);
    ov.addEventListener('click',function(e){ if(e.target===ov) cerrarMenuNav(); });
    document.body.appendChild(ov); document.addEventListener('keydown',_teclaMenuNav);
    var sel=panel.querySelector('.menu-op.sel')||panel.querySelector('.menu-op'); if(sel) sel.focus({preventScroll:true});
    hablar('¿A dónde vamos?');
  }
