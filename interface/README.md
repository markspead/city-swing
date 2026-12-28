# Whipline menus and interface

One canvas that draws every menu and everything on screen during a run. It never moves the player and never decides a result: the game tells it what happened, it answers with what was pressed. No movement code is touched. No dependencies. Works offline.

These are the files the game needs. The clickable demo and the Blender sources they were made with are not in this repository.

## What goes in
```js
const ui = CitySwingUI({
  canvas,                                  // a canvas over the game's own, transparent during a run
  save,                                    // plain object, see "Save"
  on(type, data) {},                       // what was pressed, see "What comes out"
  sound(name) {},                          // e.g. CitySwingSounds().play
  hero(q, dt) { return { img, x, y, w, h } },  // your runner for the menus: q has x, y (his hand), s (height), pose, a (lean), yaw, spin, outfit, colors
  medals: (area, level) => [15, 20, 25],   // gold, silver, bronze in seconds
  devTime: (area, level) => 11.80 || null, // a level without one shows nothing
  isOpen: (area, level) => true,           // leave out for the built-in rule
  stylesFree: false                        // true makes the art styles free, false unlocks them with stars
});
for (const n in pictures) ui.picture(n, image);   // names in look.js, files in assets/
ui.style('cardboard');                            // concrete, giants, lamplit, habitat
ui.resize(cssWidth, cssHeight, pixelRatio, { t, r, b, l }, isPc);   // safe areas in css px
ui.frame(dt);                                     // once a frame, after the game has drawn
```
Fonts are loaded by the page under the names in `look.js` (`FONTS`).

**Input:** `ui.down(x, y)` gives back true when the interface took the press, otherwise it is yours. `ui.move`, `ui.up`, `ui.key(code)` (true when used). During a run `ui.zones` says where stick, grab, power and side dash are drawn, in units of `ui.size.K` css px.

**During a run, every frame:** `ui.hud({ on, kind: 'level' | 'endless', pads, arc, time, progress, ghost, speed, power, skill, chain, smash, fragile, clean, boost, dist, side, grab, stick, hero: { x, y, s } })`. `progress`, `ghost` and `boost` are 0 to 1, `power` 0 to 100, `clean` is how many clean moves he has made since the hard hit (0 to 3), `hero` is where he is on screen in css px.

**When something happens:** `ui.event('slip' | 'deny' | 'charged' | 'fragile')`, `ui.event('unlock', { id })`, `ui.go_()` when he leaves the start, `ui.pause()`, `ui.over({ done, cause: 'ground' | 'hits' | 'train' | 'behind', time, best, medal, stars: [finish, fast, no hits], top, chain, hits, progress, dist, gives })`.

## What comes out
`on(type, data)`: `load` {kind, area, level}, `again`, `leave`, `pause`, `resume`, `save` {save}, `set` {set}, `wear`, `skill` {skill}, `code`, `fullscreen`, `screen` {screen}.

## Save
`{ stars: { city1: [1,0,1] }, best: { city1: 14.62 }, next: { area, level }, endlessBest: { dash: 4310 }, skill, outfit, colors: { cowboy: { hat: '#...' } }, rope, pose, style, set: { music, sound, mouse, invert, lefty, pads, calm, hard }, awards: { dashless: 1 }, found: { neon: 1 } }`. `found` opens an outfit or rope whatever its star price: use it for secrets.

## Changing the look
Everything about looks is in `look.js`: the game's name, colors, type, area colors, ropes, picture names. The name is one word there plus one picture, `assets/name.webp`.
- `HOME.button`: `'chunky'` or `'plain'` lettering on the cardboard button.
- Another main menu only means another `home()` in `ui.js`.
- Default rope is plain string. The red and white twine and the cardboard skin are the developer's own and are not in any list here.
- The neon runner is not in the outfit list yet, he has no picture. Add him to `outfits` and open him with `found`.

## Files
`ui.js`, `look.js`, `sfx.js` and `assets/` go into the game, `LICENSES.md` ships with them. `tests/` checks them.

**For playing offline, cache:** the three scripts and all of `assets/`. A start needs `name`, `slab`, `grain`, the next area's `under-*` and the fonts; the rest can come after.

## Size and cost
Scripts about 100 KB before packing, pictures and fonts 1970 KB, of which 347 KB are needed to open. The interface is one 2D canvas, so it adds no draw calls or triangles to the game's scene. The runner in the menus is the game's own, handed over through `hero`; without it the menus work and leave his place empty.

## Tests
Nothing to install.
- `node interface/tests/screens.mjs`: every screen at eight sizes, the way through a run, targets big enough and inside the safe area, every sound, and that no private rope or skin is in a list. The canvas is a stand-in that guesses the width of text, so it doesn't judge looks.
- `node rebuild/tests/interface.mjs`: the recorded runs flown with the interface running and being pressed. Every number has to match. Add `clean` for the clean movement.

**Not tested: a real browser, a real iPhone or iPad, frame rate on a phone, how the sounds sound, screen readers.** On a 360 px wide Android phone some targets are 42 px high instead of 44.

## Still open
- Achievements are a page and a short moment with two sample entries, no logic: Dashless, and beating the developer's time.
- Hard mode, ropes, poses and art styles are choices in the save; the game has to act on them.
- `Music` has a slider and no music.
