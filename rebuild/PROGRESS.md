# Progress

**To play:** open `rebuild/play/index.html` (double click, no server). Build it again with `node rebuild/build.mjs`. All checks at once: `node rebuild/tests/all.mjs` (about 40 seconds). A test player flying in a real browser: `node rebuild/tests/see.mjs district`.

| Step | State |
|---|---|
| Reference check on this computer | passed: `THE SAME: 81 runs, largest difference 0` |
| 1. Movement | passed: `THE SAME: 81 runs, largest difference 0` |
| 2. The world, one stretch | built and playable, gate passed except the points listed below |
| 3. Cardboard on that stretch | first version playable, inside the budget |
| 4. Open district and five places | all in: district, cliff, plunge, storm drain, tunnel, rooftops |
| 5. Desert canyon, 6. The game | nine areas in all five styles, chained in endless, with the finished menus. Next: 15 levels an area, then outfits |

Newest entry on top.

## Step 6, third part: Concrete, Stone giants, Lamplit, Space habitat

**Done**
- Four more styles, each one file in `clean/styles/`, for all nine areas. Not one line of an area was touched for them. Pick them in the menu under Outfits, Styles; stars unlock them (80, 140, 200, 270). To look at one without the stars: `node rebuild/tests/see.mjs canyon style=lamplit out=<folder> at=200`.
- Concrete: board marks, rain stains, rust, deep windows, grey sky. Stone giants: mossy blocks with sleeping faces and beaded borders, giants on the horizon. Lamplit: night, moon and stars, lit windows, lanterns to grab. Space habitat: white panels, orange marks, planted decks, and the land curving up overhead.
- What breaks, bounces or can be grabbed keeps its shape and signal colour in every style. No style changes the size of anything you can hit.

**Fixed on the way**
- Every new run left the first sections of the old one in the picture, on top of the new ones. It was there before the styles, and only showed after a change of style. `tests/way.mjs` checks for it now.

**Checks**
- Each area flown in each style in a browser: 36 of 36 good. A minute of endless in each style: at most 24 draws and 38,000 triangles, middle picture 1.5 ms, nothing over 20 ms, memory level.
- `tests/way.mjs`: thumb, mouse and keyboard good; the mouse run also changes through all five styles in the menu and starts a run in each.
- `tests/all.mjs` all good, movement still `THE SAME`.

**Chosen where it was open**
- There was no description of the four looks and no art for them, so they are my own reading of the names. Expect to want changes.
- Everything is worked out by the shaders. No new pictures, no Blender.

**Not done or not tested**
- A phone. These four do more work for each dot than Cardboard, the skies most of all, so check them there first.
- The style pictures in the menu's shelf are plain colours, because the interface has no pictures for them.
- Leaves are the weakest thing in the new styles: big dotted boxes.

## Step 6, second part: the menus and interface

**Done**
- The game is called Whipline and opens on the finished main menu. Every menu, the start card, everything on screen in a run, pause, the fall and the finish are the ones from `interface/`. The stand-in menu is gone.
- A press goes to the interface first. Only load, again, leave, pause and resume change a run.
- The time ring, the flash, and the words TRAIN, SMASH and FULL SPEED are the game's own and stay. Chain, power, charge, shaken and medals are only shown by the interface.
- The runner in the menus is the game's own figure, in all the poses asked for.
- The save has the interface's form. The old build's best for the open district, its endless distances, skill, sound, mouse and invert come along; the old save itself is only read. Times of the old story levels stay behind, because those were other places. Save codes work, also those of the old build.
- 30 levels can be opened so far, each place once. The others are shown closed until the levels step.
- Medals come from test players: 24 good and 24 beginner flights a place (`tests/medals.mjs` writes them).

**Checks**
- `interface/tests/screens.mjs`: `FINE`. `tests/interface.mjs`, frozen and `clean`: `THE SAME: 81 runs`, 3769 presses, largest difference 0.
- `tests/way.mjs thumb`, `mouse` and `keyboard`: main menu, level, pause, fall, restart, finish, back, endless with another power, without a reload. Real presses in a real browser, all three good. For the fall and the finish the test puts him near the ground or the goal.
- `tests/save.mjs`: old saves, codes, worse times and damaged saves.
- `tests/all.mjs`: all good. In the browser at most 25 draws and 51,000 triangles, middle picture 1 ms.

**Chosen where it was open**
- A run waits at the start until grab is pressed.
- The rope is plain string now, or the one picked in the menu. The red and white twine was in it by mistake and is out.
- Levels are flown with the dash. Endless has all four powers.
- The mark for your best run on the way strip goes at an even pace; it isn't the recorded run.
- The save code opens a small plain page with a text field, because the interface has none.

