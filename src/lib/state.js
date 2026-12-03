// Prototype state — persisted to localStorage, resettable from the review toolbar.
// No real customer data: everything here is fictional mock data.
import notifications from '../data/notifications.json';

const KEY = 'beyond-greybox-v5';

export const DEFAULT_MODULES = {
  hero: true, categories: true, hanukkah: true, picks: true, food: true, mall: true, shows: true, leisure: true, finance: true,
};

const defaults = () => ({
  cart: [],
  favorites: ['h-dead-sea', 'e-rock'],
  read: notifications.filter((n) => n.read).map((n) => n.id),
  newOrders: [],
  newTx: [],
  config: {
    modules: { ...DEFAULT_MODULES },
    slots: 'both',          // both | right (personal menu) | left (promo column) | none
    sectionLayout: 'carousel', // carousel | grid
    container: 'full',      // full (fluid) | 1600 | 1440 — set from Theme Options (gear)
    slider: 'default',      // default | full (edge-to-edge hero) — Theme Options → הגדרות סליידר
    nav: 'default',
    corners: 'rounded',
    radius: 'lg',
    headings: 'start',      // start | center — carousel heading alignment (Theme Options → הגדרות עיצוב)           // lg | md | sm — Theme Options → הגדרות עיצוב → בורדר רדיוס     // rounded | square — Theme Options → הגדרות עיצוב         // default | v2 (personal links in a header user menu) — Theme Options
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
