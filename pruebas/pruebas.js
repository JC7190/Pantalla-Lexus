/* Pruebas del simulador. node pruebas/pruebas.js  (con un texto detrás, solo las que lo lleven en el nombre) */
'use strict';
const fs = require('fs'), path = require('path');
const { prueba: apuntar, ejecutar, servir, assert } = require('./base.js');
const { HORA, IPHONE, margenes } = require('./comun.js');
const calcularVersion = require('./version.js');
const raiz = path.join(__dirname, '..');

/* Abre la app como en el iPhone 14 Pro en horizontal. Además de lo de base.js, falla con cualquier error de consola
   o petición a otra web. op.reloj: con el reloj parado en HORA. */
function prueba(nombre, f, { reloj, ...op } = {}) {
  apuntar(nombre, async t => {
    const { page, url } = t, mal = [];
    page.on('console', m => { if (m.type() === 'error') mal.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) mal.push('petición a ' + r.url()); });
    if (reloj) { await page.clock.install({ time: HORA }); await page.clock.pauseAt(HORA); }
    await page.goto(url);
    if (IPHONE.viewport.width === page.viewportSize().width) await margenes(page);
    await f({ ...t, ...util(page) });
    assert.deepStrictEqual(mal, [], 'Errores de consola o peticiones a otras webs');
  }, { ...IPHONE, ...op });
}

function util(page) {
  const V = '.pantalla.visible ';
  const u = {
    V,
    texto: async s => (await page.locator(V + s).innerText()).trim(),
    toca: s => page.locator(V + s).tap(),
    ir: id => page.locator(`${V}[data-ir=${id}]`).tap(),
    volver: () => page.locator(V + '[data-volver]').tap(),
    estoy: async id => { await page.waitForFunction(i => document.querySelector('.pantalla.visible').dataset.pantalla === i && !document.querySelector('#ejemplo.visible'), id); },
    ejemplo: async t => { await page.waitForSelector('#ejemplo.visible'); assert.strictEqual(await page.locator('#ejemplo h1').innerText(), t); },
    cierra: () => page.locator('#ejemplo [data-cerrar]').tap(),
    // Mando del panel: opción por su texto. Se pulsa desde dentro para no depender de si el panel está abierto
    mando: (id, op) => page.evaluate(([id, op]) => {
      const b = [...document.querySelectorAll(`[data-mando=${id}] button`)].find(b => b.textContent === op); b.click();
      if (b.getAttribute('aria-pressed') !== 'true') throw new Error(`El mando ${id} no queda en «${op}»`);
    }, [id, op]),
    leer: () => page.evaluate(() => radio.leer()),
    // De coordenadas del lienzo (1920 × 720) a la pantalla del móvil
    lienzo: (x, y) => page.evaluate(([x, y]) => { const r = document.getElementById('radio').getBoundingClientRect(), k = r.width / 1920; return { x: r.left + x * k, y: r.top + y * k }; }, [x, y]),
    // Dedo de verdad, no ratón: así también actúa el desplazamiento del navegador
    async dedo(puntos, { soltar = true } = {}) {
      const c = u.cdp ??= await page.context().newCDPSession(page);
      for (let i = 0; i < puntos.length; i++) await c.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [puntos[i]] });
      if (soltar) await u.levanta();
    },
    levanta: async () => u.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }),
    // Punto de un arco de Ajustes para una fracción de su recorrido
    arco: (cx, f) => { const a = (225 - 270 * f) * Math.PI / 180; return u.lienzo(cx + 134 * Math.cos(a), 262 - 134 * Math.sin(a)); },
    async recorre(cx, de, a) { const l = []; for (let i = 0; i <= 12; i++) l.push(await u.arco(cx, de + (a - de) * i / 12)); await u.dedo(l); },
    scroll: () => page.evaluate(() => { const m = document.getElementById('marco'); return [m.scrollLeft, m.scrollTop]; }),
  };
  return u;
}