**Not done or not tested**
- A real phone, a real hand, and how anything sounds.
- Only the original outfit and the Cardboard style are in the lists, because only those are built. Repainting the outfit's colours has no effect yet.
- `Music` has a slider and no music. Achievements are only a page.
- The name on the home screen of a phone is still the live game's, because that file belongs to the live game.

## Steps 4, 5 and the first part of 6: nine areas in Cardboard, chained

**Done**
- 30 kinds of place in nine areas, all as data (`clean/areas/*.mjs`), all 176 m wide: City 6, and three each in Desert canyon, Mountains, Jungle temple, Ice caves, Shipyard, Buried desert city, Atlantis and Steampunk.
- Endless: two or three places of an area, then another area, never the same one twice in a row.
- New shared pieces for all areas: moving loads, trees, lines from wall to wall, low steps, scenery beyond the edge, water to look at, turning wheels. Each has its own card surface (containers, ships, cut stone, ice, bark, leaves, rivets, coral, bone).

**Checks**
- `all.mjs`: every place passes width (176 m, joins included), nothing gets through at 140 m/s, nothing comes too late. Movement and ghosts as before.
- `pairs.mjs`: 216 flights from every area into every other one. All 72 pairs work, speed 77 before the join and 78 after it.
- `joins.mjs`: ten endless flights of eight minutes, 342 km together, no jump and no dead end. It found two real faults, both fixed: leaving the open district threw him back up to 270 m, and off the edge of the cliff he came out under the next place.
- Endless for ten minutes in a browser: memory stays at 10 MB, at most 25 draws and 47,000 triangles.
- Test players got through 16 of 16 in 25 of the 28 new places. Weaker: rooftops 15, sunken city 15, **deep trench 12 of 16**.

**Chosen where it was open**
- Desert first needed the shared pieces above. After those were in, no line of movement or world code changed for the desert itself.
- Atlantis stands dry, as the instructions allow.
- The speed power-up is only in five places for now. In the container stacks and the temple underneath, nobody could see things in time at 140, so it was taken out there.
- Endless changes colours over the last 220 m before a new area.

**Not done or not tested**
- The menus are still the plain stand-in.
- No light baked in Blender; shade is worked out by the game.
- Nothing was tried on a phone.

## Steps 1 to 3, and the first half of 4

**Done**
- Movement in `clean/movement/`, split by what it does. It matches all 81 recorded runs to the last digit.
- World in `clean/world/`: real space, sections joined end to end, built ahead at most 2 ms a frame, dropped behind, bends and real hills.
- The frozen open district is in as data. The recorded inputs flown through the city as it is built reach the goal at 11.80 s and 12.07 s, largest difference 0.
- The wind cliff, and the stretch with cave hall, bend, mouth, ridge and way down.
- Drawing with one slot per kind of thing: grey boxes and Cardboard. Camera, controls, sound, rope, figure, power-up, train lights and horn, wind, a plain stand-in menu, times kept on the device.

**Checks**
- Width: 176 m in the district and the stretch, 162 m or more on the cliff, joins included. Nothing gets through at 140 m/s on the stretch and the cliff. Nothing comes too late there.
- Stretch: good players finish 12 of 12, beginners 11 of 12, about 34 s, average speed 73.
- Cliff: 20 of 20 for both, 18.63 and 18.68 s (frozen game 18.70 and 18.78).
- District, 60 flights each: good 36 of 60 at 18.63 s (frozen 38 of 60 at 19.02), beginner 26 of 60 at 21.60 s (frozen 21 of 60 at 22.50). The beginner's time is 4% faster than the frozen one, just outside the 3%.
- In a browser at 1600x900: middle picture 1 ms, at most 24 draws and 33,000 triangles. Single pictures now and then take 20 to 50 ms, at a different place every time and only with several checks running at once; none of our own work took more than 5 ms.
- Real hills against the frozen ones (`tests/slopes.mjs`): all within 3% on slopes up to 6%. **At 12% four values are outside:** climb +7% and hang -9% downhill, top speed +3.1% downhill and -3.4% uphill. Slow fall is 3.5 to 3.6 m/s everywhere.

**Chosen where it was open**
- The district keeps the frozen game's way of counting heights (`road` in its data), because only that keeps the ghosts exact. Everything else uses real heights. The change happens where two sections join.
- Three buildings in the district are lower or narrower than before, because nobody could see them in time. Only changes that leave both ghosts exact were kept. Still too late: the red wall at 1,074 m at 100 m/s, and three places at 140. Every other fix tried breaks a ghost.
- 3 of 1,482 shots at 140 m/s still get through a corner near 423 m in the district. It is like that in the frozen game.
- Shade is worked out once per section instead of a live shadow map, so it can't flicker.
- The small loose rubble that nudged him is left out of the movement.

**Not tested**
- A phone, a real hand on the controls, sound (only that it doesn't fail).
- Wall kicks as the only way up the climb.
- Road flicker in motion was not measured, only avoided by how lines are drawn.
