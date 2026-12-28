// Ice caves: halls of ice, a stream through a narrower roof, and a shaft where rising wind carries you up to daylight.
export const ICE = {
  halls: { area: 'ice', name: 'Ice halls', long: 800, inside: true, bends: [[200, 420, 46], [520, 680, -26]], heights: [[0, 0], [360, -26], [800, -20]], land: { wave: 5 }, start: null, goal: [0, 760],
    pieces: [{ kit: 'cave', from: 0, to: 800, h: 96, gap: 40, points: [44, 56] }, { kit: 'blocks', from: 128, to: 720, gap: 88, n: [2, 3], w: [12, 22], d: [12, 22], h: [14, 44], room: 56, kind: 'ice' }, { kit: 'spools', at: [[0, 26, 180], [28, 28, 400], [-28, 28, 640]] }] },
  stream: { area: 'ice', name: 'Cave stream', long: 820, inside: true, bends: [[160, 340, -42], [420, 620, 50]], heights: [[0, 0], [300, -34], [820, -52]], land: { water: 34 }, start: null, goal: [0, 780],
    pieces: [{ kit: 'cave', from: 0, to: 820, h: 74, gap: 40, points: [40, 50] }, { kit: 'steps', from: 60, to: 760, h: [6, 14], kind: 'ice' }, { kit: 'blocks', from: 150, to: 740, gap: 110, n: [1, 2], w: [12, 18], d: [12, 18], h: [14, 30], room: 60, kind: 'ice' }, { kit: 'decks', from: 260, to: 700, gap: 200, h: [22, 27], w: [70, 90], d: [10, 16], kind: 'ice' }, { kit: 'spools', at: [[0, 18, 200], [22, 20, 460], [-22, 20, 680]] }] },
  shaft: { area: 'ice', name: 'Shaft up to daylight', long: 860, inside: true, bends: [[180, 420, 60]], heights: [[0, 0], [100, 0], [760, 190], [860, 194]], land: { wave: 3 }, start: null, goal: [0, 820],
    pieces: [{ kit: 'cave', from: 0, to: 860, h: 92, gap: 40, points: [42, 52] }, { kit: 'wind', at: 110, to: 740, x: 0, up: 36, sway: 24 }, { kit: 'blocks', from: 130, to: 780, gap: 100, n: [1, 2], w: [12, 20], d: [12, 20], h: [14, 30], room: 60, kind: 'ice' }, { kit: 'spools', at: [[0, 26, 60], [24, 28, 800]] }] }
};
