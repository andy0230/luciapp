# Plan de ejecución — Lucía · Aprende Jugando v3
22 de diciembre de 2026 · Auditado sobre la última versión (JS y CSS idénticos al build publicado) · Para ejecutar con Sonnet

## Cómo usar este plan
1. Abre una sesión por tarea (T0, T1…). Escribe: «Haz la tarea T0 de PLAN_SONNET.md, solo esa». El **Contexto fijo** ya está en `CLAUDE.md`.
2. No saltes de orden entre fases. Dentro de una fase, sí puedes elegir.
3. Una tarea termina cuando se cumple su **Listo cuando**, con la prueba ejecutada y el resultado a la vista. Después: commit y push a la rama.
4. Sin subagentes. Leer solo los archivos que la tarea nombra. Así gasta mucho menos.

### Contexto fijo (copiado en `CLAUDE.md`)
> App infantil (3 años, español, iPad primero), un solo `index.html` que se genera con `node tools/build.mjs` desde `src/css/*.css` y `src/js/*.js`, unidos en orden alfabético dentro de UNA función con "use strict". No hay módulos ES ni dependencias en ejecución. No editar `index.html` a mano. La CSP lleva la huella del script: nada de `<script>` extra ni `onclick=`.
> Reglas: controles del niño ≥ 64 px; texto del niño ≥ 18 px; ilustraciones planas propias (`src/js/06-svg-propios.js`), nunca emoji visibles; no romper las claves `lucia_*` de localStorage; respetar `prefers-reduced-motion`; todo debe funcionar sin internet. Usar datos de perfil para el nombre y el género, nunca «Lucía» fijo.
> Probar con Playwright emulando iPad con toque. Al abrir, la app pide PIN (crear 1234 dos veces, con 800 ms entre ambas), luego «Empezar a jugar» y luego el jugador. Trabajar solo en lo que pide la tarea.

---

## 1. Qué encontró la auditoría
Todo lo marcado **medido** se reprodujo en un iPad emulado o en un Postgres real. **Leído** significa visto en el código, sin reproducir.

### Crítico
| # | Hallazgo | Evidencia | Se arregla en |
|---|---|---|---|
| C1 | El código nuevo no estaba en GitHub: se perdieron 88 commits al cambiar de contenedor. El código se recuperó; las pruebas y documentos, no. | medido | T0 |
| C2 | Al acabarse el tiempo mientras pinta, el dibujo se pierde sin aviso. | medido: 0 dibujos guardados | T1 |
| C3 | Al girar el iPad mientras pinta, la tinta sale a 44 px del dedo y el dibujo se deforma. | medido | T1 |
| C4 | Si apoya la palma, cada movimiento dibuja una raya entre el dedo y la palma. | medido | T1 |

### Alto
| # | Hallazgo | Evidencia | Se arregla en |
|---|---|---|---|
| A1 | En Colorear, el dibujo ocupa el 7 % de la pantalla del iPad vertical (290 px). 9 de las 15 zonas del gato miden menos de 44 px. | medido | T6 |
| A2 | En Pintar, la hoja ocupa el 39 % y no hay deshacer. | medido | T4 |
| A3 | Un dibujo de 1524×906 se guarda en 320×320. Al abrirlo se ve borroso. | medido | T5 |
| A4 | «Trazar»: el punto verde de inicio cae fuera de 24 de las 27 letras (hasta 158 px en la J). Enseña a empezar mal. | medido | T7 |
| A5 | Pintar en iPhone horizontal queda inservible: la hoja mide unos pocos píxeles. En iPad horizontal, «Guardar» queda cortado abajo. | medido | T4 |
| A6 | Salir de Colorear, recargar o quedarse sin tiempo pierde lo coloreado. | medido | T1, T6 |
| A7 | El PIN se quita escribiendo «BORRAR PIN», frase que la misma pantalla muestra. Cualquier niño que lea entra. | leído | T2, T10 |
| A8 | El respaldo exportado incluye la huella del PIN. Con 10.000 combinaciones se descifra en unos 7 minutos. | cálculo medido | T2 |

