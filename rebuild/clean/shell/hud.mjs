// The little that is the game's own on the glass, and not the interface's: the ring round him that runs out with the power-up, its flash, and a word when something big happened.
export function createHud(root) {
  root.insertAdjacentHTML('beforeend', '<svg id="rush" viewBox="-60 -60 120 120"><circle class="b" r="46"/><circle class="f" r="46" pathLength="100" transform="rotate(-90)"/></svg><div id="word"></div><div id="flash"></div>');
  const $ = i => root.querySelector('#' + i), word = $('word'), flash = $('flash'), ring = $('rush'), arc = ring.lastChild; let wt = 0, f = -1;
  const H = { say(t, good) { word.textContent = t; word.className = good ? 'good' : ''; word.style.opacity = 1; wt = 1; }, clear() { wt = 0; word.style.opacity = 0; ring.style.display = 'none'; flash.style.opacity = f = 0; } };
  H.step = (dt, m, o) => { const { P, RUS } = m; if (wt > 0) { wt -= dt; if (wt < 0.3) word.style.opacity = Math.max(0, wt / 0.3); } const g = Math.round(o.flash * 20) / 20; if (g !== f) flash.style.opacity = (f = g) * 0.28;
    const on = RUS.w > 0 && RUS.t > 0 && P.alive; ring.style.display = on ? 'block' : 'none'; if (on) { arc.style.strokeDasharray = (RUS.t / 5 * 100).toFixed(1) + ' 200'; ring.classList.toggle('low', RUS.t < 1.6); ring.style.transform = 'translate(' + o.x.toFixed(1) + 'px,' + o.y.toFixed(1) + 'px) scale(' + (o.r / 3).toFixed(4) + ')'; } };
  return H;
}
