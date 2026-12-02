// Image skeletons animated with GSAP.
// GSAP has no dedicated "skeleton" plugin, so this uses GSAP core:
//   • a light band sweeps across every image frame that is on screen and still loading,
//   • when the image arrives the band fades out and the image fades/settles in.
// Tweens run only while a frame is in the viewport (IntersectionObserver) and are killed on load.
import { gsap } from 'gsap';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const tweens = new WeakMap();

const io = typeof IntersectionObserver !== 'undefined' && new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => {
    const t = tweens.get(target);
    if (t) isIntersecting ? t.play() : t.pause();
  });
}, { rootMargin: '100px' });

function startShimmer(frame) {
  if (frame.classList.contains('is-loaded') || frame.querySelector('.img-shimmer') || reduce()) return;
  const band = document.createElement('span');
  band.className = 'img-shimmer';
  frame.appendChild(band);
  const t = gsap.fromTo(band, { xPercent: 180 }, { xPercent: -180, duration: 1.15, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.2, paused: true });
  tweens.set(frame, t);
  io ? io.observe(frame) : t.play();
}

function finish(img, ok) {
  const frame = img.closest('[data-img-frame]');
  if (!frame || frame.classList.contains('is-loaded') || frame.classList.contains('is-error')) return;
  tweens.get(frame)?.kill();
  io?.unobserve(frame);
  const band = frame.querySelector('.img-shimmer');
  if (!ok) { band?.remove(); frame.classList.add('is-error'); return; }
  frame.classList.add('is-loaded');
  if (reduce()) { band?.remove(); return; }
  if (band) gsap.to(band, { autoAlpha: 0, duration: 0.2, onComplete: () => band.remove() });
  gsap.fromTo(img, { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power2.out', clearProps: 'transform' });
}

/** Call once at boot: listens for image load/error anywhere in the page. */
export function initSkeletons() {
  document.addEventListener('load', (ev) => { if (ev.target.matches?.('img[data-img]')) finish(ev.target, true); }, true);
  document.addEventListener('error', (ev) => { if (ev.target.matches?.('img[data-img]')) finish(ev.target, false); }, true);
}

/** Call after each render: cached images are shown at once, the rest get a GSAP shimmer. */
export function attachSkeletons(root = document) {
  root.querySelectorAll('[data-img-frame]').forEach((frame) => {
    const img = frame.querySelector('img[data-img]');
    if (img?.complete && img.naturalWidth) { frame.classList.add('is-loaded'); return; }
    startShimmer(frame);
  });
}