/* ---------- Diseño ---------- */
prueba('Las cuatro pantallas son iguales que los PNG del diseño', async ({ page, ir, volver }) => {
  await page.addStyleTag({ content: '#luz{display:none}' });
  for (const id of ['inicio', 'musica', 'aplicaciones', 'ajustes']) {
    if (id !== 'inicio') await page.evaluate(i => document.querySelector(`[data-pantalla=inicio] [data-ir=${i}]`).click(), id);
    const foto = await page.screenshot({ clip: { x: 0, y: 0, width: 1920, height: 720 } });
    const distintos = await page.evaluate(async l => {
      const [p, q] = await Promise.all(l.map(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const x = Object.assign(document.createElement('canvas'), { width: 1920, height: 720 }).getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 1920, 720).data; }));
      let n = 0; for (let i = 0; i < p.length; i++) if (Math.abs(p[i] - q[i]) > 24) n++; return n;
    }, [foto.toString('base64'), fs.readFileSync(path.join(raiz, 'diseno', id + '.png')).toString('base64')]);
    assert(distintos < 300, `${id}: ${distintos} puntos distintos`);
    if (id !== 'inicio') await page.evaluate(() => document.querySelector('.pantalla.visible [data-volver]').click());
  }
}, { reloj: true, viewport: { width: 1966, height: 720 }, isMobile: false, hasTouch: false, reducedMotion: 'reduce' });

prueba('Zonas de toque de 88 × 88 como mínimo', async ({ page }) => {
  const mal = await page.evaluate(() => {
    const l = [];
    for (const b of document.querySelectorAll('#radio button, .barra, .toque')) {
      const k = document.getElementById('radio').getBoundingClientRect().width / 1920, r = b.getBoundingClientRect();
      if (r.width / k < 87.9 || r.height / k < 87.9) l.push(b.outerHTML.slice(0, 80));
    }
    return l;
  });
  assert.deepStrictEqual(mal, []);
});

/* ---------- Inicio ---------- */
prueba('Inicio: hora y fecha en español, y cambio de día a medianoche', async ({ page, texto }) => {
  assert.strictEqual(await texto('[data-hora]'), '22:08');
  assert.strictEqual(await texto('[data-fecha]'), 'Miércoles, 30 de diciembre');
  await page.clock.pauseAt(new Date('2026-12-31T23:59:59+01:00'));
  assert.strictEqual(await texto('[data-hora]'), '23:59');
  await page.clock.runFor(1500);
  assert.strictEqual(await texto('[data-hora]'), '00:00');
  assert.strictEqual(await texto('[data-fecha]'), 'Viernes, 1 de enero');
}, { reloj: true });

prueba('Inicio: volumen con toques, mantenido y toques muy rápidos', async ({ page, toca, texto, lienzo, dedo, levanta }) => {
  await toca('[data-paso="1"]'); assert.strictEqual(await texto('[data-volumen]'), '36');
  await toca('[data-paso="-1"]'); await toca('[data-paso="-1"]'); assert.strictEqual(await texto('[data-volumen]'), '34');
  const mas = await lienzo(1825, 138);
  for (let i = 0; i < 10; i++) await dedo([mas]);
  assert.strictEqual(await texto('[data-volumen]'), '44');
  await dedo([mas], { soltar: false }); await page.waitForTimeout(1500); await levanta();
  assert.strictEqual(await texto('[data-volumen]'), '50', 'mantener pulsado llega al tope y no lo pasa');
  await dedo([await lienzo(1534, 138)], { soltar: false }); await page.waitForTimeout(700); await levanta();
  const n = +await texto('[data-volumen]');
  assert(n < 49 && n > 40, 'mantener − baja: ' + n);
  await page.waitForTimeout(300); assert.strictEqual(+await texto('[data-volumen]'), n, 'al soltar se para');
});

