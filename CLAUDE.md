# Lucía · Aprende Jugando — reglas del proyecto

App infantil (3 años, español, iPad primero), un solo `index.html` que se genera con `node tools/build.mjs` desde `src/css/*.css` y `src/js/*.js`, unidos en orden alfabético dentro de UNA función con "use strict". No hay módulos ES ni dependencias en ejecución. No editar `index.html` a mano. La CSP lleva la huella del script: nada de `<script>` extra ni `onclick=`.
Reglas: controles del niño ≥ 64 px; texto del niño ≥ 18 px; ilustraciones planas propias (`src/js/06-svg-propios.js`), nunca emoji visibles; no romper las claves `lucia_*` de localStorage; respetar `prefers-reduced-motion`; todo debe funcionar sin internet. Usar datos de perfil para el nombre y el género, nunca «Lucía» fijo.
Probar con Playwright emulando iPad con toque. La primera vez la app pide crear el PIN (1234 dos veces, con 800 ms entre ambas) y el jugador; después abre en «¿Quién va a jugar?»: tocar jugador, PIN, ajustes de ese jugador, «Empezar a jugar». Trabajar solo en lo que pide la tarea.

- El plan de trabajo es `PLAN_SONNET.md`. Se hace una tarea por sesión, sin subagentes, leyendo solo los archivos que la tarea nombra.
- Al terminar cada tarea: probar, commit y push a la rama de trabajo. Nunca a `main` sin aprobación: publica la página.
- El repositorio es público: jamás subir claves secretas, respaldos ni datos de niños.
