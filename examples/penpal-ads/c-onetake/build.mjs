// Inlines fonts + downscaled images into one self-contained HTML. Run from examples/penpal-ads: node c-onetake/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const d = 'c-onetake/';
const b64 = f => 'data:image/webp;base64,' + readFileSync(d + '_img/' + f).toString('base64');
const imgs = { front: b64('front.webp'), back: b64('back.webp'), f1: b64('f1.webp'), f2: b64('f2.webp'), f3: b64('f3.webp') };
let html = readFileSync(d + (({v2:'src-v2.html',v3:'src-v3.html'})[process.argv[2]]||'src.html'), 'utf8');
html = html.replace('/*__FONTS__*/', () => readFileSync('shared/fonts.css', 'utf8'))
           .replace('/*__IMGS__*/', () => JSON.stringify(imgs));
writeFileSync(d + (({v2:'penpal-onetake-v2.html',v3:'penpal-onetake-v3.html'})[process.argv[2]]||'penpal-onetake.html'), html);
console.log('built', (html.length / 1024).toFixed(0) + ' KB');
