/* Button Shimmer (GSAP): a soft light streak sweeps across the yellow CTA on the hero slider.
 * It runs every few seconds and again on hover/focus. It moves from right to left, the reading direction.
 * Only visible slides animate (IntersectionObserver). Off for prefers-reduced-motion. */
import { gsap } from 'gsap';

let io;
const tls = new Map();

export function initBtnShimmer(root = document) {
  io?.disconnect();
  tls.forEach((tl) => tl.kill());
  tls.clear();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const btns = [...root.querySelectorAll('[data-module="hero"] .hero-cta')];
  if (!btns.length) return;
  btns.forEach((btn) => {
    let glint = btn.querySelector('.btn-shimmer__glint');
    if (!glint) {
      glint = document.createElement('span');
      glint.className = 'btn-shimmer__glint';
      glint.setAttribute('aria-hidden', 'true');
      btn.prepend(glint);
    }
    btn.classList.add('btn-shimmer');
    gsap.set(glint, { xPercent: 160 });
    const sweep = () => gsap.fromTo(glint, { xPercent: 160 }, { xPercent: -260, duration: 0.9, ease: 'power2.inOut', overwrite: true });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 2.6, paused: true });
    tl.fromTo(glint, { xPercent: 160 }, { xPercent: -260, duration: 1.1, ease: 'power2.inOut' });
    tls.set(btn, tl);
    btn.addEventListener('mouseenter', sweep);
    btn.addEventListener('focus', sweep);
  });
  io = new IntersectionObserver((entries) => entries.forEach((en) => {
    const tl = tls.get(en.target);
    if (tl) en.isIntersecting ? tl.play() : tl.pause();
  }), { threshold: 0.6 });
  btns.forEach((b) => io.observe(b));
}
