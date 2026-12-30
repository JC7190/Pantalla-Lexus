'use strict';
const HORA = new Date('2026-12-30T22:08:20+01:00');
const IPHONE = { viewport: { width: 852, height: 393 }, hasTouch: true, isMobile: true };
/** Va a una pantalla como lo haría el dedo, partiendo de cero. Se ejecuta dentro de la página. */
function preparar(id) {
  document.querySelector('[data-reiniciar]').click();
  if (id !== 'inicio') document.querySelector(`[data-pantalla=inicio] [data-ir=${id}]`).click();
}
/** Los márgenes seguros del iPhone 14 Pro en horizontal, que el navegador de pruebas no tiene. */
async function margenes(page) {
  await page.addStyleTag({ content: ':root{--izq:59px;--der:59px;--arr:0px;--aba:21px}' });
  await page.waitForFunction(() => Math.abs(document.getElementById('radio').getBoundingClientRect().width - 734) < 1, null, { polling: 50 });
}
module.exports = { HORA, IPHONE, preparar, margenes };