prueba('Volumen a 0 y a 50 no se sale', async ({ page, toca, texto }) => {
  await page.evaluate(() => radio.ponerVolumen(0)); await toca('[data-paso="-1"]'); assert.strictEqual(await texto('[data-volumen]'), '0');
  await page.evaluate(() => radio.ponerVolumen(50)); await toca('[data-paso="1"]'); assert.strictEqual(await texto('[data-volumen]'), '50');
});

prueba('Inicio: Abrir lleva a CarPlay y los seis accesos funcionan', async ({ toca, ir, ejemplo, cierra, estoy, volver }) => {
  await toca('[data-carplay]'); await ejemplo('CarPlay'); await cierra(); await estoy('inicio');
  for (const [id, n] of [['lexus', 'Pantalla original del Lexus'], ['bluetooth', 'Bluetooth'], ['archivos', 'Archivos']]) { await ir(id); await ejemplo(n); await cierra(); await estoy('inicio'); }
  for (const id of ['musica', 'aplicaciones', 'ajustes']) { await ir(id); await estoy(id); await volver(); await estoy('inicio'); }
});

prueba('iPhone desconectado: Inicio lo dice y Conectar conecta', async ({ page, mando, texto, toca, ejemplo, cierra, ir }) => {
  await mando('iphone', 'Sin conectar');
  assert.strictEqual(await texto('[data-iphone]'), 'iPhone desconectado'); assert.strictEqual(await texto('[data-carplay]'), 'Conectar');
  await toca('[data-carplay]');
  assert.match(await texto('[data-iphone]'), /^Conectando/); assert(await page.locator('[data-carplay]').isDisabled());
  await page.waitForFunction(() => document.querySelector('[data-carplay]').textContent === 'Abrir');
  await mando('iphone', 'Conectando'); await page.waitForTimeout(1800); assert.match(await texto('[data-iphone]'), /^Conectando/, 'puesto desde el panel se queda así');
  await mando('iphone', 'Sin conectar'); await ir('aplicaciones'); await toca('[data-app=carplay]'); await ejemplo('CarPlay');
  assert.match(await page.locator('#ejemplo').innerText(), /iPhone desconectado/); await cierra();
});

/* ---------- Aplicaciones ---------- */
prueba('Aplicaciones: las pestañas filtran de verdad', async ({ page, ir, toca }) => {
  await ir('aplicaciones');
  const apps = () => page.locator('[data-app]').allInnerTexts();
  const todas = await apps(); assert.strictEqual(todas.length, 12);
  const suma = [];
  for (const p of ['multimedia', 'conexion', 'sistema']) { await toca(`[data-pestana=${p}]`); const l = await apps(); assert(l.length && l.length < 12); suma.push(...l); }
  assert.deepStrictEqual(suma.sort(), [...todas].sort());
  await toca('[data-pestana=todas]'); assert.deepStrictEqual(await apps(), todas);
});

prueba('Aplicaciones: tocar marca con el halo y abre, las doce', async ({ page, ir, toca, ejemplo, cierra, estoy, volver }) => {
  await ir('aplicaciones');
  const lista = await page.evaluate(() => radio.apps);
  for (const a of lista) {
    await toca(`[data-app=${a.id}]`);
    assert.deepStrictEqual(await page.locator('[data-app].sel').evaluateAll(l => l.map(b => b.dataset.app)), [a.id]);
    if (['musica', 'ajustes'].includes(a.id)) { await estoy(a.id); await volver(); }
    else { await ejemplo(a.id === 'lexus' ? 'Pantalla original del Lexus' : a.nombre); await cierra(); }
    await estoy('aplicaciones');
  }
});

