// Puts the new game together into one page: rebuild/play/index.html. Open that file, no server needed.
//   node rebuild/build.mjs
// It fails when a part reaches where it shouldn't (tests/parts.mjs).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const own = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
export function bundle(entry, name) { // all files an entry needs, as one script; with a name, what the entry exports is put on window under it
  const done = new Map(), out = []; let n = 0; const id = take(entry); return { code: "'use strict';\n(() => {\n" + out.join('\n') + (name ? '\nwindow.' + name + ' = ' + id + ';' : '') + '\n})();', n };
function take(file) {
  if (done.has(file)) { const d = done.get(file); if (!d) throw new Error('a circle of imports through ' + path.relative(here, file)); return d; } done.set(file, null); let src = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); const heads = [], names = [];
  src = src.replace(/^import (.+?) from '(\.[^']+)';?(?=\s|$)|(?<=; )import (.+?) from '(\.[^']+)';?/gm, (all, a, b, c, d) => { const what = a || c, from = take(path.resolve(path.dirname(file), b || d)); heads.push(what[0] === '{' ? 'const ' + what.replace(/ as /g, ': ') + ' = ' + from + ';' : 'const ' + what + ' = ' + from + '.default;'); return ''; });
  src = src.replace(/^export default /gm, () => { names.push('default: $d'); return 'const $d = '; }).replace(/^export (const|let|function\*?|class) /gm, (all, k) => k + ' '); for (const [, k, rest] of fs.readFileSync(file, 'utf8').matchAll(/^export (const|let|function\*?|class) (.*)$/gm)) { if (k === 'const' || k === 'let') names.push(...top(rest)); else names.push(rest.match(/^[\w$]+/)[0]); }
  if (/^\s*(import|export)\s/m.test(src)) throw new Error('a line this build does not understand in ' + path.relative(here, file)); const id = '$' + n++; out.push('/* ' + path.relative(here, file).split(path.sep).join('/') + ' */ const ' + id + ' = (() => { ' + heads.join(' ') + '\n' + src.trim() + '\nreturn { ' + names.join(', ') + ' }; })();'); done.set(file, id); return id;
}
}
function top(line) { const r = []; let d = 0, s = null, at = true; for (let i = 0; i < line.length; i++) { const c = line[i]; if (s) { if (c === '\\') i++; else if (c === s) s = null; continue; } if (c === '/' && line[i + 1] === '/') break; if (c === "'" || c === '"' || c === '`') { s = c; continue; } if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ';' && !d) break; else if (c === ',' && !d) at = true; else if (at && !d && /[\w$]/.test(c)) { r.push(line.slice(i).match(/^[\w$]+/)[0]); i += r[r.length - 1].length - 1; at = false; } } return r; }
if (own) {
  const ok = spawnSync(process.execPath, [path.join(here, 'tests/parts.mjs')], { encoding: 'utf8' }); process.stdout.write(ok.stdout); if (ok.status) process.exit(1);
  const { code, n } = bundle(path.join(here, 'clean/shell/main.mjs')); new Function(code); fs.mkdirSync(path.join(here, 'play'), { recursive: true }); const page = fs.readFileSync(path.join(here, 'page.html'), 'utf8').replace('/*GAME*/', () => code.replace(/<\/script/g, '<\\/script')); fs.writeFileSync(path.join(here, 'play/index.html'), page); console.log('built rebuild/play/index.html, ' + Math.round(page.length / 1024) + ' KB, ' + n + ' files');
}
