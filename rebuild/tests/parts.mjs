// Arrows go one way: fails when a part of the new game reaches into one it shouldn't, or when a file holds an absolute path.
//   node rebuild/tests/parts.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../clean'), MAY = { movement: [], areas: [], world: ['areas'], styles: ['world'], rewards: [], shell: ['movement', 'world', 'areas', 'styles', 'rewards'] }; let bad = 0, n = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(root).filter(f => /\.(mjs|js)$/.test(f))) { const rel = path.relative(root, f).split(path.sep), part = rel[0], src = fs.readFileSync(f, 'utf8'); n++; if (rel.length < 2) continue; if (!MAY[part]) { bad++; console.log('unknown part', rel.join('/')); continue; }
  for (const [, to] of src.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) { const t = path.relative(root, path.resolve(path.dirname(f), to)).split(path.sep)[0]; if (t !== part && !MAY[part].includes(t)) { bad++; console.log(rel.join('/'), 'reaches into', t, '(' + to + ')'); } }
  if (part === 'movement' && /\b(document|window|THREE|navigator|localStorage)\b(?!\s*[(:?])/.test(src.replace(/\/\/.*$|\/\*[\s\S]*?\*\//gm, ''))) { bad++; console.log(rel.join('/'), 'knows about the page'); }
  if (/['"`](?:[A-Za-z]:[\\/]|\/(?:home|Users|c)\/)/.test(src)) { bad++; console.log(rel.join('/'), 'holds an absolute path'); } }
console.log(bad ? 'NOT GOOD: ' + bad : 'good: ' + n + ' files keep to their part'); process.exit(bad ? 1 : 0);
