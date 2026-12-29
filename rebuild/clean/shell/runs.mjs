// Keeps his best run of every level on this device: every input as it came, so a check can fly it again to the last digit, and the way he took, twenty times a second, so it can be raced as a ghost.
// The list comes out as one file. tests/record.mjs reads the inputs of it (RUNS=), tests/track.mjs turns one run into a ghost.
const GAP = 0.05, n = (v, d) => Math.round(v * d) / d, b64 = a => { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
export function createRuns(build) {
  let db = null, cur = null; const R = {}, open = new Promise(ok => { try { const q = indexedDB.open('whipline-runs', 1); q.onupgradeneeded = () => q.result.createObjectStore('best', { keyPath: 'key' }); q.onsuccess = () => { db = q.result; ok(db); }; q.onerror = () => ok(null); } catch (e) { ok(null); } });
  const ask = (mode, f) => open.then(() => new Promise(ok => { if (!db) { ok(null); return; } try { const q = f(db.transaction('best', mode).objectStore('best')); q.onsuccess = () => ok(q.result ?? true); q.onerror = () => ok(null); } catch (e) { ok(null); } }));
  // a run starts: what: { key, id, skill, hard, wait, seed, fall: which fall he flies with, 1 the one before Dec 29 }
  R.start = what => { cur = what.key ? { ...what, dt: [], x: [], y: [], b: [], rows: [], next: 0 } : null; };
  // one picture: called right before the movement takes the inputs
  R.input = (dt, i) => { if (!cur) return; cur.dt.push(dt); cur.x.push(i.x); cur.y.push(i.y); cur.b.push((i.grab ? 1 : 0) | (i.skill ? 2 : 0) | (i.press ? 4 : 0) | (i.let ? 8 : 0) | (i.side === 1 ? 16 : i.side === -1 ? 32 : i.side === 2 ? 48 : 0)); if (cur.dt.length > 60000) cur = null; };
  // and after it
  R.at = (m, last) => { if (!cur) return; const P = m.P, q = P.rope; while (P.time > 0 && (P.time >= cur.next - 1e-9 || last)) { cur.rows.push([n(P.p.x, 100), n(P.p.y, 100), n(P.p.z, 100), n(P.v.x, 10), n(P.v.y, 10), n(P.v.z, 10), q ? m.SL.on ? 2 : 1 : m.WR.side ? m.WR.side > 0 ? 3 : 4 : m.GR.on ? m.ROL.t > 0 ? 6 : 5 : P.dashT > 0 ? 7 : 0, ...(q ? [n(q.px, 10), n(q.py, 10), n(q.pz, 10)] : [])]); cur.next += GAP; if (last) break; } };
  // he arrived. Only a better one replaces what is there
  R.done = async time => { const c = cur; cur = null; if (!c) return false; if (c.fall > 1) c.key += ' fall ' + c.fall; /* a best with the old fall stays beside it */ const old = await ask('readonly', s => s.get(c.key)); if (old && old.time <= time) return false;
    const { dt, x, y, b, rows, next, ...head } = c; return !!await ask('readwrite', s => s.put({ ...head, time, build, on: new Date().toISOString().slice(0, 16), n: dt.length, dt: b64(new Float64Array(dt)), jx: b64(new Float64Array(x)), jy: b64(new Float64Array(y)), fl: b64(new Uint8Array(b)), gap: GAP, rows })); };
  R.all = () => ask('readonly', s => s.getAll()).then(l => Array.isArray(l) ? l : []);
  // the file, on a phone through its own share sheet, on a computer as a download. Says how many runs went into it
  R.out = async () => { const list = await R.all(); if (!list.length) return 0; const text = JSON.stringify({ game: 'whipline', build, runs: list }), name = 'whipline-runs-' + new Date().toISOString().slice(0, 10) + '.json', file = typeof File === 'function' ? new File([text], name, { type: 'application/json' }) : null;
    if (navigator.maxTouchPoints > 1 && file && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return list.length; } catch (e) { if (e.name === 'AbortError') return -1; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); return list.length; };
  return R;
}