### Medio
| # | Hallazgo | Se arregla en |
|---|---|---|
| M1 | Textos con «Lucía» o en femenino para cualquier niño: consigna de A vestirse (`64-juegos-nuevos.js:156`), micrófono (`90-padres.js:262`), «Paso a paso, juntas» y «Hagámoslo otra vez juntas» (`71-crear.js`). | T2 |
| M2 | «Dibuja conmigo» tiene una sola lección: siempre la misma cara. | T7 |
| M3 | Trazo con segmentos rectos: los movimientos rápidos se ven quebrados. | T3 |
| M4 | CSS en 24 capas que se pisan: 365 colores, 126 tamaños de letra y 45 radios distintos. Cada cambio visual rompe otro. | T8 |
| M5 | El dibujo de menús hace tareas largas (Descubrir: 380 ms con CPU lenta). | T9 |
| M6 | El bloqueo del pellizco impide ampliar también en la zona de papás. | T2 |
| M7 | 68 `catch` vacíos: los errores no dejan rastro. | T2 |
| M8 | La versión de la app sigue en 2.0.0. | T0 |

### Lo que está bien (no tocar)
Abre sin internet. Cero errores de página en todos los recorridos. 36 reglas automáticas de accesibilidad pasan; queda una menor y 16 contrastes sobre degradado por revisar a ojo. Sin desborde horizontal. Sin llamadas a servidores. La importación valida los datos.

**Sin verificar:** Safari en iPad real (voz, arrastre, instalación). La maqueta y las mediciones son de Chromium.

---

## 2. Decisiones de diseño

### Supabase
- **La cuenta es del adulto, nunca del niño.** Entra con su correo y un **código de 6 dígitos**. No usar enlace mágico: en el iPad el enlace se abre en Safari y no en la app instalada.
- **Opcional.** Sin cuenta, la app funciona igual que hoy.
- **El dispositivo manda.** Se guarda local primero y se sincroniza después. Si Supabase falla o está pausado, el niño no lo nota.
- **Sube lo mínimo:** apodo, personaje y progreso. **No suben** el PIN, la voz, los ajustes del dispositivo ni los dibujos.
- **Consentimiento antes de crear el primer perfil en la nube**, exigido por la propia base de datos. La Ley 1581 restringe el tratamiento de datos de menores y pide la autorización de su representante. Antes de abrirla a otras familias, que un abogado revise el texto.
- El esquema ya está escrito y probado: `supabase/migrations/0001_familias.sql`. Pasan 19 de 19 pruebas de acceso entre dos familias (`supabase/pruebas/rls.mjs`).

### Interfaz
1. **Un niño de 3 años no lee.** Cada pantalla se entiende solo con imagen y voz.
2. **Una cosa protagonista por pantalla.** Hoy todas las tarjetas pesan lo mismo.
3. **Menos marco, más contenido.** Hoy barra, banner y pestañas se comen unos 270 px antes de empezar.
4. **Los controles de adulto salen de la vista del niño:** candado e idioma pasan al menú.
5. **Barras vacías fuera.** Se muestra lo ganado, no lo que falta.
6. **Botones con borde inferior sólido** que se hunden al tocar, a juego con las ilustraciones planas. Reemplaza el relieve con sombras difusas.

---

## 3. Tareas

## Fase 0 — Asegurar (obligatoria)

### T0. Terminar de asegurar la base
**Ya hecho:** el código recuperado, este plan, `CLAUDE.md`, `LICENSE`, `PRIVACIDAD.md` y la base de Supabase están en la rama de trabajo.
**Falta:**
1. `package.json` → versión `3.0.0`. En el build, estampar en `sw.js` la versión más 8 caracteres de la huella de `index.html`.
2. Crear `tests/base.mjs` (servidor, iPad táctil, pasar PIN, abrir sección) y `tests/humo.mjs`: abre cada sección y cada uno de los 17 juegos, sin errores de página. Debe durar menos de 2 minutos.
3. No tocar `main`.

**Listo cuando:** `tests/humo.mjs` pasa y la rama está en GitHub.

## Fase 1 — Corregir

### T1. Que ningún dibujo se pierda ni se deforme
**Archivos:** `71-crear.js`, `72-colorear.js`, `50-progreso.js` (`pantallaDescanso`).
1. **Giro (C3):** con `ResizeObserver` sobre `.lienzo-wrap`, redimensionar el canvas conservando el dibujo, sin deformarlo, en Pintar, Conmigo y Trazar.
2. **Palma (C4):** seguir solo el `pointerId` que empezó. Ignorar los demás dedos. Si llega un `pointerType === 'pen'`, ignorar los `touch` mientras dure.
3. **Borrador (C2, A6):** guardar un borrador por perfil y modo en IndexedDB al soltar cada trazo (con 1 s de espera), al ocultarse la página y antes del descanso. Al volver, restaurarlo solo. En Colorear, guardar qué región lleva qué pintura y los stickers.
4. Al acabarse el tiempo con un dibujo a medias: decir «Guardé tu dibujo, mañana seguimos».

