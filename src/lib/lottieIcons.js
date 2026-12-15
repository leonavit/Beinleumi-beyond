// Animated category icons (Lottie). Theme Options → הגדרות עיצוב → אייקוני קטגוריות → מונפשים.
// Each tile renders the static brand icon first; the Lottie player (loaded on demand) swaps it for
// the animation's resting frame and plays the "default:hover-…" segment on hover / keyboard focus.
// Source animations: Lordicon "wired-gradient", with the static icons' brand linear gradient (gold → coral → mauve → navy).
export const LOTTIE_ICONS = ['cat-food', 'cat-mall', 'cat-shows', 'cat-leisure', 'cat-picks', 'cat-finance'];
// Icons whose only source is the Lottie file (no static line drawing): shown from it in both modes —
// frozen on the resting frame in "סטטיים" (data-lottie-still), animated on hover in "מונפשים".
export const LOTTIE_ONLY = ['cat-leisure']; // client yoga icon (wired-gradient-505), v6.61

let player;
const cache = new Map();
const loadPlayer = () => (player ??= import('lottie-web/build/player/lottie_svg').then((m) => m.default));
const loadData = (key) => {
  if (!cache.has(key)) cache.set(key, fetch(`${import.meta.env.BASE_URL}lottie/${key}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  return cache.get(key);
};

/** The hover segment: the marker named "default:…", otherwise the first "hover…" marker. */
function hoverSegment(data) {
  const ms = data.markers || [];
  const m = ms.find((x) => x.cm.startsWith('default:')) || ms.find((x) => x.cm.includes('hover'));
  return m ? [m.tm, m.tm + m.dr] : [data.ip, data.op];
}

export async function initLottieIcons(root = document) {
  const els = [...root.querySelectorAll('[data-lottie]:not([data-lottie-ready])')];
  if (!els.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lottie;
  try { lottie = await loadPlayer(); } catch { return; } // keep the static icons
  await Promise.all(els.map(async (el) => {
    let data;
    try { data = structuredClone(await loadData(el.dataset.lottie)); } catch { return; }
    if (!el.isConnected) return;
    el.dataset.lottieReady = '';
    el.replaceChildren();
    const anim = lottie.loadAnimation({ container: el, renderer: 'svg', loop: false, autoplay: false, animationData: data,
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true } });
    // Lock the player to the hover segment once: frame 0 is the segment's first (resting) frame, so every
    // play starts there and always returns there when it completes — the loop closes on the first frame.
    const [from, to] = hoverSegment(data);
    anim.addEventListener('DOMLoaded', () => { anim.setSegment(from, to); anim.goToAndStop(0, true); });
    if (reduce || el.hasAttribute('data-lottie-still')) return;
    // data-lottie-host: a wider area that starts the animation on hover (e.g. the whole mall tile for its flip button)
    const host = (el.dataset.lottieHost && el.closest(el.dataset.lottieHost)) || el.closest('a, button') || el;
    let playing = false;
    // data-lottie-loop: keeps playing while the pointer stays on the host, and finishes the current turn after it leaves
    const loop = el.hasAttribute('data-lottie-loop');
    let over = false;
    const play = () => { over = true; if (playing) return; playing = true; anim.goToAndPlay(0, true); };
    anim.addEventListener('complete', () => {
      if (loop && over) { anim.goToAndPlay(0, true); return; }
      playing = false; anim.goToAndStop(0, true);
    });
    host.addEventListener('mouseenter', play);
    host.addEventListener('focusin', play);
    host.addEventListener('mouseleave', () => { over = false; });
    host.addEventListener('focusout', () => { over = false; });
  }));
}
