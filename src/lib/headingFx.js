/* Heading entrance effect (Theme Options → הגדרות עיצוב → אנימציית כותרות → Fade Up Words).
 * Only the home page carousel titles (sections with [data-embla]) are animated. Page titles and other section
 * headings stay static. Each title is split into words with GSAP SplitText, and the words fade up one by one
 * the first time it scrolls into view.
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
  if (document.documentElement.dataset.page !== 'home') return;
  const els = [...root.querySelectorAll('section[data-embla] .section-heading__title h2')];
  if (!els.length) return;
  els.forEach((el) => el.setAttribute('data-fx-pending', ''));
  io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    io.unobserve(el);
    el.removeAttribute('data-fx-pending');
    const split = SplitText.create(el, { type: 'words' });
    // The item count "(N)" beside the title does not rise with the words: it fades in from transparent once they land.
    const isCount = (w) => !!w.closest('.section-heading__count');
    const words = split.words.filter((w) => !isCount(w));
    const count = split.words.filter(isCount);
    const tl = gsap.timeline({ onComplete: () => split.revert() }); // back to plain text (copy, screen readers, re-wrap on resize)
    tl.from(words, { y: 40, opacity: 0, stagger: 0.15, duration: 0.8, ease: 'power2.out' });
    if (count.length) tl.from(count, { opacity: 0, duration: 0.7, ease: 'power1.out' }, '-=0.35');
  }), { threshold: 0.2 });
  els.forEach((el) => io.observe(el));
}
