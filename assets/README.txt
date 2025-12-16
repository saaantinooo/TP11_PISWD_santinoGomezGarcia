📂 CARPETA DE MÚSICA
====================

Colocá tu archivo de música .mp3 en esta carpeta.

Luego, abrí el archivo sketch.js y modificá la línea en la función preload():

    song = loadSound('assets/tu_musica.mp3');

Reemplazá "tu_musica.mp3" por el nombre exacto de tu archivo.

Ejemplos:
---------
Si tu archivo se llama "cancion.mp3":
    song = loadSound('assets/cancion.mp3');

Si tu archivo se llama "mi_tema_favorito.mp3":
    song = loadSound('assets/mi_tema_favorito.mp3');

⚠️ IMPORTANTE:
- El archivo debe estar en formato .mp3
- El nombre no debe tener espacios (usá guiones bajos _ en su lugar)
- Evitá caracteres especiales como ñ, tildes, etc.

🎵 ¡Listo! Ahora podés abrir index.html en tu navegador y disfrutar tu caja de música.
