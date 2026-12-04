'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const failures = [];
const htmlFiles = ['index.html','MiraDM__index.html','MiraDM__admin__index.html'];
for (const file of htmlFiles) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  // Only inspect static resource-bearing tags; admin templates contain dynamic HTML strings.
  const tags = [...source.matchAll(/<(?:script|link|img)\b[^>]*>/gi)].map(m=>m[0]);
  const refs = tags.flatMap(tag => [...tag.matchAll(/(?:src|href)=["']([^"']+)["']/gi)].map(m=>m[1]));
  for (const ref of refs) {
    if (/^(?:https?:|data:|#|javascript:|about:)/i.test(ref) || ref.includes('${')) continue;
    const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
    if (clean && !fs.existsSync(path.join(root,clean))) failures.push(`${file}: referência local ausente: ${ref}`);
  }
}
const miraculouses = ['joaninha','gato','raposa','tartaruga','abelha','borboleta','pavao','serpente','dragao','cavalo','coelho','rato','boi','tigre','porco','cao','galo','cabra','macaco'];
for (const slug of miraculouses) {
  for (const suffix of ['symbol.png','kwami.png','wallpaper.jpg']) {
    const file = `assets__miraculous__${slug}__${suffix}`;
    if (!fs.existsSync(path.join(root,file))) failures.push(`mídia obrigatória ausente: ${file}`);
  }
}
for (const file of ['app.js','miragames-3d.js','MiraDM__app.js','kwami-local.js','ui-enhancements.js','revolution-6.js']) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  if (!source.trim()) failures.push(`arquivo JS vazio: ${file}`);
}
if (failures.length) {
  for (const f of failures) process.stderr.write(`FALHA: ${f}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`OK: ${htmlFiles.length} páginas HTML, referências locais estáticas e ${miraculouses.length} conjuntos de mídia conferidos.\n`);
}
