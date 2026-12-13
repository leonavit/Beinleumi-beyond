// Home → קניון המוצרים: the small corner button turns a group tile over (GSAP 3D card flip) to show its
// sub-categories on the back. One delegated listener, registered once; tiles re-render with the page.
import { gsap } from 'gsap';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function flip(card, open) {
  const inner = card.querySelector('[data-flip-inner]');
  const front = card.querySelector('[data-flip-front]');
  const back = card.querySelector('[data-flip-back]');
  const btn = card.querySelector('[data-flip]');
  card.dataset.flipped = open ? 'true' : 'false';
  btn.setAttribute('aria-pressed', String(open));
  btn.setAttribute('aria-label', open ? 'חזרה לתמונה' : 'הצגת תתי-הקטגוריות');
  front.inert = open; back.inert = !open;
  gsap.killTweensOf([inner, card]);
  if (reduce()) { gsap.set(inner, { rotationY: open ? 180 : 0 }); return; }
  gsap.to(inner, { rotationY: open ? 180 : 0, duration: 0.9, ease: 'power3.inOut' });
  // A short lift mid-turn sells the depth.
  gsap.timeline().to(card, { scale: 0.96, duration: 0.45, ease: 'power2.out' }).to(card, { scale: 1, duration: 0.45, ease: 'power2.in', clearProps: 'transform' }); // cleared so the mobile peek carousel's CSS scale applies again
}

let bound = false;
export function initMallFlip() {
  if (bound) return;
  bound = true;
  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-flip]');
    if (btn) {
      ev.preventDefault();
      const card = btn.closest('[data-flip-card]');
      flip(card, card.dataset.flipped !== 'true');
      if (card.dataset.flipped === 'true') card.querySelector('[data-flip-back] a')?.focus({ preventScroll: true });
      return;
    }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape') return;
    const card = ev.target.closest?.('[data-flip-card][data-flipped="true"]');
    if (card) { flip(card, false); card.querySelector('[data-flip]').focus(); }
  });
}
