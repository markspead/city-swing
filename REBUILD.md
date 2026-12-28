# City Swing: the rebuild

You are building City Swing again as clean code, on this branch's instructions, without anyone watching. The game that is live today was made from a hundred text swaps on one old file. It plays right, and it can't grow. The rebuild keeps how it moves, to the last digit, and replaces everything around it.

Read this whole file before you write a line. Then work through the steps in order. A step is done when its gate passes, not when the code exists.

## Rules

1. **Never touch `main`.** `main` is the live game. Work on your own branch, `rebuild-pc`, made from this one. Push after every step and after every finished area.
2. **This branch keeps moving.** Art and later corrections land here. Fetch `rebuild` and merge it into `rebuild-pc` between steps, and before you start any area or outfit.
3. **The gates decide, not your eye and not a person.** Nobody will answer questions tonight. Where this file leaves something open, take the plainer option, write down which one, and go on.
4. **If the movement can't be matched exactly, stop there.** Write down why, push, and build nothing on top of it.
5. **After every step:** a playable build on your branch, and an entry in `rebuild/PROGRESS.md` with what is done, what isn't, and the output of the checks. Say plainly what doesn't work.
6. The repository is public. No names, no quotes from anyone, no private paths in code, notes or commit messages.
7. No new dependencies for the game itself: three.js (r149, `three.min.js`, already here) and plain JavaScript. The tests need nothing but Node.
8. Everything must run on Windows from the repository folder, with no absolute paths in any file. Node is at `C:\Program Files\nodejs\node.exe` and isn't on PATH. In PowerShell:

```
$node = "C:\Program Files\nodejs\node.exe"
& $node rebuild/tests/check.mjs reference
```

## Before anything else: does the measure work here?

```
& $node rebuild/tests/check.mjs reference
& $node rebuild/tests/train.mjs
```

The first flies the frozen game against its own 81 recorded runs and must end with `THE SAME: 81 runs, largest difference 0`.

- **ONLY ROUNDING:** this computer's Node rounds a sine or a power differently in the last digit. Run `& $node rebuild/tests/record.mjs again`, then the check once more. It must now say 0. Commit the new recordings on `rebuild-pc` and note it in the progress file.
- **STOP:** anything else. Write down the output, push, and build nothing.

## What is in here

| Place | What it is |
|---|---|
| `rebuild/reference/game.html` | The frozen game, live build 44, one file. The only truth about how he moves. Read it, copy from it, never edit it while the rebuild is being checked |
| `rebuild/recorded/` | 81 runs: every input, the world he flew through, and 28 numbers of his state at each step |
| `rebuild/tests/check.mjs` | Compares a build with those runs |
| `rebuild/tests/record.mjs` | Made them. `again` flies the same inputs once more |
| `rebuild/tests/cases.mjs` | The short runs, one move each, in small grey scenes |
| `rebuild/tests/pilot.cjs`, `climber.cjs` | Test players for the open district and the wind cliff, with human delay and error |
| `rebuild/tests/page.mjs`, `reference.mjs` | Run the frozen game in plain Node and open it up for a test |
| `rebuild/tests/width.mjs`, `late.mjs`, `section.mjs`, `example-section.mjs` | Checks on places: room from wall to wall, and buildings that show up too late to steer past |
| `interface/` | The menus and everything on screen during a run: code, pictures, fonts, sounds, tests |
| `rebuild/tests/interface.mjs` | Proves the interface can't touch the movement |
| `v2/look-cardboard.js` | The Cardboard look that is live now: materials, shaders, pieces, all in one file |
| `style-kit/` | New art lands here, by style and by area. It may still be empty when you start |
| `rebuild/clean/` | Yours. The new game |

In the frozen file, search for these headings: `swing planning`, `speed (New swing)`, `hard hits`, `the smash pays`, `the train`, `the speed power-up`, `side dash`, `the lens`, `keyboard and mouse`. Every block explains itself in its first lines. The movement switches with `PR` (which map) and `FL` (which swing). Only one combination is approved: `PR.id = 'district'` with `FL.id = 'new'`, plus the wind of `PR.id = 'wind'`. Everything behind another setting is old and must not come along. Note that `PR.line` is used both as "this is the new swing" and as a line of text; in the clean code that is one flag at most, better none.

