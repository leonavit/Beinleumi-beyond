// Animated category icons (Lottie). Theme Options → הגדרות עיצוב → אייקוני קטגוריות → מונפשים.
// Each tile renders the static brand icon first; the Lottie player (loaded on demand) swaps it for
// the animation's resting frame and plays the "default:hover-…" segment on hover / keyboard focus.
// Source animations: Lordicon "wired-gradient", with the static icons' brand linear gradient (gold → coral → mauve → navy).
export const LOTTIE_ICONS = ['cat-food', 'cat-mall', 'cat-shows', 'cat-leisure', 'cat-picks', 'cat-finance'];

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
    const [from, to] = hoverSegment(data);
    anim.addEventListener('DOMLoaded', () => anim.goToAndStop(from, true));
    if (reduce) return;
    const host = el.closest('a, button') || el;
    let playing = false;
    const play = () => { if (playing) return; playing = true; anim.playSegments([from, to], true); };
    anim.addEventListener('complete', () => { playing = false; anim.goToAndStop(from, true); });
    host.addEventListener('mouseenter', play);
    host.addEventListener('focus', play);
  }));
}
