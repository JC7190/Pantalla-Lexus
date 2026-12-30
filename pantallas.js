/* Las cuatro pantallas. Solo hablan con window.radio (radio.js): aquí no hay ningún dato falso. */
'use strict';
window.interfaz = (() => {
  const ICONOS = {
    movil: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
    lexus: '<path d="M4 16v-3.500l2-5.5a2 2 0 0 1 1.900-1.300h8.200A2 2 0 0 1 18 7l2 5.500V16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4.500 12h15M6 17v2M18 17v2M7.500 14.500h1M15.500 14.500h1"/>',
    musica: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.500" cy="16" r="2.5"/>',
    aplicaciones: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',
    bluetooth: '<path d="M7 7.500l10 9L12 21V3l5 4.500-10 9"/>',
    archivos: '<path d="M4 7a1.500 1.500 0 0 1 1.500-1.500H10l2 2.500h6.500A1.500 1.500 0 0 1 20 9.500V17a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17z"/>',
    ajustes: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    video: '<rect x="3.500" y="6" width="17" height="12" rx="2.500"/><path d="M10.500 9.500v5l4-2.500z"/>',
    galeria: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><circle cx="9" cy="10" r="1.500"/><path d="M5 17l5-4 3 2.500 3-3 4 4"/>',
    navegador: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c5 5 5 11 0 16M12 4c-5 5-5 11 0 16"/>',
    playstore: '<path d="M5.500 8h13l1 11a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1zM9 10.500V7a3 3 0 0 1 6 0v3.500"/>',
    wifi: '<path d="M3.500 9.500a12 12 0 0 1 17 0M6.500 13a8 8 0 0 1 11 0M9.500 16.300a3.500 3.500 0 0 1 5 0M12 19.500h.01"/>',
    ecualizador: '<path d="M6 4v7M6 15v5M12 4v3M12 11v9M18 4v9M18 17v3"/><circle cx="6" cy="13" r="2"/><circle cx="12" cy="9" r="2"/><circle cx="18" cy="15" r="2"/>',
    fabrica: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 4v3M14 4v3M10 17v3M14 17v3M4 10h3M4 14h3M17 10h3M17 14h3"/>',
    volver: '<path d="M15 5l-7 7 7 7"/>',
    menos: '<path d="M6 12h12"/>', mas: '<path d="M6 12h12M12 6v12"/>',
    anterior: '<path d="M18 6l-8 6 8 6zM6 6v12"/>', siguiente: '<path d="M6 6l8 6-8 6zM18 6v12"/>',
    pausa: '<path d="M9 6v12M15 6v12"/>', reproducir: '<path d="M8 6l10 6-10 6z"/>',
    brillo: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
    volumen: '<path d="M4 10v4h3.500L12 18V6L7.500 10zM15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10"/>',
    microfono: '<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/>',
  };
  ICONOS.carplay = ICONOS.movil; ICONOS.android = ICONOS.aplicaciones;
  const icono = (id, lado, grosor = 1.1) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" style="width:${lado}px;height:${lado}px;stroke-width:${grosor}">${ICONOS[id]}</svg>`;

  const CURVA = 'M0 500Q960 404 1920 500';
  const fondo = () => `<svg class="lleno" aria-hidden="true" viewBox="0 0 1920 720"><defs>
    <linearGradient id="p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A323B"/><stop offset="1" stop-color="#0F141A"/></linearGradient>
    <linearGradient id="q" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10161C"/><stop offset="1" stop-color="#040608"/></linearGradient>
    <linearGradient id="w" x1="0" y1="0" x2="1920" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1F7BFF" stop-opacity="0"/><stop offset=".5" stop-color="#8CC4FF"/><stop offset="1" stop-color="#1F7BFF" stop-opacity="0"/></linearGradient>
    <filter id="b2" x="0" y="0" width="1920" height="720" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="b" x="0" y="0" width="1920" height="720" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="10"/></filter></defs>
    <rect width="1920" height="720" fill="url(#p)" stroke="none"/><path d="${CURVA}V720H0Z" fill="url(#q)" stroke="none"/>
    <path d="${CURVA}" stroke="url(#w)" stroke-width="30" filter="url(#b2)" opacity=".12" style="mix-blend-mode:screen"/>
    <path d="${CURVA}" stroke="url(#w)" stroke-width="9" filter="url(#b)" opacity=".4" style="mix-blend-mode:screen"/>
    <path d="${CURVA}" stroke="url(#w)" stroke-width="3"/></svg>`;
  const separadores = d => `<svg class="lleno" aria-hidden="true" viewBox="0 0 1920 720"><path d="${d}" stroke="#D5DFEA" stroke-opacity=".28"/></svg>`;
  const cabecera = t => `<div class="cabecera"><button class="volver" data-volver aria-label="Volver">${icono('volver', 46, 1.3)}</button><h1>${t}</h1></div><p class="reloj" data-hora></p>`;
  const volumen = `<p class="m">Volumen</p><div class="volumen"><button data-paso="-1" aria-label="Bajar volumen">${icono('menos', 50)}</button><span data-volumen></span><button data-paso="1" aria-label="Subir volumen">${icono('mas', 50)}</button></div>`;
  const acceso = (id, nombre) => `<button class="k" data-ir="${id}">${icono(id, 78)}${nombre}</button>`;
  const ajuste = (id, nombre, interruptor) => `<button class="k ajuste" ${interruptor ? 'data-interruptor' : 'data-ir'}="${id}"><span>${icono(id, 78)}</span><span>${nombre}</span>${interruptor ? '<span class="m" data-estado></span>' : ''}</button>`;

  // Arcos: 270° que empiezan abajo a la izquierda. Centro (200,150) y radio 134, como en el diseño
  const punto = f => { const a = (225 - 270 * f) * Math.PI / 180; return [200 + 134 * Math.cos(a), 150 - 134 * Math.sin(a)].map(n => n.toFixed(1)).join(' '); };
  const trazo = f => `M${punto(0)}A134 134 0 ${f * 270 > 180 ? 1 : 0} 1 ${punto(f)}`;
  const ARCOS = {
    brillo: { nombre: 'Brillo', x: 250, max: 100, texto: n => n + ' %', poner: n => radio.ponerBrillo(n) },
    volumen: { nombre: 'Volumen de medios', x: 760, max: radio.limites.volumen[1], texto: String, poner: n => radio.ponerVolumen(n) },
    microfono: { nombre: 'Ganancia del micrófono', x: 1270, max: radio.limites.microfono[1], texto: String, poner: n => radio.ponerMicrofono(n) },
  };
  const arco = (id, a) => `<div class="arco" data-arco="${id}" style="left:${a.x}px"><svg viewBox="0 0 400 330" aria-hidden="true">
    <defs><filter id="g-${id}" x="-20" y="-40" width="440" height="400" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="7"/></filter></defs>
    <path d="${trazo(1)}" stroke="rgba(205,218,232,.2)" stroke-width="3"/>
    <g class="activo"><path data-trazo stroke="#1F7BFF" stroke-width="12" filter="url(#g-${id})" opacity=".8"/><path data-trazo stroke="#8CC4FF" stroke-width="4"/><circle r="9" fill="#F1F5F9" stroke="none"/></g>
    <path class="toque" d="${trazo(1)}" stroke="transparent" stroke-width="100"/></svg>
    <div class="icono">${icono(id, 44)}</div><p class="valor" role="slider" tabindex="0" aria-label="${a.nombre}" aria-valuemin="${radio.limites[id][0]}" aria-valuemax="${a.max}"></p><p class="nombre">${a.nombre}</p></div>`;

  const raiz = document.getElementById('interfaz');
  raiz.innerHTML = fondo() + `
  <section class="pantalla" data-pantalla="inicio">${separadores('M810 60V380M1450 60V380')}
    <div class="fecha-hora"><p class="m" data-fecha></p><h1 data-hora></h1></div>
    <div class="carplay"><div class="iphone"><span data-iphone-icono>${icono('movil', 38, 1.5)}</span><span data-iphone></span></div><h2>CarPlay</h2><button class="sel" data-carplay></button></div>
    <div class="sonido" style="top:56px">${volumen}<p class="sonando linea" data-titulo></p><p class="m linea" data-artista></p></div>
    <div class="fila" style="top:500px;height:206px;grid-template-columns:repeat(6,minmax(0,1fr))">${acceso('lexus', 'Lexus')}${acceso('musica', 'Música')}${acceso('aplicaciones', 'Aplicaciones')}${acceso('bluetooth', 'Bluetooth')}${acceso('archivos', 'Archivos')}${acceso('ajustes', 'Ajustes')}</div>
  </section>
  <section class="pantalla" data-pantalla="aplicaciones">${cabecera('Aplicaciones')}
    <div class="pestanas" role="tablist">${[['todas', 'Todas'], ['multimedia', 'Multimedia'], ['conexion', 'Conexión'], ['sistema', 'Sistema']].map(([id, n]) => `<button role="tab" data-pestana="${id}">${n}</button>`).join('')}</div>
    <div class="fila apps" style="top:152px;height:230px;grid-template-columns:repeat(6,minmax(0,1fr))"></div>
    <div class="fila apps" style="top:490px;height:212px;grid-template-columns:repeat(6,minmax(0,1fr))"></div>
  </section>
  <section class="pantalla" data-pantalla="musica">${separadores('M1450 130V300')}${cabecera('Música')}
    <div class="cancion"><h2 class="linea" data-titulo></h2><p class="m linea" data-artista></p></div>
    <div class="sonido" style="top:130px">${volumen}</div>
    <div class="barra" role="slider" tabindex="0" aria-label="Posición de la canción"><div><i></i><b></b><u></u></div></div>
    <div class="tiempos m"><span data-posicion></span><span data-duracion></span></div>
    <button class="k mando" style="left:520px" data-musica="anterior">${icono('anterior', 84)}Anterior</button>
    <button class="k sel mando" style="left:840px" data-musica="alternarMusica"></button>
    <button class="k mando" style="left:1160px" data-musica="siguiente">${icono('siguiente', 84)}Siguiente</button>
  </section>
  <section class="pantalla" data-pantalla="ajustes">${cabecera('Ajustes')}${Object.entries(ARCOS).map(([id, a]) => arco(id, a)).join('')}
    <div class="fila" style="top:514px;height:196px;grid-template-columns:repeat(5,minmax(0,1fr))">${ajuste('wifi', 'Wi-Fi', true)}${ajuste('bluetooth', 'Bluetooth', true)}${ajuste('ecualizador', 'Ecualizador')}${ajuste('android', 'Android')}${ajuste('fabrica', 'Fábrica')}</div>
  </section>`;

  const $ = (s, r = raiz) => r.querySelector(s), $$ = (s, r = raiz) => [...r.querySelectorAll(s)];
  const escribir = (s, t) => $$(s).forEach(n => { if (n.textContent !== t) n.textContent = t; });

  /* ---------- Navegación ---------- */
  const PROPIAS = ['inicio', 'aplicaciones', 'musica', 'ajustes'];
  let camino = ['inicio'], pestana = 'todas', marcada = 'carplay', abriendo = 0;
  function mostrar() {
    const actual = camino[camino.length - 1];
    $$('.pantalla').forEach(p => p.classList.toggle('visible', p.dataset.pantalla === actual));
    pintar();
  }
  function ir(id) {
    if (!PROPIAS.includes(id)) return radio.abrirApp(id);
    if (camino[camino.length - 1] === id) return;
    camino.push(id); mostrar();
  }
  function volver() { clearTimeout(abriendo); if (camino.length > 1) camino.pop(); mostrar(); }

  /* ---------- Aplicaciones ---------- */
  function pintarApps() {
    $$('[data-pestana]').forEach(b => b.setAttribute('aria-selected', b.dataset.pestana === pestana));
    const lista = radio.apps.filter(a => pestana === 'todas' || a.grupo === pestana);
    $$('.apps').forEach((fila, i) => {
      fila.innerHTML = lista.slice(i * 6, i * 6 + 6).map(a => `<button class="k${a.id === marcada ? ' sel' : ''}" data-app="${a.id}">${icono(a.id, i ? 82 : 88)}${a.nombre}</button>`).join('');
    });
  }
  function abrirDesdeApps(id) {
    marcada = id;
    $$('[data-app]').forEach(b => b.classList.toggle('sel', b.dataset.app === id));
    clearTimeout(abriendo);
    abriendo = setTimeout(() => ir(id), 180);   // lo justo para que se vea el halo
  }

  /* ---------- Pintar ---------- */
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const dos = n => String(n).padStart(2, '0');
  const minutos = s => `${Math.floor(s / 60)}:${dos(Math.floor(s % 60))}`;
  let arrastreCancion = null;

  function pintarHora() {
    const d = radio.ahora();
    escribir('[data-hora]', `${dos(d.getHours())}:${dos(d.getMinutes())}`);
    escribir('[data-fecha]', `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`);
  }
  function pintarMusica(m) {
    const hay = !!m && m.estado !== 'sin';
    escribir('[data-titulo]', !m ? '—' : hay ? m.titulo : 'Sin música');
    escribir('[data-artista]', hay ? m.artista : '');
    const b = $('.barra'), p = hay ? arrastreCancion ?? m.posicion : 0;
    b.setAttribute('aria-disabled', !hay);
    if (hay) {
      const x = p / m.duracion * 100 + '%';
      $('b', b).style.width = x; $('u', b).style.left = x;
      b.setAttribute('aria-valuemin', 0); b.setAttribute('aria-valuemax', Math.floor(m.duracion)); b.setAttribute('aria-valuenow', Math.floor(p));
      b.setAttribute('aria-valuetext', minutos(p));
    } else ['aria-valuenow', 'aria-valuetext'].forEach(a => b.removeAttribute(a));
    escribir('[data-posicion]', hay ? minutos(p) : m ? '' : '—');
    escribir('[data-duracion]', hay ? minutos(m.duracion) : m ? '' : '—');
    $$('[data-musica]').forEach(n => { n.disabled = !hay; });
    const boton = $('[data-musica=alternarMusica]'), modo = hay && m.estado === 'sonando' ? 'pausa' : 'reproducir';
    if (boton.dataset.modo !== modo) {
      boton.dataset.modo = modo;
      boton.innerHTML = icono(modo, 84) + (modo === 'pausa' ? 'Pausa' : 'Reproducir');
    }
  }
  function pintarArco(id, n) {
    const a = ARCOS[id], caja = $(`[data-arco=${id}]`), v = $('.valor', caja), t = n === null ? '—' : a.texto(n);
    caja.classList.toggle('nose', n === null);
    v.textContent = t;
    v.setAttribute('aria-valuetext', t); v.setAttribute('aria-disabled', n === null);
    if (n === null) return v.removeAttribute('aria-valuenow');
    v.setAttribute('aria-valuenow', n);
    const f = n / a.max, [x, y] = punto(f).split(' ');
    $$('[data-trazo]', caja).forEach(p => p.setAttribute('d', trazo(f)));
    const c = $('circle[r="9"]', caja); c.setAttribute('cx', x); c.setAttribute('cy', y);
  }
  function pintar() {
    const r = radio.leer(), tel = r.iphone;
    pintarHora(); pintarMusica(r.musica);
    escribir('[data-volumen]', r.volumen === null ? '—' : String(r.volumen));
    $$('[data-paso]').forEach(b => { b.disabled = r.volumen === null; });
    pintarArco('brillo', r.brillo); pintarArco('volumen', r.volumen); pintarArco('microfono', r.microfono);
    escribir('[data-iphone]', { conectado: `${tel.nombre} conectado`, conectando: `Conectando ${tel.nombre}…`, desconectado: 'iPhone desconectado' }[tel.estado]);
    $('[data-iphone-icono]').style.color = tel.estado === 'conectado' ? '#7FB6FF' : '#A5B0BD';
    escribir('[data-carplay]', { conectado: 'Abrir', conectando: 'Conectando…', desconectado: 'Conectar' }[tel.estado]);
    $('[data-carplay]').disabled = tel.estado === 'conectando';
    $$('[data-interruptor]').forEach(b => {
      const si = r[b.dataset.interruptor];
      b.setAttribute('aria-pressed', !!si);
      $('[data-estado]', b).textContent = si === null ? '—' : si ? 'Activado' : 'Desactivado';
    });
  }

  /* ---------- Toques ---------- */
  raiz.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset;
    if ('volver' in d) volver();
    else if (d.ir) ir(d.ir);
    else if (d.app) abrirDesdeApps(d.app);
    else if (d.pestana) { pestana = d.pestana; pintarApps(); }
    else if ('carplay' in d) radio.leer().iphone.estado === 'conectado' ? ir('carplay') : radio.conectarIphone();
    else if (d.musica) radio[d.musica]();
    else if (d.interruptor === 'wifi') radio.ponerWifi(!radio.leer().wifi);
    else if (d.interruptor === 'bluetooth') radio.ponerBluetooth(!radio.leer().bluetooth);
    else if (d.paso && ev.detail === 0) paso(+d.paso);   // solo teclado: el dedo va por pointerdown
  });

  // Volumen: un paso al tocar y, si se mantiene pulsado, sigue solo
  let repetir = 0;
  const paso = n => { const v = radio.leer().volumen; if (v !== null) radio.ponerVolumen(v + n); };
  const soltar = () => { clearTimeout(repetir); repetir = 0; };
  $$('[data-paso]').forEach(b => {
    b.addEventListener('pointerdown', ev => {
      if (b.disabled || ev.button) return;
      soltar();
      const n = +b.dataset.paso, seguir = () => { paso(n); repetir = setTimeout(seguir, 90); };
      paso(n); repetir = setTimeout(seguir, 450);
    });
    ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(t => b.addEventListener(t, soltar));
  });
  window.addEventListener('blur', soltar);

  /* Arrastre con un solo dedo. El touchstart anulado da prioridad al arrastre sobre el desplazamiento, también en Safari */
  function arrastrar(zona, { empezar, mover, acabar = () => {} }) {
    let dedo = null;
    zona.addEventListener('touchstart', ev => ev.preventDefault(), { passive: false });
    zona.addEventListener('pointerdown', ev => {
      if (dedo !== null || ev.button || empezar(ev) === false) return;
      dedo = ev.pointerId;
      try { zona.setPointerCapture(dedo); } catch { /* el dedo ya se ha levantado */ }
    });
    zona.addEventListener('pointermove', ev => { if (ev.pointerId === dedo) mover(ev); });
    const fin = bien => ev => { if (ev.pointerId === dedo) { dedo = null; acabar(bien); } };
    zona.addEventListener('pointerup', fin(true));
    zona.addEventListener('pointercancel', fin(false));
    zona.addEventListener('lostpointercapture', fin(false));
  }
  const teclas = (zona, f) => zona.addEventListener('keydown', ev => {
    const n = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
    if (n) { ev.preventDefault(); f(n); }
  });

  Object.entries(ARCOS).forEach(([id, a]) => {
    const caja = $(`[data-arco=${id}]`);
    let ultima = 0;
    const fraccion = ev => {
      const r = caja.getBoundingClientRect(), k = r.width / 400;
      const giro = 225 - Math.atan2(150 - (ev.clientY - r.top) / k, (ev.clientX - r.left) / k - 200) * 180 / Math.PI;
      const g = (giro + 360) % 360;                       // 0 = principio, 270 = final, el resto es el hueco de abajo
      return g <= 270 ? g / 270 : g < 315 ? 1 : 0;
    };
    const mover = ev => {
      let f = fraccion(ev);
      if (Math.abs(f - ultima) > .6) f = ultima > .5 ? 1 : 0;   // cruzar el hueco no salta del mínimo al máximo
      ultima = f;
      a.poner(f * a.max);
    };
    arrastrar($('.toque', caja), { empezar: ev => { ultima = fraccion(ev); mover(ev); }, mover });
    teclas($('.valor', caja), n => { const v = radio.leer()[id]; if (v !== null) a.poner(v + n); });
  });

  const barra = $('.barra');
  const segundo = ev => {
    const r = barra.getBoundingClientRect(), k = r.width / 1872, m = radio.leer().musica;
    return Math.min(1, Math.max(0, ((ev.clientX - r.left) / k - 40) / 1792)) * m.duracion;
  };
  const hayCancion = () => { const m = radio.leer().musica; return !!m && m.estado !== 'sin'; };
  const moverCancion = ev => { if (hayCancion()) { arrastreCancion = segundo(ev); pintar(); } };
  arrastrar(barra, {
    empezar: ev => { if (!hayCancion()) return false; moverCancion(ev); },
    mover: moverCancion,
    acabar(bien) { const s = arrastreCancion; arrastreCancion = null; if (bien && s !== null && hayCancion()) radio.buscar(s); pintar(); },
  });
  teclas(barra, n => { if (hayCancion()) radio.buscar(radio.leer().musica.posicion + 5 * n); });

  /* ---------- En marcha ---------- */
  radio.alCambiar(pintar);
  const latido = () => { pintarHora(); pintarMusica(radio.leer().musica); };
  setInterval(latido, 250);
  document.addEventListener('visibilitychange', () => { soltar(); if (!document.hidden) latido(); });
  pintarApps(); mostrar();

  return {
    icono, fondo, cabecera,
    reiniciar() { clearTimeout(abriendo); camino = ['inicio']; pestana = 'todas'; marcada = 'carplay'; pintarApps(); mostrar(); },
  };
})();