## How the new game is put together

Each part is its own folder under `rebuild/clean/`. Arrows go one way, and your build must fail when a part reaches into one it shouldn't.

| Part | Owns | May ask for |
|---|---|---|
| **movement** | Swing, release, steering, wall run, kicks, dive, roll, side dash, four powers, chain, smash, strikes, speed power-up | Six questions to the world: floor below, solids near, points in reach, which way is on, wind here, water here |
| **world** | True heights, sections, collision, moving and falling pieces, loading ahead | Area data |
| **areas** | Data only: land shape, pieces, levels, sky and sound by height | Nothing |
| **styles** | Fills a fixed list of slots: land, cave roof, wall, roof, bridge, grab point, breakable, bouncy, goal, sky, rope, hero, wind tunnel, wind ring, pickup, power-up | Reads the world, never changes it |
| **rewards** | Medals, stars, unlocks, saves, outfits | "Run finished" results |
| **shell** | Camera, phone and PC controls, sound, offline use, and the slot for menus and interface | All of the above |

An empty style slot shows a grey box, so an area can be played before it is drawn.

**World.** Metres, y up, one real space: nothing is bent when it is drawn, unlike today. Ground is one height map per section. Cliffs, overhangs and caves are pieces standing on it. A piece is one mesh drawn as instances, a collision shape made of boxes that may be turned, and its own points to grab. Two or three sections exist at once; the next is built in slices of at most 2 ms a frame, 5 seconds ahead at full speed, and the one behind is recycled. A guide line says which way is on, for steering help, camera and restarts. It is not a lane. Endless strings sections together by matching height, direction and width where they join, and moves the zero point along.

**Controls.** Touch, keyboard and mouse fill in one small record: stick x and y, grab, power, side dash. Movement never knows which. On a PC the mouse steers, always, also during a dash. A and D only dash to the side. W and S do nothing. The arrow keys steer for someone without a mouse. The rest of the keys are in the frozen file and stay.

**One physics for phone and PC.** The feel of speed is tuned per screen shape in the camera only (`LENS`): a wide screen opens up to 102 degrees by 112 m/s, a phone does what it does today.

**Saves.** One place reads and writes them, with a version number. Read the old save too (`city-swing-lab`, and the save codes), so no one loses a best time. The old game at `v1/` stays, untouched, with its own save.

## The numbers, in one place

All tunable numbers of the movement go in **`rebuild/clean/movement/settings.mjs`**, and nowhere else. Same names, same values, same grouping as the frozen file: `SPD`, `DIVE`, `POW`, `SLING`, `ROLL`, `STEER`, `SIDE`, `CLEAN`, `WIDE`, `RUSH`, `SMASH`, `HARD`, `WIND`, `PICK`, `EDGE`, `AIR`, `RJ`, `SLIDE`, gravity.

Three groups are new and may be tuned after this. That is not a mismatch, and it must stay a change of one line:

| Group | What it does | Runs that change with it |
|---|---|---|
| `WIDE` | How far the window for a clean release opens when he swings round fast. `slow` and `quick` are speed over rope length, `low` and `high` degrees | Anything with a fast swing: `swing-*`, `long-dive*`, `dash`, `phone-frames`, `shaken-off`, `side-dash-rope`, `full-speed`, `district-*`, `hands-*` |
| `RUSH` | The speed power-up: `time` 5 s, `cap` 140, `span`, `soft`, `full` for the speed gain, `kick`, `out` for the way back | `full-speed*`, `district-full-speed*`, `train-front-140`, `hands-05`, `hands-12`, `dev-ghost` |
| Side dash on top of the steering (`own` in `airSteer`) | About 29 m sideways when he steers the same way, 10 m otherwise | `side-dash-with-steering`, `side-dash-steering-roof`, `district-*`, `hands-*` |

To change one: change the same number in `rebuild/reference/game.html`, run `record.mjs again`, look at which runs it marks as changed and compare with the table, then change `settings.mjs` and run the check. Never the other way round.

## Step 1. The movement, exactly

Copy the approved functions over as they are, with their numbers and the order they run in. Don't improve them. The step is 1/120 s, with the leftover time carried to the next frame, at most 8 steps a frame.

