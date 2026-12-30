// Every number of the movement that can be tuned, and nowhere else. Same names and values as the frozen game.
// To change WIDE, RUSH or the side dash on top of the steering, follow "The numbers, in one place" in REBUILD.md.
export const STEP = 1 / 120, MAX_STEPS = 8;
// how heavy he is, m/s2. up: on the rope and while he rises. down: once he falls. hang: how much goes away right at the top, within HANG m/s of it
export const GRAVITY = { base: 30, up: 36, down: 48, hang: 0.12, hangAt: 12, light: 0.10 };
// How he falls off the rope, his word of Dec 29: the dive sharper, the glide as it is, the middle halfway between them.
// dive: what stick forward pulls on top of the old dive, all of it from 70 percent of the stick and while he falls slower than half of `until`, nothing from `until` on: he tips over at once. fall: the pull with no input once he falls. The glide keeps GRAVITY.down.
// One step back to the frozen game: dive 0, fall 48. After one second from level flight he falls 83 dive, 52 middle, 22 glide (m/s). Before: 59, 43, 22.
export const FALL = { v: 2, dive: 50, until: 80, fall: 58 }; // v goes into every run that is kept, so it is known which fall it was flown with
export const JUMP = Math.sqrt(GRAVITY.up / 27); // jumps and bounces grew with the pull, so they still reach what they were placed for
export const BODY = { r: 0.5, stand: 0.95 };
export const ASSIST = 0.5; // how much the game helps you steer, 0 to 1
export const GRAB = { reach: 56, minUp: 4, clear: 4.5, wall: 16, under: 5, side: 32, near: 330, nearY: 30, dip: 4, dipK: 0.06, pivot: [0.72, 0.88], minSpeed: 18, low: 24, high: 70 };
export const LINE = { pull: 170, near: 330, reel: 12, ease: 0.14, clear: 4, lift: 220, min: 7, pump: 4 };
export const CLEAN = [17, 52]; // degrees above level, on the way up
export const WIDE = { from: 50, full: 110, slow: 2, quick: 4.5, low: 11, high: 68 };
export const SPD = { cap: 125, soft: 92, thin: 0.0011, thick: 0.0055, full: 7, dive: 2.6, sloppy: 0.3, grace: 2.4, fade: 1.4, keep: 4.5, step: 0.7, ease: 0.18, reach: 85, easy: 50, hard: 98, more: 3, least: 0.06, bank: 7, refill: 3.2, flow: 0.35 };
export const DIVE = { from: 40, full: 90, soft: 120, air: 3, add: 14 };
export const ROLL = { fall: 24, dive: 12, time: 0.42, keep: 0.34, max: 16 };
export const POW = { all: 50, none: 106, least: 0.12 };
export const SLING = { full: 0.45, tap: 10, add: 32 };
export const SKILL = { dash: 30, jump: 25, glide: 1, sling: 40, phase: 60, leap: 50, slam: 35, bounce: 35, slow: 50 };
export const PHASE = { time: 1, drain: 40 }; // seconds, and what the bar loses in a second while he is still inside something after that
export const SLAM = { v: 118, ahead: 0.3, near: 5, up: 18, give: 0.42, most: 42, top: 122, link: 25 }; // how fast he goes down, how much of his speed ahead he keeps meanwhile, where he pulls out, and how much speed every metre of height is worth
export const BOUNCE = { armed: 3, up: 62, back: 0.75, most: 95, hold: 1.2 }; // how long it waits for something to hit, how fast it throws him up, how much of a fall comes back on top
export const SLOW = { time: 2, k: 0.4 }; // seconds, and how fast everything goes meanwhile. The clock of the level runs on as always
export const LEAP = { v: 82, hold: 0.5, keep: 1.4 }; // how fast he goes up, for how long that speed is held, for how long his speed ahead is kept
export const STEER = { base: 15, k: 0.24, max: 32, push: 4.3, back: 4.4, stop: 2.8, ease: 12, quick: 1.1, wide: 0.45 };
export const SIDE = { v: 47, up: 0.07, hold: 0.18, down: 0.14, keep: 7, cool: 1, buffer: 0.18, onTop: true }; // onTop: a side dash the way he steers comes on top of the steering
export const AIR = { hold: 3, fade: 1, cap: 18, ease: 0.35 }; // slow fall
export const RJ = { up: 21, late: 0.12, early: 0.12, hold: 0.3 };
export const SLIDE = { min: 32, warn: 38, foot: 0.5, free: 0.4, drag: 2, bite: 34, lift: 220 };
export const EDGE = { over: 1.2, ahead: 0.13, max: 20, side: 2.4, fast: 27 };
export const WALLS = { legs: 3.4, back: 0.5, sweet: [0.45, 1.0], row: 1.8, gain: 14, turn: 0.6, slip: 0.68 };
// skis: how much of the speed he lands with stays, what the snow takes in a second (stick forward, free, back), the jump, the banked edge
export const SKI = { stand: 0.5, keep: 0.75, top: 122, tuck: 0.0030, glide: 0.0045, brake: 0.0110, stick: 5, hug: 0.6, hard: 14, jump: 19, fall: 0.7, soft: 7, bank: 5, push: 150, power: 10, air: 2.6, heavy: 26, side: 90, ramp: 0.0012, carve: 70, wide: 52 };
// what comes down the mountain behind him: lead: how far behind it likes to be, v: how fast it is then, k: how much faster it gets for every metre it lags, deadly: how far ahead of its front line, high: how far up
export const CAVE = { early: 235, ahead: 3.6, shake: 0.9, G: 30, lead: 15, v: 74, k: 0.8, least: 40, most: 116 };
export const CHASE = { lead: 52, v: 86, k: 0.8, least: 46, most: 118, deadly: 6, high: 46, look: 1.8, slow: 0.2 };
// rails: how wide he is caught, how much of a dive's speed stays, how much of the pull uphill is taken off him, what downhill adds on top, the jump, the kick at the end (sweet: seconds before it), the lean, the hop to the rail beside it (seconds, how far, how much higher or lower, how high he goes), what the rail takes in a second (stick forward, free, back)
export const RAIL = { stand: 1.05, wide: 4, keep: 0.75, top: 122, carry: 0.85, more: 18, jump: 21, fall: 0.6, kick: 7, sweet: 0.3, late: 0.12, again: 0.25, least: 6, lean: 2.3, ease: 9, hop: 0.42, far: 27, high: 18, arc: 4.5, stop: 10, calm: 2, power: 6, tuck: 0.0005, glide: 0.0007, brake: 0.0060 };
export const PICK = { reach: 5, size: 2, fly: 0.16, power: 40 };
export const HARD = { need: 3, grace: 1 };
export const SMASH = { off: 1, through: 1.3 };
export const RUSH = { time: 5, in: 0.2, out: 1.6, cap: 140, span: 45, soft: 128, full: 4, kick: 12, reach: 6 };
export const WIND = { base: 86, mid: 20, run: 2, push: 11, min: 74, cap: 112, time: 3, tube: 16, ring: 12, pull: 3.6 };
