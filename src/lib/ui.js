// Shared interaction primitives: icons, modals, toasts, popovers, accordions, tabs, carousels.
import EmblaCarousel from 'embla-carousel';
import { createIcons } from 'lucide';
import { usedIcons as icons } from './icons.js';
import { ic, qs, qsa } from './utils.js';

export const refreshIcons = (root) => createIcons({ icons, attrs: { 'stroke-width': 1.75 }, root });

/* ---------- Toast ---------- */
let toastTimer;
export function toast(message, { sim = false, icon = 'circle-check' } = {}) {
  const root = qs('#toast-root');
  root.innerHTML = `
    <div class="fixed inset-x-0 bottom-4 z-[70] flex justify-center px-4 pointer-events-none">
      <div class="pointer-events-auto flex max-w-md items-center gap-3 rounded-lg bg-primary px-4 py-3 text-sm text-ink-inverse shadow-pop" role="status">
        ${ic(icon, 'size-5')}<span>${message}</span>
        ${sim ? '<span class="rounded-sm border border-white/40 px-1.5 text-[11px]">הדמיה</span>' : ''}
      </div>
    </div>`;
  refreshIcons(root);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (root.innerHTML = ''), 3200);
}
export const simulated = (what = 'הפעולה') => toast(`${what} — מדומה בפרוטוטייפ, ללא שליחה בפועל`, { sim: true, icon: 'info' });

/* ---------- Modal ---------- */
let lastFocus = null;
export function openModal({ title, body, footer = '', size = 'md', id = 'modal', center = false, cls = '', lead = '', sub = '' }) {
  // cls: extra class on the dialog (e.g. 'modal-bank'); lead: markup before the title (icon); sub: a line under the title.
  // center: a floating card in the middle of the screen on mobile too (login popup), instead of a bottom sheet.
  lastFocus = document.activeElement;
  const w = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-3xl' }[size];
  const root = qs('#modal-root');
  root.innerHTML = `
    <div class="fixed inset-0 z-[60] flex justify-center bg-black/45 ${center ? 'items-center p-4' : 'items-end p-0 sm:items-center sm:p-4'}" data-modal-backdrop>
      <div class="relative flex max-h-[92vh] w-full ${w} flex-col overflow-hidden bg-surface shadow-pop ${cls} ${center ? 'rounded-xl' : 'rounded-t-xl sm:rounded-xl'}" role="dialog" aria-modal="true" aria-labelledby="${id}-title">
        <div class="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          ${lead || sub ? `<div class="modal-head flex min-w-0 items-center gap-4">${lead}<div class="min-w-0"><h2 id="${id}-title" class="h3">${title}</h2>${sub ? `<p class="modal-sub">${sub}</p>` : ''}</div></div>` : `<h2 id="${id}-title" class="h3">${title}</h2>`}
          <button class="icon-btn -me-2" data-modal-close aria-label="סגירה">${ic('x')}</button>
        </div>
        <div class="overflow-y-auto px-5 py-5">${body}</div>
        ${footer ? `<div class="flex flex-wrap justify-end gap-2 border-t border-line bg-surface-2 px-5 py-4">${footer}</div>` : ''}
      </div>
    </div>`;
  refreshIcons(root);
  document.body.style.overflow = 'hidden';
  const focusable = qsa('button, [href], input, select, textarea', root);
  (focusable[1] || focusable[0])?.focus();
}
export function closeModal({ exit } = {}) {
  const root = qs('#modal-root');
  if (!root.innerHTML) return;
  // v8.20: the login popup leaves with fadeOutUp (animate.css) before it is removed. A modal opened meanwhile replaces it, and the delayed clear then skips.
  if (root.querySelector('.modal-auth.is-leaving')) return; // already closing (e.g. a re-render after sign-in calls closeModal again)
  const leaving = root.querySelector('.modal-auth');
  if (leaving && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const backdrop = leaving.closest('[data-modal-backdrop]');
    leaving.classList.add('is-leaving');
    if (exit === 'zoomOutUp') leaving.classList.add('is-leaving--zoom'); // v8.21: after a successful sign-in
    backdrop.classList.add('is-leaving');
    const done = () => { if (root.contains(backdrop)) root.innerHTML = ''; };
    leaving.addEventListener('animationend', done, { once: true });
    setTimeout(done, exit ? 1500 : 1100);
  } else root.innerHTML = '';
  document.body.style.overflow = '';
  lastFocus?.focus?.();
}

