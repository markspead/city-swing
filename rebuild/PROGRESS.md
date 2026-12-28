# Progress

**To play:** open `rebuild/play/index.html` (double click, no server). Build it again with `node rebuild/build.mjs`. All checks at once: `node rebuild/tests/all.mjs` (about 40 seconds). A test player flying in a real browser: `node rebuild/tests/see.mjs district`.

| Step | State |
|---|---|
| Reference check on this computer | passed: `THE SAME: 81 runs, largest difference 0` |
| 1. Movement | passed: `THE SAME: 81 runs, largest difference 0` |
| 2. The world, one stretch | built and playable, gate passed except the points listed below |
| 3. Cardboard on that stretch | first version playable, inside the budget |
| 4. Open district and five places | all in: district, cliff, plunge, storm drain, tunnel, rooftops |
| 5. Desert canyon, 6. The game | nine areas in all five styles, chained in endless, finished menus, 15 levels in each area, two achievements, the developer's ghost. Outfits wait for their files |

Newest entry on top.

## The finished art everywhere: nine areas, five styles, the outfits

**Done**
- All nine areas are drawn with the finished art, with their light baked into pictures.
- The 24 places outside the city are the ones the art was made for (`clean/areas/places.mjs`, made by `tools/take-places.mjs`). Each is flown once and then again from the other side (`clean/areas/laid.mjs`), 1,320 to 1,408 m. What came too late was moved or left out: `clean/areas/laid/*.json` by hand and by `tests/tune-laid.mjs` and `tests/tune-late.mjs`, put together in `laid-fixes.mjs`.
- The city's six places are as they were. The open district keeps every box.
- The levels made out of ideas keep their own layouts. Their buildings, gates and platforms are the area's own set pieces now (`WEAR` in `clean/areas/ideas.mjs`), and so is what stands behind the edge.
- Styles: Concrete, Stone giants, Lamplit and Space habitat draw every place with their own finished pieces (live light, no baked pictures). `tools/take-look.mjs <style kit> <look>` takes a look over.
- Outfits: 20 to earn and wear, and the neon runner, who opens when somebody beats the developer's time. In the game and in the menus, two draws. `tools/take-outfits.mjs` packs them.
- Hoops with ribbons in the wind, two pencils with a rubber band under a kite as the speed power-up, plain string, gold sweets.
- Every file is loaded when it is needed: the look once, then 2 to 4 MB for an area. A phone keeps two areas.

**Checks**
- All of `tests/all.mjs`, `levels1` and `levels2`. 81 recorded runs, largest difference 0.
- Is something drawn for every box he can hit? Flown along all 33 places in all five styles: yes. This found a style that left out the cliff and the drain's walls; fixed.
- Ground flicker at 1280x720, share of spots that jump back and forth (limit 1%): district 0.20, canyon 0.90, reef 0.32, ice halls 0.04, docks 0.08, airships 0.55, gears 0.40. The other places were not measured.
- Draws in one picture: 58 at most in the city, 18 to 34 elsewhere, 15 more in the pictures where the shadows are made anew. Triangles: 95,000 in the city, up to 141,000 in the shipyard, which is the most of all.
- Endless: 8 flights of 4 minutes, nobody gets stuck, every area flows into every other.

**Chosen where it was open**
- Where a set piece came too late, it went. The bone yard lost its skulls, the reef one of its two temples, the clock tower some frames and pendulums.
- Under a roof every second gate stays, and none stands right behind the mouth.
- New medal times for every level that changed.
- Stars that open each outfit: `clean/styles/outfits.mjs`.

**Not done or not tested**
- Drawn and measured with a software renderer only. Not seen in a browser, on a graphics card or on a phone.
- The art has 120 levels of its own, built only from set pieces. In the eight areas outside the city they look fuller than the levels made of ideas. They are in the same form as `places.mjs`, so they can be taken over the same way.

## The finished art: the city

Branch `rebuild-art`. The finished Cardboard look now draws the game, in all six city places. The shader look from before is still there and shows until the files have come, or if they can't be loaded.

**How it fits together**
- `rebuild/art/<look>/` holds the art as plain scripts, so the page still opens with a double click: `look.js` (the drawing code), `kit-base.js`, one `kit-<area>.js` for each area's own pieces, and `finish-<area>.js` for what was baked (pieces, colour, light).
- `tools/take-look.mjs` makes `look.js` and the kits from the art's own files, `tools/take-finish.py` packs a baked area. Never change the results by hand. When the art changes in a way the script doesn't know, it stops and says where.
- The art was drawn for the old game, where a straight world was bent while it was drawn. The script changes that one thing: each piece is put down turned, and at the height of the land, together with the box it belongs to. So everything is still drawn where it can be hit.
- `clean/styles/finished.mjs` tells the look what stands where. `clean/shell/stage.mjs` hands over to it and only keeps the land, the camera, the figure and the speed lines.

**Sizes**
- To start: 0.7 MB for the look and its common pieces. The city: 1.8 MB, fetched while he is in the menu. In a phone's memory the city's pictures take about 56 MB.

