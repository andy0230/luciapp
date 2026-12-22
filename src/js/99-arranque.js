  /* =====================================================================
     ARRANQUE: botones fijos, service worker (modo sin conexión) y primera pantalla.
     ===================================================================== */
  function actualizarBtnSon(){ btnSon.classList.toggle('apagado',!sonido); btnSon.setAttribute('aria-pressed',String(sonido)); btnSon.setAttribute('aria-label',sonido?'Sonido encendido':'Sonido apagado'); }
  function actualizarBtnIdioma(){ btnIdioma.querySelector('.idioma-txt').textContent=modoBilingue?'ES·EN':'ES'; btnIdioma.setAttribute('aria-pressed',String(modoBilingue)); btnIdioma.classList.toggle('activo',modoBilingue); }
  btnAtras.addEventListener('click',function(){ sonidoTap(); var f=contextoAtras; irA(f); });
  /* Sonido: un toque lo enciende o lo apaga (antes pedía mantener pulsado 1 s y en el iPad parecía roto).
     Papá lo fija además al abrir la app, en su pantalla de configuración. */
  btnSon.addEventListener('click',function(){
    sonido=!sonido; ajustes.sonido=sonido; guardarAjustes(); actualizarBtnSon(); animarTap(btnSon,'rebota',350);
    if(sonido) hablar('¡Sonido encendido!'); else if('speechSynthesis' in window) speechSynthesis.cancel(); });
  btnIdioma.addEventListener('click',function(){
    modoBilingue=!modoBilingue; guardarBilingue(); actualizarBtnIdioma();
    if(modoBilingue) hablar('Spanish and English','en'); else hablar('Español');
    if(pantalla.indexOf('cat:')===0) categoria(pantalla.slice(4));
  });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) guardarSesionActual(); });
  window.addEventListener('pagehide',function(){ guardarSesionActual(); });

  /* Service worker: solo cuando se sirve por http(s) (GitHub Pages). Abierto como archivo, no aplica. */
  if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
    window.addEventListener('load',function(){ navigator.serviceWorker.register('sw.js').catch(function(e){ registrarError('99-arranque:actualizarBtnIdioma',e); }); });
  }
  /* Pide al navegador que NO borre el progreso por falta de uso (Safari puede limpiar sitios no instalados). */
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function(e){ registrarError('99-arranque:actualizarBtnIdioma',e); }); }catch(e){ registrarError('99-arranque:actualizarBtnIdioma',e); }

  /* Candado de papás en la barra superior (como en la propuesta Algodón). Solo se ve en
     "¿Quién va a jugar?" y en el inicio; abre la puerta con PIN. */
  var btnPapas=el('button',{clase:'pastilla',attrs:{id:'btnPapas','aria-label':'Para papás (requiere PIN)'},
    html:(typeof ICO!=='undefined' && ICO.candado)?ICO.candado:'<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="7" y="14" width="18" height="13" rx="4" fill="currentColor"/><path d="M11 14v-3a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    on:{click:function(){ sonidoTap(); puertaPadres(function(){ reportePapa(); }); }}});
  btnIdioma.parentNode.insertBefore(btnPapas,btnIdioma);
  /* Botón de perfil: muestra a quien está jugando; al tocarlo vuelve a "¿Quién va a jugar?".
     Visible en el inicio y en los menús de cada mundo (no dentro de un juego). */
  var btnPerfil=el('button',{clase:'pastilla',attrs:{id:'btnPerfil','aria-label':'Cambiar de jugador'},
    on:{click:function(){ sonidoTap(); hablar('¿Quién va a jugar?'); pantallaPerfiles(); }}});
  btnPapas.parentNode.insertBefore(btnPerfil,btnPapas);
    cargarBilingue(); actualizarBtnIdioma(); actualizarBtnSon();
  try{ escribir('lucia_version',VERSION_APP); }catch(e){ registrarError('99-arranque:actualizarBtnIdioma',e); }
  iniciarCrono();
  inicioPadres();   // lo primero que se ve: configuración de papá (con PIN), cada vez que se abre la app
