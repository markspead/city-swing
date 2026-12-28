// Art files are plain scripts that put themselves on window.WhiplineArt under their name. They come when something needs them, each one once.
const loads = new Map(), box = () => window.WhiplineArt ||= {};
export const BASE = { at: '../art/' };
export const file = name => { let p = loads.get(name); if (!p) loads.set(name, p = new Promise((ok, no) => { if (box()[name]) return ok(box()[name]); const e = document.createElement('script'); e.src = BASE.at + name + '.js'; e.onload = () => box()[name] ? ok(box()[name]) : no(new Error(name)); e.onerror = () => { loads.delete(name); e.remove(); no(new Error(name)); }; document.head.append(e); })); return p; };
export const bytes = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return u.buffer; };
