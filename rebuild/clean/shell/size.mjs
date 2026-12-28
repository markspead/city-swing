// How big the picture is. Opened from an iPhone's home screen, the window says it is shorter than the screen by the height of the clock bar, and a strip at the bottom would stay empty.
const alone = () => !!navigator.standalone, side = () => { const a = Math.max(screen.width, screen.height), b = Math.min(screen.width, screen.height); return innerHeight > innerWidth ? a : b; };
export const tall = () => { if (!alone()) return innerHeight; const gap = side() - innerHeight; return gap > 0 && gap <= 70 ? side() : innerHeight; };
