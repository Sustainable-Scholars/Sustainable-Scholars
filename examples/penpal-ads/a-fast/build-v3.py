#!/usr/bin/env python3
# Assembles a self-contained penpal-fast-v3.html from src-v3/ + shared/fonts.css + downscaled assets (base64 webp).
import base64, io, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(here)
A = os.path.join(root, 'assets')
def uri(fn, w, q=86):
    im = Image.open(os.path.join(A, fn)).convert('RGBA')
    h = round(im.height * w / im.width)
    im = im.resize((w, h), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
imgs = {
 'hello': uri('card-hello.png', 900), 'back': uri('card-hello-back.png', 900),
 'azure': uri('card-hello-azure.png', 560), 'bonjour': uri('card-bonjour.png', 560),
 'bomdia': uri('card-bomdia.png', 560), 'plum': uri('card-hello-plum.png', 560),
 'logo': uri('logo-wordmark.png', 520),
 'face1': uri('face-1.png', 140), 'face2': uri('face-2.png', 140), 'face3': uri('face-3.png', 140),
}
rd = lambda p: open(os.path.join(here, 'src-v3', p), encoding='utf8').read()
fonts = open(os.path.join(root, 'shared', 'fonts.css'), encoding='utf8').read()
js = rd('app.js') + '\n' + rd('audio.js')
js = js.replace('__IMGS__', '{' + ','.join('%s:"%s"' % (k, v) for k, v in imgs.items()) + '}')
html = rd('index.html').replace('/*FONTS*/', fonts).replace('/*CSS*/', rd('style.css')).replace('/*JS*/', js)
out = os.path.join(here, 'penpal-fast-v3.html')
open(out, 'w', encoding='utf8').write(html)
print('wrote', out, round(len(html) / 1024), 'KB')
