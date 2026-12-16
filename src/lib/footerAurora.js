/*
 * Theme Options → רקע הפוטר → "V3 · גרדיאנט מונפש" (footerBg: 'animated').
 * An animated gradient footer in the spirit of GSAP's "Animated Gradient Background": the footer stays brand navy
 * (#0f286b, sampled from bynd.co.il's footer-bg.png) and only its bottom — mostly the bottom left — has soft blurred
 * colour blobs that drift and breathe. Colours are sampled from that image: salmon #f09885, rose #ed908c, peach #e9977b,
 * gold #c49351 / #b59240, mauve #775477, slate #505259.
 * Paused while the footer is off screen; still (one frame) with prefers-reduced-motion.
 */
import { gsap } from 'gsap';

const BLOBS = [
  // [colour, left %, bottom %, width %, height %, opacity]
  ['#ed908c', 74, -52, 44, 85, 0.95],
  ['#f09885', 88, -42, 28, 62, 0.9],
  ['#c49351', 50, -58, 38, 72, 0.85],
  ['#e9977b', 62, -60, 24, 52, 0.8],
  ['#775477', 94, -24, 24, 62, 0.7],
  ['#b59240', 32, -66, 28, 52, 0.5],
];
let tweens = []; let io = null;

export function syncFooterAurora() {
  const footer = document.querySelector('#footer-root footer');
  if (!footer) return;
  const on = document.documentElement.dataset.footbg === 'animated';
  let layer = footer.querySelector('.footer-aurora');
  tweens.forEach((t) => t.kill()); tweens = []; io?.disconnect(); io = null;
  if (!on) { layer?.remove(); return; }
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'footer-aurora'; layer.setAttribute('aria-hidden', 'true');
    // x is measured from the right edge and mirrored: the glow sits in the bottom LEFT, as in the original image
    layer.innerHTML = BLOBS.map(([c, x, y, w, h, o]) => `<span style="background:${c};left:${100 - x - w / 2}%;bottom:${y}%;width:${w}%;height:${h}%;opacity:${o}"></span>`).join('');
    footer.prepend(layer);
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = gsap.utils.random;
  tweens = [...layer.children].map((b, i) => gsap.to(b, {
    xPercent: r(-28, 22), yPercent: r(-26, 8), scale: r(0.85, 1.25), rotation: r(-25, 25),
    duration: r(6, 11), ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true, delay: i * -1.3,
  }));
  io = new IntersectionObserver(([en]) => tweens.forEach((t) => (en.isIntersecting ? t.resume() : t.pause())));
  io.observe(footer);
}