**Listo cuando:** `tests/pintar.mjs` comprueba: tras girar, la tinta queda a ≤ 3 px del dedo; con palma apoyada, el punto medio sigue blanco; tras recargar y tras el descanso, el dibujo reaparece.

### T2. Seguridad y textos
**Archivos:** `90-padres.js`, `01-seguridad.js`, `30-ui.js`, `64-juegos-nuevos.js`, `71-crear.js`.
1. **A8:** el respaldo no incluye `lucia_ajustes.pin` ni `lucia_seg`.
2. **A7:** sin cuenta, restablecer el PIN pide resolver una multiplicación de dos cifras por una (nueva cada vez) y esperar 60 s. Con cuenta, lo hará T10.
3. **M1:** nombre del perfil y texto sin género fijo. Buscar `Lucía` y `juntas` en todos los textos visibles y hablados.
4. **M6:** bloquear el pellizco solo fuera de `body.modo-papas`.
5. **M7:** función `registrarError(donde, e)` con los últimos 30 en memoria, visible en Papás → Datos → «Ver diagnóstico». Sin enviar nada.

**Listo cuando:** una prueba exporta el respaldo y confirma que no hay `pin`; con un perfil llamado Mateo no aparece «Lucía» en ningún texto dicho o visible (salvo el nombre de la app y su dibujo para colorear).

## Fase 2 — Pintar, de nuevo

### T3. Motor de dibujo
**Archivo nuevo:** `src/js/69-motor-dibujo.js`, sin interfaz. Lo usarán Pintar, Conmigo y Trazar.
- API: `crearMotor(canvas, {fondo})` → `pincel(id)`, `color(hex)`, `tamano(px)`, `deshacer()`, `rehacer()`, `limpiar()`, `aPNG(lado)`, `estado()`, `cargar(estado)`, `alCambiar(fn)`, `destruir()`.
- Trazo suave con curvas cuadráticas entre puntos medios y `getCoalescedEvents()` si existe (M3).
- Se guarda cada trazo como datos (pincel, color, tamaño, puntos) en coordenadas 0–1. Deshacer es redibujar; cada 20 trazos se guarda una imagen para que sea rápido.
- Pinceles: `pincel`, `crayon` (textura de grano), `marcador` (semitransparente, sin acumular dentro del mismo trazo), `aerosol`, `arcoiris` (cambia el tono al avanzar), `sello` (ilustración de `SVG_PROPIOS`), `borrador`.
- Máximo 400 trazos. Al pasar, los más viejos se funden en una imagen.

**Listo cuando:** `tests/motor.mjs`: 30 trazos, deshacer 30 y la hoja queda blanca; `cargar(estado())` da la misma imagen; con CPU x4, dibujar con cada pincel no baja de 30 cuadros por segundo.

### T4. Pantalla de Pintar
**Archivos:** `71-crear.js` (`verDibujar`), CSS nuevo `src/css/75-pintar.css`. **Referencia visual:** `docs/plan/pintar-antes-propuesta.png`.
- **Vertical:** hoja ≥ 62 % de la pantalla. Arriba, solo volver, deshacer, stickers y «Listo» (verde). Abajo, cajón con las herramientas dibujadas como objetos: la elegida sube y su punta toma el color. Tres tamaños y 10 colores; el último abre el arcoíris (`abrirEspectro`).
- **Horizontal:** cajón a la derecha con todo visible, sin desplazar.
- **Alto menor de 500 px:** herramientas en una columna y hoja al resto (A5).
- Quitar banner y pestañas de esta pantalla. Pintar, Colorear, Conmigo, Trazar y Exposición se eligen en el menú Crear.
- Limpiar: mantener pulsado el borrador 1 s, y se puede deshacer.
- El cronómetro se reduce a una línea de 6 px arriba.
- Fondos opcionales al empezar: hoja blanca, cielo, mar, noche, cuadrícula.
- «Listo»: el dibujo se cuelga en la pared con marco y sonido. Un solo gesto, sin preguntas.

**Listo cuando:** la prueba mide hoja ≥ 62 % en 810×1080 y ≥ 55 % en 1080×810; en 844×390 la hoja mide ≥ 250 px de alto; ningún botón queda cortado.

