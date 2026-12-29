// Puts the built game with its art and interface into a folder of the web page, as v3, which the site's own address opens at once.
//   node rebuild/build.mjs && node rebuild/live.mjs <checkout of main>
// Nothing in the game changes. On this trial page every level, style and outfit is open (the neon runner still has to be earned).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createHash } from 'node:crypto';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..'), to = process.argv[2] && path.join(process.argv[2], 'v3'); if (!to || !fs.existsSync(path.join(process.argv[2], 'three.min.js'))) throw new Error('name the checkout of main');
if (!fs.readFileSync(path.join(root, 'three.min.js')).equals(fs.readFileSync(path.join(process.argv[2], 'three.min.js')))) throw new Error('main has another three.min.js');
let page = fs.readFileSync(path.join(here, 'play/index.html'), 'utf8'); const swap = (a, b, n) => { const k = page.split(a).length - 1; if (k !== n) throw new Error(a + ': ' + k + ' times, not ' + n); page = page.split(a).join(b); };
swap("BASE = { at: '../art/' }", "BASE = { at: 'art/' }", 1); swap("at = '../../interface/assets/'", "at = 'interface/assets/'", 1); swap('src="../../interface/', 'src="interface/', 3); swap('src="../../three.min.js"', 'src="../three.min.js"', 1);
// every file's address carries what is in it, so a phone never mixes a new page with an old file it kept
const sum = f => createHash('sha256').update(fs.readFileSync(f)).digest('hex').slice(0, 8), marks = {}; for (const d of fs.readdirSync(path.join(here, 'art'))) for (const f of fs.readdirSync(path.join(here, 'art', d))) if (f.endsWith('.js')) marks[d + '/' + f.slice(0, -3)] = sum(path.join(here, 'art', d, f));
swap("e.src = BASE.at + name + '.js'", "e.src = BASE.at + name + '.js?' + (" + JSON.stringify(marks) + "[name] || '')", 1);
for (const f of ['look', 'ui', 'sfx']) swap('src="interface/' + f + '.js"', 'src="interface/' + f + '.js?' + sum(path.join(root, 'interface', f + '.js')) + '"', 1);
const NO = 1 + +(/city-swing-v(\d+)/.exec(fs.readFileSync(path.join(to, '../sw.js'), 'utf8')) || [0, 0])[1]; // the number ship.sh gives the cache right after this
const TRIAL = `<p id="trouble" hidden></p><script>{
window.WHIPLINE = ${NO}; // stands in Settings, so he can see which build he has
const trouble = document.getElementById('trouble'), say = t => { if (document.getElementById('glass')) return; trouble.textContent = t; trouble.hidden = false; }; // only while the game hasn't started
addEventListener('error', e => { if (e.message) say(/webgl/i.test(e.message) ? 'This browser could not start 3D graphics, so the game can’t run in it.' : 'The game did not start: ' + e.message); });
if (/[?&]blind\\b/.test(location.search)) { // for checking the page in a browser without 3D graphics: everything runs, only the 3D picture stays empty
  const real = HTMLCanvasElement.prototype.getContext, K = window.WebGL2RenderingContext || {}, L = new Map(), P = { VERSION: 'WebGL 2.0', SHADING_LANGUAGE_VERSION: 'WebGL GLSL ES 3.00', VENDOR: '', RENDERER: '' };
  const fake = c => { const own = { canvas: c, drawingBufferWidth: c.width, drawingBufferHeight: c.height, getParameter: k => { for (const n in P) if (K[n] === k) return P[n]; return k === K.SCISSOR_BOX || k === K.VIEWPORT ? [0, 0, c.width, c.height] : 4096; }, getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }), getExtension: () => ({}), getContextAttributes: () => ({ alpha: true }), getShaderParameter: () => true, getProgramParameter: (p, k) => k === K.LINK_STATUS ? true : 0, getShaderInfoLog: () => '', getProgramInfoLog: () => '', getError: () => 0, checkFramebufferStatus: () => K.FRAMEBUFFER_COMPLETE, getUniformLocation: () => null, getAttribLocation: () => -1, isContextLost: () => false, getSupportedExtensions: () => [] };
    return new Proxy(own, { getPrototypeOf: () => K.prototype || null, get: (o, n) => n in o ? o[n] : n in K ? K[n] : typeof n === 'string' && /^create|^fence/.test(n) ? () => ({}) : () => undefined }); };
  HTMLCanvasElement.prototype.getContext = function (t, a) { if (!/webgl/.test(t)) return real.call(this, t, a); if (!L.has(this)) L.set(this, fake(this)); return L.get(this); };
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js', { updateViaCache: 'none' }).catch(() => {}); // it holds the whole game, so it opens without a network and as an app
const make = CitySwingUI;
window.CitySwingUI = Object.assign(o => { return make(Object.assign({}, o, { isOpen: () => true, stylesFree: true, outfits: o.outfits.map(f => f.id === 'neon' ? f : Object.assign({}, f, { need: 0 })) })); }, make);
}</script>`;
{ const at = page.match(/<script src="interface\/sfx\.js[^>]*><\/script>/)[0]; swap(at, at + TRIAL, 1); }
swap('</style>', '#install[hidden]{display:none}#install{position:fixed;right:env(safe-area-inset-right);top:env(safe-area-inset-top);z-index:9;color:#2b2119;background:none;border:0;font:600 13px system-ui,sans-serif;padding:14px;cursor:pointer}#install:focus-visible{outline:3px solid #2b2119}#trouble{position:fixed;inset:0;margin:auto;height:fit-content;padding:0 24px;text-align:center}</style>', 1);
swap('</head>', '<link rel="manifest" href="../manifest.webmanifest"><meta name="theme-color" content="#157a86"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><link rel="apple-touch-icon" href="../whipline-180.png"><link rel="icon" href="../whipline-192.png"></head>', 1);
fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(path.join(to, 'index.html'), page); fs.cpSync(path.join(here, 'art'), path.join(to, 'art'), { recursive: true });
fs.mkdirSync(path.join(to, 'interface')); for (const f of ['look.js', 'ui.js', 'sfx.js', 'LICENSES.md', 'assets']) fs.cpSync(path.join(root, 'interface', f), path.join(to, 'interface', f), { recursive: true });
const files = fs.readdirSync(to, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.relative(to, path.join(f.parentPath || f.path, f.name)).split(path.sep).join('/')); // files.html asks the server for every file and says how many answer
fs.writeFileSync(path.join(to, 'files.html'), '<!doctype html><meta charset="utf-8"><title>Files</title><p id="p">Asking</p><script>const L = ' + JSON.stringify(files) + ', bad = []; let n = 0; Promise.all(L.map(f => fetch(f, { method: "HEAD", cache: "no-store" }).then(r => { r.ok ? n++ : bad.push(f + " " + r.status); }, () => bad.push(f)))).then(() => { document.getElementById("p").textContent = n + " of " + L.length + " files answer. " + bad.join(", "); });</script>');
console.log('v3 written, ' + Math.round(page.length / 1024) + ' KB page');
