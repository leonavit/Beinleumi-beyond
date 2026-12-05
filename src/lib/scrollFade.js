// Horizontal chip rows (.hscroll): a soft fade mask on whichever edge still has more to scroll.
// RTL: scrollLeft is 0 at the start (right edge) and goes negative toward the end (left edge).
const FADE = '2.5rem';
function update(el) {
  const max = el.scrollWidth - el.clientWidth;
  if (max <= 1) { el.removeAttribute('data-fade'); return; }
  const pos = Math.abs(el.scrollLeft);
  el.setAttribute('data-fade', '');
  el.style.setProperty('--fade-start', pos > 2 ? FADE : '0px');
  el.style.setProperty('--fade-end', pos < max - 2 ? FADE : '0px');
}
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => es.forEach((x) => update(x.target))) : null;
export function initScrollFade(root = document) {
  root.querySelectorAll('.hscroll').forEach((el) => {
    if (el.dataset.fadeBound) return update(el);
    el.dataset.fadeBound = '1';
    el.addEventListener('scroll', () => update(el), { passive: true });
    ro?.observe(el);
    update(el);
  });
}
