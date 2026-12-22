  /* =====================================================================
     TRAZOS (68-trazos-datos.js): letras, números, líneas y lecciones de
     «Dibuja conmigo» como trazos ORDENADOS, en una hoja cuadrada de 100×100.
     El primer punto de cada trazo es donde empieza el dedo, y el orden de los
     puntos es la dirección. Los usa 71-crear.js.
     ===================================================================== */
  /* línea quebrada: tzL(x1,y1, x2,y2, …) */
  function tzL(){ var p=[]; for(var i=0;i+1<arguments.length;i+=2) p.push([arguments[i],arguments[i+1]]); return p; }
  /* arco de elipse; ángulos en grados: 0 derecha, 90 abajo, 270 arriba. De a0 a a1 (si baja, gira al revés). */
  function tzA(cx,cy,rx,ry,a0,a1){
    var p=[], n=Math.max(2,Math.ceil(Math.abs(a1-a0)/8));
    for(var i=0;i<=n;i++){ var a=(a0+(a1-a0)*i/n)*Math.PI/180; p.push([Math.round((cx+rx*Math.cos(a))*10)/10,Math.round((cy+ry*Math.sin(a))*10)/10]); }
    return p;
  }
  function tzUnir(){ var p=[]; for(var i=0;i<arguments.length;i++) p=p.concat(arguments[i]); return p; }
  function tzOndas(x0,x1,y,alto,n){ var p=[], N=n*16; for(var i=0;i<=N;i++) p.push([Math.round((x0+(x1-x0)*i/N)*10)/10,Math.round((y-alto*Math.sin(i/N*n*2*Math.PI))*10)/10]); return p; }

  /* Para empezar: antes de las letras, el dedo aprende líneas, curvas y zigzag. */
  var TRAZOS_LINEAS=[
    ['—','una línea acostada',[tzL(18,50, 82,50)]],
    ['|','una línea de pie',[tzL(50,16, 50,84)]],
    ['/','una línea inclinada',[tzL(22,78, 78,22)]],
    ['∩','una montaña redonda',[tzA(50,66,30,36,180,360)]],
    ['○','un círculo',[tzA(50,50,30,30,270,-90)]],
    ['ᐱ','un zigzag',[tzL(14,64, 32,36, 50,64, 68,36, 86,64)]],
    ['~','las olas',[tzOndas(14,86,50,14,2)]]
  ];

  /* Mayúsculas de imprenta: de arriba abajo y de izquierda a derecha. */
  var TRAZOS_LETRAS={
    'A':[tzL(50,15, 28,85), tzL(50,15, 72,85), tzL(36,60, 64,60)],
    'B':[tzL(32,15, 32,85), tzUnir(tzL(32,15),tzA(50,32,18,17,270,450),tzL(32,49)), tzUnir(tzL(32,49),tzA(50,67,21,18,270,450),tzL(32,85))],
    'C':[tzA(53,50,25,35,315,45)],
    'D':[tzL(32,15, 32,85), tzUnir(tzL(32,15),tzA(40,50,32,35,270,450),tzL(32,85))],
    'E':[tzL(32,15, 32,85), tzL(32,15, 70,15), tzL(32,50, 62,50), tzL(32,85, 70,85)],
    'F':[tzL(32,15, 32,85), tzL(32,15, 70,15), tzL(32,50, 62,50)],
    'G':[tzUnir(tzA(52,50,26,35,315,0),tzL(78,54, 58,54))],
    'H':[tzL(30,15, 30,85), tzL(70,15, 70,85), tzL(30,50, 70,50)],
    'I':[tzL(50,15, 50,85), tzL(35,15, 65,15), tzL(35,85, 65,85)],
    'J':[tzUnir(tzL(62,15, 62,66),tzA(46,66,16,19,0,180)), tzL(46,15, 76,15)],
    'K':[tzL(32,15, 32,85), tzL(70,15, 32,54), tzL(44,42, 72,85)],
    'L':[tzL(34,15, 34,85, 70,85)],
    'M':[tzL(24,15, 24,85), tzL(24,15, 50,55), tzL(50,55, 76,15), tzL(76,15, 76,85)],
    'N':[tzL(29,15, 29,85), tzL(29,15, 71,85), tzL(71,15, 71,85)],
    'Ñ':[tzL(29,28, 29,88), tzL(29,28, 71,88), tzL(71,28, 71,88), tzOndas(33,67,13,5,1)],
    'O':[tzA(50,50,26,35,270,-90)],
    'P':[tzL(33,15, 33,85), tzUnir(tzL(33,15),tzA(50,33,20,18,270,450),tzL(33,51))],
    'Q':[tzA(50,48,26,33,270,-90), tzL(58,66, 76,86)],
    'R':[tzL(32,15, 32,85), tzUnir(tzL(32,15),tzA(49,33,20,18,270,450),tzL(32,51)), tzL(46,51, 72,85)],
    'S':[tzUnir(tzA(50,32.5,20,17.5,340,90),tzA(50,67.5,21,17.5,270,520))],
    'T':[tzL(50,15, 50,85), tzL(26,15, 74,15)],
    'U':[tzUnir(tzL(29,15, 29,62),tzA(50,62,21,23,180,0),tzL(71,15))],
    'V':[tzL(27,15, 50,85, 73,15)],
    'W':[tzL(17,15, 33,85, 50,38, 67,85, 83,15)],
    'X':[tzL(29,15, 71,85), tzL(71,15, 29,85)],
    'Y':[tzL(28,15, 50,48), tzL(72,15, 50,48), tzL(50,48, 50,85)],
    'Z':[tzL(29,15, 71,15, 29,85, 71,85)]
  };

  var TRAZOS_NUMEROS={
    '0':[tzA(50,50,23,35,270,-90)],
    '1':[tzL(36,32, 54,15, 54,85)],
    '2':[tzUnir(tzA(50,34,21,19,180,400),tzL(29,85, 73,85))],
    '3':[tzUnir(tzA(47,32.5,20,17.5,200,450),tzA(47,67.5,22,17.5,270,520))],
    '4':[tzL(57,15, 27,62, 76,62), tzL(62,37, 62,85)],
    '5':[tzUnir(tzL(36,15, 34,47),tzA(49,64,22,21,232,500)), tzL(36,15, 68,15)],
    '6':[tzUnir(tzA(68,66,38,51,270,180),tzA(51,66,21,19,180,-180))],
    '7':[tzL(29,15, 72,15, 44,85)],
    '8':[tzUnir(tzA(50,32,18,17,310,90),tzA(50,67,21,18,270,630),tzA(50,32,18,17,90,-50))],
    '9':[tzUnir(tzA(50,34,20,19,0,-360),tzL(70,34, 68,85))]
  };

  /* «Dibuja conmigo»: cada paso es [lo que dice Cami, trazos]. */
  var LECCIONES=[
    {id:'cara',nombre:'Cara',pasos:[
      ['Un círculo grande para la cabeza.',[tzA(50,52,32,34,270,-90)]],
      ['Ahora dos ojos.',[tzA(38,44,4,5,270,630),tzA(62,44,4,5,270,630)]],
      ['Ahora la nariz.',[tzL(50,50, 46,60, 52,60)]],
      ['Una boca que sonríe.',[tzA(50,60,16,13,160,20)]],
      ['¡Ya casi! El pelo.',[tzA(34,27,11,12,180,330),tzA(50,21,11,12,190,350),tzA(66,27,11,12,210,360)]]]},
    {id:'sol',nombre:'Sol',pasos:[
      ['Un círculo para el sol.',[tzA(50,50,19,19,270,-90)]],
      ['Rayos arriba y abajo.',[tzL(50,26, 50,10),tzL(50,74, 50,90)]],
      ['Rayos a los lados.',[tzL(26,50, 10,50),tzL(74,50, 90,50)]],
      ['Y rayos en las esquinas.',[tzL(33,33, 22,22),tzL(67,33, 78,22),tzL(33,67, 22,78),tzL(67,67, 78,78)]],
      ['Una carita contenta.',[tzA(43,46,2,3,270,630),tzA(57,46,2,3,270,630),tzA(50,52,9,8,160,20)]]]},
    {id:'casa',nombre:'Casa',pasos:[
      ['Un cuadrado para la casa.',[tzL(24,46, 24,86, 76,86, 76,46, 24,46)]],
      ['El techo como una montaña.',[tzL(18,46, 50,16, 82,46)]],
      ['Ahora la puerta.',[tzL(43,86, 43,64, 57,64, 57,86)]],
      ['Y dos ventanas.',[tzL(29,54, 39,54, 39,64, 29,64, 29,54),tzL(61,54, 71,54, 71,64, 61,64, 61,54)]]]},
    {id:'flor',nombre:'Flor',pasos:[
      ['Un círculo en el centro.',[tzA(50,34,9,9,270,-90)]],
      ['Pétalos arriba y abajo.',[tzA(50,18,8,8,135,405),tzA(50,50,8,8,315,585)]],
      ['Pétalos a los lados.',[tzA(34,34,8,8,45,315),tzA(66,34,8,8,225,495)]],
      ['El tallo hacia abajo.',[tzL(50,58, 50,90)]],
      ['Y dos hojas.',[tzUnir(tzA(38,66,17,13,45,135),tzA(38,84,17,13,225,315)),tzUnir(tzA(62,66,17,13,135,45),tzA(62,84,17,13,315,225))]]]},
    {id:'pez',nombre:'Pez',pasos:[
      ['El cuerpo, redondo y largo.',[tzA(44,50,28,20,0,360)]],
      ['La cola como un triángulo.',[tzL(72,50, 90,32, 90,68, 72,50)]],
      ['Un ojo.',[tzA(30,44,3.5,3.5,270,630)]],
      ['La boca y una aleta.',[tzL(18,54, 28,57),tzL(42,56, 52,66, 56,54)]],
      ['¡Burbujas!',[tzA(16,30,4,4,270,630),tzA(24,17,6,6,270,630)]]]},
    {id:'gato',nombre:'Gato',pasos:[
      ['Un círculo para la cabeza.',[tzA(50,56,30,28,270,-90)]],
      ['Dos orejas de triángulo.',[tzL(26,39, 24,14, 43,29),tzL(74,39, 76,14, 57,29)]],
      ['Los ojos.',[tzA(39,51,3.5,5,270,630),tzA(61,51,3.5,5,270,630)]],
      ['La nariz y la boca.',[tzL(46,61, 54,61, 50,66, 46,61),tzA(45,66,5,6,0,160),tzA(55,66,5,6,180,20)]],
      ['¡Los bigotes!',[tzL(34,63, 8,58),tzL(34,69, 10,74),tzL(66,63, 92,58),tzL(66,69, 90,74)]]]},
    {id:'carro',nombre:'Carro',pasos:[
      ['La parte de abajo del carro.',[tzL(10,70, 10,52, 90,52, 90,70, 10,70)]],
      ['El techo.',[tzL(26,52, 36,32, 66,32, 76,52)]],
      ['Dos ruedas redondas.',[tzA(28,72,10,10,270,630),tzA(72,72,10,10,270,630)]],
      ['Las ventanas.',[tzL(51,32, 51,52)]],
      ['Y la calle.',[tzL(6,83, 94,83)]]]},
    {id:'arbol',nombre:'Árbol',pasos:[
      ['El tronco.',[tzL(43,56, 43,88),tzL(57,56, 57,88)]],
      ['La copa como una nube.',[tzUnir(tzA(34,46,16,13,80,270),tzA(40,28,14,14,160,300),tzA(56,24,15,13,220,340),tzA(68,42,16,15,285,440),tzA(52,52,19,9,30,160))]],
      ['¡Manzanas!',[tzA(38,36,4,4,270,630),tzA(58,32,4,4,270,630),tzA(64,48,4,4,270,630)]],
      ['El pasto.',[tzL(14,92, 20,84, 26,92),tzL(72,92, 78,84, 84,92)]]]},
    {id:'mariposa',nombre:'Mariposa',pasos:[
      ['El cuerpo largo.',[tzA(50,54,5,26,270,630)]],
      ['Las alas de arriba.',[tzA(29,38,17,16,20,340),tzA(71,38,17,16,160,-160)]],
      ['Las alas de abajo.',[tzA(33,68,13,13,330,30),tzA(67,68,13,13,210,510)]],
      ['Las antenas.',[tzL(48,28, 38,12),tzL(52,28, 62,12)]],
      ['Puntitos en las alas.',[tzA(28,38,4,4,270,630),tzA(72,38,4,4,270,630)]]]},
    {id:'helado',nombre:'Helado',pasos:[
      ['El cono.',[tzL(32,52, 50,90, 68,52, 32,52)]],
      ['Una bola de helado.',[tzA(50,52,19,18,180,360)]],
      ['Otra bola encima.',[tzA(50,30,14,14,145,395)]],
      ['La cereza.',[tzA(50,11,5,5,90,450)]],
      ['Las rayas del cono.',[tzL(40,52, 56,76),tzL(60,52, 44,76)]]]},
    {id:'cohete',nombre:'Cohete',pasos:[
      ['El cuerpo del cohete.',[tzL(38,70, 38,34),tzL(62,70, 62,34),tzL(38,70, 62,70)]],
      ['La punta.',[tzL(38,34, 50,10, 62,34)]],
      ['Las aletas.',[tzL(38,54, 22,76, 38,70),tzL(62,54, 78,76, 62,70)]],
      ['Una ventana redonda.',[tzA(50,44,7,7,270,630)]],
      ['¡Fuego!',[tzL(40,73, 44,90, 50,80, 56,90, 60,73)]]]},
    {id:'barco',nombre:'Barco',pasos:[
      ['El casco del barco.',[tzL(14,64, 26,80, 74,80, 86,64, 14,64)]],
      ['El palo.',[tzL(50,64, 50,12)]],
      ['Las velas.',[tzL(50,16, 76,56, 50,56),tzL(50,26, 28,56, 50,56)]],
      ['La bandera.',[tzL(50,12, 64,16, 50,22)]],
      ['Y las olas del mar.',[tzOndas(8,92,89,4,4)]]]}
  ];