/* ---------- Música ---------- */
prueba('Música: anterior, siguiente, pausa y avance', async ({ page, ir, toca, texto }) => {
  await ir('musica');
  assert.strictEqual(await texto('[data-posicion]'), '1:32');
  await page.clock.runFor(3000); assert.strictEqual(await texto('[data-posicion]'), '1:35');
  const boton = '[data-musica=alternarMusica]';
  assert.strictEqual(await texto(boton), 'Pausa'); await toca(boton); assert.strictEqual(await texto(boton), 'Reproducir');
  await page.clock.runFor(5000); assert.strictEqual(await texto('[data-posicion]'), '1:35', 'en pausa no avanza');
  await toca(boton); assert.strictEqual(await texto(boton), 'Pausa');
  await toca('[data-musica=siguiente]'); assert.strictEqual(await texto('[data-titulo]'), 'Segunda canción'); assert.strictEqual(await texto('[data-posicion]'), '0:00');
  await toca('[data-musica=anterior]'); await toca('[data-musica=anterior]'); assert.strictEqual(await texto('[data-titulo]'), 'Tercera canción');
  await page.clock.runFor(255e3); assert.strictEqual(await texto('[data-titulo]'), 'Título de la canción', 'al acabar pasa a la siguiente');
}, { reloj: true });

prueba('Música: la canción se arrastra', async ({ page, ir, lienzo, dedo, levanta, texto }) => {
  await ir('musica');
  await dedo([await lienzo(817, 356), await lienzo(1000, 356), await lienzo(1408, 330)], { soltar: false });
  assert.strictEqual(await texto('[data-posicion]'), '2:44', 'responde mientras se arrastra');
  await levanta(); assert.strictEqual(await texto('[data-posicion]'), '2:44');
  await dedo([await lienzo(1408, 356), await lienzo(1890, 356), await lienzo(1915, 356)]);
  assert.strictEqual(await texto('[data-titulo]'), 'Título de la canción'); assert.strictEqual(await texto('[data-posicion]'), '3:38');
  await dedo([await lienzo(1840, 356), await lienzo(30, 356)]); assert.strictEqual(await texto('[data-posicion]'), '0:00');
}, { reloj: true });

prueba('Sin música: ni título inventado ni barra', async ({ page, mando, ir, texto }) => {
  await mando('musica', 'Sin música');
  assert.strictEqual(await texto('[data-titulo]'), 'Sin música'); assert.strictEqual(await texto('[data-artista]'), '');
  await ir('musica');
  assert.strictEqual(await texto('[data-titulo]'), 'Sin música'); assert.strictEqual(await texto('[data-posicion]'), '');
  assert(!await page.locator('.barra b').isVisible() && !await page.locator('.barra u').isVisible());
  assert(await page.locator('[data-musica=alternarMusica]').isDisabled());
  await mando('musica', 'En pausa'); assert.strictEqual(await texto('[data-musica=alternarMusica]'), 'Reproducir');
  await mando('musica', 'Sonando'); assert.strictEqual(await texto('[data-musica=alternarMusica]'), 'Pausa');
});

prueba('Título muy largo: una línea, puntos suspensivos y nada se mueve', async ({ page, mando, ir }) => {
  const sitios = () => page.evaluate(() => [...document.querySelectorAll('.pantalla.visible :is(button,.barra,.tiempos,.volumen,h1,.sonido,[data-artista])')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; }).join('|'));
  const recorte = () => page.evaluate(() => [...document.querySelectorAll('.pantalla.visible .linea')].map(e => e.scrollWidth > e.clientWidth && getComputedStyle(e).textOverflow === 'ellipsis'));
  const antes = await sitios(); await mando('cancion', 'Muy largos'); assert.strictEqual(await sitios(), antes); assert.deepStrictEqual(await recorte(), [true, true]);
  await mando('cancion', 'Normal'); await ir('musica');
  const a2 = await sitios(); await mando('cancion', 'Muy largos'); assert.strictEqual(await sitios(), a2); assert.deepStrictEqual(await recorte(), [true, true]);
});

