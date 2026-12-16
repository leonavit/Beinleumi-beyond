// Prototype state — persisted to localStorage, resettable from the review toolbar.
// No real customer data: everything here is fictional mock data.
import notifications from '../data/notifications.json';

const KEY = 'beyond-greybox-v5';

export const DEFAULT_MODULES = {
  hero: true, categories: true, hanukkah: false, picks: true, food: true, mall: true, shows: true, leisure: true, finance: true,
};

const defaults = () => ({
  cart: [],
  favorites: [],
  auth: { loggedIn: false, firstName: '' }, // Theme Options → חשבון משתמש → login simulation
  read: notifications.filter((n) => n.read).map((n) => n.id),
  newOrders: [],
  newTx: [],
  config: {
    modules: { ...DEFAULT_MODULES },
    slots: 'none',          // both | right (personal menu) | left (promo column) | none
    sectionLayout: 'carousel', // carousel | grid
    notes: 'on',            // on | off — right-click review notes (Theme Options → חשבון משתמש)
    favs: 'on',             // off | on — favorites (heart on cards + personal area) (Theme Options → חשבון משתמש)
    auth: 'on',             // off | on — simulated login/registration with OTP (Theme Options → חשבון משתמש)
    carouselCount: 'on',    // on (default) | off — item count in brackets after carousel titles (Theme Options)
    footerSmallLogo: 'off', // off | on — small white BEYOND logo inside the footer (Theme Options)
    footerLogo: 'flush',    // off | flush | full | on — BEYOND wordmark above the footer: flush (default since v8.07), full with a gap, or peeking (Theme Options)
    productPanel: 'wide', // default | wide (wide is the default since v7.54) — product page purchase panel 380 / 530px on xl (Theme Options → הגדרות פריסה)
    pageBg: 'all',          // none | all | contact — #e5ecf5 → #fff page gradient (Theme Options)
    logoBg: 'off',          // off | on — faded BEYOND wordmark behind the categories block + mega menu
    mallMobile: 'carousel', // carousel (default) | grid — home mall block on mobile (Theme Options)
    drawerCats: 'tiles',    // tiles (default) | list — mobile drawer categories (Theme Options → תפריט · מובייל)
    megaMenu: 'on',         // on | off — "קטגוריות" opens a mega menu with the category tiles (Theme Options, nav V3)
    mobCarousel: 'peek',    // default | peek — home carousels on mobile (Theme Options)
    container: '1600',      // full (fluid) | 1600 | 1440 — set from Theme Options (gear)
    slider: 'default',   // default (classic) | full (edge-to-edge hero) — Theme Options → הגדרות סליידר
    nav: 'v3',
    corners: 'rounded',
    radius: 'md',
    headings: 'center',
    headingFx: 'fadeUp',     // none | fadeUp — heading entrance effect (Theme Options → הגדרות עיצוב)
    colCard: 'v2',         // v2 (default) | default — sub-category tile style (Theme Options → הגדרות עיצוב)
    mallBg: 'v2',          // v2 (default) | orig | v3 | default — home mall block backgrounds (Theme Options → הגדרות עיצוב)
    btnGrad: 'outline',    // default | v2 (BEYOND wordmark gradient) | outline (white + gradient border) — buy buttons (Theme Options → הגדרות עיצוב)
    border: 'v2',          // v2 (default) | default — item card border colour (Theme Options → הגדרות עיצוב)
    navSubs: 'off',        // on | off — sub-categories in the V3 categories menu (Theme Options → הגדרות ניווט)
    related: 'inline',     // inline | band — product page related carousels (Theme Options → הגדרות עמוד מוצר)
    catIcons: 'lottie',    // static | lottie — home category icons (Theme Options → הגדרות עיצוב)
    homeCard: 'full',       // compact | full — carousel card variant (Theme Options → הגדרות עיצוב)      // start | center — carousel heading alignment (Theme Options → הגדרות עיצוב)           // lg | md | sm — Theme Options → הגדרות עיצוב → בורדר רדיוס     // rounded | square — Theme Options → הגדרות עיצוב         // default | v2 (personal links in a header user menu) — Theme Options
    themeVer: 29,
    uiState: 'normal',      // normal | loading | empty | error
  },
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const d = defaults();
    const s = JSON.parse(raw);
    // Theme defaults v2 (03.12.2026): full-width slider, 1600px, nav V3, medium radius.
    // Saved settings from before this change are moved to the new defaults once.
    if (s.config && (s.config.themeVer || 1) < 2) {
      Object.assign(s.config, { slider: 'full', container: '1600', nav: 'v3', radius: 'md', themeVer: 2 });
    }
    if (s.config && s.config.themeVer < 3) Object.assign(s.config, { border: 'v2', themeVer: 3 }); // v6.51: V2 border is the default
    if (s.config && s.config.themeVer < 4) Object.assign(s.config, { mallBg: 'v2', themeVer: 4 }); // v6.60: mall atmosphere backgrounds are the default
    if (s.config && s.config.themeVer < 5) Object.assign(s.config, { colCard: 'v2', themeVer: 5 }); // v6.63: full-image sub-category tiles are the default
    if (s.config && s.config.themeVer < 6) Object.assign(s.config, { slider: 'default', themeVer: 6 }); // v6.69: classic slider is the default
    if (s.config && s.config.themeVer < 7) Object.assign(s.config, { catIcons: 'lottie', headingFx: 'fadeUp', themeVer: 7 }); // v6.71: animated icons + fade-up headings are the default
    if (s.config && s.config.themeVer < 8) Object.assign(s.config, { mobCarousel: 'peek', themeVer: 8 }); // v6.74: centred-peek mobile carousels are the default
    if (s.config && s.config.themeVer < 9) Object.assign(s.config, { slots: 'none', themeVer: 9 }); // v6.75: content-only layout (V2) is the default
    if (s.config && s.config.themeVer < 10) Object.assign(s.config, { headings: 'center', themeVer: 10 }); // v6.76: centred carousel headings are the default
    if (s.config && s.config.themeVer < 11) Object.assign(s.config, { homeCard: 'full', themeVer: 11 }); // v6.82: full carousel cards are the default
    if (s.config && s.config.themeVer < 12) Object.assign(s.config, { pageBg: 'all', footerLogo: 'on', themeVer: 12 }); // v6.83: page gradient + footer wordmark are the default
    if (s.config && s.config.themeVer < 13) Object.assign(s.config, { btnGrad: 'outline', themeVer: 13 }); // v6.85: gradient-outline buy buttons are the default
    if (s.config && s.config.themeVer < 14) Object.assign(s.config, { megaMenu: 'on', themeVer: 14 }); // v6.93: mega menu is the default
    if (s.config && s.config.themeVer < 15) Object.assign(s.config, { favs: 'on', auth: 'on', themeVer: 15 }); // v7.02: favorites + login flow are the default
    if (s.config && s.config.themeVer < 16) { s.config.modules = { ...(s.config.modules || {}), hanukkah: false }; s.config.themeVer = 16; } // v7.15: Hanukkah carousel removed from the home page
    if (s.config && s.config.themeVer < 17) Object.assign(s.config, { mallBg: 'v2', themeVer: 17 }); // v7.17: V2 atmosphere images stay the default (resets anyone who got V3 from the preview)
    if (s.config && s.config.themeVer < 18) Object.assign(s.config, { mallBg: s.config.mallBg === 'v4' ? 'v2' : s.config.mallBg, themeVer: 18 }); // v7.24: V4 images became V2
    if (s.config && s.config.themeVer < 19) Object.assign(s.config, { carouselCount: 'on', themeVer: 19 }); // v7.26: carousel item count is on by default
    if (s.config && s.config.themeVer < 20) Object.assign(s.config, { mallMobile: 'carousel', themeVer: 20 }); // v7.31: mall peek carousel is the mobile default
    if (s.config && s.config.themeVer < 21) Object.assign(s.config, { drawerCats: 'tiles', themeVer: 21 }); // v7.32: category tiles are the mobile menu default
    if (s.config && s.config.themeVer < 22) Object.assign(s.config, { productPanel: 'wide', themeVer: 22 }); // v7.54: wide product purchase panel is the default
    if (s.config && s.config.themeVer < 23) Object.assign(s.config, { footerSmallLogo: 'off', themeVer: 23 }); // v7.57: small white footer logo hidden by default
    if (s.config && s.config.themeVer < 24) Object.assign(s.config, { authStyle: 'bank', themeVer: 24 }); // v7.67: bank-style login is the default
    if (s.config && s.config.themeVer < 25) Object.assign(s.config, { footerLogo: 'full', themeVer: 25 }); // v7.69: full footer wordmark is the default
    if (s.config && s.config.themeVer < 26) Object.assign(s.config, { catLayout: 'side', themeVer: 26 }); // v7.83: right navigation bar on category pages is the default
    if (s.config && s.config.themeVer < 27) Object.assign(s.config, { mobSearch: 'bar', themeVer: 27 }); // v7.99: drop-down search bar is the mobile default
    if (s.config && s.config.themeVer < 28) Object.assign(s.config, { footerLogo: 'flush', themeVer: 28 }); // v8.07: full wordmark standing on the footer is the default
    if (s.config && s.config.themeVer < 29) Object.assign(s.config, { footerBg: 'animated', themeVer: 29 }); // v8.11: animated gradient footer is the default
    return { ...d, ...s, config: { ...d.config, ...s.config, modules: { ...d.config.modules, ...(s.config?.modules || {}) } } };
  } catch { return defaults(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable — keep in memory */ } }

export const get = () => state;
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export function set(mutator, type = 'change') {
  mutator(state);
  save();
  listeners.forEach((fn) => fn(type, state));
}
export function reset() {
  state = defaults();
  save();
  listeners.forEach((fn) => fn('reset', state));
}

export const cartCount = () => state.cart.reduce((s, i) => s + i.qty, 0);
export const isFav = (id) => state.favorites.includes(id);
export const unreadCount = () => notifications.filter((n) => !state.read.includes(n.id)).length;
