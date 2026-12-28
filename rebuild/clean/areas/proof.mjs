// The stretch that proves the world: a cave hall, a bend, out of the mouth, up to a ridge above the clouds, down again.
export const PROOF = {
  'proof-cave': { area: 'mountains', name: 'Cave hall', long: 560, inside: true, seed: 3, bends: [[300, 470, 62]], heights: [[0, 0], [160, -8], [420, 6], [560, 10]], land: { wave: 5 }, start: [0, 44, 34],
    pieces: [{ kit: 'cave', from: -30, to: 548, h: 92, gap: 38 }, { kit: 'blocks', from: 130, to: 290, gap: 70, n: 2, w: [12, 18], d: [12, 18], h: [16, 30], kind: 'rock' }, { kit: 'decks', from: 330, to: 340, h: [24, 26], w: [70, 80], kind: 'rock' }, { kit: 'spools', at: [[10, 22, 120], [-14, 24, 260], [0, 30, 420]] }] },
  'proof-climb': { area: 'mountains', name: 'Up to the ridge', long: 900, seed: 5, bends: [[420, 640, -40]], heights: [[0, 0], [60, 2], [820, 130], [900, 134]], land: { rise: 40, wave: 4, deep: 18 }, start: null,
    pieces: [{ kit: 'points', from: 30, to: 890, gap: 38, xs: [-62, -24, 18, 58], h: [38, 48] }, { kit: 'blocks', from: 150, to: 780, gap: 74, n: [2, 3], w: [10, 22], d: [22, 40], h: [26, 52], room: 46, kind: 'rock' }, { kit: 'wind', at: 130, to: 780, x: 0, up: 44, sway: 24 }] },
  'proof-ridge': { area: 'mountains', name: 'The ridge and down', long: 900, seed: 8, bends: [[80, 260, 24], [500, 760, -38]], heights: [[0, 0], [260, 10], [800, -150], [900, -154]], land: { rise: 14, wave: 5 }, start: null, goal: [0, 860],
    pieces: [{ kit: 'points', from: 24, to: 890, gap: 40, h: [38, 50] }, { kit: 'arches', from: 150, to: 860, gap: 210 }, { kit: 'blocks', from: 128, to: 820, gap: 90, n: [1, 3], w: [14, 24], d: [18, 30], h: [18, 40], room: 50, kind: 'rock' }, { kit: 'spools', at: [[0, 26, 120], [30, 24, 400], [-30, 26, 600]] }] }
};
