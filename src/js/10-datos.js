  /* ---------- DATOS ---------- */
  var COLS=['var(--coral)','var(--sol)','var(--pasto)','var(--cielo)','var(--uva)','var(--chicle)'];
  var vocales=[
    {l:'A',ej:[{e:'🐝',w:'abeja'},{e:'🌳',w:'árbol'},{e:'✈️',w:'avión'},{e:'🕷️',w:'araña'}]},
    {l:'E',ej:[{e:'🐘',w:'elefante'},{e:'⭐',w:'estrella'},{e:'🧹',w:'escoba'},{e:'🦔',w:'erizo'}]},
    {l:'I',ej:[{e:'🦎',w:'iguana'},{e:'🛖',w:'iglú'},{e:'🧲',w:'imán'},{e:'🏝️',w:'isla'}]},
    {l:'O',ej:[{e:'🐻',w:'oso'},{e:'👁️',w:'ojo'},{e:'🐑',w:'oveja'},{e:'👂',w:'oreja'}]},
    {l:'U',ej:[{e:'🍇',w:'uvas'},{e:'🦄',w:'unicornio'},{e:'💅',w:'uña'},{e:'1️⃣',w:'uno'}]}
  ];
  vocales.forEach(function(v){ v.say='La '+v.l+'. de '+v.ej.map(function(x){return x.w;}).join(', '); });
  var palabras=['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte'];
  var palabrasEN=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
  var numeros=[]; for(var i=1;i<=20;i++) numeros.push({n:i,say:palabras[i],en:palabrasEN[i]});
  var numJuego=numeros.slice(0,10);
  var colores=[
    {name:'rojo',hex:'#FF4D4D',en:'red'},{name:'azul',hex:'#4D8BFF',en:'blue'},{name:'amarillo',hex:'#FFD23F',en:'yellow'},
    {name:'verde',hex:'#4CC26B',en:'green'},{name:'naranja',hex:'#FF9F45',en:'orange'},{name:'morado',hex:'#A66CFF',en:'purple'},
    {name:'rosado',hex:'#FF7EC8',en:'pink'},{name:'café',hex:'#A9744F',en:'brown'},{name:'gris',hex:'#9AA0A6',en:'gray'},
    {name:'turquesa',hex:'#2EC4B6',en:'turquoise'},{name:'celeste',hex:'#8AD4FF',en:'sky blue'},{name:'dorado',hex:'#E6B422',en:'gold'},
    {name:'blanco',hex:'#FFFFFF',en:'white'},{name:'negro',hex:'#333333',en:'black'},
    {name:'violeta',hex:'#8B5CF6',en:'violet'},{name:'beige',hex:'#E8DCC8',en:'beige'},{name:'vinotinto',hex:'#7B1E3A',en:'maroon'}
  ];
  var formas=[
    {name:'círculo',cls:'sh-circulo',color:'var(--cielo)',en:'circle'},{name:'cuadrado',cls:'sh-cuadrado',color:'var(--pasto)',en:'square'},
    {name:'rectángulo',cls:'sh-rectangulo',color:'var(--sol)',en:'rectangle'},{name:'triángulo',cls:'sh-triangulo',color:'var(--coral)',en:'triangle'},
    {name:'rombo',cls:'sh-rombo',color:'var(--uva)',en:'diamond'},{name:'óvalo',cls:'sh-ovalo',color:'var(--chicle)',en:'oval'},
    {name:'estrella',emoji:'⭐',en:'star'},{name:'corazón',emoji:'❤️',en:'heart'},{name:'media luna',emoji:'🌙',en:'crescent moon'},
    {name:'octágono',emoji:'🛑',en:'octagon'},{name:'cruz',emoji:'➕',en:'cross'}
  ];
  var frutas=[
    {e:'🍎',name:'manzana',en:'apple'},{e:'🍌',name:'banano',en:'banana'},{e:'🍓',name:'fresa',en:'strawberry'},{e:'🍇',name:'uvas',en:'grapes'},
    {e:'🍊',name:'naranja',en:'orange'},{e:'🍉',name:'sandía',en:'watermelon'},{e:'🍍',name:'piña',en:'pineapple'},{e:'🥭',name:'mango',en:'mango'},
    {e:'🥝',name:'kiwi',en:'kiwi'},{e:'🍐',name:'pera',en:'pear'},{e:'🍒',name:'cerezas',en:'cherries'},{e:'🍑',name:'durazno',en:'peach'},
    {e:'🍋',name:'limón',en:'lemon'},{e:'🥥',name:'coco',en:'coconut'},{e:'🍈',name:'melón',en:'melon'},{e:'🥑',name:'aguacate',en:'avocado'},
    {e:'🫐',name:'arándanos',en:'blueberries'},{e:'🍏',name:'manzana verde',en:'green apple'},
    {e:'🍅',name:'tomate',en:'tomato'}
  ];
  var animales=[
    {e:'🐶',name:'perro',say:'el perro hace guau guau',en:'dog'},{e:'🐱',name:'gato',say:'el gato hace miau',en:'cat'},
    {e:'🐮',name:'vaca',say:'la vaca hace muu',en:'cow'},{e:'🐷',name:'cerdo',say:'el cerdo hace oink',en:'pig'},
    {e:'🐴',name:'caballo',say:'el caballo',en:'horse'},{e:'🐔',name:'gallina',say:'la gallina hace co co',en:'hen'},
    {e:'🐑',name:'oveja',say:'la oveja hace beee',en:'sheep'},{e:'🐸',name:'rana',say:'la rana hace croac',en:'frog'},
    {e:'🦆',name:'pato',say:'el pato hace cuac',en:'duck'},{e:'🐘',name:'elefante',say:'el elefante',en:'elephant'},
    {e:'🦁',name:'león',say:'el león hace grrr',en:'lion'},{e:'🐵',name:'mono',say:'el mono',en:'monkey'},
    {e:'🐰',name:'conejo',say:'el conejo',en:'rabbit'},{e:'🐻',name:'oso',say:'el oso',en:'bear'},
    {e:'🐯',name:'tigre',say:'el tigre hace grrr',en:'tiger'},{e:'🐟',name:'pez',say:'el pez',en:'fish'},
    {e:'🐢',name:'tortuga',say:'la tortuga',en:'turtle'},{e:'🦋',name:'mariposa',say:'la mariposa',en:'butterfly'},
    {e:'🐝',name:'abeja',say:'la abeja hace bzzz',en:'bee'},{e:'🐦',name:'pájaro',say:'el pájaro hace pío pío',en:'bird'}
  ];
  var cuerpo=[{e:'👁️',name:'ojo',en:'eye'},{e:'👂',name:'oreja',en:'ear'},{e:'👃',name:'nariz',en:'nose'},{e:'👄',name:'boca',en:'mouth'},{e:'🦷',name:'diente',en:'tooth'},{e:'✋',name:'mano',en:'hand'},{e:'🦶',name:'pie',en:'foot'},{e:'💪',name:'brazo',en:'arm'}];
  var transporte=[{e:'🚗',name:'carro',en:'car'},{e:'🚌',name:'bus',en:'bus'},{e:'🚲',name:'bicicleta',en:'bike'},{e:'🛵',name:'moto',en:'motorcycle'},{e:'✈️',name:'avión',en:'airplane'},{e:'🚂',name:'tren',en:'train'},{e:'🚢',name:'barco',en:'boat'},{e:'🚀',name:'cohete',en:'rocket'},{e:'🚁',name:'helicóptero',en:'helicopter'}];
  var comida=[{e:'🍞',name:'pan',en:'bread'},{e:'🧀',name:'queso',en:'cheese'},{e:'🥚',name:'huevo',en:'egg'},{e:'🍚',name:'arroz',en:'rice'},{e:'🍗',name:'pollo',en:'chicken'},{e:'🥛',name:'leche',en:'milk'},{e:'🍪',name:'galleta',en:'cookie'},{e:'🍫',name:'chocolate',en:'chocolate'},{e:'🍕',name:'pizza',en:'pizza'},{e:'🍦',name:'helado',en:'ice cream'}];
  var emociones=[{e:'😀',name:'feliz',en:'happy'},{e:'😢',name:'triste',en:'sad'},{e:'😡',name:'enojado',en:'angry'},{e:'😴',name:'con sueño',en:'sleepy'},{e:'😮',name:'sorprendido',en:'surprised'},{e:'😆',name:'riendo',en:'laughing'},{e:'😨',name:'asustado',en:'scared'},{e:'🥰',name:'con amor',en:'loving'}];



  /* ---------- AMPLIACIÓN v2.1: más cosas en cada tema ---------- */
  animales.push(
    {e:'🦒',name:'jirafa',say:'la jirafa tiene el cuello largo',en:'giraffe'},{e:'🦓',name:'cebra',say:'la cebra tiene rayas',en:'zebra'},
    {e:'🐧',name:'pingüino',say:'el pingüino camina así, tun tun',en:'penguin'},{e:'🐬',name:'delfín',say:'el delfín nada y salta',en:'dolphin'},
    {e:'🐳',name:'ballena',say:'la ballena es enorme',en:'whale'},{e:'🐙',name:'pulpo',say:'el pulpo tiene ocho brazos',en:'octopus'},
    {e:'🐌',name:'caracol',say:'el caracol va despacito',en:'snail'},{e:'🦉',name:'búho',say:'el búho hace uu uu',en:'owl'},
    {e:'🦜',name:'loro',say:'el loro repite lo que dices',en:'parrot'},{e:'🐊',name:'cocodrilo',say:'el cocodrilo abre la boca grande',en:'crocodile'});
  cuerpo.push({e:'🙂',name:'cara',en:'face'},{e:'👅',name:'lengua',en:'tongue'},{e:'☝️',name:'dedo',en:'finger'},{e:'🦵',name:'pierna',en:'leg'},{e:'💇',name:'pelo',en:'hair'});
  transporte.push({e:'🚑',name:'ambulancia',en:'ambulance'},{e:'🚒',name:'camión de bomberos',en:'fire truck'},{e:'🚓',name:'patrulla',en:'police car'},
    {e:'🚜',name:'tractor',en:'tractor'},{e:'🚚',name:'camión',en:'truck'},{e:'🛴',name:'patineta',en:'scooter'});
  comida.push({e:'🥕',name:'zanahoria',en:'carrot'},{e:'🌽',name:'mazorca',en:'corn'},{e:'🥔',name:'papa',en:'potato'},{e:'🍝',name:'pasta',en:'pasta'},
    {e:'🥣',name:'sopa',en:'soup'},{e:'🧃',name:'jugo',en:'juice'},{e:'🎂',name:'torta',en:'cake'},{e:'🥪',name:'sándwich',en:'sandwich'});
  emociones.push({e:'🤔',name:'pensando',en:'thinking'},{e:'😋',name:'con hambre',en:'hungry'});

  /* ---------- TEMAS NUEVOS ---------- */
  var casa=[{e:'🛏️',name:'cama',en:'bed'},{e:'🪑',name:'silla',en:'chair'},{e:'🚪',name:'puerta',en:'door'},{e:'🪟',name:'ventana',en:'window'},
    {e:'🛁',name:'bañera',en:'bathtub'},{e:'🧼',name:'jabón',en:'soap'},{e:'🪥',name:'cepillo de dientes',en:'toothbrush'},{e:'🥄',name:'cuchara',en:'spoon'},
    {e:'🍽️',name:'plato',en:'plate'},{e:'🥛',name:'vaso',en:'glass'},{e:'💡',name:'bombillo',en:'light bulb'},{e:'🧸',name:'peluche',en:'teddy bear'},
    {e:'📺',name:'televisor',en:'TV'},{e:'🔑',name:'llave',en:'key'}];
  var ropa=[{e:'👕',name:'camiseta',en:'T-shirt'},{e:'👖',name:'pantalón',en:'pants'},{e:'👗',name:'vestido',en:'dress'},{e:'🩳',name:'pantaloneta',en:'shorts'},
    {e:'🧦',name:'medias',en:'socks'},{e:'👟',name:'tenis',en:'sneakers'},{e:'👢',name:'botas',en:'boots'},{e:'🧢',name:'gorra',en:'cap'},
    {e:'👒',name:'sombrero',en:'hat'},{e:'🧥',name:'chaqueta',en:'jacket'},{e:'🧣',name:'bufanda',en:'scarf'},{e:'🧤',name:'guantes',en:'gloves'},
    {e:'👓',name:'gafas',en:'glasses'},{e:'🎒',name:'morral',en:'backpack'}];
  var naturaleza=[{e:'☀️',name:'sol',say:'el sol nos da luz y calor',en:'sun'},{e:'☁️',name:'nube',say:'la nube flota en el cielo',en:'cloud'},
    {e:'🌧️',name:'lluvia',say:'la lluvia hace plic plic',en:'rain'},{e:'⛈️',name:'tormenta',say:'la tormenta hace bum',en:'storm'},
    {e:'🌈',name:'arcoíris',say:'el arcoíris tiene muchos colores',en:'rainbow'},{e:'❄️',name:'nieve',say:'la nieve es fría',en:'snow'},
    {e:'🌙',name:'luna',say:'la luna sale de noche',en:'moon'},{e:'⭐',name:'estrella',say:'las estrellas brillan de noche',en:'star'},
    {e:'🌸',name:'flor',say:'la flor huele rico',en:'flower'},{e:'🌳',name:'árbol',say:'el árbol es alto',en:'tree'},
    {e:'🍃',name:'hoja',say:'la hoja se mueve con el viento',en:'leaf'},{e:'🌊',name:'mar',say:'el mar tiene olas',en:'sea'},
    {e:'⛰️',name:'montaña',say:'la montaña es muy grande',en:'mountain'},{e:'🌋',name:'volcán',say:'el volcán es una montaña caliente',en:'volcano'}];
  var oficios=[{e:'👩‍⚕️',name:'doctora',say:'la doctora nos cuida',en:'doctor'},{e:'👨‍🚒',name:'bombero',say:'el bombero apaga el fuego',en:'firefighter'},
    {e:'👩‍🏫',name:'profesora',say:'la profesora nos enseña',en:'teacher'},{e:'👨‍🍳',name:'chef',say:'el chef cocina rico',en:'chef'},
    {e:'👮',name:'policía',say:'la policía nos ayuda',en:'police officer'},{e:'👩‍🌾',name:'campesina',say:'la campesina siembra la comida',en:'farmer'},
    {e:'👨‍🔧',name:'mecánico',say:'el mecánico arregla los carros',en:'mechanic'},{e:'👩‍🚀',name:'astronauta',say:'la astronauta viaja al espacio',en:'astronaut'},
    {e:'👩‍🎨',name:'pintora',say:'la pintora hace cuadros',en:'painter'},{e:'👨‍✈️',name:'piloto',say:'el piloto maneja el avión',en:'pilot'}];
  var instrumentos=[{e:'🥁',name:'tambor',son:'tambor',en:'drum'},{e:'🎹',name:'piano',son:'piano',en:'piano'},{e:'🎸',name:'guitarra',son:'guitarra',en:'guitar'},
    {e:'🎺',name:'trompeta',son:'trompeta',en:'trumpet'},{e:'🎻',name:'violín',son:'violin',en:'violin'},{e:'🎷',name:'saxofón',son:'saxofon',en:'saxophone'},
    {e:'🔔',name:'campana',son:'campana',en:'bell'},{e:'🪗',name:'acordeón',son:'acordeon',en:'accordion'}];
  /* ---------- STICKERS / LOGROS (no competitivos: explorar, persistir, crear, volver) ----------
     Los identificadores se conservan (compatibilidad); los nombres celebran el esfuerzo. */
  var TOTALES={vocales:vocales.length,numeros:numeros.length,colores:colores.length,formas:formas.length,frutas:frutas.length,animales:animales.length,cuerpo:cuerpo.length,transporte:transporte.length,comida:comida.length,emociones:emociones.length,casa:casa.length,ropa:ropa.length,naturaleza:naturaleza.length,oficios:oficios.length,instrumentos:instrumentos.length};
  var STICKERS={
    cat_vocales:{emoji:'🔤',nombre:'Conociste las vocales'}, cat_numeros:{emoji:'🔢',nombre:'Conociste los números'},
    cat_colores:{emoji:'🎨',nombre:'Conociste los colores'}, cat_formas:{emoji:'🔺',nombre:'Conociste las formas'},
    cat_frutas:{emoji:'🍓',nombre:'Conociste las frutas'}, cat_animales:{emoji:'🐘',nombre:'Conociste los animales'},
    cat_cuerpo:{emoji:'🧒',nombre:'Conociste tu cuerpo'}, cat_transporte:{emoji:'🚗',nombre:'Conociste los transportes'},
    cat_comida:{emoji:'🍞',nombre:'Conociste la comida'}, cat_emociones:{emoji:'😀',nombre:'Conociste las emociones'},
    niv_3:{emoji:'🌱',nombre:'Tres retos jugados'}, niv_6:{emoji:'🌿',nombre:'Seis retos jugados'},
    niv_9:{emoji:'🌳',nombre:'Nueve retos jugados'}, niv_12:{emoji:'🌻',nombre:'Doce retos jugados'},
    niv_15:{emoji:'🌈',nombre:'Recorriste el camino'}, niv_18:{emoji:'🪁',nombre:'Dieciocho retos'},
    niv_21:{emoji:'🌟',nombre:'Veintiún retos'}, niv_24:{emoji:'🏵️',nombre:'Veinticuatro retos'},
    niv_27:{emoji:'👂',nombre:'Oídos atentos'}, niv_30:{emoji:'🎖️',nombre:'Todos los retos'},
    memoria_win:{emoji:'🃏',nombre:'Encontraste parejas'}, sonidos_10:{emoji:'🐾',nombre:'Escuchaste a los animales'},
    artista_5:{emoji:'🖼️',nombre:'Cinco dibujos colgados'},
    patrones_win:{emoji:'🔮',nombre:'Descubriste un patrón'}, historia_win:{emoji:'📖',nombre:'Ordenaste una historia'},
    clasifica_win:{emoji:'🧺',nombre:'Ordenaste las canastas'}, igualdif_win:{emoji:'🔍',nombre:'Miraste con atención'},
    instrucciones_win:{emoji:'👂',nombre:'Escuchaste muy bien'}, emociones_sit:{emoji:'😊',nombre:'Entiendes cómo se sienten'},
    crea_win:{emoji:'🖌️',nombre:'Dibujaste una carita'}, rompecabezas_try:{emoji:'🧩',nombre:'Armaste un rompecabezas'},
    racha_3dias:{emoji:'☀️',nombre:'Volviste a jugar otro día'},
    contar_win:{emoji:'🧮',nombre:'Contaste cinco veces'}, encaja_win:{emoji:'🔷',nombre:'Encajaste las formas'},
    burbujas_win:{emoji:'🫧',nombre:'Reventaste burbujas'},
    cat_casa:{emoji:'🏠',nombre:'Conociste tu casa'}, cat_ropa:{emoji:'👗',nombre:'Conociste la ropa'},
    cat_naturaleza:{emoji:'🌈',nombre:'Conociste la naturaleza'}, cat_oficios:{emoji:'👩‍⚕️',nombre:'Conociste los oficios'},
    cat_instrumentos:{emoji:'🥁',nombre:'Conociste los instrumentos'}, busca_win:{emoji:'🔎',nombre:'Encontraste todo'},
    /* nuevos */
    intentos_20:{emoji:'💪',nombre:'¡No te rendiste!'}, musica_win:{emoji:'🎵',nombre:'Hiciste música'},
    en_primeras:{emoji:'👋',nombre:'Hello! Primeras palabras'}, en_10:{emoji:'🦉',nombre:'Diez palabras en inglés'},
    en_categoria:{emoji:'📚',nombre:'Un tema en inglés'}, en_historia:{emoji:'📗',nombre:'Escuchaste un cuento en inglés'},
    en_repetir:{emoji:'🎤',nombre:'Repetiste en inglés'}, en_escucha:{emoji:'🎧',nombre:'Listen and find'}
  };
  var explorado={};
  function cargarExplorado(){ explorado=leerJSON(claves('explorado'),{},esObjeto); Object.keys(explorado).forEach(function(k){ if(!esObjeto(explorado[k])) delete explorado[k]; }); }
  function guardarExplorado(){ escribir(claves('explorado'),explorado); }
  function cargarStickers(){ return leerJSON(claves('stickers'),[],Array.isArray).filter(function(id){ return typeof id==='string' && STICKERS[id]; }); }
  function guardarStickers(arr){ escribir(claves('stickers'),arr); }
  function desbloquear(id){ if(!STICKERS[id]||perfilActual==null)return; var d=cargarStickers(); if(d.indexOf(id)<0){ d.push(id); guardarStickers(d); try{ var sf=leerJSON(claves('stickersFechas'),{},esObjeto); sf[id]=fechaLocal(); escribir(claves('stickersFechas'),sf); }catch(e){ registrarError('10-datos:desbloquear',e); } mostrarLogro(id); } }
  function tocarAprender(catId,key,total){
    if(!explorado[catId]) explorado[catId]={};
    if(!explorado[catId][key]){ explorado[catId][key]=true; guardarExplorado();
      if(Object.keys(explorado[catId]).length>=total) desbloquear('cat_'+catId);
    }
  }
  var _colaLogros=[], _logroVisible=false;
  function mostrarLogro(id){ _colaLogros.push(id); if(!_logroVisible) siguienteLogro(); }
  function siguienteLogro(){
    var id=_colaLogros.shift(); if(!id){ _logroVisible=false; return; } _logroVisible=true;
    var s=STICKERS[id]; sonidoGane(); hablar('¡Nuevo sticker! '+s.nombre,'es',{encolar:true});
    var t=el('div',{clase:'logro-toast',attrs:{role:'status'}});
    t.innerHTML=personajeSVG('animando',52)+'<span class="logro-emoji" aria-hidden="true">'+s.emoji+'</span><span>¡Nuevo sticker!<br><b></b></span>';
    t.querySelector('b').textContent=s.nombre;
    document.body.appendChild(t);
    _setTimeout(function(){ animarPersonaje(t.querySelector('svg'),'celebra'); },80);
    if(!reduce()) chispas(window.innerWidth/2, 150);
    _setTimeout(function(){ t.classList.add('fuera'); _setTimeout(function(){t.remove(); siguienteLogro();},400); }, 2800);
  }
  var categorias=[
    {id:'vocales',ico:'🔤',txt:'Vocales'},{id:'numeros',ico:'🔢',txt:'Números'},
    {id:'colores',ico:'🎨',txt:'Colores'},{id:'formas',ico:'🔺',txt:'Formas'},
    {id:'frutas',ico:'🍓',txt:'Frutas'},{id:'animales',ico:'🐘',txt:'Animales'},
    {id:'cuerpo',ico:'🧒',txt:'Mi cuerpo'},{id:'transporte',ico:'🚗',txt:'Transporte'},
    {id:'comida',ico:'🍞',txt:'Comida'},{id:'emociones',ico:'😀',txt:'Emociones'},
    {id:'casa',ico:'🏠',txt:'Mi casa'},{id:'ropa',ico:'👕',txt:'La ropa'},{id:'naturaleza',ico:'🌈',txt:'Naturaleza'},
    {id:'oficios',ico:'👩‍⚕️',txt:'Oficios'},{id:'instrumentos',ico:'🥁',txt:'Música'}
  ];
  /*NIVELES-INICIO*/
  /* ---------- CAMINO DE RETOS: 30 niveles únicos, numerados, cada vez más difíciles ----------
     Campos: t nombre, ico, sub = instrucción hablada, tipo (color, fruta, animal, forma, numero,
     numero20, vocal, cuerpo, emocion, transporte, comida, mezcla), ops opciones, rondas,
     mixto (los distractores salen de otros temas), soloVoz (sin texto), lim (usa solo los
     primeros N elementos del tema: lo más conocido), maxN (tope de numero), temas (mezcla de
     solo esos temas). Los ÍNDICES no cambian el orden: el nivel i del arreglo es el nivel i+1. */
  var ZONAS=[
    {n:'Pradera',ico:'🌼',col:'var(--pasto-c)',dec:'Nos vamos a la pradera'},
    {n:'Bosque',ico:'🌳',col:'var(--sol-c)',dec:'Ahora entramos al bosque'},
    {n:'Río',ico:'🐟',col:'var(--cielo-c)',dec:'Seguimos por el río'},
    {n:'Montaña',ico:'⛰️',col:'var(--uva-c)',dec:'Subimos a la montaña'},
    {n:'Cielo',ico:'☁️',col:'var(--coral-c)',dec:'Volamos por el cielo'},
    {n:'Estrellas',ico:'⭐',col:'var(--lila-c)',dec:'Llegamos a las estrellas'}
  ];
  var NIVELES_POR_ZONA=5;
  var NIVELES=[
    /* Pradera: 2 opciones, 3 rondas, un solo tema familiar */
    /* Nivel 1: el tema se sortea cada vez que se entra (cuatro temas igual de fáciles). */
    {t:'Primer paso',ico:'🌱',sub:'Escucha y toca el color que te digo',tipo:'color',ops:2,rondas:3,lim:4,variantes:[
      {tipo:'color',lim:4,sub:'Escucha y toca el color que te digo'},
      {tipo:'fruta',lim:5,sub:'Escucha y toca la fruta que te digo'},
      {tipo:'animal',lim:5,sub:'Escucha y toca el animal que te digo'},
      {tipo:'forma',lim:4,sub:'Escucha y toca la forma que te digo'}]},
    {t:'Frutas',ico:'🍓',sub:'Escucha y toca la fruta que te digo',tipo:'fruta',ops:2,rondas:3,lim:6},
    {t:'Animales',ico:'🐶',sub:'Escucha y toca el animal que te digo',tipo:'animal',ops:2,rondas:3,lim:6},
    {t:'Formas',ico:'🔺',sub:'Escucha y toca la forma que te digo',tipo:'forma',ops:2,rondas:3,lim:5},
    {t:'Uno, dos, tres',ico:'🔢',sub:'Escucha y toca el número que te digo',tipo:'numero',ops:2,rondas:3,maxN:3},
    /* Bosque: 3 opciones, más variedad */
    {t:'Más colores',ico:'🌈',sub:'Escucha y toca el color que te digo',tipo:'color',ops:3,rondas:3,lim:8},
    {t:'Frutas ricas',ico:'🍌',sub:'Escucha y toca la fruta que te digo',tipo:'fruta',ops:3,rondas:3,lim:10},
    {t:'Granja y selva',ico:'🐮',sub:'Escucha y toca el animal que te digo',tipo:'animal',ops:3,rondas:4,lim:12},
    {t:'Más formas',ico:'⭐',sub:'Escucha y toca la forma que te digo',tipo:'forma',ops:3,rondas:4,lim:11},
    {t:'Hasta cinco',ico:'✋',sub:'Escucha y toca el número que te digo',tipo:'numero',ops:3,rondas:4,maxN:5},
    /* Río: 3-4 opciones y primeras mezclas de temas */
    {t:'Color o fruta',ico:'🍇',sub:'Escucha: puede ser un color o una fruta',tipo:'mezcla',ops:3,rondas:4,mixto:true,temas:['color','fruta']},
    {t:'Mi cuerpo',ico:'🧒',sub:'Escucha y toca la parte del cuerpo',tipo:'cuerpo',ops:4,rondas:4,lim:8},
    {t:'Fruta o animal',ico:'🐸',sub:'Escucha: puede ser una fruta o un animal',tipo:'mezcla',ops:4,rondas:4,mixto:true,temas:['fruta','animal']},
    {t:'Las vocales',ico:'🔤',sub:'Escucha y toca la letra que te digo',tipo:'vocal',ops:4,rondas:4},
    {t:'Emociones',ico:'😀',sub:'Escucha y toca quién está así',tipo:'emocion',ops:4,rondas:5,lim:8},
    /* Montaña: 4-5 opciones y primeros niveles solo escuchando */
    {t:'Oído atento',ico:'👂',sub:'Solo escucha: no hay palabras. Toca el animal',tipo:'animal',ops:4,rondas:4,soloVoz:true,lim:12},
    {t:'Transporte',ico:'🚗',sub:'Escucha y toca el transporte que te digo',tipo:'transporte',ops:5,rondas:4,lim:9},
    {t:'A comer',ico:'🍞',sub:'Escucha y toca la comida que te digo',tipo:'comida',ops:5,rondas:4,lim:10},
    {t:'Hasta diez',ico:'🔟',sub:'Escucha y toca el número que te digo',tipo:'numero',ops:5,rondas:5,maxN:10},
    {t:'Colores escondidos',ico:'🖍️',sub:'Solo escucha: no hay palabras. Toca el color',tipo:'color',ops:5,rondas:5,soloVoz:true,lim:12},
    /* Cielo: 5 opciones, mezclas y escuchar sin ver el texto */
    {t:'Cuerpo en secreto',ico:'🙋',sub:'Solo escucha: toca la parte del cuerpo',tipo:'cuerpo',ops:5,rondas:5,soloVoz:true,mixto:true},
    {t:'Viaje y comida',ico:'🚀',sub:'Solo escucha: puede ser transporte o comida',tipo:'mezcla',ops:5,rondas:5,soloVoz:true,mixto:true,temas:['transporte','comida']},
    {t:'Vocales a ciegas',ico:'🅰️',sub:'Solo escucha: toca la vocal',tipo:'vocal',ops:5,rondas:5,soloVoz:true,mixto:true},
    {t:'Emociones en voz',ico:'🥰',sub:'Solo escucha: toca quién está así',tipo:'emocion',ops:5,rondas:5,soloVoz:true,mixto:true},
    {t:'Números a ciegas',ico:'🎧',sub:'Solo escucha: toca el número',tipo:'numero',ops:5,rondas:6,soloVoz:true,maxN:10,mixto:true},
    /* Estrellas: 5-6 opciones, rondas largas, todo mezclado */
    {t:'Hasta veinte',ico:'🌠',sub:'Escucha y toca el número que te digo',tipo:'numero20',ops:6,rondas:6},
    {t:'Todos los colores',ico:'🪁',sub:'Solo escucha: toca el color',tipo:'color',ops:6,rondas:6,soloVoz:true,mixto:true},
    {t:'Gran mezcla',ico:'🎯',sub:'Escucha: puede ser cualquier cosa que conoces',tipo:'mezcla',ops:6,rondas:7,mixto:true},
    {t:'Mezcla sin ver',ico:'🔮',sub:'Solo escucha: puede ser cualquier cosa',tipo:'mezcla',ops:6,rondas:7,soloVoz:true,mixto:true},
    {t:'Gran final',ico:'👑',sub:'Solo escucha: el reto más grande, ¡tú puedes!',tipo:'mezcla',ops:6,rondas:8,soloVoz:true,mixto:true,incluye20:true}
  ];
  /* Rareza del vocabulario (0 = lo más familiar). Entra en el puntaje de dificultad. */
  var RAREZA={color:1,fruta:1,animal:1,forma:1,numero:2,numero20:6,transporte:3,comida:3,cuerpo:3,vocal:4,emocion:4};
  function rarezaNivel(n){
    var ts=n.tipo==='mezcla'?(n.temas||['color','fruta','animal','forma','numero','vocal','cuerpo','emocion','transporte','comida']):[n.tipo];
    var r=0; ts.forEach(function(t){ var v=RAREZA[t]||2; if(t==='numero'&&n.maxN) v=n.maxN<=3?2:n.maxN<=5?3:n.maxN<=10?4:5; if(v>r) r=v; });
    if(n.incluye20) r=Math.max(r,6);
    return r+((n.lim||99)>8?1:0)*0.5;
  }
  /* Puntaje de dificultad (sube a lo largo de los 30 niveles). */
  function puntajeNivel(n){ return n.ops*10 + n.rondas*2 + (n.mixto?6:0) + (n.soloVoz?10:0) + rarezaNivel(n)*3; }
  /*NIVELES-FIN*/

  /* El orden es siempre 1→30 para TODOS los perfiles. La dificultad del perfil solo suma o resta
     una opción (nunca cambia el orden, ni repite ni oculta niveles). */
  var DELTA_OPS={facil:-1,normal:0,reto:1}; var MAX_OPS=DELTA_OPS;
  function nivelesVisibles(){ return NIVELES.map(function(_,i){return i;}); }
  function confNivel(idx){ var c=NIVELES[idx], d=configPerfil.dificultad;
    var o={}; Object.keys(c).forEach(function(k){o[k]=c[k];});
    if(c.variantes){ var v=c.variantes[Math.floor(Math.random()*c.variantes.length)]; Object.keys(v).forEach(function(k){o[k]=v[k];}); }
    o.ops=Math.max(2,Math.min(6,c.ops+(DELTA_OPS[d]||0)));
    if(o.lim) o.ops=Math.min(o.ops,o.lim);
    return o; }

  /* ---------- PROGRESO DE NIVELES ----------
     'completados' (número) se conserva por compatibilidad; 'niveles' guarda el conjunto
     exacto de niveles ganados. Si no existe, se reconstruye desde 'completados'. */
  var completados=0, nivelesHechos={};
  function cargarProg(){
    var n=parseInt(localStorage.getItem(claves('completados')),10); if(isNaN(n)) n=0; n=Math.min(NIVELES.length,Math.max(0,n));
    var arr=leerJSON(claves('niveles'),null,Array.isArray);
    nivelesHechos={};
    if(arr){ arr.forEach(function(i){ i=+i; if(i>=0&&i<NIVELES.length) nivelesHechos[i]=true; }); }
    else { for(var i=0;i<n;i++) nivelesHechos[i]=true; }
    /* El camino es 1→30 para todos: si el progreso viejo era salteado, se reordena como los primeros N. */
    var hs=Object.keys(nivelesHechos).length, pref=true; for(var j=0;j<hs;j++) if(!nivelesHechos[j]) pref=false;
    if(!pref){ nivelesHechos={}; for(var k=0;k<hs;k++) nivelesHechos[k]=true; }
    completados=Object.keys(nivelesHechos).length;
  }
  function guardarProg(){ completados=Object.keys(nivelesHechos).length; escribir(claves('completados'),String(completados)); escribir(claves('niveles'),Object.keys(nivelesHechos).map(Number)); }
  function nivelActual(){ var v=nivelesVisibles(); for(var i=0;i<v.length;i++){ if(!nivelesHechos[v[i]]) return v[i]; } return -1; }
  function hechosVisibles(){ return nivelesVisibles().filter(function(i){return nivelesHechos[i];}).length; }

  /* Configuración por perfil (la cambia un adulto). */
  var configPerfil={dificultad:'normal'};
  function cargarConfigPerfil(){ var c=leerJSON(claves('config'),{},esObjeto); configPerfil={dificultad:(MAX_OPS[c.dificultad]?c.dificultad:'normal')}; }
  function guardarConfigPerfil(){ escribir(claves('config'),configPerfil); }
