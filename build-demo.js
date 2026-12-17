// يبني demo.html: ملف واحد يعمل دون خادم ودون تخزين دائم، للمعاينة فقط
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const walk = (d, p = '') => fs.readdirSync(path.join(d, p), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d, p + e.name + '/') : [p + e.name]);
const files = walk(path.join(root, 'public/brand'));
const mime = { jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };
const data = f => `data:${mime[f.split('.').pop()]};base64,` + fs.readFileSync(path.join(root, 'public/brand', f)).toString('base64');
const js = s => `<script>${s.replace(/<\/script/gi, '<\\/script')}</script>`;

const imgs = Object.fromEntries(files.filter(f => f.endsWith('.jpg')).map(f => ['brand/' + f, data(f)]));
const memory = `
window.IMG = ${JSON.stringify(imgs)};
(() => { const m = new Map(); const mem = { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) };
  try { Object.defineProperty(window, 'localStorage', { value: mem, configurable: true }); } catch (e) { /* ignore */ } })();`;
const after = `
window.ASSET = n => IMG['brand/' + n];
(() => { const deep = v => typeof v === 'string' ? (IMG[v] || v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
  const call = Api.call.bind(Api); Api.call = async (a, b) => deep(await call(a, b)); })();`;

let html = files.reduce((c, f) => c.split('brand/' + f).join(data(f)), read('public/index.html'))
  .replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n/g, '')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + files.reduce((c, f) => c.split('brand/' + f).join(data(f)), read('public/style.css')) + '</style>')
  .replace('<script src="boot.js"></script>', () => js(memory) + js(read('catalog.js')) + js(read('core.js')) + js(read('android/boot.js')) + js(after))
  .replace('<script src="app.js"></script>', () => js(read('public/app.js')));
fs.writeFileSync(path.join(root, 'demo.html'), html);
console.log('demo.html', html.length);