**Checks**
- `tests/all.mjs`: all 104 good, `THE SAME: 81 runs, largest difference 0`.
- Road flicker in the open district at 140 m/s: 0.20% of the looks (limit 1%). It was over the limit at first: the painted lines of the new streets were cut hard, and thin strings threw shadows. Both fixed.
- 62 to 65 draws and up to 87,000 triangles in the city. **The draws are over the limit of 60** until the figure is replaced: he alone takes about 11 to 20, a finished outfit takes 2. When the shadows are redrawn, every 16 m, that one picture takes about 15 draws more.
- The built page was started and flown in Node with a software picture (`three.js` and all files as they are). **It hasn't been in a real browser, on a graphics card or on a phone.** `tests/see.mjs` and `tests/way.mjs` need Chrome and are still to be run.

**Chosen where it was open**
- The open district got rows of boxes behind its edge, like on the approved picture. Nobody can get there. Its layout, and both ghosts, are unchanged.
- Pins stand on lolly sticks where the game has a pole. The art had them floating.
- Under a roof the lamp shines through it, so the drain and the tunnel are lit and their pieces throw shadows. The drain has paper water, the tunnel its lit strips.
- The wind cliff uses the canyon's torn sheets.

## The camera at top speed and the road flicker, measured

**Camera** (`tests/camera.mjs`, now part of `all.mjs`): the developer's recordings at about 200 pictures a second, and made-up flights at 140 m/s and 180 pictures a second with side dashes left, right and chained, hard steering, and a slam into a wall. For the phone and the wide view.
- Usually 0.01 to 0.15 degrees a picture, 1.95 at most (limit 2.5), 4.8 on a slam (limit 7). The point he looks at never comes nearer than 14 m (limit 11), the lens never nearer to him than 5.1 m (limit 4.5).

**Road flicker** (`tests/flicker.mjs`, 5 styles, open district): follows the same ground spots from picture to picture at 140 m/s and counts how often one goes light, dark and back by more than 12 of 255.
- 0.01 to 0.32% of the looks. The same flight with the filter in the shaders switched off: 0.5 to 2.6%, so the measurement does see flicker.
- Fixed on the way: the dashes in the painted lines of Cardboard, Concrete and Space habitat were still cut hard. They are filtered by the size of a pixel now, like the lines.

**Not tested:** the flicker outside the open district, and either of the two on a phone.

## Step 6, fourth part: 135 levels, and the first of the rewards

**Done**
- 15 levels in each of the nine areas. 30 are the places as they were, 105 are new: a place with its own edges, colours and ground, laid out round one idea. There are 25 ideas (`clean/areas/ideas.mjs`), among them red walls on the straight line, swinging loads, rising wind, a slalom, thin pillars, two floors, downhill, crumbling roofs. Which level is what is one short table, `clean/areas/level-data.mjs`.
- Each level has its own skill: jump where there is something to jump on, glide in the wind, sling where the pins are far apart, dash in the rest. The levels called "fast" have the speed power-up right after the start.
- Medals for all 135 come from test players on the final maps, power-up included.
- Levels open by the interface's rule: the first three of an area, then up to two past the last one finished. To try any level at once, open the page with `?open=1` behind the address.
- Two achievements: gold in a dash level without any dash or side dash, and beating 11.80 s in the open district.
- The developer's ghost: a see-through runner on the recorded way. Settings, "Race the developer (Open district)", off to begin with. While it is on, the ghost mark on the way strip is his too. The interface got one line for the switch.

**Checks**
- `tests/all.mjs`: 103 good, movement `THE SAME: 81 runs, largest difference 0`. `all.mjs levels1` and `levels2`: 159 and 156 good. For every new level that means at least 160 m of room, nothing to fly through, and no building that comes too late to avoid.
- Open district after all of it: `dev-ghost` 11.80 s, `hands-12` 12.07 s, largest difference 0.
- 24 good and 24 beginner flights a level. In 119 of 135 levels every good flight arrives. In the other 16 some don't; the weakest are the open district (15 of 24, frozen), the trench (19) and trench needles (20).
- Beginners arrive least in the open district (9 of 24), tower wind (14), the trench (15) and stream drop (16).
- `tests/way.mjs` by thumb, mouse and keyboard, 12 new levels flown in a browser, `interface/tests/screens.mjs`: all good.

**Chosen where it was open**
- A wall down the middle is in pieces with openings. In one piece it left 95 m of room, and the rule is 160.
- Ideas that didn't work in a place were swapped for another one, no check was loosened.
- The ghost follows recorded positions, not inputs: browsers round differently, and the inputs would drift into another run.

**Not done or not tested**
- **Nobody has played these levels.** They are found by search and flown by test players. Whether each one is fun, and whether its idea is felt, needs hands.
- The test players hardly use jump, glide and sling, so medals in those levels are probably too easy for someone who does.
- Outfits: `style-kit/outfits/` isn't on the branch yet, so there is only the original runner. The hidden place in the open district waits too, because the neon runner it opens has no figure yet.
- A phone, a real hand, sound.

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