/* ---------- Ajustes ---------- */
prueba('Ajustes: los tres arcos se arrastran siguiendo la curva', async ({ ir, recorre, leer, texto, volver }) => {
  await ir('ajustes');
  await recorre(450, .7, .4); assert.strictEqual((await leer()).brillo, 40); assert.strictEqual(await texto('[data-arco=brillo] .valor'), '40 %');
  await recorre(960, .7, .2); assert.strictEqual((await leer()).volumen, 10); assert.strictEqual(await texto('[data-arco=volumen] .valor'), '10');
  await recorre(1470, .6, .9); assert.strictEqual((await leer()).microfono, 18); assert.strictEqual(await texto('[data-arco=microfono] .valor'), '18');
  await volver(); assert.strictEqual(await texto('[data-volumen]'), '10', 'el volumen es uno solo');
  await ir('musica'); assert.strictEqual(await texto('[data-volumen]'), '10');
});

prueba('Ajustes: topes de los arcos, y cruzar el hueco no salta', async ({ ir, recorre, leer }) => {
  await ir('ajustes');
  await recorre(450, .5, -.1); assert.strictEqual((await leer()).brillo, 10);
  await recorre(450, .1, 1.1); assert.strictEqual((await leer()).brillo, 100);
  await recorre(960, .7, -.3); assert.strictEqual((await leer()).volumen, 0, 'pasarse por abajo no lo pone a 50');
  await recorre(960, .1, 1.3); assert.strictEqual((await leer()).volumen, 50, 'pasarse por arriba no lo pone a 0');
  await recorre(1470, .6, 1.05); assert.strictEqual((await leer()).microfono, 20);
  await recorre(1470, .9, -.05); assert.strictEqual((await leer()).microfono, 0);
});

prueba('El brillo oscurece la radio, también en las demás pantallas', async ({ page, ir, recorre }) => {
  const luz = () => page.evaluate(() => +getComputedStyle(document.getElementById('luz')).opacity);
  await page.evaluate(() => radio.ponerBrillo(100)); assert.strictEqual(await luz(), 0);
  await ir('ajustes'); await recorre(450, .95, .02); assert(await luz() > .7);
});

prueba('Ajustes: Wi-Fi y Bluetooth con su estado, y las tres pantallas de ejemplo', async ({ page, ir, toca, texto, ejemplo, cierra, estoy, leer }) => {
  await ir('ajustes');
  for (const id of ['wifi', 'bluetooth']) {
    const b = `[data-interruptor=${id}]`;
    assert.match(await texto(b), /Activado/); await toca(b); assert.match(await texto(b), /Desactivado/); assert.strictEqual((await leer())[id], false);
    await toca(b); assert.match(await texto(b), /\bActivado/);
  }
  for (const [id, n] of [['ecualizador', 'Ecualizador'], ['android', 'Ajustes de Android'], ['fabrica', 'Ajustes de fábrica']]) { await ir(id); await ejemplo(n); await cierra(); await estoy('ajustes'); }
});

/* ---------- Mandos ---------- */
prueba('Datos que no se pueden leer: salen como — y sus mandos no hacen nada', async ({ page, mando, texto, ir, volver, recorre }) => {
  await mando('noVolumen', 'No se lee'); await mando('noMicrofono', 'No se lee'); await mando('noMusica', 'No se lee');
  assert.strictEqual(await texto('[data-volumen]'), '—'); assert.strictEqual(await texto('[data-titulo]'), '—'); assert(await page.locator('.visible [data-paso="1"]').isDisabled());
  await ir('musica'); for (const s of ['[data-volumen]', '[data-titulo]', '[data-posicion]', '[data-duracion]']) assert.strictEqual(await texto(s), '—');
  await volver(); await ir('ajustes');
  await recorre(960, .5, .9); await recorre(1470, .5, .9);
  for (const a of ['volumen', 'microfono']) assert.strictEqual(await texto(`[data-arco=${a}] .valor`), '—');
  await mando('noVolumen', 'Se lee'); await mando('noMicrofono', 'Se lee');
  assert.strictEqual(await texto('[data-arco=volumen] .valor'), '35'); assert.strictEqual(await texto('[data-arco=microfono] .valor'), '12');
});