/* ---------- Popovers (dropdowns, panels) ---------- */
export function closePopovers(except) {
  qsa('[data-popover]').forEach((p) => {
    if (p === except || p.hidden) return;
    p.hidden = true;
    qsa(`[data-pop="${p.id}"]`).forEach((t) => t.setAttribute('aria-expanded', 'false'));
  });
}
function togglePopover(trigger) {
  const pop = document.getElementById(trigger.dataset.pop);
  if (!pop) return;
  const open = pop.hidden;
  closePopovers(pop);
  pop.hidden = !open;
  trigger.setAttribute('aria-expanded', String(open));
  if (open) qs('input, button, a', pop)?.focus({ preventScroll: true });
}

/* ---------- Carousels ---------- */
let emblas = [];
export function initCarousels(root = document) {
  emblas.forEach((x) => x.destroy());
  emblas = [];
  qsa('[data-embla]', root).forEach((el) => {
    const viewport = qs('.embla', el);
    // data-pages="3": keep exactly that many pages of slides — 3 × items-per-view at the current width
    // (one item per page in the mobile peek layout), rebuilt when the breakpoint changes.
    const pages = +el.dataset.pages || 0;
    const box = qs('.embla__container', viewport);
    const all = pages ? [...box.children].map((n) => n.outerHTML) : null;
    const fit = () => {
      if (!pages) return false;
      box.innerHTML = all.join('');
      const first = box.firstElementChild;
      const per = Math.max(1, Math.round(viewport.clientWidth / (first?.getBoundingClientRect().width || 1)));
      // Mobile (one slide per view): 6 slides instead of pages × 1 = 3.
      const keep = Math.min(all.length, matchMedia('(max-width: 639px)').matches ? Math.max(6, pages * per) : pages * per);
      if (keep === box.childElementCount) return true;
      box.innerHTML = all.slice(0, keep).join('');
      const cnt = qs('[data-embla-count]', el); if (cnt) cnt.textContent = keep;
      return true;
    };
    fit();
    const api = EmblaCarousel(viewport, {
      direction: 'rtl', align: 'start', loop: el.dataset.loop !== 'false' /* every carousel is infinite; opt out with data-loop="false" */, containScroll: 'trimSnaps', slidesToScroll: 'auto',
      // Theme Options → V2 mobile peek: one centred slide, neighbours peeking on both sides.
      ...(el.hasAttribute('data-peek') ? { breakpoints: { '(max-width: 639px)': { align: 'center', slidesToScroll: 1, containScroll: false } } } : {}),
      // data-embla-mobile (home mall, Theme Options): a carousel below sm only; from sm up the same slides lay out as a grid.
      ...(el.hasAttribute('data-embla-mobile') ? { active: false, breakpoints: { '(max-width: 639px)': { active: true, align: 'center', slidesToScroll: 1, containScroll: false } } } : {}),
    });
    const prev = qs('[data-embla-prev]', el);
    const next = qs('[data-embla-next]', el);
    const dots = qs('[data-embla-dots]', el);
    prev?.addEventListener('click', () => api.scrollPrev());
    next?.addEventListener('click', () => api.scrollNext());
    const sync = () => {
      if (prev) prev.disabled = !api.canScrollPrev();
      if (next) next.disabled = !api.canScrollNext();
      if (dots && dots.hasAttribute('data-embla-progress-ok') && api.scrollSnapList().length > 12) {
        // Too many positions for dots (e.g. one-per-slide on mobile): a slim progress track instead.
        const n = api.scrollSnapList().length;
        if (!dots.querySelector('.embla-progress')) dots.innerHTML = '<span class="embla-progress" aria-hidden="true"><span class="embla-progress__bar"></span></span>';
        const bar = dots.querySelector('.embla-progress__bar');
        const w = Math.max(100 / n, 14); // keep the thumb visible even with many positions
        bar.style.width = `${w}%`;
        bar.style.insetInlineStart = `${(api.selectedScrollSnap() / (n - 1)) * (100 - w)}%`;
      } else if (dots) {
        const snaps = api.scrollSnapList();
        if (snaps.length <= 1) { dots.innerHTML = ''; }
        else if (dots.childElementCount !== snaps.length || dots.querySelector('.embla-progress')) {
          dots.innerHTML = snaps.map((_, i) => `<button type="button" class="focus-ring h-2 rounded-full bg-line-strong transition-all" aria-label="מעבר לשקופית ${i + 1}" data-i="${i}"></button>`).join('');
          qsa('button', dots).forEach((b) => b.addEventListener('click', () => api.scrollTo(+b.dataset.i)));
        }
        qsa('button', dots).forEach((b, i) => {
          const on = i === api.selectedScrollSnap();
          b.className = `focus-ring h-2 rounded-full transition-all ${on ? 'w-6 bg-ink' : 'w-2 bg-line-strong hover:bg-ink-3'}`;
          b.setAttribute('aria-current', on ? 'true' : 'false');
        });
      }
      if (el.hasAttribute('data-peek')) {
        const cur = api.selectedScrollSnap();
        api.slideNodes().forEach((n, i) => n.classList.toggle('is-active', i === cur));
      }
      const live = qs('[data-embla-live]', el);
      if (live) live.textContent = `שקופית ${api.selectedScrollSnap() + 1} מתוך ${api.scrollSnapList().length}`;
    };
    api.on('select', sync).on('reInit', sync).on('init', sync);
    sync();
    if (pages) {
      let w = viewport.clientWidth, t;
      const ro = new ResizeObserver(() => {
        clearTimeout(t);
        t = setTimeout(() => {
          if (Math.abs(viewport.clientWidth - w) < 2) return;
          w = viewport.clientWidth;
          fit(); api.reInit(); refreshIcons(viewport);
          document.dispatchEvent(new CustomEvent('carousel:rebuilt', { detail: viewport }));
        }, 150);
      });
      ro.observe(viewport);
      api.on('destroy', () => ro.disconnect());
    }
    emblas.push(api);
  });
}

