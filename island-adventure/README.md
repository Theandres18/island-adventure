# Island Adventure

Abre `index.html`. JavaScript puro, sin servidor ni instalación. Rutas relativas para GitHub Pages:
sube la carpeta `island-adventure/` a la raíz del repositorio y activa Pages.

## Controles
| Acción | Teclado | Táctil |
|---|---|---|
| Moverse | WASD o flechas | D-pad o tocar el suelo |
| Confirmar o interactuar | E o Enter | Botón "E" |
| Cerrar, volver | Esc o B | Botones Cerrar, Volver y ⌂ |
| Pareja | E junto a él | ♥ Pareja o tocarlo |
| Saltar | E sin nada cerca | Tocarla a ella |

## Él (rutina)
En casa hace su rutina. Acércate y presiona E: "Acompáñame" o "Dar la mano".
"Despedirse" o "Soltar la mano": beso, "¡Te veo en casa!" y regresa caminando.
Para picnic, baile, saltar o la promesa del árbol tiene que ir contigo.

## Vecinos: Andylito y Parki
Su casa está arriba a la derecha (E para entrar). Parki pide cosechas del huerto y
Andylito pide un pez o comida cocinada. Premios: monedas (por ahora solo se acumulan),
semilla especial (crece el doble de rápido y da doble) y regalo (úsalo con "Dar regalo").
Cada encargo vuelve 90 segundos después. Se guarda en localStorage y avisa al álbum
con el evento `mision:completada`.

## Árbol de la Promesa
Junto al árbol con copa de corazón (al lado de casa), con él cerca, presiona E y elige "Prometo";
también vale un Beso dado allí. Se ve la cinemática, se guarda `promiseSigned` en la partida y
se desbloquea el recuerdo. En la escena, dos luces dibujan el corazón tallado y se juntan; la primera pulsación
(E o toque) salta al final y la segunda la cierra. Luego el árbol del mapa queda florecido.
Después, E en el árbol muestra la promesa. El texto está en
`js/sistemas/promesa.js` (`Promesa.TEXTO`). Desde ese panel se puede revivir la escena.

## Mascotas
Lana, Terry y Budo pasean por la isla. Acércate y presiona E / Enter (o tócalas) para acariciarlas.
Las caricias quedan contadas en la partida (`mascotas.<id>.caricias`) y cada una lanza el
evento `mascota:caricia`.

## Arquitectura
```
index.html
css/style.css
js/
  escena.js  audio.js  main.js      portada, menú y bucle
  juego.js                          núcleo: escenas, movimiento, IA, cámara, HUD
  world/       pets.js (mascotas)
core/        guardado.js  entrada.js  rutas.js (colisiones y A*)
  datos/       mundo.js  rejilla.js  recuerdos.js
  render/      sprites.js  efectos.js
  sistemas/    promesa.js  vecinos.js  novio.js  ambiente.js  interacciones.js  cultivos.js  cueva.js  casa.js  album.js  tesoros.js
  minijuegos/  barra.js  pesca.js  cocina.js  picnic.js  musica.js
assets/                             portada, fuente y sprites (assets/juego/)
```
Cada sistema se conecta con `Juego.registrar({ puntos, suelo, encima, actualizar })`.
Un minijuego es un objeto `Juego.actividad` con `actualizar`, `confirmar`, `dibujar` y `pantalla`.

## Qué archivo completar después
1. `datos/mundo.js` y `datos/rejilla.js`: afinar posiciones y colisiones.
2. `sistemas/novio.js`: más rutinas y frases.
3. `sistemas/casa.js`: vecinos (NPCs) y tus notas.
4. `sistemas/cueva.js`: mejor interior.
5. `minijuegos/`: más recetas, peces y juego de ritmo.
