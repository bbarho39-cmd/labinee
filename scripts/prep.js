// Builds the "www" folder: app page, PWA files, offline font, service worker
const fs = require('fs'), path = require('path');
const www = 'www', fonts = path.join(www, 'fonts');
fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(fonts, { recursive: true });
fs.mkdirSync(path.join(www, 'icons'), { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest']) fs.copyFileSync('src/' + f, path.join(www, f));
for (const f of fs.readdirSync('src/icons')) fs.copyFileSync('src/icons/' + f, path.join(www, 'icons', f));
const src = 'node_modules/@fontsource/tajawal/files';
const ranges = {
  arabic: 'U+0600-06FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE80-FEFC',
  latin: 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
};
let css = '';
for (const w of [400, 500, 700, 800]) for (const sub of ['arabic', 'latin']) {
  const f = `tajawal-${sub}-${w}-normal.woff2`;
  fs.copyFileSync(path.join(src, f), path.join(fonts, f));
  css += `@font-face{font-family:Tajawal;font-weight:${w};font-display:swap;src:url(fonts/${f}) format("woff2");unicode-range:${ranges[sub]}}\n`;
}
fs.writeFileSync(path.join(www, 'fonts.css'), css);
// service worker with the exact list of files to keep offline
const list = ['./'];
(function walk(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); fs.statSync(p).isDirectory() ? walk(p) : list.push(path.relative(www, p).split(path.sep).join('/')); } })(www);
const sw = fs.readFileSync('src/sw.template.js', 'utf8').replace('__V__', Date.now()).replace('__FILES__', JSON.stringify(list));
fs.writeFileSync(path.join(www, 'sw.js'), sw);
console.log('www ready,', list.length, 'files');