/* ---------- Global delegated behaviour ---------- */
export function initGlobalUI() {
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    const popTrigger = t.closest('[data-pop]');
    if (popTrigger) { ev.preventDefault(); togglePopover(popTrigger); return; }
    if (t.closest('#note-compose, .note-pin')) return; // review notes on an open menu keep it open
    if (!t.closest('[data-popover]')) closePopovers();
    if (t.closest('[data-popover] a')) closePopovers();

    if (t.closest('[data-modal-close]') || t.matches('[data-modal-backdrop]')) { closeModal(); return; }

    const acc = t.closest('[data-acc]');
    if (acc) {
      const open = acc.getAttribute('aria-expanded') === 'true';
      const group = acc.closest('[data-acc-group="single"]');
      if (group && !open) qsa('[data-acc]', group).forEach((b) => b.setAttribute('aria-expanded', 'false'));
      acc.setAttribute('aria-expanded', String(!open));
      return;
    }

    const tab = t.closest('[role="tab"]');
    if (tab) selectTab(tab);
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const openPop = qs('[data-popover]:not([hidden])');
      if (openPop) { const trg = qs(`[data-pop="${openPop.id}"]`); closePopovers(); trg?.focus(); return; }
      closeModal();
    }
    // Tabs: arrow keys (RTL aware — ArrowLeft moves forward)
    const tab = ev.target.closest?.('[role="tab"]');
    if (tab && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(ev.key)) {
      const tabs = qsa('[role="tab"]', tab.closest('[role="tablist"]'));
      let i = tabs.indexOf(tab);
      if (ev.key === 'ArrowLeft') i = (i + 1) % tabs.length;
      if (ev.key === 'ArrowRight') i = (i - 1 + tabs.length) % tabs.length;
      if (ev.key === 'Home') i = 0;
      if (ev.key === 'End') i = tabs.length - 1;
      tabs[i].focus(); selectTab(tabs[i]); ev.preventDefault();
    }
    // Focus trap inside modal
    if (ev.key === 'Tab' && qs('#modal-root [role="dialog"]')) {
      const f = qsa('#modal-root button, #modal-root [href], #modal-root input, #modal-root select, #modal-root textarea').filter((x) => !x.disabled);
      if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { f.at(-1).focus(); ev.preventDefault(); }
      else if (!ev.shiftKey && document.activeElement === f.at(-1)) { f[0].focus(); ev.preventDefault(); }
    }
  });
}

export function selectTab(tab) {
  const list = tab.closest('[role="tablist"]');
  qsa('[role="tab"]', list).forEach((b) => {
    const on = b === tab;
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
    const panel = document.getElementById(b.getAttribute('aria-controls'));
    if (panel) panel.hidden = !on;
  });
  list.dispatchEvent(new CustomEvent('tabchange', { detail: tab.dataset.value, bubbles: true }));
}

