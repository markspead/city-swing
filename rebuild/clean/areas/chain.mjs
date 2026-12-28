// What can be played, and what follows what in endless mode. A level is a row of sections; the last one holds the goal.
export const LEVELS = [['district'], ['cliff'], ['proof-cave', 'proof-climb', 'proof-ridge']];
const ALL = ['district', 'cliff', 'proof-cave', 'proof-climb', 'proof-ridge'];
export const CHAIN = (i, seed) => ALL[(i + seed) % ALL.length];
