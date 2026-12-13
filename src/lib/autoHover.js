/* Home "קטגוריות BEYOND": simulated hover that walks the tiles right → left (DOM order in RTL), one tile every
 * 7 seconds, in a loop. The active tile gets the same treatment as a real hover: lift + shadow (.is-auto),
 * and a synthetic mouseenter so its background video / Lottie icon plays; mouseleave stops it.
 * Pauses while the user hovers or focuses inside the grid, while the grid is off-screen or the tab is hidden.
 * Off for prefers-reduced-motion. */
const STEP = 7000;

/* Buffer a tile's background video ahead of its turn, so it shows the moment the timer reaches it.
 * preload="auto" alone is ignored by mobile Safari, so a muted, invisible play → pause forces the download. */
function warm(tile) {
  const v = tile?.querySelector('video');
  if (!v || v.dataset.warm) return;
  v.dataset.warm = '1';
  v.preload = 'auto';
  if (v.readyState >= 3) return;
  v.play().then(() => {
    if (!tile.classList.contains('is-playing')) { v.pause(); v.currentTime = 0; }
  }).catch(() => { try { v.load(); } catch { /* ignore */ } });
}
/* One loop per slot: 'page' (home "קטגוריות BEYOND" grid, replaced on every render) and 'mega' (the mega menu
 * panel in the header). data-auto-hover="<ms>" overrides the 7s step. */
const cleanups = {};

export function initAutoHover(root = document, slot = 'page') {
  cleanups[slot]?.();
  const grid = root.matches?.('[data-auto-hover]') ? root : root.querySelector('[data-auto-hover]');
  if (!grid || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const every = +grid.dataset.autoHover || STEP;
  const tiles = [...grid.querySelectorAll(':scope > a, :scope > * > a')];
  if (tiles.length < 2) return;
  let i = -1;
  let timer = 0;
  let active = null;
  let paused = false;
  let visible = false;
  // data-auto-countdown: seconds left on the active tile, in its bottom-right corner (home "קטגוריות BEYOND").
  const counting = grid.hasAttribute('data-auto-countdown');
  let due = 0, tick = 0;
  const count = document.createElement('span');
  count.className = 'auto-count';
  count.setAttribute('aria-hidden', 'true');
  const paint = () => { count.textContent = String(Math.max(1, Math.ceil((due - Date.now()) / 1000))); };

  const leave = () => {
    if (!active) return;
    active.classList.remove('is-auto');
    count.remove();
    active.dispatchEvent(new MouseEvent('mouseleave'));
    active = null;
  };
  const step = () => {
    if (!grid.isConnected) return cleanups[slot]?.();
    leave();
    i = (i + 1) % tiles.length;
    active = tiles[i];
    active.classList.add('is-auto');
    if (counting) { due = Date.now() + every; paint(); active.append(count); }
    active.dispatchEvent(new MouseEvent('mouseenter'));
    warm(tiles[(i + 1) % tiles.length]); // the next one gets the whole 7s to buffer
  };
  const stop = () => { clearInterval(timer); clearInterval(tick); timer = 0; tick = 0; leave(); };
  const start = () => {
    if (timer || paused || !visible || document.hidden) return;
    warm(tiles[(i + 1) % tiles.length]);
    step();
    timer = setInterval(step, every);
    if (counting) tick = setInterval(paint, 200);
  };

  const onEnter = () => { paused = true; stop(); };
  const onLeave = () => { paused = false; start(); };
  grid.addEventListener('pointerenter', onEnter);
  grid.addEventListener('pointerleave', onLeave);
  grid.addEventListener('focusin', onEnter);
  grid.addEventListener('focusout', (ev) => { if (!grid.contains(ev.relatedTarget)) onLeave(); });
  const onVis = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVis);
  // Start buffering the first tiles as soon as the grid is close to the viewport, before the loop begins.
  const near = new IntersectionObserver(([en]) => { if (en.isIntersecting) { warm(tiles[0]); warm(tiles[1]); near.disconnect(); } }, { rootMargin: '600px 0px' });
  near.observe(grid);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }, { threshold: 0.4 });
  io.observe(grid);

  cleanups[slot] = () => { stop(); io.disconnect(); near.disconnect(); document.removeEventListener('visibilitychange', onVis); delete cleanups[slot]; };
}
