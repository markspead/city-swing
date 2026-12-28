// Every place there is. Data only: a place says what stands where, never how it works.
import district from './district-data.mjs'; import fixes from './district-fixes.mjs'; import cliff from './cliff-data.mjs'; import seeds from './seeds.mjs'; import { PROOF } from './proof.mjs';
for (const [i, change] of fixes) Object.assign(district.pieces[0].at[i], change);
export const SECTIONS = { district: { area: 'city', name: 'Open district', ...district }, cliff: { area: 'city', name: 'Wind cliff', ...cliff }, ...PROOF };
for (const id in SECTIONS) { SECTIONS[id].id = id; if (seeds[id]) SECTIONS[id].seed = seeds[id]; }
