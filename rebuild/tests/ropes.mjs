// The rope skins: does every one in the menu have its pieces in the finished look, and does each open for what it says?   node rebuild/tests/ropes.mjs
import fs from 'node:fs'; import { load, make } from '../../interface/tests/stand-in.mjs'; load(); let bad = 0; const is = (what, v) => { console.log((v ? 'good  ' : 'BAD   ') + what); if (!v) bad++; };
const { ROPES, AREAS } = globalThis.CitySwingLook, here = f => fs.readFileSync(new URL('../art/cardboard/' + f, import.meta.url), 'utf8'), look = here('look.js'), kit = here('kit-ropes.js'); globalThis.window ||= globalThis; new Function('window', kit)(globalThis.window);
const pack = globalThis.window.WhiplineArt['cardboard/kit-ropes'], body = look.slice(look.indexOf('Object.assign(ROPES,')).slice(0, 2500);
is('one rope for each of the ' + AREAS.length + ' areas, one for beating the developer, one for everybody', AREAS.every((a, i) => ROPES.filter(r => r.area === i).length === 1) && ROPES.filter(r => r.beat).length === 1 && ROPES.filter(r => r.area === undefined && !r.beat).length === 1);
for (const r of ROPES.filter(r => r.bit)) is(r.name + ' has its pieces', new RegExp('\\b' + r.id + ':').test(body));
is('the pieces are there', pack.bin.length > 10000);
const open = (save, id) => { const m = make('wide'), u = m.ui; Object.assign(u.save.stars, save.stars || {}); Object.assign(u.save.awards, save.awards || {}); u.save.rope = 'string'; u.go('outfits', 1); m.run(.4); m.tap('t-rope'); m.run(.4); const h = u.hits.find(h => h.id === 's-' + id); if (!h) return null; u.save.rope = 'string'; m.tap('s-' + id); m.run(.2); return u.save.rope === id; };
const stars = (k, n, last = 1) => Object.fromEntries(Array.from({ length: n }, (_, i) => [k + (i + 1), [1, 1, i === n - 1 ? last : 1]]));
try { is('44 stars in the city leave its rope shut', open({ stars: stars('city', 15, 0) }, 'city') === false); is('45 open it', open({ stars: stars('city', 15) }, 'city') === true); } catch (e) { is('the menu opens: ' + e.message, false); }
console.log(bad ? bad + ' NOT GOOD' : 'all good'); process.exit(bad ? 1 : 0);