### T5. Exposición
**Archivos:** `50-progreso.js` (`agregarAGaleria`, `cargarGaleria`), `71-crear.js` (`verGaleria`).
- Guardar en IndexedDB en 1280 px del lado mayor, con su proporción real, más una miniatura de 320 px (A3). Migrar los dibujos existentes sin borrarlos hasta confirmar la copia.
- Ver a pantalla completa y pasar con el dedo.
- «Seguir pintando» un dibujo guardado.
- Papás: guardar en Fotos o compartir con `navigator.share({files})`, y descargar si no existe.
- Límite: 100 dibujos. El respaldo pregunta si incluirlos.

**Listo cuando:** un dibujo se guarda y se reabre con ≥ 1200 px de lado; los de la versión anterior siguen ahí.

### T6. Colorear
**Archivos:** `72-colorear.js`, `70-figuras.js`, `75-pintar.css`.
- Misma estructura de T4: dibujo ≥ 55 % de la pantalla en vertical (A1).
- Zonas pequeñas: si el toque no cae en una región, usar la más cercana a menos de 24 px. Las zonas de menos de 44 px no son necesarias para «terminar».
- Dos modos: **Tocar** (rellena, como hoy) y **Pintar con el dedo** (motor de T3 recortado a la región donde empezó).
- La galería muestra cada dibujo con sus colores, terminado o a medias.
- Agrupar los dibujos en Animales, Transporte, Naturaleza y Fantasía.

**Listo cuando:** el lienzo mide ≥ 650 px en 810×1080; un toque a 15 px del ojo del gato lo pinta; salir y volver conserva los colores.

### T7. Trazar y Dibuja conmigo
**Archivos:** `71-crear.js`, nuevo `src/js/68-trazos-datos.js`.
- **Trazar (A4):** definir cada letra y número como trazos ordenados (listas de puntos 0–1), en vez de una fuente. El punto de inicio es el primer punto del trazo; una flecha animada muestra la dirección; al completar un trazo aparece el siguiente. Tolerancia amplia, sin castigo. Empezar por líneas, curvas y zigzag antes de letras.
- **Conmigo (M2):** 12 lecciones (cara, sol, casa, flor, pez, gato, carro, árbol, mariposa, helado, cohete, barco). Cada paso muestra el trazo punteado sobre la hoja, y Cami lo dibuja primero.

**Listo cuando:** en las 27 letras y los 10 números, el inicio está a 0 px del trazo; las 12 lecciones se completan de principio a fin.

## Fase 3 — Interfaz

### T8. Ordenar los estilos (antes de rediseñar)
**Archivos:** `src/css/*`.
- Crear `00-tokens.css`: máximo 40 colores, 7 tamaños de letra, 5 radios, 3 sombras, 8 espacios y 4 duraciones.
- Fusionar las 24 hojas en 8: tokens, base, componentes, mundos, juegos, crear, papás, noche. Una sola definición por componente (`.act`, `.tab`, `.prompt`, `.btng`…).
- Hacerlo de a un componente, comparando capturas antes y después.

**Listo cuando:** diferencia de imagen < 1 % en 20 pantallas, `!important` < 10 y CSS < 130 KB (hoy 243 KB).

### T9. Rediseño de pantallas del niño
**Archivos:** `45-inicio.js`, `34-menu.js`, `55-…`, `80-ingles.js`, CSS de T8. Una sesión por grupo, con captura para aprobar antes de seguir.
- **a) Inicio:** una escena con cuatro lugares ilustrados (bosque Descubrir, parque Jugar, taller Crear, casa del búho English) en vez de cuatro tarjetas. Protagonista: el guía señala «Sigue aquí» con lo último que jugó. Mi colección es un cofre en la escena.
- **b) Barra:** solo volver, menú y sonido. Candado, idioma y cambiar jugador pasan al menú.
- **c) Descubrir y Jugar:** encabezado de una línea; tarjetas con la ilustración al doble de tamaño; sin barras vacías; máximo 6 opciones a la vista y luego páginas grandes con flecha.
- **d) English:** búho protagonista. Un camino de temas en orden, en vez de 9 secciones con títulos que el niño no lee.
- **e) Colección:** siluetas de lo que falta, y al tocarlas una pista hablada.
- **f) Movimiento:** entrada en 250 ms, botón que se hunde en 80 ms, celebración corta. Todo se apaga con movimiento reducido.
- **g) Rendimiento (M5):** crear tarjetas por partes; ninguna tarea > 150 ms con CPU x4.

**Listo cuando:** desde Inicio se llega a cualquier juego en ≤ 3 toques; `tests/humo.mjs` pasa; las capturas a 810×1080, 1080×810 y 390×844 están aprobadas.

