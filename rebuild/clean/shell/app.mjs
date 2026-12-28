// The game as an app on the phone: installing it, the back gesture, a screen that stays awake in a run, and a new version after a long break.
const media = q => window.matchMedia ? window.matchMedia(q).matches : false;
export const installed = () => !!navigator.standalone || media('(display-mode: standalone)') || media('(display-mode: fullscreen)') && !document.fullscreenElement;
export function createApp(page, o) { // o: ui, running(), menu(), tell(text)
  const S = o.ui.state, apple = /iPhone|iPad|iPod/.test(navigator.userAgent), link = document.createElement('button'); let ask = null, lock = null, wants = false, armed = false, left = 0;
  // installing. Android and Chrome on a PC hand the page the question to ask; an iPhone has it in its Share menu
  link.id = 'install'; link.type = 'button'; link.textContent = apple ? 'Put it on your home screen' : 'Install the game'; link.hidden = true; page.after(link);
  const show = () => { link.hidden = installed() || !(ask || apple) || S.screen !== 'home' || S.turn < 1; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; }); addEventListener('appinstalled', () => { ask = null; link.hidden = true; });
  link.onclick = () => { if (ask) { const q = ask; ask = null; q.prompt(); if (q.userChoice) q.userChoice.catch(() => {}); } else if (apple) o.tell('Tap Share, then Add to Home Screen. Your progress stays behind in Safari: copy the save code in Settings first, and load it in the new app.'); };
  // back: a run is paused, never dropped. From the pause and from every page it goes one page back, and from the main menu out of the game.
  // A browser only counts a step in the history that was made after a touch, so the next touch puts it there
  const arm = () => { if (armed || !history.pushState) return; armed = true; history.pushState({ whipline: 1 }, ''); };
  addEventListener('pointerup', arm); addEventListener('keyup', arm); if (window.history && history.state && history.state.whipline) armed = true;
  addEventListener('popstate', () => { armed = false; const note = document.querySelector('.note'); if (note) { note.remove(); return; } if (S.screen === 'run' && S.pause) { o.ui.leave(); return; } if (S.screen === 'run' || S.screen !== 'home') { o.ui.key('Escape'); return; } history.back(); });
  // the screen stays on while he flies. The phone takes that back whenever the game is out of sight
  const awake = async on => { wants = on; if (!navigator.wakeLock) return; try { if (on && !lock) { const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); if (!wants) { lock = null; await l.release(); } } else if (!on && lock) { const l = lock; lock = null; await l.release(); } } catch (e) { lock = null; } };
  // an app stays open in the background for days. Back after half an hour, in the menu, it starts fresh, so a new version is there
  document.addEventListener('visibilitychange', () => { if (document.hidden) { left = Date.now(); return; } if (wants) awake(true); if (left && Date.now() - left > 18e5 && o.menu()) location.reload(); });
  return { step() { show(); const r = o.running(); if (r !== wants) awake(r); } };
}
