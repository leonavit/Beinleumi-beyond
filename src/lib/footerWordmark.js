/* Theme Options → לוגו מעל הפוטר: the BEYOND wordmark, built from six letter images (client files), sits on the
 * footer's top edge with its upper 65% showing. The letters rise from behind the footer one after another
 * (GSAP), then ride a short wave. On desktop the letters near the pointer lift a little as it moves over them.
 * Reduced motion: the letters are simply shown in place. */
import { gsap } from 'gsap';
import b from '../assets/wordmark/b.webp';
import e from '../assets/wordmark/e.webp';
import y from '../assets/wordmark/y.webp';
import o from '../assets/wordmark/o.webp';
import n from '../assets/wordmark/n.webp';
import d from '../assets/wordmark/d.webp';

// Letter boxes measured on the 823×160 wordmark (beyond_clean.svg): x, width, height. Bottom-aligned at y=158.
const W = 823, H = 160, BASE = 158;
const LETTERS = [
  [b, 0, 88, 129], [e, 129, 84, 129], [y, 242, 106, 129], [o, 366, 126, 138], [n, 534, 102, 130], [d, 686, 138, 159],
];
const pct = (v, of) => `${((v / of) * 100).toFixed(3)}%`;

export const footerWordmark = () => `
  <div class="footer-wordmark" aria-hidden="true" dir="ltr">
    ${LETTERS.map(([src, x, w, h]) => `<img class="footer-wordmark__l" src="${src}" alt="" draggable="false"
      style="left:${pct(x, W)};width:${pct(w, W)};height:${pct(Math.min(h, BASE), H)};bottom:${pct(H - BASE, H)}">`).join('')}
  </div>`;

export function initFooterWordmark(root = document) {
  const wrap = root.querySelector('.footer-wordmark');
  if (!wrap || wrap.dataset.ready) return;
  wrap.dataset.ready = '1';
  const letters = [...wrap.querySelectorAll('.footer-wordmark__l')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  gsap.set(letters, { yPercent: 110 }); // tucked fully behind the footer
  const rise = () => gsap.timeline()
    .to(letters, { yPercent: 0, duration: 1.1, ease: 'back.out(1.5)', stagger: 0.11 })
    .to(letters, { y: -14, duration: 0.28, ease: 'sine.out', yoyo: true, repeat: 1, stagger: 0.07 }, '-=0.2')
    .to(letters[3], { rotate: 360, duration: 1, ease: 'power2.inOut', transformOrigin: '50% 55%' }, '-=0.5'); // the O, with its spark, spins once

  // Re-plays each time the footer comes back into view after leaving it.
  let shown = false;
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !shown) { shown = true; gsap.set(letters, { yPercent: 110, rotate: 0, y: 0 }); rise(); }
    else if (!en.isIntersecting && en.boundingClientRect.top > 0) shown = false; // scrolled back up above it
  }, { threshold: 0.15 }).observe(wrap.closest('footer') || wrap);

  // Desktop: a soft wave follows the pointer across the letters.
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const lift = letters.map((l) => gsap.quickTo(l, 'y', { duration: 0.45, ease: 'power3.out' }));
  wrap.addEventListener('pointermove', (ev) => {
    letters.forEach((l, i) => {
      const r = l.getBoundingClientRect();
      const dist = Math.abs(ev.clientX - (r.left + r.width / 2));
      lift[i](-Math.max(0, 1 - dist / (r.width * 1.6)) * 16);
    });
  });
  wrap.addEventListener('pointerleave', () => lift.forEach((f) => f(0)));
}
