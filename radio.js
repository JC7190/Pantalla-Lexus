/* Único punto por el que la interfaz lee o hace algo en la radio.
   Este es el módulo FALSO del simulador. En la fase 3 se sustituye por el de verdad, con las mismas funciones
   y sin `simulador`, que solo lo usa simulador.js.
   Un dato que no se puede leer vale null; la interfaz lo muestra como «—». */
'use strict';
window.radio = (() => {
  const APPS = [
    { id: 'carplay', nombre: 'CarPlay', grupo: 'conexion' },
    { id: 'musica', nombre: 'Música', grupo: 'multimedia' },
    { id: 'video', nombre: 'Vídeo', grupo: 'multimedia' },
    { id: 'galeria', nombre: 'Galería', grupo: 'multimedia' },
    { id: 'navegador', nombre: 'Navegador', grupo: 'conexion' },
    { id: 'playstore', nombre: 'Play Store', grupo: 'sistema' },
    { id: 'lexus', nombre: 'Lexus', grupo: 'sistema' },
    { id: 'bluetooth', nombre: 'Bluetooth', grupo: 'conexion' },
    { id: 'wifi', nombre: 'Wi-Fi', grupo: 'conexion' },
    { id: 'ecualizador', nombre: 'Ecualizador', grupo: 'multimedia' },
    { id: 'archivos', nombre: 'Archivos', grupo: 'sistema' },
    { id: 'ajustes', nombre: 'Ajustes', grupo: 'sistema' },
  ];
  const LIMITES = { volumen: [0, 50], microfono: [0, 20], brillo: [10, 100] };  // micrófono: rango supuesto
  const CANCIONES = [
    { titulo: 'Título de la canción', artista: 'Artista', duracion: 218.9 },
    { titulo: 'Segunda canción', artista: 'Otro artista', duracion: 185 },
    { titulo: 'Tercera canción', artista: 'Artista', duracion: 252 },
  ];
  const LARGA = {
    titulo: 'Título larguísimo de una canción en directo que no cabe de ninguna manera en una sola línea de la pantalla',
    artista: 'Artista con un nombre larguísimo, su orquesta sinfónica y una lista interminable de invitados especiales de la gira',
  };
  const inicial = () => ({
    volumen: 35, microfono: 12, brillo: 70, wifi: true, bluetooth: true,
    iphone: 'conectado',      // conectado | conectando | desconectado
    musica: 'sonando',        // sonando | pausa | sin
    cancion: 0, larga: false, app: null, marchaAtras: false,
    ilegible: { volumen: false, microfono: false, musica: false },
  });

  let e = inicial(), base = 92, desde = Date.now(), conexion = 0;
  const oyentes = new Set();
  const avisar = () => oyentes.forEach(f => f());
  const cambiar = c => { Object.assign(e, c); avisar(); };

  // La posición sale del reloj, no de un contador: sigue bien al volver del segundo plano
  function posicion() {
    if (e.musica !== 'sonando') return base;
    let p = base + (Date.now() - desde) / 1000;
    if (p < 0) p = 0;
    while (p >= CANCIONES[e.cancion].duracion) {
      p -= CANCIONES[e.cancion].duracion;
      e.cancion = (e.cancion + 1) % CANCIONES.length;
    }
    fijar(p);
    return p;
  }
  function fijar(p) { base = p; desde = Date.now(); }
  function saltar(n) {
    if (e.musica === 'sin') return;
    e.cancion = (e.cancion + n + CANCIONES.length) % CANCIONES.length;
    fijar(0); avisar();
  }
  function ponerMusica(musica) {
    const p = posicion();
    e.musica = musica; fijar(p); avisar();
  }
  function poner(que, n) {
    if (e.ilegible[que] || !Number.isFinite(n)) return;
    const [min, max] = LIMITES[que];
    n = Math.min(max, Math.max(min, Math.round(n)));
    if (n !== e[que]) cambiar({ [que]: n });
  }
  function ponerIphone(estado) { clearTimeout(conexion); cambiar({ iphone: estado }); }

  return {
    apps: APPS,
    limites: LIMITES,
    ahora: () => new Date(),
    alCambiar(f) { oyentes.add(f); },

    leer() {
      const p = posicion(), c = { ...CANCIONES[e.cancion], ...(e.larga ? LARGA : {}) };
      return {
        volumen: e.ilegible.volumen ? null : e.volumen,
        microfono: e.ilegible.microfono ? null : e.microfono,
        brillo: e.brillo, wifi: e.wifi, bluetooth: e.bluetooth,
        iphone: { nombre: 'iPhone 14 Pro', estado: e.iphone },
        musica: e.ilegible.musica ? null : e.musica === 'sin' ? { estado: 'sin' } : { estado: e.musica, ...c, posicion: p },
      };
    },

    ponerVolumen: n => poner('volumen', n),
    ponerMicrofono: n => poner('microfono', n),
    ponerBrillo: n => poner('brillo', n),
    ponerWifi: si => cambiar({ wifi: !!si }),
    ponerBluetooth: si => cambiar({ bluetooth: !!si }),

    alternarMusica() { if (e.musica !== 'sin') ponerMusica(e.musica === 'sonando' ? 'pausa' : 'sonando'); },
    anterior: () => saltar(-1),
    siguiente: () => saltar(1),
    buscar(s) {
      if (e.musica === 'sin' || !Number.isFinite(s)) return;
      fijar(Math.min(CANCIONES[e.cancion].duracion - 0.5, Math.max(0, s))); avisar();
    },

    conectarIphone() {
      if (e.iphone !== 'desconectado') return;
      ponerIphone('conectando');
      conexion = setTimeout(() => ponerIphone('conectado'), 1500);
    },
    abrirApp: id => cambiar({ app: id }),

    // Solo para simulador.js: lo que en la radio de verdad pasa por fuera de la interfaz
    simulador: {
      leer: () => ({ ...e, ilegible: { ...e.ilegible } }),
      cerrarApp: () => cambiar({ app: null }),
      ponerIphone, ponerMusica,
      ponerLarga: si => cambiar({ larga: si }),
      ponerMarchaAtras: si => cambiar({ marchaAtras: si }),
      ponerIlegible: (que, si) => cambiar({ ilegible: { ...e.ilegible, [que]: si } }),
      reiniciar() { clearTimeout(conexion); e = inicial(); fijar(92); avisar(); },
    },
  };
})();
