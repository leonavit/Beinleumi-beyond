import './styles/main.css';
import { get, set, subscribe } from './lib/state.js';
import { byId, budgets, orders, optionById } from './lib/data.js';
import { e, ic, money, qs, qsa } from './lib/utils.js';
import { initLottieIcons } from './lib/lottieIcons.js';
import { initTileVideos } from './components/cards.js';
import { initAutoHover } from './lib/autoHover.js';
import { initHeadingFx } from './lib/headingFx.js';
import { initBtnShimmer } from './lib/btnShimmer.js';
import { initDevicePreview } from './lib/devicePreview.js';
import { initScrollFade } from './lib/scrollFade.js';
import { refreshIcons, initCarousels, initGlobalUI, openModal, closeModal, toast, simulated, closePopovers } from './lib/ui.js';
import { initSkeletons, attachSkeletons } from './lib/skeleton.js';
import { legalPage } from './pages/legal.js';
import { renderHeader, syncHeader, personalSidebar, accountSidebar, ACCOUNT_PATHS, bindDrawerEsc } from './components/header.js';
import { footer } from './components/layout.js';
import { initFooterWordmark } from './lib/footerWordmark.js';
import { syncFooterAurora } from './lib/footerAurora.js';
import { initMallFlip } from './lib/mallFlip.js';
import { initReview } from './components/reviewToolbar.js';
import { initNotes, refreshNotes } from './lib/notes.js';
import { initThemeOptions, containerCss, layoutMode, cornerMode, radiusMode, headingMode, borderMode, btnGradMode, logoBgMode, pageBgMode, footerLogoMode, productPanelMode, syncVersionFab } from './components/themeOptions.js';
import { homePage } from './pages/home.js';
import { categoryPage, collectionPage, productPage, searchPage, notFound } from './pages/catalog.js';
import { walletPage, ordersPage, messagesPage, profilePage, inquiriesPage, favoritesPage, loginGate } from './pages/account.js';
import { toggleFav, openAuth, logout, loggedIn } from './lib/account.js';
import { contactPage, cartPage, successPage, checkoutPage, cartLines, unitPrice } from './pages/service.js';

/* ---------------- Router (hash-based, GitHub Pages friendly) ---------------- */
const ROUTES = [
  [/^\/$/, homePage, 'דף הבית'],
  [/^\/category\/([\w-]+)$/, categoryPage, 'קטגוריה', ['slug']],
  [/^\/product\/([\w-]+)$/, productPage, 'הטבה', ['id']],
  [/^\/collection\/([\w-]+)$/, collectionPage, 'תת-קטגוריה', ['id']],
  [/^\/search$/, searchPage, 'חיפוש'],
  [/^\/wallet$/, walletPage, 'ארנק דיגיטלי'],
  [/^\/orders$/, ordersPage, 'היסטוריית הזמנות'],
  [/^\/favorites$/, favoritesPage, 'המועדפים שלי'],
  [/^\/messages$/, messagesPage, 'ההודעות שלי'],
  [/^\/profile$/, profilePage, 'פרטים אישיים'],
  [/^\/inquiries$/, inquiriesPage, 'הפניות שלי'],
  [/^\/contact$/, contactPage, 'צור קשר'],
  [/^\/legal\/([\w-]+)$/, legalPage, 'מידע משפטי', ['slug']],
  [/^\/cart$/, cartPage, 'עגלת קניות'],
  [/^\/checkout$/, checkoutPage, 'תשלום'],
  [/^\/checkout\/success$/, successPage, 'אישור הזמנה'],
];

export function parseHash() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qstr = ''] = raw.split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(qstr)) };
}

let lastPath = null;
// Sticky bars sit right under the header's real height (it includes the brand line).
let headerObs;
function watchHeader() {
  const hdr = document.getElementById('site-header');
  if (!hdr || !('ResizeObserver' in window)) return;
  headerObs?.disconnect();
  headerObs = new ResizeObserver(() => document.documentElement.style.setProperty('--header-offset', `${hdr.offsetHeight}px`));
  headerObs.observe(hdr);
}

