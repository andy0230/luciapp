/* English World — Mi mundo en inglés
   Contenido curricular para niña de 3 años (hispanohablante).
   ES5 puro, sin módulos. Emoji <= Unicode 13, sin secuencias ZWJ.
   nivel 1 = primeras palabras (3 por categoría); nivel 2 = después. */
var ENGLISH = {
  version: 1,
  /* Campo opcional `fon` por palabra: grafía que el motor de voz lee mejor (solo se usa al
     DECIR la palabra suelta; en pantalla se muestra `en`). Solo para palabras que suelen fallar;
     'pair' es homófono exacto de 'pear' (se dice igual), por eso es seguro. */

  metodologia: [
    'Escuchar: la niña oye la palabra en español y luego en inglés, dos veces, con voz lenta ("Perro… dog. Dog!").',
    'Observar: cada palabra aparece con un emoji grande; tocarlo repite la palabra y la frase corta.',
    'Asociar: emparejar la palabra oída con su imagen (2 opciones al inicio, 3 después).',
    'Reconocer: "Touch the dog!" entre 2–3 imágenes ya conocidas; sin penalizar el error, se nombra lo que tocó.',
    'Repetir voluntariamente: "¿Lo dices conmigo? Dog!" con pausa de 2 s; nunca se exige ni se evalúa la pronunciación.',
    'Reforzar: repasar en la sesión siguiente, a los 3 días y a los 7 días (repetición espaciada 1-3-7).',
    'Regla: máximo 3 palabras nuevas por sesión; el resto del tiempo es repaso de palabras conocidas.',
    'Sesión de inglés corta: 5 a 7 minutos, siempre empezando por palabras de nivel 1.',
    'El español es el ancla: primero la palabra en español, después en inglés; nunca solo inglés en lo nuevo.',
    'Celebrar el esfuerzo: "¡Escuchaste muy bien!", "Great listening!"; sin vidas ni puntajes.'
  ],

  categorias: [
    { id: 'animals', es: 'Animales', en: 'Animals', ico: '🐶', color: 'pasto', palabras: [
      { id: 'dog', e: '🐶', es: 'perro', en: 'dog', ej: 'The dog says woof!', ejEs: '¡El perro dice guau!', nivel: 1 },
      { id: 'cat', e: '🐱', es: 'gato', en: 'cat', ej: 'The cat says meow!', ejEs: '¡El gato dice miau!', nivel: 1 },
      { id: 'duck', e: '🦆', es: 'pato', en: 'duck', ej: 'Quack, quack, duck!', ejEs: '¡Cuac, cuac, pato!', nivel: 1 },
      { id: 'cow', e: '🐮', es: 'vaca', en: 'cow', ej: 'The cow says moo!', ejEs: '¡La vaca dice muu!', nivel: 2 },
      { id: 'fish', e: '🐟', es: 'pez', en: 'fish', ej: 'The fish swims.', ejEs: 'El pez nada.', nivel: 2 },
      { id: 'bird', e: '🐦', es: 'pájaro', en: 'bird', ej: 'The bird flies!', ejEs: '¡El pájaro vuela!', nivel: 2 },
      { id: 'horse', e: '🐴', es: 'caballo', en: 'horse', ej: 'Run, horse, run!', ejEs: '¡Corre, caballo, corre!', nivel: 2 },
      { id: 'pig', e: '🐷', es: 'cerdito', en: 'pig', ej: 'The pig says oink!', ejEs: '¡El cerdito dice oinc!', nivel: 2 },
      { id: 'rabbit', e: '🐰', es: 'conejo', en: 'rabbit', ej: 'The rabbit hops!', ejEs: '¡El conejo salta!', nivel: 2 },
      { id: 'sheep', e: '🐑', es: 'oveja', en: 'sheep', ej: 'The sheep says baa!', ejEs: '¡La oveja dice beee!', nivel: 2 },
      { id: 'chicken', e: '🐔', es: 'gallina', en: 'chicken', ej: 'The chicken says cluck!', ejEs: '¡La gallina dice clo clo!', nivel: 2 },
      { id: 'mouse', e: '🐭', es: 'ratoncito', en: 'mouse', ej: 'A little mouse!', ejEs: '¡Un ratoncito!', nivel: 2 }
    ]},
    { id: 'colors', es: 'Colores', en: 'Colors', ico: '🎨', color: 'chicle', palabras: [
      { id: 'red', e: '🍎', hex: '#E53935', es: 'rojo', en: 'red', ej: 'A red apple!', ejEs: '¡Una manzana roja!', nivel: 1 },
      { id: 'blue', e: '🐳', hex: '#1E88E5', es: 'azul', en: 'blue', ej: 'A blue whale!', ejEs: '¡Una ballena azul!', nivel: 1 },
      { id: 'yellow', e: '🐥', hex: '#FDD835', es: 'amarillo', en: 'yellow', ej: 'A yellow chick!', ejEs: '¡Un pollito amarillo!', nivel: 1 },
      { id: 'green', e: '🐸', hex: '#43A047', es: 'verde', en: 'green', ej: 'A green frog!', ejEs: '¡Una rana verde!', nivel: 2 },
      { id: 'orange_color', e: '🥕', hex: '#FB8C00', es: 'naranja', en: 'orange', ej: 'An orange carrot!', ejEs: '¡Una zanahoria naranja!', nivel: 2 },
      { id: 'purple', e: '💜', hex: '#8E24AA', es: 'morado', en: 'purple', ej: 'A purple heart!', ejEs: '¡Un corazón morado!', nivel: 2 },
      { id: 'pink', e: '🌸', hex: '#F06292', es: 'rosado', en: 'pink', ej: 'A pink flower!', ejEs: '¡Una flor rosada!', nivel: 2 }
    ]},
    { id: 'fruits', es: 'Frutas', en: 'Fruits', ico: '🍓', color: 'coral', palabras: [
      { id: 'apple', e: '🍎', es: 'manzana', en: 'apple', ej: 'One red apple!', ejEs: '¡Una manzana roja!', nivel: 1 },
      { id: 'banana', e: '🍌', es: 'banano', en: 'banana', ej: 'Yummy banana!', ejEs: '¡Rico banano!', nivel: 1 },
      { id: 'strawberry', e: '🍓', es: 'fresa', en: 'strawberry', ej: 'A red strawberry!', ejEs: '¡Una fresa roja!', nivel: 1 },
      { id: 'orange_fruit', e: '🍊', es: 'naranja', en: 'orange', ej: 'Orange juice, please!', ejEs: '¡Jugo de naranja, por favor!', nivel: 2 },
      { id: 'grapes', e: '🍇', es: 'uvas', en: 'grapes', ej: 'Purple grapes!', ejEs: '¡Uvas moradas!', nivel: 2 },
      { id: 'watermelon', e: '🍉', es: 'sandía', en: 'watermelon', ej: 'Big watermelon!', ejEs: '¡Sandía grande!', nivel: 2 },
      { id: 'pineapple', e: '🍍', es: 'piña', en: 'pineapple', ej: 'Sweet pineapple!', ejEs: '¡Piña dulce!', nivel: 2 },
      { id: 'pear', e: '🍐', es: 'pera', en: 'pear', fon: 'pair', ej: 'A green pear!', ejEs: '¡Una pera verde!', nivel: 2 },
      { id: 'lemon', e: '🍋', es: 'limón', en: 'lemon', ej: 'Sour lemon!', ejEs: '¡Limón agrio!', nivel: 2 },
      { id: 'cherries', e: '🍒', es: 'cerezas', en: 'cherries', ej: 'Two red cherries!', ejEs: '¡Dos cerezas rojas!', nivel: 2 },
      { id: 'peach', e: '🍑', es: 'durazno', en: 'peach', ej: 'A soft peach!', ejEs: '¡Un durazno suave!', nivel: 2 }
    ]},
    { id: 'numbers', es: 'Números', en: 'Numbers', ico: '🔢', color: 'sol', palabras: [
      { id: 'one', e: '1️⃣', n: 1, es: 'uno', en: 'one', ej: 'One apple!', ejEs: '¡Una manzana!', nivel: 1 },
      { id: 'two', e: '2️⃣', n: 2, es: 'dos', en: 'two', ej: 'Two eyes!', ejEs: '¡Dos ojos!', nivel: 1 },
      { id: 'three', e: '3️⃣', n: 3, es: 'tres', en: 'three', ej: 'Three ducks!', ejEs: '¡Tres patos!', nivel: 1 },
      { id: 'four', e: '4️⃣', n: 4, es: 'cuatro', en: 'four', ej: 'Four little cats!', ejEs: '¡Cuatro gatitos!', nivel: 2 },
      { id: 'five', e: '5️⃣', n: 5, es: 'cinco', en: 'five', ej: 'Five fingers!', ejEs: '¡Cinco dedos!', nivel: 2 },
      { id: 'six', e: '6️⃣', n: 6, es: 'seis', en: 'six', ej: 'Six stars!', ejEs: '¡Seis estrellas!', nivel: 2 },
      { id: 'seven', e: '7️⃣', n: 7, es: 'siete', en: 'seven', ej: 'Seven little bees!', ejEs: '¡Siete abejitas!', nivel: 2 },
      { id: 'eight', e: '8️⃣', n: 8, es: 'ocho', en: 'eight', ej: 'Eight little ducks!', ejEs: '¡Ocho patitos!', nivel: 2 },
      { id: 'nine', e: '9️⃣', n: 9, es: 'nueve', en: 'nine', ej: 'Nine green frogs!', ejEs: '¡Nueve ranas verdes!', nivel: 2 },
      { id: 'ten', e: '🔟', n: 10, es: 'diez', en: 'ten', ej: 'Ten little fingers!', ejEs: '¡Diez deditos!', nivel: 2 }
    ]},
    { id: 'family', es: 'Familia', en: 'Family', ico: '👪', color: 'chicle', palabras: [
      { id: 'mom', e: '👩', es: 'mamá', en: 'mom', ej: 'I love you, Mom!', ejEs: '¡Te quiero, mamá!', nivel: 1 },
      { id: 'dad', e: '👨', es: 'papá', en: 'dad', ej: 'Hi, Dad!', ejEs: '¡Hola, papá!', nivel: 1 },
      { id: 'baby', e: '👶', es: 'bebé', en: 'baby', ej: 'The baby sleeps.', ejEs: 'El bebé duerme.', nivel: 1 },
      { id: 'sister', e: '👧', es: 'hermana', en: 'sister', ej: 'My big sister!', ejEs: '¡Mi hermana mayor!', nivel: 2 },
      { id: 'brother', e: '👦', es: 'hermano', en: 'brother', ej: 'My little brother!', ejEs: '¡Mi hermanito!', nivel: 2 },
      { id: 'grandma', e: '👵', es: 'abuela', en: 'grandma', ej: 'Hug Grandma!', ejEs: '¡Abraza a la abuela!', nivel: 2 },
      { id: 'grandpa', e: '👴', es: 'abuelo', en: 'grandpa', ej: 'Hello, Grandpa!', ejEs: '¡Hola, abuelo!', nivel: 2 }
    ]},
    { id: 'body', es: 'Mi cuerpo', en: 'My body', ico: '🙋', color: 'cielo', palabras: [
      { id: 'nose', e: '👃', es: 'nariz', en: 'nose', ej: 'Touch your nose!', ejEs: '¡Toca tu nariz!', nivel: 1 },
      { id: 'eyes', e: '👀', es: 'ojos', en: 'eyes', ej: 'Open your eyes!', ejEs: '¡Abre los ojos!', nivel: 1 },
      { id: 'mouth', e: '👄', es: 'boca', en: 'mouth', ej: 'Open your mouth!', ejEs: '¡Abre la boca!', nivel: 1 },
      { id: 'ears', e: '👂', es: 'orejas', en: 'ears', ej: 'Touch your ears!', ejEs: '¡Toca tus orejas!', nivel: 2 },
      { id: 'hands', e: '👐', es: 'manos', en: 'hands', ej: 'Clap your hands!', ejEs: '¡Aplaude con las manos!', nivel: 2 },
      { id: 'feet', e: '🦶', es: 'pies', en: 'feet', ej: 'Stamp your feet!', ejEs: '¡Zapatea con los pies!', nivel: 2 },
      { id: 'teeth', e: '🦷', es: 'dientes', en: 'teeth', ej: 'Brush your teeth!', ejEs: '¡Cepilla tus dientes!', nivel: 2 },
      { id: 'arm', e: '💪', es: 'brazo', en: 'arm', ej: 'A strong arm!', ejEs: '¡Un brazo fuerte!', nivel: 2 },
      { id: 'leg', e: '🦵', es: 'pierna', en: 'leg', ej: 'Shake your leg!', ejEs: '¡Mueve tu pierna!', nivel: 2 },
      { id: 'tongue', e: '👅', es: 'lengua', en: 'tongue', ej: 'Show your tongue!', ejEs: '¡Saca la lengua!', nivel: 2 },
      { id: 'thumb', e: '👍', es: 'pulgar', en: 'thumb', ej: 'Thumbs up!', ejEs: '¡Pulgar arriba!', nivel: 2 }
    ]},
    { id: 'toys', es: 'Juguetes', en: 'Toys', ico: '🧸', color: 'uva', palabras: [
      { id: 'ball', e: '⚽', es: 'pelota', en: 'ball', ej: 'Kick the ball!', ejEs: '¡Patea la pelota!', nivel: 1 },
      { id: 'teddy', e: '🧸', es: 'osito', en: 'teddy bear', ej: 'Hug your teddy!', ejEs: '¡Abraza tu osito!', nivel: 1 },
      { id: 'car', e: '🚗', es: 'carro', en: 'car', ej: 'Beep beep, car!', ejEs: '¡Pi pi, carro!', nivel: 1 },
      { id: 'balloon', e: '🎈', es: 'globo', en: 'balloon', ej: 'A big balloon!', ejEs: '¡Un globo grande!', nivel: 2 },
      { id: 'train', e: '🚂', es: 'tren', en: 'train', ej: 'Choo choo, train!', ejEs: '¡Chu chu, tren!', nivel: 2 },
      { id: 'drum', e: '🥁', es: 'tambor', en: 'drum', ej: 'Boom boom, drum!', ejEs: '¡Bum bum, tambor!', nivel: 2 },
      { id: 'kite', e: '🪁', es: 'cometa', en: 'kite', ej: 'Fly, kite, fly!', ejEs: '¡Vuela, cometa, vuela!', nivel: 2 },
      { id: 'puzzle', e: '🧩', es: 'rompecabezas', en: 'puzzle', ej: 'Let\'s do a puzzle!', ejEs: '¡Armemos un rompecabezas!', nivel: 2 },
      { id: 'robot', e: '🤖', es: 'robot', en: 'robot', ej: 'Beep boop, robot!', ejEs: '¡Bip bop, robot!', nivel: 2 },
      { id: 'gift', e: '🎁', es: 'regalo', en: 'gift', ej: 'A gift for you!', ejEs: '¡Un regalo para ti!', nivel: 2 }
    ]},
    { id: 'food', es: 'Comida', en: 'Food', ico: '🍞', color: 'sol', palabras: [
      { id: 'milk', e: '🥛', es: 'leche', en: 'milk', ej: 'Milk, please!', ejEs: '¡Leche, por favor!', nivel: 1 },
      { id: 'water', e: '💧', es: 'agua', en: 'water', ej: 'Water, please!', ejEs: '¡Agua, por favor!', nivel: 1 },
      { id: 'bread', e: '🍞', es: 'pan', en: 'bread', ej: 'Yummy bread!', ejEs: '¡Rico pan!', nivel: 1 },
      { id: 'egg', e: '🥚', es: 'huevo', en: 'egg', ej: 'An egg for breakfast!', ejEs: '¡Un huevo de desayuno!', nivel: 2 },
      { id: 'cheese', e: '🧀', es: 'queso', en: 'cheese', ej: 'Say cheese!', ejEs: '¡Di queso!', nivel: 2 },
      { id: 'rice', e: '🍚', es: 'arroz', en: 'rice', ej: 'Rice, please!', ejEs: '¡Arroz, por favor!', nivel: 2 },
      { id: 'cookie', e: '🍪', es: 'galleta', en: 'cookie', ej: 'One cookie!', ejEs: '¡Una galleta!', nivel: 2 },
      { id: 'icecream', e: '🍦', es: 'helado', en: 'ice cream', ej: 'Cold ice cream!', ejEs: '¡Helado frío!', nivel: 2 },
      { id: 'pizza', e: '🍕', es: 'pizza', en: 'pizza', ej: 'Hot pizza!', ejEs: '¡Pizza caliente!', nivel: 2 },
      { id: 'juice', e: '🧃', es: 'jugo', en: 'juice', ej: 'Apple juice, please!', ejEs: '¡Jugo de manzana, por favor!', nivel: 2 },
      { id: 'cake', e: '🎂', es: 'pastel', en: 'cake', ej: 'A birthday cake!', ejEs: '¡Un pastel de cumpleaños!', nivel: 2 },
      { id: 'candy', e: '🍬', es: 'dulce', en: 'candy', ej: 'A sweet candy!', ejEs: '¡Un dulce!', nivel: 2 }
    ]},
    { id: 'nature', es: 'Naturaleza', en: 'Nature', ico: '🌳', color: 'pasto', palabras: [
      { id: 'sun', e: '☀️', es: 'sol', en: 'sun', ej: 'Hello, sun!', ejEs: '¡Hola, sol!', nivel: 1 },
      { id: 'moon', e: '🌙', es: 'luna', en: 'moon', ej: 'Good night, moon!', ejEs: '¡Buenas noches, luna!', nivel: 1 },
      { id: 'tree', e: '🌳', es: 'árbol', en: 'tree', ej: 'A big tree!', ejEs: '¡Un árbol grande!', nivel: 1 },
      { id: 'flower', e: '🌷', es: 'flor', en: 'flower', ej: 'Smell the flower!', ejEs: '¡Huele la flor!', nivel: 2 },
      { id: 'star', e: '⭐', es: 'estrella', en: 'star', ej: 'A little star!', ejEs: '¡Una estrellita!', nivel: 2 },
      { id: 'rain', e: '🌧️', es: 'lluvia', en: 'rain', ej: 'Rain, rain!', ejEs: '¡Lluvia, lluvia!', nivel: 2 },
      { id: 'cloud', e: '☁️', es: 'nube', en: 'cloud', ej: 'A white cloud!', ejEs: '¡Una nube blanca!', nivel: 2 },
      { id: 'rainbow', e: '🌈', es: 'arcoíris', en: 'rainbow', ej: 'Look, a rainbow!', ejEs: '¡Mira, un arcoíris!', nivel: 2 },
      { id: 'sunflower', e: '🌻', es: 'girasol', en: 'sunflower', ej: 'A tall sunflower!', ejEs: '¡Un girasol alto!', nivel: 2 },
      { id: 'leaf', e: '🍃', es: 'hoja', en: 'leaf', ej: 'A green leaf!', ejEs: '¡Una hoja verde!', nivel: 2 },
      { id: 'mountain', e: '⛰️', es: 'montaña', en: 'mountain', ej: 'A big mountain!', ejEs: '¡Una montaña grande!', nivel: 2 }
    ]},
    { id: 'objects', es: 'Cosas de casa', en: 'Things at home', ico: '🏠', color: 'cielo', palabras: [
      { id: 'bed', e: '🛏️', es: 'cama', en: 'bed', ej: 'Time for bed!', ejEs: '¡Hora de la cama!', nivel: 1 },
      { id: 'book', e: '📖', es: 'libro', en: 'book', ej: 'Read a book!', ejEs: '¡Lee un libro!', nivel: 1 },
      { id: 'shoe', e: '👟', es: 'zapato', en: 'shoe', ej: 'My little shoe!', ejEs: '¡Mi zapatito!', nivel: 1 },
      { id: 'chair', e: '🪑', es: 'silla', en: 'chair', ej: 'Sit on the chair.', ejEs: 'Siéntate en la silla.', nivel: 2 },
      { id: 'spoon', e: '🥄', es: 'cuchara', en: 'spoon', ej: 'A big spoon!', ejEs: '¡Una cuchara grande!', nivel: 2 },
      { id: 'hat', e: '🧢', es: 'gorra', en: 'hat', ej: 'Put on your hat!', ejEs: '¡Ponte la gorra!', nivel: 2 },
      { id: 'door', e: '🚪', es: 'puerta', en: 'door', ej: 'Open the door!', ejEs: '¡Abre la puerta!', nivel: 2 },
      { id: 'toothbrush', e: '🪥', es: 'cepillo de dientes', en: 'toothbrush', ej: 'My toothbrush!', ejEs: '¡Mi cepillo de dientes!', nivel: 2 }
    ]},
    { id: 'wild', es: 'Animales salvajes', en: 'Wild animals', ico: '🦁', color: 'pasto', palabras: [
      { id: 'lion', e: '🦁', es: 'león', en: 'lion', ej: 'The lion roars!', ejEs: '¡El león ruge!', nivel: 1 },
      { id: 'elephant', e: '🐘', es: 'elefante', en: 'elephant', ej: 'A big elephant!', ejEs: '¡Un elefante grande!', nivel: 1 },
      { id: 'monkey', e: '🐵', es: 'mono', en: 'monkey', ej: 'The monkey jumps!', ejEs: '¡El mono salta!', nivel: 2 },
      { id: 'bear', e: '🐻', es: 'oso', en: 'bear', ej: 'A sleepy bear.', ejEs: 'Un oso con sueño.', nivel: 2 },
      { id: 'giraffe', e: '🦒', es: 'jirafa', en: 'giraffe', ej: 'A tall giraffe!', ejEs: '¡Una jirafa alta!', nivel: 2 },
      { id: 'penguin', e: '🐧', es: 'pingüino', en: 'penguin', ej: 'The penguin waddles!', ejEs: '¡El pingüino camina gracioso!', nivel: 2 }
    ]},
    { id: 'sea', es: 'Animales del mar', en: 'Sea animals', ico: '🐬', color: 'cielo', palabras: [
      { id: 'dolphin', e: '🐬', es: 'delfín', en: 'dolphin', ej: 'The dolphin jumps!', ejEs: '¡El delfín salta!', nivel: 1 },
      { id: 'octopus', e: '🐙', es: 'pulpo', en: 'octopus', ej: 'An octopus waves!', ejEs: '¡Un pulpo saluda!', nivel: 2 },
      { id: 'crab', e: '🦀', es: 'cangrejo', en: 'crab', ej: 'Hello, little crab!', ejEs: '¡Hola, cangrejito!', nivel: 2 },
      { id: 'turtle', e: '🐢', es: 'tortuga', en: 'turtle', ej: 'A slow turtle.', ejEs: 'Una tortuga lenta.', nivel: 2 },
      { id: 'shark', e: '🦈', es: 'tiburón', en: 'shark', ej: 'A big shark!', ejEs: '¡Un tiburón grande!', nivel: 2 }
    ]},
    { id: 'veggies', es: 'Verduras', en: 'Vegetables', ico: '🥦', color: 'pasto', palabras: [
      { id: 'tomato', e: '🍅', es: 'tomate', en: 'tomato', ej: 'A red tomato!', ejEs: '¡Un tomate rojo!', nivel: 1 },
      { id: 'broccoli', e: '🥦', es: 'brócoli', en: 'broccoli', ej: 'Green broccoli, yum!', ejEs: '¡Brócoli verde, rico!', nivel: 2 },
      { id: 'potato', e: '🥔', es: 'papa', en: 'potato', ej: 'A big potato!', ejEs: '¡Una papa grande!', nivel: 2 },
      { id: 'corn', e: '🌽', es: 'maíz', en: 'corn', ej: 'Sweet yellow corn!', ejEs: '¡Maíz amarillo y dulce!', nivel: 2 },
      { id: 'cucumber', e: '🥒', es: 'pepino', en: 'cucumber', ej: 'A long cucumber!', ejEs: '¡Un pepino largo!', nivel: 2 },
      { id: 'onion', e: '🧅', es: 'cebolla', en: 'onion', ej: 'A round onion!', ejEs: '¡Una cebolla redonda!', nivel: 2 }
    ]},
    { id: 'clothes', es: 'Ropa', en: 'Clothes', ico: '👕', color: 'chicle', palabras: [
      { id: 'shirt', e: '👕', es: 'camiseta', en: 'shirt', ej: 'My favorite shirt!', ejEs: '¡Mi camiseta favorita!', nivel: 1 },
      { id: 'socks', e: '🧦', es: 'calcetines', en: 'socks', ej: 'Socks on, please!', ejEs: '¡Ponte los calcetines!', nivel: 1 },
      { id: 'pants', e: '👖', es: 'pantalón', en: 'pants', ej: 'My new pants!', ejEs: '¡Mi pantalón nuevo!', nivel: 2 },
      { id: 'dress', e: '👗', es: 'vestido', en: 'dress', ej: 'A pretty dress!', ejEs: '¡Un vestido bonito!', nivel: 2 },
      { id: 'coat', e: '🧥', es: 'abrigo', en: 'coat', ej: 'Put on your coat!', ejEs: '¡Ponte el abrigo!', nivel: 2 },
      { id: 'gloves', e: '🧤', es: 'guantes', en: 'gloves', ej: 'Gloves for cold hands!', ejEs: '¡Guantes para manos frías!', nivel: 2 },
      { id: 'boots', e: '🥾', es: 'botas', en: 'boots', ej: 'Boots for puddles!', ejEs: '¡Botas para los charcos!', nivel: 2 }
    ]},
    { id: 'transport', es: 'Transportes', en: 'Transport', ico: '🚌', color: 'sol', palabras: [
      { id: 'bus', e: '🚌', es: 'autobús', en: 'bus', ej: 'Here comes the bus!', ejEs: '¡Ahí viene el autobús!', nivel: 1 },
      { id: 'plane', e: '✈️', es: 'avión', en: 'plane', ej: 'The plane flies high!', ejEs: '¡El avión vuela alto!', nivel: 1 },
      { id: 'boat', e: '⛵', es: 'barco', en: 'boat', ej: 'The boat floats!', ejEs: '¡El barco flota!', nivel: 2 },
      { id: 'bike', e: '🚲', es: 'bicicleta', en: 'bike', ej: 'Ride my bike!', ejEs: '¡A pasear en mi bici!', nivel: 2 },
      { id: 'truck', e: '🚚', es: 'camión', en: 'truck', ej: 'A big truck!', ejEs: '¡Un camión grande!', nivel: 2 },
      { id: 'helicopter', e: '🚁', es: 'helicóptero', en: 'helicopter', ej: 'The helicopter goes whirr!', ejEs: '¡El helicóptero hace vrr!', nivel: 2 },
      { id: 'rocket', e: '🚀', es: 'cohete', en: 'rocket', ej: 'Zoom, zoom, rocket!', ejEs: '¡Zum, zum, cohete!', nivel: 2 }
    ]},
    { id: 'weather', es: 'El tiempo', en: 'Weather', ico: '⛅', color: 'cielo', palabras: [
      { id: 'snow', e: '❄️', es: 'nieve', en: 'snow', ej: 'White, cold snow!', ejEs: '¡Nieve blanca y fría!', nivel: 1 },
      { id: 'umbrella', e: '☔', es: 'paraguas', en: 'umbrella', ej: 'Open your umbrella!', ejEs: '¡Abre tu paraguas!', nivel: 1 },
      { id: 'wind', e: '💨', es: 'viento', en: 'wind', ej: 'The wind blows!', ejEs: '¡El viento sopla!', nivel: 2 },
      { id: 'lightning', e: '⚡', es: 'rayo', en: 'lightning', ej: 'Flash! Lightning!', ejEs: '¡Zas! ¡Un rayo!', nivel: 2 },
      { id: 'snowman', e: '⛄', es: 'muñeco de nieve', en: 'snowman', ej: 'Hello, snowman!', ejEs: '¡Hola, muñeco de nieve!', nivel: 2 }
    ]},
    { id: 'feelings', es: 'Emociones', en: 'Feelings', ico: '😊', color: 'chicle', palabras: [
      { id: 'happy', e: '😊', es: 'feliz', en: 'happy', ej: 'I am happy!', ejEs: '¡Estoy feliz!', nivel: 1 },
      { id: 'sad', e: '😢', es: 'triste', en: 'sad', ej: 'I am sad.', ejEs: 'Estoy triste.', nivel: 1 },
      { id: 'sleepy', e: '😴', es: 'con sueño', en: 'sleepy', ej: 'I am sleepy.', ejEs: 'Tengo sueño.', nivel: 1 },
      { id: 'angry', e: '😠', es: 'enojado', en: 'angry', ej: 'I am angry.', ejEs: 'Estoy enojado.', nivel: 2 },
      { id: 'scared', e: '😨', es: 'con miedo', en: 'scared', ej: 'I am scared.', ejEs: 'Tengo miedo.', nivel: 2 },
      { id: 'surprised', e: '😮', es: 'sorprendido', en: 'surprised', ej: 'Wow, surprise!', ejEs: '¡Guau, sorpresa!', nivel: 2 },
      { id: 'heart', e: '❤️', es: 'corazón', en: 'heart', ej: 'I love you!', ejEs: '¡Te quiero!', nivel: 2 }
    ]},
    { id: 'house', es: 'Mi casa', en: 'My house', ico: '🏡', color: 'uva', palabras: [
      { id: 'house', e: '🏠', es: 'casa', en: 'house', ej: 'My little house!', ejEs: '¡Mi casita!', nivel: 1 },
      { id: 'bathtub', e: '🛁', es: 'bañera', en: 'bathtub', ej: 'Bath time!', ejEs: '¡Hora del baño!', nivel: 1 },
      { id: 'couch', e: '🛋️', es: 'sofá', en: 'couch', ej: 'Sit on the couch!', ejEs: '¡Siéntate en el sofá!', nivel: 2 },
      { id: 'window', e: '🪟', es: 'ventana', en: 'window', ej: 'Look out the window!', ejEs: '¡Mira por la ventana!', nivel: 2 },
      { id: 'key', e: '🔑', es: 'llave', en: 'key', ej: 'A shiny key!', ejEs: '¡Una llave brillante!', nivel: 2 },
      { id: 'light', e: '💡', es: 'luz', en: 'light', ej: 'Turn on the light!', ejEs: '¡Enciende la luz!', nivel: 2 },
      { id: 'clock', e: '⏰', es: 'reloj', en: 'clock', ej: 'Tick tock, clock!', ejEs: '¡Tic tac, reloj!', nivel: 2 },
      { id: 'tv', e: '📺', es: 'tele', en: 'TV', ej: 'Turn off the TV!', ejEs: '¡Apaga la tele!', nivel: 2 }
    ]},
    { id: 'actions', es: 'Acciones', en: 'Actions', ico: '🏃', color: 'coral', palabras: [
      { id: 'clap', e: '👏', es: 'aplaudir', en: 'clap', ej: 'Clap, clap, clap!', ejEs: '¡Aplaude, aplaude!', nivel: 1 },
      { id: 'run', e: '🏃', es: 'correr', en: 'run', ej: 'I can run!', ejEs: '¡Yo puedo correr!', nivel: 1 },
      { id: 'dance', e: '💃', es: 'bailar', en: 'dance', ej: 'Let us dance!', ejEs: '¡Vamos a bailar!', nivel: 2 },
      { id: 'swim', e: '🏊', es: 'nadar', en: 'swim', ej: 'Swim like a fish!', ejEs: '¡Nada como un pez!', nivel: 2 },
      { id: 'sing', e: '🎤', es: 'cantar', en: 'sing', ej: 'Sing with me!', ejEs: '¡Canta conmigo!', nivel: 2 },
      { id: 'sleep', e: '🛌', es: 'dormir', en: 'sleep', ej: 'Time to sleep!', ejEs: '¡Hora de dormir!', nivel: 2 },
      { id: 'eat', e: '🍽️', es: 'comer', en: 'eat', ej: 'Time to eat!', ejEs: '¡Hora de comer!', nivel: 2 },
      { id: 'hug', e: '🤗', es: 'abrazar', en: 'hug', ej: 'Hug me, please!', ejEs: '¡Abrázame, por favor!', nivel: 2 }
    ]},
    { id: 'school', es: 'Arte y música', en: 'Art and music', ico: '🎒', color: 'uva', palabras: [
      { id: 'crayon', e: '🖍️', es: 'crayón', en: 'crayon', ej: 'A red crayon!', ejEs: '¡Un crayón rojo!', nivel: 1 },
      { id: 'pencil', e: '✏️', es: 'lápiz', en: 'pencil', ej: 'Draw with a pencil!', ejEs: '¡Dibuja con un lápiz!', nivel: 1 },
      { id: 'scissors', e: '✂️', es: 'tijeras', en: 'scissors', ej: 'Careful with scissors!', ejEs: '¡Cuidado con las tijeras!', nivel: 2 },
      { id: 'backpack', e: '🎒', es: 'mochila', en: 'backpack', ej: 'My little backpack!', ejEs: '¡Mi mochilita!', nivel: 2 },
      { id: 'guitar', e: '🎸', es: 'guitarra', en: 'guitar', ej: 'Play the guitar!', ejEs: '¡Toca la guitarra!', nivel: 2 },
      { id: 'piano', e: '🎹', es: 'piano', en: 'piano', ej: 'Play the piano!', ejEs: '¡Toca el piano!', nivel: 2 }
    ]}
  ],

  historias: [
    { id: 'h_redball', titulo: 'La pelota roja de Perrito', tituloEn: 'Dog and the red ball', ico: '🐶', paginas: [
      { e: '🐶', en: 'This is Dog.', es: 'Este es Perrito.' },
      { e: '🐶❓🔴', en: 'Where is the red ball?', es: '¿Dónde está la pelota roja?' },
      { e: '🛏️', en: 'Under the bed? No!', es: '¿Debajo de la cama? ¡No!' },
      { e: '🪑', en: 'Under the chair? No!', es: '¿Debajo de la silla? ¡No!' },
      { e: '🐶🔴🎉', en: 'Here it is! Woof woof!', es: '¡Aquí está! ¡Guau guau!' }
    ]},
    { id: 'h_goodnight', titulo: 'Buenas noches', tituloEn: 'Good night', ico: '🌙', paginas: [
      { e: '🌙⭐', en: 'The moon is up.', es: 'Salió la luna.' },
      { e: '🪥🦷', en: 'Brush your teeth.', es: 'Cepilla tus dientes.' },
      { e: '👩👶', en: 'Mom hugs the baby.', es: 'Mamá abraza al bebé.' },
      { e: '🧸🛏️', en: 'Teddy goes to bed.', es: 'El osito se va a la cama.' },
      { e: '😴🌙', en: 'Good night, moon!', es: '¡Buenas noches, luna!' }
    ]},
    { id: 'h_fruitcolors', titulo: 'Frutas de colores', tituloEn: 'Fruit colors', ico: '🍎', paginas: [
      { e: '🍎', en: 'A red apple.', es: 'Una manzana roja.' },
      { e: '🍌', en: 'A yellow banana.', es: 'Un banano amarillo.' },
      { e: '🍐', en: 'A green pear.', es: 'Una pera verde.' },
      { e: '🍇', en: 'Purple grapes.', es: 'Uvas moradas.' },
      { e: '🍎🍌🍇', en: 'Yummy, yummy fruit!', es: '¡Qué rica fruta!' }
    ]},
    { id: 'h_ducks', titulo: 'Cuenta los patitos', tituloEn: 'Counting ducks', ico: '🦆', paginas: [
      { e: '🦆', en: 'One duck.', es: 'Un pato.' },
      { e: '🦆🦆', en: 'Two ducks.', es: 'Dos patos.' },
      { e: '🦆🦆🦆', en: 'Three ducks!', es: '¡Tres patos!' },
      { e: '💧🦆', en: 'Splash! The ducks swim.', es: '¡Splash! Los patos nadan.' },
      { e: '🦆🦆🦆', en: 'Quack, quack, quack!', es: '¡Cuac, cuac, cuac!' }
    ]},
    { id: 'h_zoo', titulo: 'En el zoológico', tituloEn: 'At the zoo', ico: '🦁', paginas: [
      { e: '🚌', en: 'We go to the zoo.', es: 'Vamos al zoológico.' },
      { e: '🐘', en: 'A big elephant!', es: '¡Un elefante grande!' },
      { e: '🐵', en: 'A funny monkey!', es: '¡Un mono divertido!' },
      { e: '🐧', en: 'A little penguin.', es: 'Un pingüino pequeño.' },
      { e: '🐻', en: 'A sleepy bear. Shh!', es: 'Un oso con sueño. ¡Shh!' },
      { e: '👋', en: 'Bye bye, zoo!', es: '¡Adiós, zoológico!' }
    ]},
    { id: 'h_rainy', titulo: 'Día de lluvia', tituloEn: 'A rainy day', ico: '☔', paginas: [
      { e: '🌧️', en: 'It is raining.', es: 'Está lloviendo.' },
      { e: '☔', en: 'I get my umbrella.', es: 'Tomo mi paraguas.' },
      { e: '🥾', en: 'I put on my boots.', es: 'Me pongo las botas.' },
      { e: '💦', en: 'Splash, splash, splash!', es: '¡Chap, chap, chap!' },
      { e: '🌈', en: 'Look! A rainbow!', es: '¡Mira! ¡Un arcoíris!' }
    ]},
    { id: 'h_bus', titulo: 'El paseo en autobús', tituloEn: 'The bus ride', ico: '🚌', paginas: [
      { e: '🚌', en: 'Here comes the bus!', es: '¡Ahí viene el autobús!' },
      { e: '👧🚌', en: 'I get on the bus.', es: 'Subo al autobús.' },
      { e: '🌳', en: 'I see a big tree.', es: 'Veo un árbol grande.' },
      { e: '🐶', en: 'I see a dog.', es: 'Veo un perro.' },
      { e: '🏠', en: 'Home! Thank you, bus.', es: '¡En casa! Gracias, autobús.' }
    ]},
    { id: 'h_feelings', titulo: '¿Cómo me siento?', tituloEn: 'How do I feel?', ico: '😊', paginas: [
      { e: '😊', en: 'I am happy!', es: '¡Estoy feliz!' },
      { e: '😢', en: 'I am sad.', es: 'Estoy triste.' },
      { e: '🤗', en: 'A hug for you.', es: 'Un abrazo para ti.' },
      { e: '😴', en: 'I am sleepy.', es: 'Tengo sueño.' },
      { e: '😊❤️', en: 'Now I am happy!', es: '¡Ahora estoy feliz!' }
    ]},
    { id: 'h_dressup', titulo: 'Me visto', tituloEn: 'Get dressed', ico: '👕', paginas: [
      { e: '🧦', en: 'Socks on my feet.', es: 'Calcetines en mis pies.' },
      { e: '👕', en: 'A shirt for me.', es: 'Una camiseta para mí.' },
      { e: '👖', en: 'Pants, please!', es: '¡Pantalón, por favor!' },
      { e: '🧥', en: 'A coat. It is cold!', es: 'Un abrigo. ¡Hace frío!' },
      { e: '🥾', en: 'Boots on!', es: '¡Botas puestas!' },
      { e: '😊', en: 'I am ready!', es: '¡Estoy lista!' }
    ]},
    { id: 'h_park', titulo: 'Un día en el parque', tituloEn: 'A day at the park', ico: '🌳', paginas: [
      { e: '🌳', en: 'We go to the park.', es: 'Vamos al parque.' },
      { e: '🥪', en: 'Sandwich, please!', es: '¡Un sándwich, por favor!' },
      { e: '🧃', en: 'Juice, please!', es: '¡Jugo, por favor!' },
      { e: '🐝', en: 'A bee! Buzz, buzz!', es: '¡Una abeja! ¡Bzzz!' },
      { e: '🏃', en: 'I run and run!', es: '¡Corro y corro!' },
      { e: '🏠', en: 'Time to go home.', es: 'Hora de ir a casa.' }
    ]},
    { id: 'h_sea', titulo: 'Bajo el mar', tituloEn: 'Under the sea', ico: '🐬', paginas: [
      { e: '🌊', en: 'We go to the sea.', es: 'Vamos al mar.' },
      { e: '🐬', en: 'A dolphin jumps!', es: '¡Un delfín salta!' },
      { e: '🐙', en: 'An octopus waves.', es: 'Un pulpo saluda.' },
      { e: '🦀', en: 'A crab says hello.', es: 'Un cangrejo saluda.' },
      { e: '🐢', en: 'A slow turtle.', es: 'Una tortuga lenta.' },
      { e: '👋', en: 'Bye bye, sea friends!', es: '¡Adiós, amigos del mar!' }
    ]},
    { id: 'h_farm', titulo: 'En la granja', tituloEn: 'On the farm', ico: '🐮', paginas: [
      { e: '☀️', en: 'Good morning, farm!', es: '¡Buenos días, granja!' },
      { e: '🐔', en: 'The chicken says cluck!', es: '¡La gallina dice clo clo!' },
      { e: '🐑', en: 'The sheep says baa!', es: '¡La oveja dice beee!' },
      { e: '🐮', en: 'The cow says moo!', es: '¡La vaca dice muu!' },
      { e: '🐷', en: 'The pig says oink!', es: '¡El cerdito dice oinc!' },
      { e: '🐴', en: 'Run, horse, run!', es: '¡Corre, caballo, corre!' }
    ]},
    { id: 'h_rocket', titulo: 'Un cohete a la luna', tituloEn: 'A rocket to the moon', ico: '🚀', paginas: [
      { e: '🚀', en: 'Here is my rocket!', es: '¡Aquí está mi cohete!' },
      { e: '3️⃣2️⃣1️⃣', en: 'Three, two, one!', es: '¡Tres, dos, uno!' },
      { e: '💨🚀', en: 'Zoom! Up, up, up!', es: '¡Zum! ¡Arriba, arriba!' },
      { e: '⭐', en: 'Look at the stars!', es: '¡Mira las estrellas!' },
      { e: '🌙', en: 'Hello, moon!', es: '¡Hola, luna!' }
    ]}
  ],

  cancionesEco: [
    { id: 'c_hello', titulo: 'Hola, hola', ico: '👋', lineas: [
      { en: 'Hello, hello!', es: '¡Hola, hola!' },
      { en: 'Hello, Mom!', es: '¡Hola, mamá!' },
      { en: 'Hello, Dad!', es: '¡Hola, papá!' },
      { en: 'Hello, friends!', es: '¡Hola, amigos!' }
    ]},
    { id: 'c_body', titulo: 'Mi cuerpo se mueve', ico: '👐', lineas: [
      { en: 'Clap your hands!', es: '¡Aplaude!' },
      { en: 'Stamp your feet!', es: '¡Zapatea!' },
      { en: 'Touch your nose!', es: '¡Toca tu nariz!' },
      { en: 'Yay, yay, yay!', es: '¡Bien, bien, bien!' }
    ]},
    { id: 'c_count', titulo: 'Uno, dos, tres', ico: '3️⃣', lineas: [
      { en: 'One, two, three!', es: '¡Uno, dos, tres!' },
      { en: 'Look at me!', es: '¡Mírame!' },
      { en: 'Four, five!', es: '¡Cuatro, cinco!' },
      { en: 'Jump and dive!', es: '¡Salta y zambúllete!' }
    ]},
    { id: 'c_rain', titulo: 'Lluvia, lluvia', ico: '🌧️', lineas: [
      { en: 'Rain, rain, splash, splash!', es: '¡Lluvia, lluvia, chap, chap!' },
      { en: 'Open your umbrella!', es: '¡Abre tu paraguas!' },
      { en: 'Boots on, jump, jump!', es: '¡Botas puestas, salta, salta!' },
      { en: 'Look, a rainbow!', es: '¡Mira, un arcoíris!' }
    ]},
    { id: 'c_farm', titulo: 'Sonidos de granja', ico: '🐮', lineas: [
      { en: 'Moo, moo, says the cow!', es: '¡Muu, muu, dice la vaca!' },
      { en: 'Baa, baa, says the sheep!', es: '¡Beee, beee, dice la oveja!' },
      { en: 'Oink, oink, says the pig!', es: '¡Oinc, oinc, dice el cerdito!' },
      { en: 'Quack, quack, says the duck!', es: '¡Cuac, cuac, dice el pato!' }
    ]},
    { id: 'c_feel', titulo: 'Feliz, feliz', ico: '😊', lineas: [
      { en: 'Happy, happy, clap, clap!', es: '¡Feliz, feliz, aplaude!' },
      { en: 'Sad, sad, hug, hug!', es: '¡Triste, triste, abrazo!' },
      { en: 'Sleepy, sleepy, shh, shh!', es: '¡Con sueño, shh, shh!' },
      { en: 'Love, love, love!', es: '¡Amor, amor, amor!' }
    ]},
    { id: 'c_wheels', titulo: 'Ruedas y motores', ico: '🚌', lineas: [
      { en: 'The bus goes beep, beep!', es: '¡El autobús hace pi, pi!' },
      { en: 'The bike goes ring, ring!', es: '¡La bici hace rin, rin!' },
      { en: 'The plane goes zoom!', es: '¡El avión hace zum!' },
      { en: 'The rocket goes whoosh!', es: '¡El cohete hace fiuuu!' }
    ]},
    { id: 'c_colors', titulo: 'Colores y más colores', ico: '🎨', lineas: [
      { en: 'Red, red, red apple!', es: '¡Rojo, rojo, manzana!' },
      { en: 'Blue, blue, blue whale!', es: '¡Azul, azul, ballena!' },
      { en: 'Yellow, yellow, little chick!', es: '¡Amarillo, amarillo, pollito!' },
      { en: 'Green, green, green frog!', es: '¡Verde, verde, ranita!' }
    ]},
    { id: 'c_dance', titulo: 'A bailar', ico: '💃', lineas: [
      { en: 'Dance, dance with me!', es: '¡Baila, baila conmigo!' },
      { en: 'Run, run, run!', es: '¡Corre, corre, corre!' },
      { en: 'Swim, swim, swim!', es: '¡Nada, nada, nada!' },
      { en: 'Clap, clap, sit down!', es: '¡Aplaude y siéntate!' }
    ]}
  ]
};