`check.mjs` with nothing after it looks for `rebuild/clean/movement/index.mjs`:

```js
export function createMovement(world, start) {
  return { frame(dt, input) {}, worldChanged(changes) {}, state() {} };
}
```

- `world`: `solids`, `anchors` (with `owner`, the number of the solid they hang on), `pickups`, `fast`, `leaning`, `goal`, `fullSpeed` (where the power-up hangs), `rings`, `road` (heights and bends along the way, one value a metre from `from`).
- `start`: `at`, `speed`, `skill`, `power`, `charged`, `chain`, `shaken`, `hard`, `place`, `ground`, `seed`, `wait`. Without `at` he starts at the start line, hanging on the first point, and the clock runs after `wait` seconds.
- `input`: `x`, `y`, `grab`, `skill`, `press`, `let`, `side` (1 right, -1 left, 2 the phone's one button).
- `changes`: what the world did by itself in that frame, as `[frame, piece, field, value]`: sinking roofs, falling chimneys, the train. Pieces that he breaks himself are in there too.
- `state()`: the 28 numbers named in `STATE` in `reference.mjs`, in that order.

Start with `only=free-arc`, then `swing-steady`, then one move after the other, then the whole runs. A case that differs names the first frame and the first number that is off, which is nearly always enough to find it.

Known traps:
- +x is to his **left**. `input.x = 1` is right.
- Heights are measured from the road under him. On a hill that is a moving frame: `hillV`, `lv`, `toRoad`, `toWorld`. On flat ground all of it is zero.
- Several functions are wrapped again further down the file (`release`, `attach`, `link`, `hit`, `smash`, `speedStep`, `spawnPlayer`, `stepDodge`). The last one runs first. Unroll them in that order.
- The test starts every run with `CLEANW` at zero. The live game forgets to when a run is restarted from the middle of a fast swing, so the first release after a restart can have too wide a window. The clean code starts fresh, which is right.

**Gate:** `& $node rebuild/tests/check.mjs` says `THE SAME: 81 runs, largest difference 0`.

In step 2 hills become real, and slopes can't match to the digit any more. From then on keep both: the old road model behind the check (`ground=flat` and the scenes must stay at 0 for good), and real heights for the game. On real slopes check these against the frozen game instead: swing time, climb after letting go, hang at the top, slow fall 3 to 4 m/s, wall run 3.4 s, top speeds, each within 3%.

## Step 2. The world, proven on one stretch

A cave hall, a bend, out of the mouth, up to a ridge above the clouds, down again, three ways through. For the climb: rising wind first, wall kicks second.

- Halls at least 40 m high. Inside, the outside isn't drawn or collided with, and the other way round. Which side he is on comes from the section he is in.
- The swap at the mouth hides behind a bend about 150 m before the opening.
- Far away is flat cutouts in two or three depths.

**Gate:** test players finish every way; speed holds on the climb; the width check passes; nothing lets him through at 140 (fly at every wall, roof and moving piece, as `train.mjs` does); no frame over 20 ms at the swap; at most 60 draw calls and 150,000 triangles.

## Step 3. Cardboard on that stretch

Start from `v2/look-cardboard.js` and what is in `style-kit/cardboard/`. Shade is baked, stored per vertex or in textures. Blender can do it on this computer: `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`, version 5.3.1, not on PATH, Cycles on the Radeon RX 9060 XT through HIP. The bake scripts arrive with the art in `style-kit/`. If they aren't there yet, go on without and come back.

**Gate:** inside the budget of step 2, and nothing of the look changes a collision box.

## Step 4. The open district and the five approved places, as data

Open district, wind cliff, plunge, storm drain, tunnel, rooftops. The letter maps are in the frozen file (`DISTRICTS`, `MAPS`, `genCliff`). Lay the plunge, drain, tunnel and rooftops out again at full width (see below); don't copy their narrow versions.

**Gate:** in the open district the test players finish as often as in the frozen game and within 3% of its times; the wind cliff too. The width check passes.


**This one city is frozen, not only the movement.** `rebuild/recorded/dev-ghost.json.gz` is the developer's best run through it, 11.80 s, with side dashes, a smash and the power-up. It gets raced later as a ghost, and a ghost is a list of inputs: move one wall, point to grab, train or timer and it flies into something. So in the open district the layout, the seed, the solid pieces, the points to grab, the pickups and everything that moves stay exactly where and when they are. Only the looks change, and no look may change a collision box.

**Gate for that:** fly the inputs of `dev-ghost` and `hands-12` through the city as you built it, not through the world stored in the recording as `check.mjs` does. Both must reach the goal, at 11.80 and 12.07 s. Run it after every change to that city, and keep it as a test. The developer time of this map is 11.80 s.

## Step 5. Desert canyon, as data only

**Gate:** no line of movement or world code changed for it. If one had to, the design is wrong: fix the design, then go on.

## Step 6. The game

In this order. Finish one before the next. It is better to have four areas right than nine half done.

1. **Every area in Cardboard, chained in endless.** Nine main areas:

| Area | Sub areas |
|---|---|
| City | open district, plunge, storm drain, tunnel, rooftops |
| Desert canyon | open canyon, river gorge, rock arches |
| Mountains | ridge above the clouds, ski slope, cable car valley |
| Jungle temple | treetops, waterfall river, inside the temple |
| Ice caves | ice halls, cave stream, shaft up to daylight |
| Shipyard | dry docks and cranes, container stacks, ships in the harbor |
| Buried desert city | dunes and giant ribs, sunken city, temple underneath |
| Atlantis | coral ruins, sunken ships, deep trench |
| Steampunk | airship docks, moving gear works, clockwork tower |

   A sub area is a kind of section inside its area, usable in endless and in levels. Any area must be able to follow any other. **Gate:** test players fly from each area into each other one and keep their speed; endless runs for ten minutes without a gap, a stall or growing memory. Playable even when not all areas are there yet.
   Atlantis needs water. Water is new movement, and there is no new movement tonight: Atlantis joins with the movement as it is (ruins and trenches full of air, or above the surface), or it waits.
2. **Menus and interface.** Ready in `interface/` on this branch, picked and approved, so build none of your own. It belongs to the shell. Its turn comes here: when the Cardboard areas are chained in endless, before the other four styles. `interface/README.md` says what goes in and what comes out.
   - The game is now called **Whipline**: title, home screen name and share text. The name stands once in `interface/look.js`, and `assets/name.webp` is its picture. The repository, the web address, the save keys and the `CitySwing...` names in the code stay. The old game at `v1/` keeps its name.
   - Its canvas lies over the game's own and is drawn after it. A press goes to `ui.down` first; only when that answers false does it reach the controls. `load`, `again`, `leave`, `pause` and `resume` are the only answers that change a run.
   - It draws the chain, the charge, the power-up's time, the shaken state and the medals, so take the old ones off the screen instead of showing both. The time ring round him, the streaks and the flash belong to the power-up and stay, also beside the small bar the interface shows under the speed.
   - It reads the save in its own form. Carry the old bests, medals and settings over, and never write a worse time over a better one.
   - Outfits and styles that aren't built yet stay locked or out of the list. The developer's rope and the cardboard runner are never in a list that players see.
   - **Gate:** `& $node interface/tests/screens.mjs` says `FINE`, `& $node rebuild/tests/interface.mjs` and the same with `clean` say `THE SAME: 81 runs`, and one run each by thumb, by mouse and by keyboard goes from the main menu through a fall, a restart, a finish and back, without a reload.
3. **The other four styles** (Concrete, Stone giants, Lamplit, Space habitat). The slots must work for every area, so a style is dropped in without touching an area.
4. **Levels:** at least 15 in each area, on finished areas only. Each has one idea, a goal you can see, more than one way through, and medal times. A level says which skill he has, whether there is a speed power-up and where, and its medals count it. The gold time of the open district is known to be too easy with the power-up; every medal is set again on the final maps, from test player times. **Gate:** a good test player finishes every level, a beginner most of them, and no hit comes from a building nobody could have avoided.
5. **Outfits and achievements, last.** Six finished outfits may go in as soon as they are in `style-kit/outfits/`; new ones wait. There are two developer outfits: the cardboard runner is only for the owner's save, the neon runner is unlocked through a hidden place in the open district behind a wall that takes a smash. Known achievements: gold without a dash, and beating the developer's time (11.80 s in the open district). Racing the developer's ghost belongs here too, after everything else: the run is there, it needs a see-through runner and a switch.

## Every area, everywhere: width

The playable width is about **176 m** (88 to each side of the guide line), in every area, sub area and join, caves included. No hallways. `& $node rebuild/tests/width.mjs <section> [the next one ...]` walks every section and fails wherever free width at flying height, from wall to wall, falls under 160 m; name sections in the order they join and the joins are checked too. Single buildings, pillars and rocks standing inside that width are what makes a place fun and don't count as walls. Run it as a gate on every section.

## Fix these on the way

They are in the live game, and the rebuild shouldn't inherit them.

1. **Buildings he can't see in time.** Flown with a test player who only knows what the camera has already shown him, plus 0.3 s to react, at 100 m/s. In the open district, metres from the start and x (left is plus): 328 (x -20 to 19, hidden behind the one before it), 1073 (red wall, x -22 to 22), 639 to 684 (x 13 to 53), 279, 615, 208, and hits at 302, 759, 790, 820, 879, 902. Move them, lower the one in front, or open a gap. The test is ready: `& $node rebuild/tests/late.mjs <section>`, at 100 and 140 m/s, a second or two a section. Every new section has to pass it. In the frozen open district a fix is only allowed if `dev-ghost` still reaches the goal in 11.80 s afterwards; try them one at a time, and leave that city alone where a fix breaks the run. The fixes go into the new levels then. The form a section takes for both checks is at the top of `rebuild/tests/section.mjs`, with a small bent one in `example-section.mjs`; have the world write that form out from its own collision shapes, so the checks see what he can hit. `frozen:district` in place of a file shows what the live city scores: 10 pieces to move.
2. **The road flickers at speed.** Grid lines, lane marks and crossings use a hard `step`. Filter them by the size of a pixel instead: `float ln(float d,float w,float p){p=max(p,1e-4);return max(0.,min(w,d+.5*p)-max(-w,d-.5*p))/p;}` with `p` from `fwidth`. Move the ground mesh only by whole rows, and snap the shadow map to its own pixels on both axes; it jumps every 9 to 10 m now. Prove it by replaying a run and comparing the same ground points from picture to picture.
3. **The camera hits him in the back after a flat hit.** `camClear` pulls it in to where nothing is in between. It also does it in one picture when a roof edge slips between them: in `dev-ghost` at 8.5 s it jumps 3.6 m and ends 1.7 m behind him. Keep at least 4.5 m, go up or to the side instead, and ease over a quarter of a second.
4. **The camera at top speed.** Up to build 43 the point it looks at (`camLook`) trailed him by a sixth of his speed along the street. At 140 m/s that put it back at the camera, and a few centimetres sideways, a dash or a jolt turned the view by up to 134 degrees in one picture. Build 44, which is now the frozen file, fixes it in `stepCamera`: `camLook.z` never falls below `P.p.z + LENS.ahead` (8 m), first person smooths a direction (`fpDir`) instead of a point, and with the power-up on a jolt moves camera and look point together. Movement is the same to the last digit, so checks already passed still count. Keep those three rules in the clean camera, and only smooth sideways and in height. Limits to hold at 180 pictures a second, 130 to 150 m/s, with side dashes left, right and chained: usually about 0.2 degrees a picture, 2.5 at most, and about 7 on the picture where he slams into something. The point he looks at stays at least 11 m from the camera at that speed.

What stays exactly as it is: the rope (how it shoots, pulls taut, bends and lets go), the streaks, flash, wide view and time ring of the speed power-up, the red lights and the horn before the train, the charge rules, two strikes and hard mode. The wind tunnel and its rings are a style slot: art may change everything about them except the size of the rings, the path of the wind and that you can read how much wind is left.

## What comes later on this branch

The first version of this file was pushed as soon as the movement could start. The camera fix has since arrived (build 44, item 4 above). The checks for late buildings and for width are here too. What still follows is art; don't wait for it.

## In the morning

`rebuild/PROGRESS.md` on `rebuild-pc` should let someone who wasn't there see in one minute: which steps passed their gates, which areas can be played and how to open them, what is missing, and what you would do next.
