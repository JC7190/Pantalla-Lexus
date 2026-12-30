/* Capturas de las cuatro pantallas a 1920 × 720 junto a los PNG de diseno/, y del iPhone 14 Pro en las dos vistas.
   Uso: node pruebas/capturas.js carpeta-de-salida */
'use strict';
const fs = require('fs'), path = require('path');
const { servir, navegador } = require('./base.js');
const { HORA, IPHONE, preparar, margenes } = require('./comun.js');
(async () => {
  const raiz = path.join(__dirname, '..'), sale = path.resolve(process.argv[2] || 'capturas');
  fs.mkdirSync(sale, { recursive: true });
  const srv = await servir(raiz), nav = await navegador().launch();
  const abrir = async op => {
    const ctx = await nav.newContext({ locale: 'es-ES', timezoneId: 'Europe/Madrid', serviceWorkers: 'block', reducedMotion: 'reduce', ...op });
    const page = await ctx.newPage();
    await page.clock.install({ time: HORA }); await page.clock.pauseAt(HORA);
    await page.goto(srv.url); await page.evaluate(() => document.fonts.ready);
    return page;
  };
  const page = await abrir({ viewport: { width: 1966, height: 720 } });
  await page.addStyleTag({ content: '#luz{display:none}' });   // se compara el dibujo, no el brillo de la pantalla
  for (const id of ['inicio', 'musica', 'aplicaciones', 'ajustes']) {
    await page.evaluate(preparar, id);
    const bytes = await page.screenshot({ path: path.join(sale, id + '.png'), clip: { x: 0, y: 0, width: 1920, height: 720 } });
    // Diferencia por píxel (0-255) con el PNG del diseño
    const dif = await page.evaluate(async ([a, b]) => {
      const datos = async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = 1920; c.height = 720; const x = c.getContext('2d'); x.drawImage(i, 0, 0); return x.getImageData(0, 0, 1920, 720).data; };
      const [p, q] = [await datos(a), await datos(b)]; let suma = 0, lejos = 0;
      for (let i = 0; i < p.length; i += 4) { const d = Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])); suma += d; if (d > 24) lejos++; }
      return { media: (suma / (p.length / 4)).toFixed(3), pixelesDistintos: lejos };
    }, [bytes.toString('base64'), fs.readFileSync(path.join(raiz, 'diseno', id + '.png')).toString('base64')]);
    console.log(id, dif);
  }
  const movil = await abrir({ ...IPHONE, deviceScaleFactor: 3 });
  await margenes(movil);
  for (const real of [false, true]) for (const id of ['inicio', 'musica', 'aplicaciones', 'ajustes']) {
    await movil.evaluate(preparar, id);
    await movil.evaluate(i => document.querySelector(`[data-mando=vista] [data-i="${i}"]`).click(), +real);
    await movil.screenshot({ path: path.join(sale, `iphone-${real ? 'real' : 'completa'}-${id}.png`) });
  }
  await movil.locator('.boton-panel').tap();
  await movil.screenshot({ path: path.join(sale, 'iphone-panel.png') });
  await nav.close(); srv.close();
})();
