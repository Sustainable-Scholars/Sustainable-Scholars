// Inlines fonts + downscaled images into src.html -> penpal-slow.html
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const A = '../assets/';
const img = (f, w, fmt = 'webp') => {
  const out = execFileSync('convert', [A + f, '-resize', w + 'x', '-quality', '88', fmt + ':-'], { maxBuffer: 1 << 26 });
  return `data:image/${fmt};base64,` + out.toString('base64');
};
let h = readFileSync(process.argv[2] || 'src.html', 'utf8');
const rep = (k, v) => { h = h.split(k).join(v); };
rep('/*FONTS*/', readFileSync('../shared/fonts.css', 'utf8'));
rep('__FRONT__', img('card-hello.png', 900));
rep('__BACK__', img('card-hello-back.png', 900));
rep('__LOGO__', img('logo-wordmark.png', 640, 'png'));
rep('__F1__', img('face-1.png', 120));
rep('__F2__', img('face-2.png', 120));
rep('__F3__', img('face-3.png', 120));
writeFileSync(process.argv[3] || 'penpal-slow.html', h);
console.log('built', (h.length / 1024).toFixed(0) + ' KB');
