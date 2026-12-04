# Costa Muerta

Juego web de supervivencia con zombis en una isla: explorar, conquistar regiones, levantar un refugio y moverse a pie o en camioneta.
Hecho con Three.js; se compila en un único archivo HTML. Pensado para iPhone en horizontal con mando de PS5; también admite táctil y teclado.

## Compilar

```bash
npm ci
npm run build   # genera dist/costa-muerta.html
```

`dist/costa-muerta.html` es la versión jugable: se abre directamente en el navegador.

## Estructura

| Ruta | Contenido |
|---|---|
| `src/main.js` | Arranque, bucle principal, cámara y conexión de sistemas |
| `src/game.js`, `story.js`, `progress.js` | Partida, historia y progresión |
| `src/geo.js`, `ground.js`, `paving.js`, `natground.js` | Isla y suelo |
| `src/props.js`, `town.js`, `nature.js`, `volcano.js`, `refuge.js` | Mundo y construcciones |
| `src/soldier.js`, `zombie.js`, `foes.js`, `humans.js` | Personajes |
| `src/ui.js`, `mapview.js`, `refview.js` | Interfaz y menús |
| `src/audio.js`, `sounds.js`, `loops.js`, `kksnd.js`, `gulls.js` | Sonido |
| `src/cloud.js`, `telem.js`, `bench.js`, `toque.js` | Guardado en la nube y medición de rendimiento |

El guardado en la nube y la medición automática solo funcionan en la versión publicada en Claude; fuera de ella la partida se guarda en el navegador.

## Reglas del proyecto

- Nada por debajo del nivel visual actual: las mejoras de rendimiento no pueden costar calidad.
- No se añaden sonidos que no hayan sido aportados o aprobados.
- El nivel del personaje no afecta al combate.