prueba('Marcha atrás: tapa todo y al quitarla vuelve a donde estaba', async ({ page, mando, ir, ejemplo, estoy, toca }) => {
  await ir('aplicaciones'); await toca('[data-pestana=sistema]'); await toca('[data-app=archivos]'); await ejemplo('Archivos');
  await mando('marcha', 'Puesta'); await page.waitForSelector('#camara.visible');
  assert.strictEqual(await page.evaluate(() => { const r = document.getElementById('radio').getBoundingClientRect(); return !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height * .8).closest('#camara'); }), true);
  await mando('marcha', 'Quitada'); await page.waitForSelector('#camara', { state: 'hidden' }); await ejemplo('Archivos');
  await page.locator('#ejemplo [data-cerrar]').tap(); await estoy('aplicaciones'); assert.strictEqual(await page.locator('[data-pestana=sistema]').getAttribute('aria-selected'), 'true');
});

prueba('Panel: se abre, cambia de interfaz, se cierra y reinicia', async ({ page, ir, ejemplo, estoy, mando, texto }) => {
  await ir('ajustes'); await page.locator('.boton-panel').tap();
  await page.locator('[data-mando=interfaz] button', { hasText: 'Original' }).tap(); await ejemplo('Pantalla original del Lexus');
  await page.locator('[data-mando=interfaz] button', { hasText: 'Nueva' }).tap(); await estoy('ajustes');
  await page.evaluate(() => { radio.ponerVolumen(3); radio.ponerWifi(false); }); await mando('iphone', 'Sin conectar'); await mando('marcha', 'Puesta'); await mando('noMusica', 'No se lee');
  await page.locator('[data-reiniciar]').tap(); await estoy('inicio');
  assert.strictEqual(await texto('[data-volumen]'), '35'); assert.strictEqual(await texto('[data-carplay]'), 'Abrir'); assert.strictEqual(await texto('[data-titulo]'), 'Título de la canción');
  await page.locator('.panel .cerrar').tap(); await page.waitForSelector('.panel', { state: 'hidden' });
});

/* ---------- En el iPhone ---------- */
prueba('Vista completa: entera, dentro de los márgenes y sin que el botón la tape', async ({ page }) => {
  const c = await page.evaluate(() => ['radio', 'boton'].map(i => { const r = document.querySelector(i === 'radio' ? '#radio' : '.boton-panel').getBoundingClientRect(); return { x: r.left, d: r.right, y: r.top, b: r.bottom }; }));
  const [r, b] = c;
  assert(Math.abs(r.x - 59) < 1 && Math.abs(r.d - 793) < 1, `ancho útil entero: ${r.x}-${r.d}`); assert(r.y >= 0 && r.b <= 372);
  assert(b.x >= r.d && b.d <= 852, 'el botón va fuera de la radio');
});

prueba('Tamaño real: se desplaza con el dedo y los arcos mandan sobre el desplazamiento', async ({ page, mando, ir, scroll, arco, dedo, leer, lienzo, recorre }) => {
  await ir('ajustes'); await mando('vista', 'Tamaño real');
  assert(Math.abs(await page.evaluate(() => document.getElementById('radio').getBoundingClientRect().width) - 1471) < 1);
  await recorre(450, .1, .3); assert.deepStrictEqual(await scroll(), [0, 0], 'arrastrar el arco no desplaza'); assert.strictEqual((await leer()).brillo, 30);
  const pasos = (x, y, dx, dy) => Array.from({ length: 10 }, (_, i) => ({ x: x + dx * i, y: y + dy * i }));
  await dedo(pasos(700, 60, -40, 0)); await page.waitForTimeout(600); const s = await scroll(); assert(s[0] > 200, 'a los lados: ' + s);
  await dedo(pasos(700, 330, 0, -25)); await page.waitForTimeout(600); const s2 = await scroll(); assert(s2[1] > 100, 'arriba y abajo: ' + s2);
  await mando('vista', 'Completa'); await mando('vista', 'Tamaño real');
  assert.strictEqual((await leer()).volumen, 35);
});

