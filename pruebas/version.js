/* Pone en sw.js una versión nueva si ha cambiado algún archivo de la app. Ejecutar antes de cada commit que se publique. */
'use strict';
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const raiz = path.join(__dirname, '..'), leer = f => fs.readFileSync(path.join(raiz, f));
function calcular() {
  const sw = leer('sw.js').toString(), h = createHash('sha256').update(sw.replace(/const VERSION = ".*"/, ''));
  for (const f of JSON.parse(sw.match(/const APP = (\[[^\]]*\])/)[1])) h.update(f).update(leer(f));
  return { sw, puesta: sw.match(/const VERSION = "(.*)"/)[1], toca: h.digest('hex').slice(0, 8) };
}
module.exports = calcular;
if (require.main === module) {
  const { sw, puesta, toca } = calcular();
  if (puesta !== toca) fs.writeFileSync(path.join(raiz, 'sw.js'), sw.replace(/const VERSION = ".*"/, `const VERSION = "${toca}"`));
  console.log('Versión ' + toca);
}