function render({ keepScroll = false } = {}) {
  const { path, query } = parseHash();
  let out = { html: notFound() };
  let title = 'העמוד לא נמצא';
  for (const [re, fn, t, keys = []] of ROUTES) {
    const m = path.match(re);
    if (m) {
      const params = Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      // Theme Options → התחברות והרשמה: personal pages ask the visitor to log in first.
      const personal = /^\/(wallet|orders|favorites|messages|profile|inquiries|checkout)$/.test(path);
      const r = personal && !loggedIn() ? loginGate(t) : fn({ params, query });
      out = typeof r === 'string' ? { html: r } : r;
      title = t;
      break;
    }
  }
  const slots = get().config.slots;
  const showRight = slots === 'both' || slots === 'right';
  const main = qs('#main');
  const y = window.scrollY;
  const accountBar = !showRight && loggedIn() && ACCOUNT_PATHS.includes(path); // user-menu pages get their own right-hand nav
  main.classList.toggle('no-enter', keepScroll); // v8.23: a re-render of the same page (login, settings) doesn't replay entrance animations
  main.innerHTML = `${out.top || ''}<div class="container-x flex gap-8 py-6 md:py-8">${showRight ? personalSidebar() : accountBar ? accountSidebar() : ''}<div class="min-w-0 flex-1">${out.html}</div></div>${out.bottom || ''}`;
  document.title = `${title} · Beyond`;
  document.documentElement.dataset.page = path.split('/')[1] || 'home'; // used by page-scoped theme options (e.g. contact background)
  refreshIcons(main);
  initCarousels(main);
  attachSkeletons(main);
  initLottieIcons(main);
  initTileVideos(main);
  initAutoHover(main);
  initHeadingFx(main);
  initBtnShimmer(document);
  initScrollFade(main);
  initMallFlip();
  out.after?.();
  requestAnimationFrame(refreshNotes); // review-note pins for this page
  syncHeader(path);
  closePopovers();
  closeModal();
  document.body.style.overflow = '';
  // Page changes jump straight to the top. `behavior: 'instant'` overrides html { scroll-behavior: smooth }: a smooth
  // scroll from the bottom of a long page (e.g. a "related products" card) could be cut short and leave the new page mid-way.
  if (keepScroll) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  else if (path !== lastPath) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    requestAnimationFrame(() => { if (window.scrollY) window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); });
    if (lastPath !== null) main.focus({ preventScroll: true });
  }
  lastPath = path;
}

/* ---------------- Actions ---------------- */
const now = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };

function addSelected(id) {
  const picks = qsa('[data-options] [data-opt]').map((o) => [o.dataset.opt, +o.dataset.qty]).filter(([, q]) => q > 0);
  if (!picks.length) { toast('יש לבחור כמות באחת מהשורות', { icon: 'triangle-alert' }); return false; }
  set((s) => {
    picks.forEach(([optId, qty]) => {
      const key = `${id}|${optId}`;
      const ex = s.cart.find((l) => l.key === key);
      const max = optionById(byId(id), optId).max;
      if (ex) ex.qty = Math.min(max, ex.qty + qty); else s.cart.push({ key, id, optId, qty });
    });
  }, 'cart');
  qsa('[data-options] [data-opt]').forEach((o) => (o.dataset.qty = '0'));
  window.__productSync?.();
  return true;
}

function placeOrder(use, subtotal) {
  const lines = cartLines();
  const id = `BY-${240200 + orders().length + Math.floor(Math.random() * 50)}`;
  let left = use;
  const toDate = (d) => d.split('.').reverse().join('');
  const draws = [...budgets()].filter((b) => b.left > 0).sort((a, b) => toDate(a.validUntil).localeCompare(toDate(b.validUntil))).map((b) => { const t = Math.min(b.left, left); left -= t; return [b, t]; }).filter(([, t]) => t > 0);
  const allVoucher = lines.every((l) => l.p.type === 'voucher');
  set((s) => {
    s.newOrders.unshift({
      id, date: now(), status: allVoucher ? 'ready' : 'processing', total: subtotal, paidBudget: use, paidCard: subtotal - use,
      items: lines.map((l) => ({ productId: l.id, title: l.p.title, qty: l.qty, price: unitPrice(l), option: optionById(l.p, l.optId).name })),
      voucher: allVoucher ? { code: `XXXX-XXXX-${Math.floor(1000 + Math.random() * 8999)}`, validUntil: '—' } : null,
    });
    draws.forEach(([b, t], i) => s.newTx.unshift({ id: `nt-${Date.now()}-${i}`, kind: 'redeem', date: now(), title: lines.map((l) => l.p.title).join(', '), budget: b.id, amount: -t, ref: id, note: '' }));
    s.cart = [];
  }, 'order');
  closeModal();
  location.hash = `#/checkout/success?id=${id}`;
}

