// Every place there is. Data only: a place says what stands where, never how it works.
import district from './district-data.mjs'; import cliff from './cliff-data.mjs'; import { PROOF } from './proof.mjs';
export const SECTIONS = { district: { area: 'city', name: 'Open district', ...district }, cliff: { area: 'city', name: 'Wind cliff', ...cliff }, ...PROOF };
for (const id in SECTIONS) SECTIONS[id].id = id;
