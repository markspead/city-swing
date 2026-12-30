// His arms as he sees them himself in first person. They hang on his gaze and not on his body, so they are where a pair of hands is seen from two eyes: low in the picture, one up at the rope when he swings, out to the sides when he glides.
const lerp = (a, b, t) => a + (b - a) * t;
// for each arm: how far it is raised to the front, how far out, how much the elbow bends, how high the shoulder sits
const REST = [-1.12, 0.2, -0.62, 0], POSES = { swing: { L: [-0.72, 0.42, -0.95, 0] }, dive: { L: [-1.42, -0.02, -0.12, 0], R: [-1.42, -0.02, -0.12, 0] }, dash: { L: [-0.35, 0.3, -0.5, -0.1], R: [-0.35, 0.3, -0.5, -0.1] }, spread: { L: [-1.2, 0.85, -0.3, 0.05], R: [-1.2, 0.85, -0.3, 0.05] }, sling: { L: [-0.9, 0.12, -1.5, -0.05], R: [-0.9, 0.12, -1.5, -0.05] }, hurt: { L: [-1.45, 0.5, -0.9, 0], R: [-1.5, 0.4, -1.1, 0] }, rail: { L: [-1.15, 0.75, -0.4, 0], R: [-1.05, 0.8, -0.5, 0] }, roll: { L: [-1.2, 0.05, -1.7, 0], R: [-1.2, 0.05, -1.7, 0] } };
POSES.glide = POSES.spread; POSES.flip = POSES.roll; POSES.slide = POSES.swing;
export function createArms(THREE) {
  const M = () => new THREE.Matrix4(), V = () => new THREE.Vector3(), A = { L: M(), R: M(), eL: M(), eR: M(), hand: V(), frame: M(), ua: 0.29, fa: 0.29 }, P = { L: REST.slice(), R: REST.slice() }, turn = M().makeRotationY(Math.PI), F = M(), T = M(), E = new THREE.Euler(), d = V(), up = V(), q = new THREE.Quaternion(), down = new THREE.Vector3(0, -1, 0), SHOULDER = new THREE.Vector3(-0.24, -0.26, 0.05), side1 = V(), elbow = V(), way = V(), G = M(); let reach = 0;
  // frame: where his eyes are and how they look, as the camera has it. rope: the way to the grab point from there, or null
  A.step = (dt, t, name, side, frame, rope) => {
    A.frame.copy(frame); F.multiplyMatrices(frame, turn); const w = POSES[name] || {}, e = 1 - Math.exp(-11 * dt), s = Math.sin;
    for (const k of ['L', 'R']) { const g = w[k] || REST, out = k === 'L' ? 1 : -1, run = name === 'run' || name === 'jog', wall = run && side && side === out; for (let i = 0; i < 4; i++) { let v = g[i]; if (run) v = wall ? [-1.25, 0.75, -0.35, 0.02][i] : [-0.95 + 0.55 * s(t * 15 + out * 1.57), 0.12, -1.35, 0][i]; else if (name === 'fall' || name === 'ski') v += [0.07 * s(t * 3.1 + out), 0.05 * s(t * 2.3 + out * 2), 0.08 * s(t * 2.7), 0.01 * s(t * 4)][i]; P[k][i] = lerp(P[k][i], v, e); }
      const [x, z, b, y] = P[k]; A[k].multiplyMatrices(F, T.makeRotationFromEuler(E.set(x, 0, z * out)).setPosition(0.27 * out, -0.3 + y, 0.02)); A['e' + k].copy(A[k]).multiply(T.makeRotationX(Math.min(0, b)).setPosition(0, -A.ua, 0)); }
    reach = lerp(reach, rope ? 1 : 0, 1 - Math.exp(-(rope ? 22 : 9) * dt)); // the hand goes up to the rope, though never out of the picture
    if (reach > 0.01) { if (rope) { d.copy(rope).applyMatrix4(T.copy(F).setPosition(0, 0, 0).invert()).normalize(); d.z = Math.max(d.z, 0.62); d.y = Math.min(d.y, 0.75 * d.z); d.x = Math.max(-0.75, Math.min(0.55, d.x)); up.copy(d).normalize(); }
      // a bent arm: the hand 0.46 m out on the way to the grab point, the elbow down and to the side of it, so the fist is seen beside the arm and not behind it
      const L = 0.46, a = A.ua, b = A.fa, on = (a * a - b * b + L * L) / (2 * L), off = Math.sqrt(Math.max(0, a * a - on * on)); side1.set(-0.55, -1, 0.1); side1.addScaledVector(up, -side1.dot(up)).normalize(); elbow.copy(up).multiplyScalar(on).addScaledVector(side1, off); way.copy(up).multiplyScalar(L).sub(elbow).normalize(); G.copy(F);
      T.makeRotationFromQuaternion(q.setFromUnitVectors(down, d.copy(elbow).normalize())).setPosition(SHOULDER); mix(A.R, T.premultiply(G), reach); T.makeRotationFromQuaternion(q.setFromUnitVectors(down, way)).setPosition(elbow.add(SHOULDER)); mix(A.eR, T.premultiply(G), reach); }
    A.hand.set(-0.068, -A.fa - 0.048, -0.032).applyMatrix4(A.eR); };
  const p0 = V(), p1 = V(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), s0 = V(); function mix(a, b, k) { a.decompose(p0, q0, s0); b.decompose(p1, q1, s0); a.compose(p0.lerp(p1, k), q0.slerp(q1, k), s0.set(1, 1, 1)); }
  return A;
}
