# Encargo: pantalla de inicio para la radio del Lexus

## Qué es
Una pantalla de inicio propia para la radio Android del coche (10,25", 1920 × 720, apaisada). Cuatro pantallas: Inicio, Aplicaciones, Música y Ajustes. Siempre oscura.

Usuario: yo, conduciendo. Todo se tiene que entender de un vistazo y tocar sin apuntar.

## Fases
1. **Simulador** para el iPhone. Es lo único que se hace ahora.
2. **Comprobación de la radio** por ADB, solo lectura.
3. **App para la radio**, con lo que la fase 2 haya demostrado posible.

---

## Fase 1 · Simulador

Una web que imita la radio entera y se maneja con el dedo desde mi **iPhone 14 Pro (Safari)**. También debe abrirse en el Mac.

### Técnica
- HTML, CSS y JavaScript sin framework ni dependencias en la página. Letra Jost incluida en el proyecto, sin pedir nada a otras webs.
- La interfaz se dibuja en un lienzo fijo de 1920 × 720 y se escala entera, sin recolocar nada.
- **Separa la interfaz de los datos.** Todo lo que la interfaz lee o hace pasa por un único módulo (`radio.js`): hora, volumen, brillo, música, conexión, lista de apps, abrir app. En el simulador ese módulo es falso. En la fase 3 se sustituye por el de verdad sin tocar las pantallas.
- Se publica con GitHub Pages para abrirla en el iPhone, así que el repositorio será público: ni datos de la radio ni contraseñas. Antes de crear el repositorio y de publicarlo, pídeme el visto bueno.
- Se puede añadir a la pantalla de inicio del iPhone, a pantalla completa y sin conexión. Una versión nueva tiene que llegar sola al volver a abrirla con conexión.

### En el iPhone
- En horizontal, la radio ocupa todo el ancho, sin quedar bajo la isla dinámica ni bajo la barra inferior.
- En vertical, un aviso corto para girar el móvil.
- Sin zoom al tocar dos veces, sin rebote y sin selección de texto.
- Dos vistas:
  - **Completa:** se ve la pantalla entera, reducida.
  - **Tamaño real:** la radio mide unos 244 mm de ancho. En el iPhone 14 Pro (460 ppp a 3x, 153,3 puntos por pulgada) son unos 1.471 puntos, escala 0,766. Se desplaza a los lados con el dedo. Sirve para saber si los botones se tocan bien en el coche. El arrastre de los arcos y de la canción tiene prioridad sobre el desplazamiento.

### Qué funciona
| Pantalla | Comportamiento |
| --- | --- |
| Inicio | Hora y fecha reales del móvil, en español. Volumen − y +, también manteniendo pulsado. «Abrir» lleva a CarPlay. Los seis accesos funcionan. |
| Aplicaciones | Las pestañas filtran de verdad. Tocar una app la marca con el halo y la abre. |
| Música | Anterior, pausa/reproducir y siguiente. La canción avanza y se puede arrastrar. El botón cambia entre «Pausa» y «Reproducir». |
| Ajustes | Los arcos de brillo, volumen y micrófono se arrastran con el dedo siguiendo la curva y responden al momento. Wi-Fi y Bluetooth se encienden y apagan, con su estado escrito. Ecualizador, Android y Fábrica abren una pantalla de ejemplo. |

- El volumen es uno solo: si cambia en una pantalla, cambia en todas. Va de 0 a 50.
- Micrófono: de 0 a 20 (rango supuesto; se confirma en la fase 2).
- Brillo: de 10 a 100 %, y oscurece de verdad la radio simulada.
- La zona de toque es mayor que el dibujo: mínimo 88 × 88 en el lienzo.
- Las apps y CarPlay se representan con pantallas de ejemplo sencillas y propias, con su nombre y un botón para volver. No copies la interfaz de Apple.
- «Lexus» abre la pantalla original del coche (ver más abajo).
- Movimiento corto (0,15–0,3 s) y ninguno si el iPhone tiene activado «Reducir movimiento».
- El sonido es simulado: no reproduce nada.

### Pantalla original del Lexus
Se hace **al final de la fase 1**, cuando las cuatro pantallas nuevas ya funcionen y yo las haya visto.

- Menús, navegación y aspecto: `diseno/LEXUS_ORIGINAL.md`. Dibujo propio a partir de esa descripción, sin logotipos.
- Se maneja con un mando Remote Touch en pantalla, fuera de la radio: cuatro direcciones, pulsar, MENU y volver. En el Mac, también con las flechas, Intro y Escape.
- La señal original es de 800x480: se muestra dentro de los 1920 × 720 sin deformarla. Cómo la encaja la radio de verdad está sin comprobar.
- Para volver a la interfaz nueva hay un botón del simulador, fuera de la radio, porque no se sabe cómo se vuelve en la real.
- Lo no verificado va en un solo archivo de configuración, fácil de cambiar, y se ve como «Por completar». No inventes esos menús.
- Los ajustes de sonido del Lexus son independientes del volumen de la radio. Valores iniciales: agudos -2, medio +1, graves +1.
- Autonomía, combustible y velocidad son datos de ejemplo, solo en esta pantalla. No los lleves a la interfaz nueva.

### Mandos del simulador
Un panel aparte, fuera de la radio y con aspecto distinto, que se abre con un botón pequeño y no tapa nada cerrado:
- iPhone conectado / conectando / desconectado
- Música sonando / en pausa / sin música
- Canción normal / con título y artista muy largos
- Pantalla original del Lexus / interfaz nueva
- Marcha atrás puesta / quitada: aparece una cámara de ejemplo por encima de todo y, al quitarla, vuelve a la pantalla anterior
- Datos que no se pueden leer (volumen, micrófono, música): deben verse como «—»
- Vista completa / tamaño real
- Reiniciar

### Casos límite
- Con el iPhone desconectado, Inicio lo dice y «Abrir» pasa a «Conectar».
- Sin música: ni título inventado ni barra avanzando.
- Título largo: una línea y puntos suspensivos, sin mover lo demás.
- Volumen a 0 y a 50, y toques muy rápidos.
- Cambio de día a medianoche.
- Girar el móvil con una app abierta no pierde dónde estaba.

### Queda fuera de esta fase
Tocar la radio, ADB, root, crear el APK, sonido real, modo claro y cualquier pantalla o función que no esté aquí.

### Cómo se comprueba
1. Captura de las cuatro pantallas a 1920 × 720, al lado de los PNG de `diseno/`: mismos colores, letra, medidas y posiciones.
2. Pruebas automáticas de cada fila de la tabla, de cada mando y de cada caso límite, guardadas en el repositorio.
3. Capturas en horizontal con el tamaño del iPhone 14 Pro (852 × 393, con sus márgenes seguros), en las dos vistas.
4. Sin errores en la consola y sin peticiones a otras webs.
5. Funciona sin conexión después de abrirla una vez.
6. Recorrido completo del árbol de `LEXUS_ORIGINAL.md` solo con el mando, ida y vuelta, sin quedarse atascado.
7. Lo pruebo yo en mi iPhone. Hasta entonces es «probado en simulador», no «terminado».

---

## Fase 2 · Comprobación de la radio (después, y solo si lo pido)
Se hace con mi MacBook dentro del coche, así que la sesión tiene que correr en el Mac. **Solo lectura:** no cambia nada. Los datos conocidos están en `privado/RADIO.md`.

Averigua y apunta en `privado/`:
- Versión real de Android, tipo de compilación, RAM, almacenamiento, resolución y densidad.
- Versión de WebView y si se puede actualizar.
- Si deja activar ADB, por cable o por wifi, y si `adb root` responde. No hagas root.
- Qué app es la pantalla de inicio actual y cómo se vuelve a ella.
- Cómo se abre CarPlay (ZLINK5) y la señal original del Lexus, y cómo se vuelve de ella.
- Si el Remote Touch y los botones MENU y volver llegan a Android o solo mandan en la pantalla original.
- Si una app normal puede leer y cambiar volumen, brillo, micrófono y música, y saber si el iPhone está conectado.
- Qué hace la marcha atrás con una app a pantalla completa.

Antes de terminar, guarda una copia de lo que se pueda sin root (lista de apps con su estado, APK y ajustes legibles) y desactiva ADB.

Resultado: una tabla «se puede / no se puede / sin comprobar» de cada función del simulador.

## Fase 3 · App para la radio (después)
Propuesta de partida: una app Android pequeña en Kotlin que muestre las mismas pantallas del simulador dentro de un WebView, con los archivos incluidos y sin conexión. Así lo que pruebo en el móvil es lo que se instala. Se confirma con la versión de WebView y las medidas de la fase 2; si no da la talla, me propones la alternativa antes de cambiar.

- Lo que no se pueda controlar se quita o abre el menú original de la radio. Nada de botones que no hacen nada.
- Se instala primero como app normal. Solo pasa a ser la pantalla de inicio cuando haya probado cámara, sonido, volante y CarPlay, y siempre con la original disponible para volver.
- Objetivos que hay que medir en la radio: abrir en menos de 1 segundo y responder al toque al instante.
