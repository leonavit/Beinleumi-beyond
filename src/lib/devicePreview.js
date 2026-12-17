/* Device preview (floating button under the Theme Options gear, desktop only).
 * Click: the site in an iPhone 18 Pro Max frame (440×956); click again: back to the normal site.
 * The site is loaded again in an iframe inside the device frame, so it gets a real narrow viewport and the real mobile/tablet breakpoints.
 * The frame is scaled to fit the window. Inside the iframe the floating tools (gear, notes, V1/V2, this button) are hidden.
 * Changing Theme Options in the outer page reloads the iframe, so the new settings show. Leaving preview keeps the page you reached inside it. */
const KEY = 'beyond-greybox-v5';
const MODES = ['off', 'phone']; // v8.19: tablet removed from the cycle (the iPad frame is kept in DEV in case it comes back)
const DEV = {
  phone: { w: 440, h: 956, name: 'iPhone 18 Pro Max', status: 54 },
  tablet: { w: 834, h: 1194, name: 'iPad Pro 11″', status: 24 },
};

export const isFramed = (() => { try { return !!window.frameElement?.hasAttribute('data-device-frame'); } catch { return false; } })();

const svg = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  off: svg('<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>'), // shows what the next click does: phone
  phone: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'), // next: desktop
  tablet: svg('<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>'), // next: desktop
};
const LABEL = { off: 'תצוגת מובייל (iPhone)', phone: 'חזרה לתצוגה רגילה', tablet: 'חזרה לתצוגה רגילה' };
const statusBar = (tablet) => `
  <div class="device__status${tablet ? ' device__status--tablet' : ''}" aria-hidden="true">
    <span class="device__time">9:41</span>
    <span class="device__icons">
      <svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
      <svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.4 6.8a6.5 6.5 0 0 1 9.2 0l-1.4 1.4a4.5 4.5 0 0 0-6.4 0zM1.2 4.6a9.6 9.6 0 0 1 13.6 0l-1.4 1.4a7.6 7.6 0 0 0-10.8 0z"/></svg>
      <svg viewBox="0 0 27 12" width="27" height="12"><rect x=".5" y=".5" width="22" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="19" height="8" rx="2"/><path d="M24.5 4v4a2 2 0 0 0 0-4z" opacity=".5"/></svg>
    </span>
  </div>`;

let mode = 'off';
let stage;

function fit() {
  if (!stage) return;
  const dev = stage.querySelector('.device');
  const pad = 96;
  const s = Math.min(1, (innerHeight - pad) / dev.offsetHeight, (innerWidth - 200) / dev.offsetWidth);
  dev.style.setProperty('--s', s.toFixed(3));
  stage.querySelector('.device-holder').style.cssText = `width:${dev.offsetWidth * s}px;height:${dev.offsetHeight * s}px`;
}

function open(m) {
  const d = DEV[m];
  const prevHash = stage?.querySelector('iframe')?.contentWindow?.location.hash;
  close(false);
  stage = document.createElement('div');
  stage.className = 'device-stage';
  stage.setAttribute('role', 'dialog');
  stage.setAttribute('aria-label', `תצוגה מקדימה · ${d.name}`);
  const src = location.href.split('#')[0] + (prevHash || location.hash || '');
  stage.innerHTML = `
    <div class="device-holder">
      <div class="device device--${m}" style="--w:${d.w}px;--h:${d.h}px">
        <span class="device__btn device__btn--action" aria-hidden="true"></span><span class="device__btn device__btn--vol1" aria-hidden="true"></span><span class="device__btn device__btn--vol2" aria-hidden="true"></span><span class="device__btn device__btn--power" aria-hidden="true"></span><span class="device__btn device__btn--cam" aria-hidden="true"></span>
        ${m === 'tablet' ? '<span class="device__cam" aria-hidden="true"></span>' : ''}
        <div class="device__screen">
          ${statusBar(m === 'tablet')}
          ${m === 'phone' ? '<span class="device__island" aria-hidden="true"></span>' : ''}
          <iframe data-device-frame title="האתר בתצוגת ${d.name}" src="${src}" style="height:${d.h - d.status}px"></iframe>
          ${m === 'phone' ? '<span class="device__home" aria-hidden="true"></span>' : ''}
        </div>
      </div>
    </div>
    <p class="device-caption"><b>${d.name}</b> · ${d.w}×${d.h} · Esc לחזרה</p>`;
  document.body.append(stage);
  document.documentElement.classList.add('device-preview-on');
  requestAnimationFrame(fit);
}

function close(restore = true) {
  if (!stage) return;
  if (restore) {
    try { const h = stage.querySelector('iframe').contentWindow.location.hash; if (h && h !== location.hash) location.hash = h; } catch { /* ignore */ }
  }
  stage.remove();
  stage = null;
  document.documentElement.classList.remove('device-preview-on');
}

function sync(btn) {
  btn.innerHTML = ICONS[mode];
  btn.setAttribute('aria-label', LABEL[mode]);
  btn.title = LABEL[mode];
  btn.dataset.mode = mode;
  btn.setAttribute('aria-pressed', String(mode !== 'off'));
}

export function initDevicePreview() {
  if (isFramed) {
    document.documentElement.dataset.framed = '1';
    // Theme Options changed in the outer page → reload so the frame shows them.
    let cfg = JSON.stringify(JSON.parse(localStorage.getItem(KEY) || '{}').config || {});
    addEventListener('storage', (e) => {
      if (e.key !== KEY) return;
      const next = JSON.stringify(JSON.parse(e.newValue || '{}').config || {});
      if (next !== cfg) { cfg = next; location.reload(); }
    });
    return;
  }
  const root = document.querySelector('#theme-root') || document.body;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'device-fab';
  root.append(btn);
  sync(btn);
  btn.addEventListener('click', () => {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    if (mode === 'off') close(); else open(mode);
    sync(btn);
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && stage && !document.querySelector('.theme-panel:not(.hidden), .notes-panel:not([hidden])')) { mode = 'off'; close(); sync(btn); } });
  addEventListener('resize', fit);
  matchMedia('(max-width: 767px)').addEventListener('change', (e) => { if (e.matches && stage) { mode = 'off'; close(); sync(btn); } });
}
