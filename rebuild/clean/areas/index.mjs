// Every place there is. Data only: a place says what stands where, never how it works.
import district from './district-data.mjs'; import fixes from './district-fixes.mjs'; import cliff from './cliff-data.mjs'; import seeds from './seeds.mjs'; import { PROOF } from './proof.mjs';
import { LAID } from './laid.mjs'; import { ROWS } from './level-data.mjs'; import { make } from './ideas.mjs';
import { CITY } from './city.mjs'; import { DESERT } from './desert.mjs'; import { MOUNTAINS } from './mountains.mjs'; import { HORN } from './horn.mjs'; import { NARROWS } from './narrows.mjs'; import { FREEZER } from './freezer.mjs'; import { IDOL } from './idol.mjs'; import { SINKHOLE } from './sinkhole.mjs'; import { CASTOFF } from './castoff.mjs'; import { RIDES } from './rides.mjs'; import { LAB } from './lab.mjs'; import { DESCENT } from './descent.mjs'; import { CAVEIN } from './cavein.mjs'; import { ROOMS } from './lessons.mjs'; import { JUNGLE } from './jungle.mjs'; import { ICE } from './ice.mjs'; import { SHIPYARD } from './shipyard.mjs'; import { DUNES } from './dunes.mjs'; import { ATLANTIS } from './atlantis.mjs'; import { STEAM } from './steam.mjs';
for (const [i, change] of fixes) Object.assign(district.pieces[0].at[i], change);
// past the goal the top of the cliff closes to its full width, so whoever flies on in endless mode arrives on the next place's ground and not under it
cliff.pieces.push({ kit: 'put', at: [{ x: -70, z: 1335, w: 42, d: 150, h: 233.9, y0: 0, level: 0, roof: 1, cliff: 1, kind: 'rock', tone: 2 }] });
// behind the last row the district goes on: nobody gets there
district.pieces.push({ kit: 'beyond', from: -10, to: 1290, h: [22, 84], w: [22, 42], d: [20, 34], gap: 27, near: 116 });
// the eight areas beside the city: their own places come from the art, the levels made out of ideas keep the wider ones
const WIDER = { ...DESERT, ...MOUNTAINS, ...JUNGLE, ...ICE, ...SHIPYARD, ...DUNES, ...ATLANTIS, ...STEAM };
export const SECTIONS = { district: { area: 'city', name: 'Open district', ...district }, cliff: { area: 'city', name: 'Wind cliff', ...cliff }, ...CITY, ...DESERT, ...MOUNTAINS, ...JUNGLE, ...ICE, ...SHIPYARD, ...DUNES, ...ATLANTIS, ...STEAM, ...PROOF };
Object.assign(SECTIONS, LAID); SECTIONS.horn = HORN; SECTIONS.narrows = NARROWS; SECTIONS.freezer = FREEZER; SECTIONS.idol = IDOL; SECTIONS.sinkhole = SINKHOLE; SECTIONS.castoff = CASTOFF; Object.assign(SECTIONS, RIDES); SECTIONS.lab = LAB; SECTIONS.descent = DESCENT; SECTIONS.cavein = CAVEIN; Object.assign(SECTIONS, ROOMS);
// the levels stand beside the places, but endless mode never goes through them
for (const L of Object.values(ROWS)) for (const l of L) if (typeof l !== 'string') SECTIONS[l[0] + '-' + l[1]] = make(WIDER[l[0]] || SECTIONS[l[0]], l[1], l[2], LAID[l[0]]);
for (const id in SECTIONS) { SECTIONS[id].id = id; if (seeds[id]) SECTIONS[id].seed = seeds[id]; }
export const PLACES = Object.keys(SECTIONS).filter(id => !SECTIONS[id].level && !SECTIONS[id].ride), LEVELED = Object.keys(SECTIONS).filter(id => SECTIONS[id].level);
export const AREAS = [['city', 'City', ['district', 'plunge', 'drain', 'tunnel', 'rooftops', 'cliff']], ['desert', 'Desert canyon', Object.keys(DESERT)], ['mountains', 'Mountains', Object.keys(MOUNTAINS)], ['jungle', 'Jungle temple', Object.keys(JUNGLE)], ['ice', 'Ice caves', Object.keys(ICE)], ['shipyard', 'Shipyard', Object.keys(SHIPYARD)], ['dunes', 'Buried desert city', Object.keys(DUNES)], ['atlantis', 'Atlantis', Object.keys(ATLANTIS)], ['steam', 'Steampunk', Object.keys(STEAM)]];
