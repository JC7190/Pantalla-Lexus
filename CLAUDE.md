# Pantalla del Lexus

Pantalla de inicio a medida para la radio Android de mi coche (Lexus CT200h). Primero se hace un **simulador web** que uso desde el iPhone; después, la app para la radio. El detalle y las comprobaciones están en `ENCARGO.md`.

## Reglas
- Háblame en español de España, claro y corto. Haz solo lo que pide el encargo.
- El diseño está cerrado. Manda `diseno/`: los PNG son lo que hay que conseguir y los HTML llevan medidas y colores exactos. No cambies colores, letra ni distribución sin preguntarme.
- Una fase cada vez. No empieces la siguiente sin mi visto bueno.
- `privado/` no se sube nunca: tiene los datos de la radio.
- Un dato que no se puede leer se muestra como «—», nunca inventado.
- Si algo bloquea el plan, para y dame opciones; no lo cambies por tu cuenta.

## Lo que no se toca en la radio
- Firmware, MCU, recovery ni las flechas azules de «Acerca de»: puede quedar inutilizada.
- «Tipo de automóvil» (800x480) y el resto del menú de fábrica.
- La pantalla de inicio original no se desinstala ni se desactiva.

## Cómo está hecho
- `radio.js` es el único sitio por el que la interfaz lee o hace algo. Ahora es falso; en la fase 3 se cambia por el de verdad sin tocar `pantallas.js`.
- `pantallas.js` y `pantallas.css`: las cuatro pantallas. `simulador.js` y `simulador.css`: lo de fuera de la radio (encaje, apps de ejemplo, cámara, brillo y panel).
- El arco de brillo va de 0 a 100 con tope mínimo en 10, porque así está dibujado.
- En tamaño real la radio es más alta que el iPhone: se desplaza también arriba y abajo.
- La pantalla original del Lexus está sin hacer: va cuando yo haya visto las cuatro nuevas.

## Cómo se prueba
`node pruebas/pruebas.js` tiene que pasar antes de publicar. Con un texto detrás, solo las que lo lleven en el nombre.
`node pruebas/capturas.js carpeta` saca las capturas y la diferencia con los PNG de `diseno/`.

## Cómo se publica
GitHub Pages desde `main`, carpeta raíz: lo que se sube ahí llega al iPhone. Antes del commit, `node pruebas/version.js`, que cambia la versión de `sw.js`; sin eso el móvil se queda con la copia antigua. Si la app usa un archivo nuevo, añádelo a la lista `APP` de `sw.js`.