prueba('Girar el móvil: aviso en vertical y no pierde dónde estaba', async ({ page, ir, toca, ejemplo, mando, scroll }) => {
  await ir('aplicaciones'); await toca('[data-app=galeria]'); await ejemplo('Galería');
  await mando('vista', 'Tamaño real'); await page.evaluate(() => document.getElementById('marco').scrollTo(400, 150)); await page.waitForTimeout(100);
  await page.setViewportSize({ width: 393, height: 852 });
  assert(await page.locator('#girar').isVisible()); assert(!await page.locator('.boton-panel').isVisible());
  await page.setViewportSize({ width: 852, height: 393 }); await page.waitForTimeout(100);
  assert(!await page.locator('#girar').isVisible()); await ejemplo('Galería'); assert.deepStrictEqual(await scroll(), [400, 150]);
});

prueba('En vertical, de 320 a 430 px, el aviso cabe', async ({ page }) => {
  for (const width of [320, 375, 393, 430]) {
    await page.setViewportSize({ width, height: 700 });
    assert(await page.locator('#girar').isVisible()); assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth), width);
  }
});

prueba('Reducir movimiento quita las transiciones', async ({ page }) => {
  const t = await page.evaluate(() => ['.pantalla.visible', '#ejemplo', '.panel', '#radio button'].map(s => getComputedStyle(document.querySelector(s)).transitionDuration));
  assert(t.every(x => /^0s(, 0s)*$/.test(x)), t.join(' | '));
}, { reducedMotion: 'reduce' });

/* ---------- Sin conexión y versión ---------- */
const lista = async page => { await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller); };

prueba('Funciona sin conexión después de abrirla una vez', async ({ page, srv, ir, ejemplo, volver }) => {
  await lista(page); srv.caido = true; await page.reload();
  assert(await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('200 20px Jost'); }), 'falta la letra');
  await ir('ajustes'); await ir('fabrica'); await ejemplo('Ajustes de fábrica');
}, { serviceWorkers: 'allow' });

apuntar('Una versión nueva llega sola al volver a abrirla', async ({ page }) => {
  const os = require('os'), copia = fs.mkdtempSync(path.join(os.tmpdir(), 'lexus-'));
  for (const f of ['index.html', 'pantallas.css', 'simulador.css', 'radio.js', 'pantallas.js', 'simulador.js', 'sw.js', 'manifest.json', 'letra', 'iconos']) fs.cpSync(path.join(raiz, f), path.join(copia, f), { recursive: true });
  const srv = await servir(copia);
  try {
    await page.goto(srv.url); await lista(page);
    for (const [f, a, b] of [['radio.js', 'volumen: 35', 'volumen: 21'], ['sw.js', /VERSION = ".*"/, 'VERSION = "nueva"']]) { const p = path.join(copia, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(a, b)); }
    await page.goto(srv.url);
    await page.waitForFunction(() => document.querySelector('[data-volumen]')?.textContent === '21');
    await page.waitForFunction(() => document.querySelector('.panel small').textContent === 'Versión nueva');
  } finally { srv.close(); fs.rmSync(copia, { recursive: true }); }
}, { ...IPHONE, serviceWorkers: 'allow' });

apuntar('sw.js lleva la versión de los archivos que se publican', async () => {
  const { puesta, toca } = calcularVersion();
  assert.strictEqual(puesta, toca, 'Falta ejecutar: node pruebas/version.js');
});

ejecutar({ raiz });