function onAction(ev) {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  switch (a) {
    case 'add-cart': if (addSelected(el.dataset.id)) toast('נוסף לעגלת הקניות', { icon: 'shopping-cart' }); break;
    case 'buy-now': if (addSelected(el.dataset.id)) location.hash = '#/cart'; break;
    case 'cart-qty': set((s) => { const l = s.cart.find((x) => x.key === el.dataset.key); if (l) l.qty = Math.max(1, l.qty + +el.dataset.d); }, 'cart'); render({ keepScroll: true }); break;
    case 'cart-remove': set((s) => { s.cart = s.cart.filter((x) => x.key !== el.dataset.key); }, 'cart'); render({ keepScroll: true }); toast('הפריט הוסר מהעגלה', { icon: 'trash-2' }); break;
    case 'checkout': {
      // One-page checkout. Paying requires being logged in; after login the checkout page opens.
      const go = () => { location.hash = `#/checkout?use=${+el.dataset.use || 0}`; };
      if (loggedIn()) go(); else { toast('כדי להמשיך לתשלום צריך להתחבר', { icon: 'lock-keyhole' }); openAuth({ onDone: go }); }
      break;
    }
    case 'place-order': placeOrder(+el.dataset.use, +el.dataset.subtotal); break;
    case 'read-notif': {
      ev.preventDefault();
      const href = el.getAttribute('href');
      set((s) => { if (!s.read.includes(el.dataset.id)) s.read.push(el.dataset.id); }, 'notif');
      if (location.hash === href) render({ keepScroll: true }); else location.hash = href;
      break;
    }
    case 'mark-all-read': set((s) => { s.read = [...new Set([...s.read, 'n1', 'n2', 'n3', 'n4', 'n5'])]; }, 'notif'); render({ keepScroll: true }); break;
    case 'sim': ev.preventDefault(); simulated(el.dataset.what); break;
    case 'fav': ev.preventDefault(); ev.stopPropagation(); toggleFav(el.dataset.id); if (parseHash().path === '/favorites') render({ keepScroll: true }); break;
    case 'login': ev.preventDefault(); openAuth({ tab: el.dataset.tab || 'login' }); break;
    case 'logout': ev.preventDefault(); logout(); break;
    case 'show-voucher': {
      const o = orders().find((x) => x.id === el.dataset.id);
      openModal({ title: `שובר — הזמנה ${o.id}`, size: 'sm', body: `<div class="text-center"><p class="font-semibold">${e(o.items[0].title)}</p><div class="mx-auto mt-4 grid aspect-square w-44 place-items-center rounded-md border-2 border-dashed border-line-strong bg-sunken text-ink-3">${ic('qr-code', 'size-16')}</div><p class="mt-4 font-mono text-lg tracking-widest" dir="ltr">${e(o.voucher.code)}</p></div>`, footer: '<button class="btn btn-primary" data-modal-close>סגירה</button>' });
      break;
    }
    case 'retry': set((s) => { s.config.uiState = 'normal'; }, 'config'); break;
    default: break;
  }
}

/* ---------------- Boot ---------------- */
function applyContainer() {
  document.documentElement.style.setProperty('--container', containerCss());
  document.documentElement.dataset.layout = layoutMode();
  document.documentElement.dataset.corners = cornerMode();
  document.documentElement.dataset.radius = radiusMode();
  document.documentElement.dataset.headings = headingMode();
  document.documentElement.dataset.border = borderMode();
  document.documentElement.dataset.btn = btnGradMode();
  document.documentElement.dataset.logobg = logoBgMode();
  document.documentElement.dataset.pagebg = pageBgMode();
  document.documentElement.dataset.ppanel = productPanelMode();
  document.documentElement.dataset.footerlogo = footerLogoMode();
  document.documentElement.dataset.footbg = ['beyond', 'plain'].includes(get().config.footerBg) ? get().config.footerBg : 'animated'; // animated = default since v8.11
  syncFooterAurora();
  document.documentElement.dataset.footsmall = get().config.footerSmallLogo === 'on' ? 'on' : 'off';
  syncVersionFab();
}

function boot() {
  applyContainer();
  renderHeader();
  bindDrawerEsc();
  qs('#footer-root').innerHTML = footer();
  refreshIcons(qs('#footer-root'));
  initFooterWordmark(qs('#footer-root'));
  syncFooterAurora();
  initGlobalUI();
  initThemeOptions();
  initDevicePreview();
  initNotes();
  initSkeletons();
  watchHeader();
  document.addEventListener('click', onAction);
  document.addEventListener('carousel:rebuilt', (ev) => attachSkeletons(ev.detail));
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; // the router owns scroll position
  window.addEventListener('hashchange', () => render());
  // v8.23: an entrance animation plays once; drop its class when it ends so nothing (popup, focus, style change) can restart it.
  document.addEventListener('animationend', (ev) => { if (ev.animationName === 'fadeInDown' && ev.target.classList?.contains('anim-fadeInDown')) ev.target.classList.remove('anim-fadeInDown'); });
  const navKey = () => `${get().config.nav}|${get().config.navSubs}|${get().config.megaMenu}|${get().config.drawerCats}|${get().config.catIcons}|${get().config.favs}|${get().config.auth}|${loggedIn()}`; // header re-renders when any changes
  let nav = navKey();
  subscribe((type) => {
    if (type === 'config' || type === 'reset' || type === 'auth') { applyContainer(); render({ keepScroll: true }); }
    if (type === 'reset' || navKey() !== nav) { nav = navKey(); renderHeader(); watchHeader(); }
    syncHeader(parseHash().path);
  });
  initReview();
  render();
}
boot();
