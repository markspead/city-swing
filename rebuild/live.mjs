// Puts the built game with its art and interface into a folder of the web page, as the choice "v3" on the front page.
//   node rebuild/build.mjs && node rebuild/live.mjs <checkout of main>
// Nothing in the game changes. On this trial page every level, style and outfit is open (the neon runner still has to be earned), and the menu has a way back to the front page.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..'), to = process.argv[2] && path.join(process.argv[2], 'v3'); if (!to || !fs.existsSync(path.join(process.argv[2], 'three.min.js'))) throw new Error('name the checkout of main');
if (!fs.readFileSync(path.join(root, 'three.min.js')).equals(fs.readFileSync(path.join(process.argv[2], 'three.min.js')))) throw new Error('main has another three.min.js');
let page = fs.readFileSync(path.join(here, 'play/index.html'), 'utf8'); const swap = (a, b, n) => { const k = page.split(a).length - 1; if (k !== n) throw new Error(a + ': ' + k + ' times, not ' + n); page = page.split(a).join(b); };
swap("BASE = { at: '../art/' }", "BASE = { at: 'art/' }", 1); swap("at = '../../interface/assets/'", "at = 'interface/assets/'", 1); swap('src="../../interface/', 'src="interface/', 3); swap('src="../../three.min.js"', 'src="../three.min.js"', 1);
const TRIAL = `<a id="others" href="../">Other versions</a><script>{
const make = CitySwingUI, link = document.getElementById('others');
window.CitySwingUI = Object.assign(o => { const on = o.on; return make(Object.assign({}, o, { isOpen: () => true, stylesFree: true, outfits: o.outfits.map(f => f.id === 'neon' ? f : Object.assign({}, f, { need: 0 })), on: (t, d) => { if (t === 'screen') link.hidden = d.screen !== 'home'; on(t, d); } })); }, make);
}</script>`;
swap('<script src="interface/sfx.js"></script>', '<script src="interface/sfx.js"></script>' + TRIAL, 1);
swap('</style>', '#others{position:fixed;left:calc(8px + env(safe-area-inset-left));bottom:calc(6px + env(safe-area-inset-bottom));z-index:9;color:#2b2119;font:600 15px system-ui,sans-serif;padding:13px 14px;text-decoration:none}#others[hidden]{display:none}#others:focus-visible{outline:3px solid #2b2119}</style>', 1);
swap('</head>', '<link rel="apple-touch-icon" href="../icon-180.png"><link rel="icon" href="../icon-192.png"></head>', 1);
fs.rmSync(to, { recursive: true, force: true }); fs.mkdirSync(to, { recursive: true }); fs.writeFileSync(path.join(to, 'index.html'), page); fs.cpSync(path.join(here, 'art'), path.join(to, 'art'), { recursive: true });
fs.mkdirSync(path.join(to, 'interface')); for (const f of ['look.js', 'ui.js', 'sfx.js', 'LICENSES.md', 'assets']) fs.cpSync(path.join(root, 'interface', f), path.join(to, 'interface', f), { recursive: true });
console.log('v3 written, ' + Math.round(page.length / 1024) + ' KB page');
