/* El simulador: encaja la radio en el móvil, dibuja lo que en la radio de verdad pone Android
   (apps, cámara, brillo) y tiene el panel de mandos. Nada de esto pasa a la app de la fase 3. */
'use strict';
(() => {
  const sim = radio.simulador, crear = (html, donde) => { donde.insertAdjacentHTML('beforeend', html); return donde.lastElementChild; };
  const marco = document.getElementById('marco'), hueco = document.getElementById('hueco'), cuerpo = document.getElementById('radio'), pantallas = document.getElementById('interfaz');

  /* ---------- Vista: completa o tamaño real ---------- */
  const REAL = 0.766;   // 244 mm de radio en un iPhone 14 Pro: 153,3 puntos por pulgada
  let real = false, sitio = [0, 0], medida = '';
  const medir = () => marco.clientWidth + 'x' + marco.clientHeight;
  const girado = matchMedia('(orientation:portrait) and (max-width:600px)');
  function encajar() {
    medida = '';   // hasta colocarla de nuevo, ningún desplazamiento cuenta
    if (girado.matches) return;   // en vertical solo se ve el aviso
    const e = real ? REAL : Math.min(marco.clientWidth / 1920, marco.clientHeight / 720);
    medida = medir();
    marco.classList.toggle('real', real);
    hueco.style.width = 1920 * e + 'px'; hueco.style.height = 720 * e + 'px';
    cuerpo.style.transform = `scale(${e})`;
    if (real) { const [x, y] = sitio; marco.scrollLeft = x; marco.scrollTop = y; }
  }
  // Al girar, el navegador recorta el desplazamiento por su cuenta: eso no cuenta como moverlo con el dedo
  marco.addEventListener('scroll', () => { if (real && medir() === medida) sitio = [marco.scrollLeft, marco.scrollTop]; });
  window.addEventListener('resize', encajar);   // llega antes que el aviso de desplazamiento; el observador, después
  new ResizeObserver(encajar).observe(marco);

  // Sin zoom con dos dedos (Safari no hace caso del viewport), sin menús al mantener pulsado
  ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'dragstart', 'selectstart'].forEach(t => document.addEventListener(t, ev => ev.preventDefault(), { passive: false }));

  /* ---------- Lo que se pone encima de la interfaz ---------- */
  const ejemplo = crear('<div id="ejemplo" class="lleno capa"></div>', cuerpo);
  const camara = crear(`<div id="camara" class="lleno capa" role="img" aria-label="Cámara de marcha atrás de ejemplo"><svg class="lleno" viewBox="0 0 1920 720">
    <defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b242d"/><stop offset="1" stop-color="#46525d"/></linearGradient><linearGradient id="ct" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#39434c"/><stop offset="1" stop-color="#14181c"/></linearGradient></defs>
    <rect width="1920" height="260" fill="url(#cs)" stroke="none"/><rect y="260" width="1920" height="460" fill="url(#ct)" stroke="none"/>
    <path d="M0 262V170H210V120H480V190H640V262M1290 262V180H1450V105H1700V160H1920V262" fill="#222b33" stroke="none"/>
    <path d="M790 262L300 720M1130 262L1620 720M960 262V720" stroke="#8d99a5" stroke-opacity=".35" stroke-width="8"/>
    <path d="M700 330L420 690H1500L1220 330Z" stroke="#F1F5F9" stroke-width="5"/><path d="M622 430H1298M529 550H1391" stroke="#7FB6FF" stroke-width="5"/>
    <path d="M330 720Q420 668 560 662H1360Q1500 668 1590 720Z" fill="#080a0c" stroke="none"/></svg><p>Marcha atrás · cámara de ejemplo</p></div>`, cuerpo);
  const luz = crear('<div id="luz" class="lleno"></div>', cuerpo);

  const NOMBRES = { android: 'Ajustes de Android', fabrica: 'Ajustes de fábrica', lexus: 'Pantalla original del Lexus' };
  const TEXTOS = { lexus: 'Por completar', carplay: 'Aquí se vería CarPlay' };
  let puesta = null;
  function pintarApp(id, iphone) {
    const clave = id && id + (id === 'carplay' ? iphone : '');
    if (clave === puesta) return;
    puesta = clave;
    if (id) {
      const nombre = NOMBRES[id] || radio.apps.find(a => a.id === id)?.nombre || id;
      const texto = id === 'carplay' && iphone !== 'conectado' ? (iphone === 'conectando' ? 'Conectando el iPhone…' : 'iPhone desconectado') : TEXTOS[id] || 'Aquí se abriría la app de la radio';
      ejemplo.innerHTML = `${interfaz.fondo()}${interfaz.cabecera(nombre)}<div class="centro">${interfaz.icono(id, 150, .8)}<p>${texto}</p><p class="m">Pantalla de ejemplo del simulador</p></div><button class="sel" data-cerrar>Volver</button>`;
      hora();
    }
    ejemplo.classList.toggle('visible', !!id);
  }
  ejemplo.addEventListener('click', ev => { if (ev.target.closest('[data-cerrar],[data-volver]')) sim.cerrarApp(); });
  function hora() {
    const d = radio.ahora(), n = ejemplo.querySelector('[data-hora]');
    if (n) n.textContent = [d.getHours(), d.getMinutes()].map(x => String(x).padStart(2, '0')).join(':');
  }
  setInterval(hora, 250);

  /* ---------- Panel de mandos ---------- */
  const s = () => sim.leer();
  const nose = que => ({ op: [[false, 'Se lee'], [true, 'No se lee']], leer: () => s().ilegible[que], poner: v => sim.ponerIlegible(que, v) });
  const MANDOS = {
    vista: { t: 'Vista', op: [[false, 'Completa'], [true, 'Tamaño real']], leer: () => real, poner: v => { real = v; encajar(); } },
    iphone: { t: 'iPhone', op: [['conectado', 'Conectado'], ['conectando', 'Conectando'], ['desconectado', 'Sin conectar']], leer: () => s().iphone, poner: sim.ponerIphone },
    musica: { t: 'Música', op: [['sonando', 'Sonando'], ['pausa', 'En pausa'], ['sin', 'Sin música']], leer: () => s().musica, poner: sim.ponerMusica },
    cancion: { t: 'Título y artista', op: [[false, 'Normal'], [true, 'Muy largos']], leer: () => s().larga, poner: sim.ponerLarga },
    interfaz: { t: 'Pantalla', op: [[false, 'Nueva'], [true, 'Original del Lexus']], leer: () => s().app === 'lexus', poner: v => { if (v) radio.abrirApp('lexus'); else if (s().app === 'lexus') sim.cerrarApp(); } },
    marcha: { t: 'Marcha atrás', op: [[false, 'Quitada'], [true, 'Puesta']], leer: () => s().marchaAtras, poner: sim.ponerMarchaAtras },
    noVolumen: { t: 'Dato del volumen', ...nose('volumen') },
    noMicrofono: { t: 'Dato del micrófono', ...nose('microfono') },
    noMusica: { t: 'Dato de la música', ...nose('musica') },
  };
  const boton = crear('<button class="boton-panel" aria-label="Mandos del simulador" aria-expanded="false"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></span></button>', document.body);
  const panel = crear(`<aside class="panel" aria-label="Mandos del simulador"><header><h2>Simulador</h2><button class="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>
    ${Object.entries(MANDOS).map(([id, m]) => `<h3>${m.t}</h3><div class="opciones" role="group" aria-label="${m.t}" data-mando="${id}">${m.op.map(([, n], i) => `<button data-i="${i}">${n}</button>`).join('')}</div>`).join('')}
    <button class="suelto" data-reiniciar>Reiniciar</button><small></small></aside>`, document.body);
  const abrir = si => { panel.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', si); };
  boton.addEventListener('click', () => abrir(true));
  panel.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.classList.contains('cerrar')) return abrir(false);
    if ('reiniciar' in b.dataset) { real = false; sitio = [0, 0]; encajar(); sim.reiniciar(); interfaz.reiniciar(); return; }
    const m = MANDOS[b.parentElement.dataset.mando];
    m.poner(m.op[b.dataset.i][0]); pintar();
  });

  function pintar() {
    const e = s();
    // Tapa negra según el brillo: nada al 100 %, casi nada al 70 % y muy oscuro al 10 %
    luz.style.opacity = (.78 * ((100 - e.brillo) / 90) ** 1.7).toFixed(3);
    pintarApp(e.app, e.iphone);
    camara.classList.toggle('visible', e.marchaAtras);
    pantallas.inert = !!e.app || e.marchaAtras;
    ejemplo.inert = e.marchaAtras;
    for (const [id, m] of Object.entries(MANDOS))
      panel.querySelectorAll(`[data-mando=${id}] button`).forEach((b, i) => b.setAttribute('aria-pressed', m.op[i][0] === m.leer()));
  }
  radio.alCambiar(pintar);
  encajar(); pintar();
  crear('<div id="girar"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M18 11v2"/></svg>Gira el móvil</div>', document.body);

  /* ---------- Sin conexión y versión nueva ---------- */
  if ('serviceWorker' in navigator) {
    let tocado = false, pendiente = false;
    const habia = !!navigator.serviceWorker.controller;
    document.addEventListener('pointerdown', () => { tocado = true; }, true);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!habia) return;                                   // primera visita: ya es la última
      if (tocado) pendiente = true; else location.reload();  // si la está usando, espera a que vuelva a abrirla
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        if (pendiente) return location.reload();
        tocado = false;
        r.update().catch(() => {});
      });
    }).catch(() => {});
    navigator.serviceWorker.ready.then(() => caches.keys()).then(k => {
      const v = k.filter(n => n.startsWith('lexus-')).pop();
      if (v) panel.querySelector('small').textContent = 'Versión ' + v.slice(6);
    }).catch(() => {});
  }
})();
