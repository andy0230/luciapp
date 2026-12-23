  /* =====================================================================
     PERFILES (hasta 3 niños en el mismo iPad)
     Claves en localStorage (compatibles con la versión anterior):
       lucia_perfiles            → [{id:'0'|'1'|'2', nombre, avatar}]
       lucia_p{id}_{dato}        → datos de cada perfil (aislados por prefijo)
     Crear/editar/borrar perfiles se hace SOLO desde el panel de papás (con PIN).
     ===================================================================== */
  var AVATARES=['🌟','🦄','🐵','🐱','🐶','🦁','🐼','🐸','🦋','🐧','🐰','🦕','🐳','🐙','🐢'];
  var RANURAS=['0','1','2'];
  var DATOS_PERFIL=['niveles','config','completados','stats','explorado','stickers','stickersFechas','adapt','limite','sesiones','galeria','ingles','descanso','premios','colorear','juegos','extra'];
  var perfilActual=null;
  function perfilValido(p){ return esObjeto(p) && RANURAS.indexOf(String(p.id))>=0 && typeof p.nombre==='string' && typeof p.avatar==='string'; }
  function limpiarNombre(n){ return String(n||'').replace(/[\u0000-\u001F<>]/g,'').trim().slice(0,14); }
  function cargarPerfiles(){
    var arr=leerJSON('lucia_perfiles',[],Array.isArray), vistos={}, out=[];
    arr.forEach(function(p){
      if(!perfilValido(p)) return; var id=String(p.id); if(vistos[id]) return; vistos[id]=true;
      var av=AVATARES.indexOf(p.avatar)>=0?p.avatar:'🌟';
      out.push({id:id, nombre:limpiarNombre(p.nombre)||'Peque', avatar:av, pj:pjLimpio(p.pj)||pjInicial(av,id)});
    });
    return out;
  }
  function guardarPerfiles(arr){ escribir('lucia_perfiles',arr); }
  /* Perfiles antiguos (solo emoji): se les asigna un personaje parecido. */
  var EMOJI_A_PJ={'🐱':'gatito','🐰':'conejito','🦄':'nina','🌟':'nina','🐵':'payaso','🦁':'rey','🐼':'bebe','🐸':'marciano','🦋':'reina','🐧':'astronauta','🦕':'vaquero','🐳':'pirata','🐙':'mago','🐢':'chef','🐶':'nino'};
  function pjInicial(av,id){ var pid=EMOJI_A_PJ[av]||['nina','nino','conejito'][+id||0]; return {id:pid,s:'',m:'',g:generoDePj({id:pid})}; }
  function guardarPersonaje(id,pj){ var arr=cargarPerfiles(); arr.forEach(function(x){ if(x.id===String(id)) x.pj=pj; }); guardarPerfiles(arr); }
  function claves(base){ return 'lucia_p'+(perfilActual==null?'0':perfilActual)+'_'+base; }
  function clavePerfil(id,base){ return 'lucia_p'+id+'_'+base; }
  /* Borra TODOS los datos de una ranura (evita que un perfil nuevo herede los de otro). */
  function borrarDatosPerfil(id){ nubeOlvidarRanura(id); try{ localStorage.removeItem(clavePerfil(id,'ultimo')); }catch(e){ registrarError('40-perfiles:ultimo',e); } borradorOlvidar('p'+id+':'); galeriaOlvidar('p'+id+':'); DATOS_PERFIL.forEach(function(b){ try{ localStorage.removeItem(clavePerfil(id,b)); }catch(e){ registrarError('40-perfiles:borrarDatosPerfil',e); } }); }
  function migrarLegado(){
    // Versión muy antigua sin perfiles: se crea "Lucía" y se copia su progreso.
    var perfiles=cargarPerfiles();
    if(perfiles.length>0) return perfiles;
    var habiaAlgo=['lucia_completados','lucia_stats','lucia_galeria','lucia_explorado','lucia_stickers'].some(function(k){return localStorage.getItem(k)!==null;});
    if(!habiaAlgo) return [];     // instalación nueva: sin perfiles precargados; el asistente de primera vez crea el primero
    perfiles=[{id:'0',nombre:'Lucía',avatar:'🌟',pj:{id:'nina',s:'',m:'',g:'f'}}];
    guardarPerfiles(perfiles);
    if(habiaAlgo){
      ['completados','stats','galeria','explorado','stickers'].forEach(function(base){
        var v=localStorage.getItem('lucia_'+base); if(v!==null && localStorage.getItem('lucia_p0_'+base)===null) escribir('lucia_p0_'+base,v);
      });
    }
    return perfiles;
  }
  function seleccionarPerfil(id){
    guardarSesionActual();
    perfilActual=String(id); cargarTodoPerfil();
    sesionInicio=Date.now(); sesionActividades={}; sesionAciertos=0; sesionIntentos=0; sesionEnPausa=false;
    if(enDescanso()){ pantallaDescanso(); return; }
    if(limiteAgotado()){ escribir(claves('descanso'),String(Date.now())); fijarBaseLimite(); pantallaDescanso(); return; }
    iniciarVigilanciaLimite();
    inicio(true);
  }
  function cargarTodoPerfil(){ cargarConfigPerfil(); cargarProg(); cargarStats(); cargarExplorado(); cargarAdapt(); cargarLimite(); cargarIngles(); }

  function pantallaPerfiles(){
    guardarSesionActual();
    detenerVigilanciaLimite();
    pantallaBase(null,{mundo:'perfiles',escena:'menu'});
    var perfiles=migrarLegado();
    if(!perfiles.length){ asistentePrimerJugador(); return; }
    var porId={}; perfiles.forEach(function(p){ porId[p.id]=p; });
    var cont=el('div',{clase:'perfiles'});
    var duo=el('div',{clase:'guias-duo'});
    var gf=personaje('guiaf','contenta',120), gm=personaje('guiam','contenta',120); duo.appendChild(gf); duo.appendChild(gm); cont.appendChild(duo);
    _setTimeout(function(){ animarPersonaje(gf.querySelector('svg'),'saluda'); },300);
    _setTimeout(function(){ animarPersonaje(gm.querySelector('svg'),'saluda'); },650);
    cont.appendChild(el('h1',{clase:'titulo',texto:'¿Quién va a jugar?'}));
    var grid=el('div',{clase:'perfilgrid'});
    var tonos=['var(--cielo-c)','var(--sol-c)','var(--coral-c)'];
    RANURAS.forEach(function(idSlot,i){
      var perfil=porId[idSlot];
      if(perfil){
        var b=el('button',{clase:'perfilcard stagger',attrs:{'aria-label':'Jugar como '+perfil.nombre}});
        var fondoPj=avDe(perfil.pj); b.style.setProperty('--pc',(perfil.pj.f==='estrellas'||perfil.pj.f==='aurora')?'#D3D6FA':(perfil.pj.f?AV_FONDOS[perfil.pj.f][1]:(fondoPj?fondoPj.bg:tonos[i]))); b.style.animationDelay=(i*70)+'ms';
        var pav=avatarPerfil(perfil,'pav'); b.appendChild(pav);
        b.appendChild(el('span',{clase:'pnombre',texto:perfil.nombre}));
        b.addEventListener('click',function(){ sonidoTap(); animarTap(pav,'rebota',400); hablar('¡Hola, '+perfil.nombre+'! Pide a un adulto que escriba el PIN.'); entrarComo(perfil); });
        var celda=el('div',{clase:'perfil-celda'}); celda.appendChild(b);
        // La niña puede cambiar su personaje (solo tocar: sin escribir nada).
        celda.appendChild(el('button',{clase:'cambiar-pj',attrs:{'aria-label':'Cambiar el personaje de '+perfil.nombre},texto:'Cambiar personaje',
          on:{click:function(){ sonidoTap(); selectorPersonaje(perfil,false,function(){ pantallaPerfiles(); }); }}}));
        grid.appendChild(celda);
      }
    });
    if(perfiles.length<RANURAS.length) grid.appendChild(el('div',{clase:'perfil-celda'},[el('button',{clase:'perfilcard nuevo stagger',
      html:'<span class="nuevo-mas" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 8v24M8 20h24" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg></span><span class="nuevo-t">Agregar jugador</span><span class="nuevo-s">con un adulto</span>',
      on:{click:function(){ puertaPadres(nuevoJugador); }}})]));
    cont.appendChild(grid);
    if(!almacenamientoDisponible) cont.appendChild(bannerAlmacenamiento());
    app.appendChild(cont);
    _setTimeout(function(){ hablar('¿Quién va a jugar? Toca tu carita'); },400);
  }
  /* Primera vez en este dispositivo: no hay jugadores. Papá (ya pasó el PIN) crea el primero.
     Todo se guarda solo en este dispositivo; para traer el progreso de otro hay un respaldo. */
  function asistentePrimerJugador(){
    pantallaBase(null,{mundo:'perfiles',escena:'menu'});
    var cont=el('div',{clase:'perfiles asistente'});
    var duo=el('div',{clase:'guias-duo'}); duo.appendChild(personaje('guiaf','contenta',110)); duo.appendChild(personaje('guiam','contenta',110)); cont.appendChild(duo);
    cont.appendChild(el('h1',{clase:'titulo',texto:'¡Bienvenidos!'}));
    cont.appendChild(el('p',{clase:'asist-sub',texto:'Vamos a crear al primer jugador. Todo lo que haga se guarda solo en este dispositivo, sin cuentas ni internet.'}));
    cont.appendChild(avisoRestaurarRespaldo(pantallaPerfiles));
    var form=el('div',{clase:'form-perfil asist-form'}); cont.appendChild(form);
    formularioPerfil(form,'0',null,function(){ var p=cargarPerfiles()[0]; if(p){ sonidoTap(); ajustesDeJugador(p); } else pantallaPerfiles(); });
    cont.appendChild(el('button',{clase:'link-adulto',html:'<span aria-hidden="true">📦</span> Ya tengo una copia de seguridad',on:{click:function(){ reportePapa('datos'); }}}));
    app.appendChild(cont);
    _setTimeout(function(){ hablar('¡Bienvenidos! Vamos a crear al primer jugador.'); },400);
  }
  /* «Agregar jugador»: tras el PIN se abre directo el formulario; al guardar, sus ajustes. */
  function nuevoJugador(){
    var usados={}; cargarPerfiles().forEach(function(p){ usados[p.id]=1; });
    var id=RANURAS.filter(function(r){ return !usados[r]; })[0];
    if(id==null){ pantallaPerfiles(); return; }
    pantallaBase(pantallaPerfiles,{mundo:'perfiles',escena:'menu'});
    var cont=el('div',{clase:'perfiles asistente'});
    var form=el('div',{clase:'form-perfil asist-form'}); cont.appendChild(form);
    formularioPerfil(form,id,null,function(){ var p=cargarPerfiles().filter(function(x){ return x.id===id; })[0]; if(p){ sonidoTap(); ajustesDeJugador(p); } else pantallaPerfiles(); });
    app.appendChild(cont);
  }
  function bannerAlmacenamiento(){
    return el('div',{clase:'banner-adulto',attrs:{role:'note'},texto:'Este dispositivo no está guardando el progreso entre sesiones (vista previa o modo privado). Abre la app desde Safari o agrégala a la pantalla de inicio. En el panel de papás puedes exportar una copia.'});
  }

  /* Formulario de perfil (solo dentro del panel de papás). */
  function formularioPerfil(cont,id,existente,alGuardar){
    cont.innerHTML='';
    cont.appendChild(el('h3',{texto:existente?'Editar perfil':'Nuevo perfil'}));
    var pjSel=existente&&existente.pj?pjLimpio(existente.pj):(function(){ var o=AV_PJ[rnd(8)]; return {id:o.id,s:'',m:'',g:generoDePj({id:o.id})}; })();
    var vista=el('div',{clase:'form-pj'});
    function pintarVista(){ vista.innerHTML=''; vista.appendChild(avatarPerfil({pj:pjSel},'pav-grande'));
      vista.appendChild(el('button',{clase:'btn-adulto',texto:'Elegir personaje',on:{click:function(){ selectorPersonaje({nombre:inp.value||'',pj:pjSel},true,function(nuevo){ pjSel=nuevo; pintarVista(); }); }}})); }
    cont.appendChild(vista);
    var lab=el('label',{clase:'campo'},[el('span',{texto:'Nombre'})]);
    var inp=el('input',{attrs:{type:'text',maxlength:'14',autocomplete:'off',spellcheck:'false'}}); inp.value=existente?existente.nombre:'';
    lab.appendChild(inp); cont.appendChild(lab); pintarVista();
    cont.appendChild(el('button',{clase:'btn-adulto primario',texto:'Guardar',on:{click:function(){
      var nombre=limpiarNombre(inp.value)||'Peque';
      var arr=cargarPerfiles().filter(function(x){return x.id!==String(id);});
      if(!existente) borrarDatosPerfil(id);      // ranura limpia para el perfil nuevo
      arr.push({id:String(id),nombre:nombre,avatar:existente?existente.avatar:'🌟',pj:pjSel}); arr.sort(function(a,b){return a.id<b.id?-1:1;});
      guardarPerfiles(arr);
      if(!existente){ var tj=tiempoInicioGuardado(); escribir(clavePerfil(id,'limite'),String(tj)); escribir(clavePerfil(id,'extra'),{fecha:fechaLocal(),base:0}); }   // el jugador nuevo hereda el tiempo de juego elegido (si no, jugaría sin límite)
      alGuardar();
    }}}));
  }

