// What he has reached, kept in one place on this device. Versioned, so a later change can bring an older save along. The old build's save is read once and never written.
const KEY = 'city-swing-2', OLD = 'city-swing-lab', FRESH = { v: 1, skill: 'dash', style: 'cardboard', hard: false, invert: true, mouse: 1, wide: null, first: false, sound: true, times: {}, far: {}, old: null };
export function createSave(store) {
  let S = null; try { S = JSON.parse(store.getItem(KEY)); } catch (e) { /* start fresh */ }
  if (!S || S.v !== FRESH.v) { S = { ...FRESH, ...(S || {}), v: FRESH.v }; try { const o = JSON.parse(store.getItem(OLD)); if (o) S.old = { from: OLD, save: o }; } catch (e) { /* none */ } } else S = { ...FRESH, ...S };
  S.keep = () => { try { store.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: play on, nothing is kept */ } };
  S.time = (id, t) => { const b = S.times[id], best = b === undefined || t < b; if (best) { S.times[id] = Math.round(t * 1000) / 1000; S.keep(); } return best; }; S.reach = (id, m) => { if (!(S.far[id] >= m)) { S.far[id] = Math.round(m); S.keep(); return true; } return false; };
  return S;
}