## Fase 4 — Supabase

### Antes de T10: lo que haces tú (unos pasos en la web)
1. Crear el proyecto en Supabase.
2. **Authentication → Email:** plantilla con el código `{{ .Token }}` y vencimiento de 10 minutos.
3. Configurar un correo SMTP propio antes de invitar a otras familias. El de prueba de Supabase tiene límites muy bajos.
4. Pasarle a Sonnet la **URL** y la clave **publishable**. **Nunca** la `secret` ni la `service_role`.
5. Permitir `supabase.com` y `TU-PROYECTO.supabase.co` en la red del entorno, o conectar el conector Supabase de claude.ai.

### T10. Cuenta del adulto y base de datos
**Archivos:** `supabase/`, nuevo `src/js/96-nube.js`, `90-padres.js`, `src/index.html`, `tools/build.mjs`.
1. Leer primero el changelog de Supabase (cambios incompatibles). Aplicar `0001_familias.sql` tal cual y correr los *advisors*.
2. Incrustar `supabase-js` en el build (versión exacta publicada hace ≥ 2 semanas, con lockfile). Pesa 223 KB, 57 KB comprimida. Agregar a `connect-src` solo la URL del proyecto.
3. Papás → pestaña **Cuenta**: correo → código → aceptar autorización → sesión iniciada. Botones: sincronizar ahora, cerrar sesión, borrar mis datos de la nube y borrar mi cuenta (función en el servidor).
4. Con cuenta, restablecer el PIN pide un código al correo (A7).
5. Actualizar `PRIVACIDAD.md` y la tarjeta Privacidad: hoy dicen «sin servidores», y dejaría de ser cierto.

**Listo cuando:** `rls.mjs` pasa; la misma prueba contra el proyecto real, con dos cuentas de prueba, también; sin configurar Supabase la app funciona igual y no hace ninguna petición.

### T11. Sincronizar perfiles y progreso
**Archivos:** `96-nube.js`, `01-seguridad.js` (reutilizar `segFus*`), `40-perfiles.js`.
- Cola local de cambios. Se envía al terminar una actividad, al volver la conexión y cada 60 s si hay algo pendiente.
- Subir con `revision`: si otro dispositivo ganó (0 filas), bajar, unir con `segFus*` y reintentar. Máximo 3 veces.
- Primer inicio en un iPad nuevo: «Encontré 2 jugadores, ¿los traigo?».
- Si local y nube tienen perfiles distintos en la misma ranura, preguntar al adulto. Nunca borrar en silencio.
- Todo lo que baja pasa por `segLimpiarClave` antes de guardarse.
- Estado visible solo para papás: «Sincronizado hace 2 min» o «Sin conexión, se guardará después».

**Listo cuando:** con dos navegadores: uno juega sin conexión, el otro también, ambos se conectan y no se pierde ningún nivel ni sticker; con el servidor caído el niño no ve nada distinto.

## Fase 5 — Cierre
### T12. Prueba final y publicación
- Correr todas las pruebas. Actualizar `README`, `CAMBIOS`, `SECURITY_AUDIT`.
- Lista para el iPad real: voz, dibujar con dedo y palma, girar, instalar, modo avión, iniciar sesión desde la app instalada.
- Solo con tu aprobación: pasar la rama a `main`, que es lo que publica.

---

## 4. Orden recomendado
**T0 → T1 → T2 → T3 → T4 → T5 → T6** y publicar esa mejora. Después **T10 → T11**. Al final **T7, T8, T9** y **T12**.
Si solo alcanza para poco: **T0 y T1**. Son las que evitan perder trabajo, el tuyo y el del niño.

## 5. Riesgos
| Riesgo | Qué hacer |
|---|---|
| El plan gratis de Supabase pausa el proyecto tras una semana sin uso | La app sigue funcionando local. Con familias reales, usar el plan de pago |
| Datos de niños en la nube | Mínimo de datos, apodo en vez de nombre, consentimiento, borrado completo y revisión legal |
| El repo es público | No subir claves secretas ni respaldos. El correo de contacto quedará visible |
| T8 y T9 cambian mucho a la vez | Capturas comparadas y una pantalla por sesión |

**Fuentes de Supabase y ley:** [tablas nuevas no expuestas por defecto](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically) · [precios](https://supabase.com/pricing) · [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981) · [Decreto 1377 de 2013](https://www.cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1377_2013.pdf). Lo del correo de prueba de Supabase viene de conocimiento general: confirmarlo en el panel.
