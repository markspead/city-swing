"""Packs one area's baked finish (AREA.json, .bin, _color.png, _light.png) into rebuild/art/cardboard/finish-ID.js, a plain script the page loads when it needs it.
   python3 rebuild/tools/take-finish.py <folder with the four files> <their name> <the game's name for the area>      e.g.  .../finish/city city city      (tall mountain pieces: .../tall/peak peak peak mt_arch=mt_vault)
Colour goes as webp. The light picture holds three separate things in red, green and blue, so it must not lose colour detail: it goes as webp that keeps every channel."""
import sys, os, io, json, base64, struct
from PIL import Image
d, name, area = sys.argv[1:4]; p = lambda e: os.path.join(d, name + e)
def webp(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', method=6, **k); return b.getvalue()
col = Image.open(p('_color.png')).convert('RGB'); lig = Image.open(p('_light.png')).convert('RGB'); j = json.load(open(p('.json'))); raw = open(p('.bin'), 'rb').read()
# two sets may not use one name, or the one that loads last draws both: old=new on the command line renames a piece
for q in sys.argv[4:]:
    if '=' in q: old, new = q.split('='); j['pieces'][new] = j['pieces'].pop(old)
c = webp(col, quality=86); l = webp(lig, lossless=True, quality=60) if '--exact' in sys.argv else None
if l is None: # the three channels stand side by side in one grey picture: small, and nothing runs together
    r, g, b = lig.split(); w, h = lig.size; s = Image.new('L', (w * 3, h)); s.paste(r, (0, 0)); s.paste(g, (w, 0)); s.paste(b, (w * 2, 0)); l = webp(s.convert('RGB'), quality=84)
u = lambda b: 'data:image/webp;base64,' + base64.b64encode(b).decode()
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../art/cardboard/finish-' + area + '.js'); t = "(window.WhiplineArt ||= {})['cardboard/finish-" + area + "'] = { id: '" + area + "', json: " + json.dumps(j, separators=(',', ':')) + ", bin: '" + base64.b64encode(raw).decode() + "', color: '" + u(c) + "', light: '" + u(l) + "', size: " + json.dumps(col.size) + " };\n"
open(out, 'w').write(t); print(area, len(j['pieces']), 'pieces', col.size, lig.size, 'colour', len(c) // 1000, 'light', len(l) // 1000, 'bin', len(raw) // 1000, 'file', len(t) // 1000, 'KB')
