# ¡Confirmen jueguitos!

Juegos de fiesta con ruleta para TV y celular: Basta clásico, Basta ruleta, Trivia ruleta, Rosco de letras, Lluvia de palabras, 100 personas dicen, ¿Cuánto me conoces?, Dibuja y adivina, El impostor, El impostor dibujado, Mentiroso, Foto misteriosa, El último en pie, Completa la frase y ¡Casi, casi! La pantalla grande tiene música de fondo con varios ritmos que van cambiando, generada en el navegador (`public/music.js`), y puede leer las preguntas en voz alta con la voz del navegador (`public/voice.js`). Las fotos que suben los jugadores viven solo en la memoria de la sala y nunca se guardan en disco. Cada partida elige nivel: fácil, medio, difícil o mixto.

    npm install
    ADMIN_PIN=elige-un-pin npm start     # http://localhost:3000
    npm test

- **Jugar:** crea la sala en la TV o laptop y entra con el QR o el código de 4 letras.
- **Administrar:** `/#admin`, con el PIN. Si no defines `ADMIN_PIN`, se genera uno al iniciar y sale en la consola.
- **Datos:** el contenido se guarda en `DATA_DIR/content.json` (por defecto `./data`). En un hosting hace falta un disco persistente, o los cambios se pierden al reiniciar.
- Las salas viven en memoria: si el servidor se reinicia, las partidas en curso se pierden. Usa una sola instancia.

`public/engine.js` contiene las reglas y corre igual en el servidor y en el navegador. Con `window.DEMO = true` la página funciona sin servidor, con jugadores simulados.

## Modo familia

Los mensajes rápidos de un grupo van en `FAMILY_1_SAYS`, separados con `|`. Para sumar cosas sin reescribir lo anterior, `FAMILY_1_MORE` es un JSON corto con listas de textos separados por `|`: `traps` y `quotes` (pregunta y 4 opciones, la correcta primero), `about`, `nums` (texto, cifra, unidad), `lies` (texto, verdad, mentiras), `phrases`, `things` (se pueden dibujar), `ideas` y `says`.

Las preguntas privadas de un grupo no van en este repositorio. Se guardan en variables de entorno `FAMILY_1`, `FAMILY_2`…, cada una con un JSON: `{"name", "key", "traps", "questions", "phrases", "about", "secrets", "draws", "nums", "lies"}`. En la sala, el anfitrión las activa con la palabra clave (`key`); varios grupos pueden usar la misma, y `FAMILY_KEY` pone una sola clave para todos.
