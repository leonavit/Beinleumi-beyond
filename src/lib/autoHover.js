/* Home "קטגוריות BEYOND": simulated hover that walks the tiles right → left (DOM order in RTL), one tile every
 * 7 seconds, in a loop. The active tile gets the same treatment as a real hover: lift + shadow (.is-auto),
 * and a synthetic mouseenter so its background video / Lottie icon plays; mouseleave stops it.
 * Pauses while the user hovers or focuses inside the grid, while the grid is off-screen or the tab is hidden.
 * Off for prefers-reduced-motion. */
const STEP = 7000;
let timer = 0;
let cleanup = () => {};

export function initAutoHover(root = document) {
  cleanup();
  const grid = root.querySelector('[data-auto-hover]');
  if (!grid || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tiles = [...grid.children].filter((el) => el.matches('a'));
  if (tiles.length < 2) return;
  let i = -1;
  let active = null;
  let paused = false;
  let visible = false;

  const leave = () => {
    if (!active) return;
    active.classList.remove('is-auto');
    active.dispatchEvent(new MouseEvent('mouseleave'));
    active = null;
  };
  const step = () => {
    if (!grid.isConnected) return cleanup();
    leave();
    i = (i + 1) % tiles.length;
    active = tiles[i];
    active.classList.add('is-auto');
    active.dispatchEvent(new MouseEvent('mouseenter'));
  };
  const stop = () => { clearInterval(timer); timer = 0; leave(); };
  const start = () => {
    if (timer || paused || !visible || document.hidden) return;
    step();
    timer = setInterval(step, STEP);
  };

  const onEnter = () => { paused = true; stop(); };
  const onLeave = () => { paused = false; start(); };
  grid.addEventListener('pointerenter', onEnter);
  grid.addEventListener('pointerleave', onLeave);
  grid.addEventListener('focusin', onEnter);
  grid.addEventListener('focusout', (ev) => { if (!grid.contains(ev.relatedTarget)) onLeave(); });
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }, { threshold: 0.4 });
  io.observe(grid);

  cleanup = () => { stop(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); cleanup = () => {}; };
}
