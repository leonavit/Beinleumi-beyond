/* Heading entrance effect (Theme Options → הגדרות עיצוב → אנימציית כותרות → Fade Up Words).
 * Main headings — page titles (h1.h1) and section titles (.section-heading__title h2) — split into words
 * with GSAP SplitText and fade up word by word the first time each one scrolls into view.
 * Off by default; off for prefers-reduced-motion. Headings are hidden (data-fx-pending) only from JS,
 * so if anything fails they stay visible. */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { get } from './state.js';

gsap.registerPlugin(SplitText);
let io;

export function initHeadingFx(root = document) {
  io?.disconnect();
  if (get().config.headingFx !== 'fadeUp' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = [...root.querySelectorAll('h1.h1, .section-heading__title h2')];
  if (!els.length) return;
  els.forEach((el) => el.setAttribute('data-fx-pending', ''));
  io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    io.unobserve(el);
    el.removeAttribute('data-fx-pending');
    const split = SplitText.create(el, { type: 'words' });
    gsap.from(split.words, {
      y: 40, opacity: 0,
      stagger: 0.15, duration: 0.8,
      ease: 'power2.out',
      onComplete: () => split.revert(), // back to plain text (copy, screen readers, re-wrap on resize)
    });
  }), { threshold: 0.2 });
  els.forEach((el) => io.observe(el));
}
