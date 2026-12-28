// Mountains: a ridge above the clouds, a long run down over snow, a valley with cable cars.
const pines = (from, to) => ({ kit: 'beyond', from, to, gap: 15, w: [5, 7], d: [5, 7], h: [16, 34], kind: 'trunk', top: ['leaves', 3.2, 15], far: 200 });
export const MOUNTAINS = {
  ridge: { area: 'mountains', name: 'Ridge above the clouds', long: 960, bends: [[160, 380, 34], [500, 760, -40]], heights: [[0, 0], [420, 74], [700, 86], [960, 40]], land: { rise: -46, wave: 7 }, start: null, goal: [0, 920],
    pieces: [{ kit: 'points', from: 24, to: 950, gap: 41, h: [40, 52] }, { kit: 'blocks', from: 128, to: 900, gap: 90, n: [1, 3], w: [14, 24], d: [18, 30], h: [18, 50], room: 54, kind: 'rock' }, { kit: 'wind', at: 130, to: 460, x: 0, up: 40, sway: 22 }, { kit: 'spools', at: [[0, 28, 560], [26, 28, 740]] }] },
  slope: { area: 'mountains', name: 'Ski slope', long: 1040, bends: [[180, 400, -30], [520, 760, 36]], heights: [[0, 0], [120, -4], [700, -170], [1040, -214]], land: { wave: 5, rise: 16 }, start: null, rush: [0, 38, 240], goal: [0, 1000],
    pieces: [{ kit: 'points', from: 24, to: 1030, gap: 42, h: [40, 52] }, { kit: 'trees', from: 110, to: 960, gap: 92, n: [1, 2], h: [34, 46], top: [18, 26], w: 5 }, { kit: 'blocks', from: 160, to: 940, gap: 130, n: [1, 2], w: [16, 26], d: [16, 24], h: [10, 22], room: 60, kind: 'ice' }, pines(0, 1040), { kit: 'spools', at: [[0, 30, 180], [-26, 28, 520], [26, 28, 820]] }] },
  cable: { area: 'mountains', name: 'Cable car valley', long: 980, bends: [[200, 420, 40], [600, 800, 26]], heights: [[0, 0], [280, -46], [640, -40], [980, 0]], land: { rise: 34, wave: 5, water: 22 }, start: null, goal: [0, 940],
    pieces: [{ kit: 'wires', from: 26, to: 970, gap: 44, h: [42, 54], wide: 84 }, { kit: 'movers', from: 150, to: 900, gap: 150, move: 'slide', kind: 'load', w: 14, h: 9, d: 11, y: [30, 36], x: [-34, 34], by: 24, rate: 0.6 }, { kit: 'blocks', from: 128, to: 900, gap: 100, n: [1, 2], w: [14, 26], d: [16, 28], h: [16, 36], room: 60, kind: 'rock' }, pines(0, 980), { kit: 'spools', at: [[0, 24, 260], [20, 24, 560], [-20, 26, 780]] }] }
};

