// Data access layer — the only module that knows where data comes from.
// Catalogue (products.json / categories.json) is imported from the client's real
// export by scripts/import_catalog.py. Orders, wallet and messages are mock data.
import products from '../data/products.json';
import categories from '../data/categories.json';
import campaigns from '../data/campaigns.json';
import user from '../data/user.json';
import ordersData from '../data/orders.json';
import wallet from '../data/wallet.json';
import notificationsData from '../data/notifications.json';
import { get } from './state.js';

export { products, categories, campaigns, user };

export const byId = (id) => products.find((p) => p.id === id);
export const category = (slug) => categories.find((c) => c.slug === slug);
/** Everything in a category (products + sub-category tiles), in source order. */
export const inCategory = (slug) => products.filter((p) => p.category === slug);
export const productsOf = (slug) => inCategory(slug).filter((p) => p.kind === 'product');
export const collectionsOf = (slug) => inCategory(slug).filter((p) => p.kind === 'collection');
export const inSub = (slug, sub) => productsOf(slug).filter((p) => p.subs.includes(sub));
export const matching = (word) => products.filter((p) => p.title.includes(word));

export function budgets() {
  const s = get();
  return wallet.budgets.map((b) => {
    const extra = s.newTx.filter((t) => t.budget === b.id).reduce((a, t) => a - t.amount, 0);
    const used = b.used + extra;
    return { ...b, used, left: Math.max(0, b.total - used) };
  });
}
export const totalBalance = () => budgets().reduce((a, b) => a + b.left, 0);
export const transactions = () => [...get().newTx, ...wallet.transactions];
export const orders = () => [...get().newOrders, ...ordersData];
export const notifications = () => notificationsData.map((n) => ({ ...n, read: get().read.includes(n.id) }));

export function search(q) {
  const t = q.trim().toLowerCase();
  if (!t) return { products: [], cats: [] };
  const terms = t.split(/\s+/);
  const hit = (str) => terms.every((w) => str.toLowerCase().includes(w));
  return {
    products: products.filter((p) => hit([p.title, p.short, ...p.subs, category(p.category)?.name].join(' '))),
    cats: categories.filter((c) => hit([c.name, ...c.subs].join(' '))),
  };
}

/**
 * Purchase rows for the product page. The export gives one price per item
 * ("מחיר" or "החל מ"); real option lists come from the live system.
 */
// Purchase options come from the client's options export (scripts/import_options.py):
// each variant can have a club price (מחיר מועדון) and a reduced price (מחיר מוזל).
export const TIER_LABEL = { club: 'מחיר מועדון', reduced: 'מחיר מוזל' };
const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר'];
const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
/** Performance date helpers: '2026-12-07' → { d: 7, month: 'דצמבר', day: 'שני', short: '07.12' } */
export function perfDate(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return { d, month: MONTHS[m - 1], day: DAYS[dt.getDay()], short: `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`, y };
}
export const perfLabel = (pf) => [perfDate(pf.date)?.short, pf.time, pf.city].filter(Boolean).join(' · ');

/** Safeguard for option labels from the source system: drops internal IDs (GUIDs) and barcodes in parentheses. */
export const cleanLabel = (s = '') => String(s)
  .replace(/\s*-?\s*[0-9a-f]{6,}(?:-[0-9a-f]{3,}){2,}\s*/gi, ' ')
  .replace(/\s*\(\s*\d{8,}\s*\)/g, '')
  .replace(/\s{2,}/g, ' ').replace(/[\s\-–·]+$/, '').trim();
/** Every product option: at most 3 per order (club + reduced of the same option together). product.variantMax overrides. */
export const ORDER_MAX = 3;
export function options(p) {
  if (p.kind !== 'product' || p.price == null) return [];
  // Shows: options belong to a performance; ids are "<perf>.<option>".
  if (p.perfs) {
    return p.perfs.flatMap((pf) => pf.opts.map((o) => ({
      ...o,
      id: `${pf.id}.${o.id}`,
      perf: pf.id,
      tierLabel: TIER_LABEL[o.tier] || '',
      name: [perfLabel(pf), cleanLabel(o.variant), TIER_LABEL[o.tier]].filter(Boolean).join(' · '),
      max: Math.min((o.tier === 'club' && p.clubMax) || p.maxQty || ORDER_MAX, ORDER_MAX),
      gmax: ORDER_MAX,
      group: `${pf.id}|${o.variant || ''}`,
    })));
  }
  if (!p.opts?.length) return [{ id: 'std', name: 'מחיר להזמנה', variant: '', tier: null, price: p.price, max: ORDER_MAX, gmax: ORDER_MAX, group: '' }];
  return p.opts.map((o) => ({
    ...o,
    tierLabel: TIER_LABEL[o.tier] || '',
    name: [cleanLabel(o.variant), TIER_LABEL[o.tier]].filter(Boolean).join(' · ') || 'מחיר להזמנה',
    max: p.variantMax || ORDER_MAX,
    gmax: p.variantMax || ORDER_MAX, // at most this many per option (club + reduced together); product.variantMax overrides
    group: o.variant || '',
  }));
}
export const optionById = (p, id) => options(p).find((o) => o.id === id);
export const fromPrice = (p) => (p.kind === 'product' ? p.price ?? null : null);

/**
 * Products shown on a sub-category tile: its own products, plus — for theme tiles that have none in the
 * client's exports — products linked from elsewhere in the catalogue (`link` written by scripts/link_collections.py):
 * { colls: [tileId…], subs: [[category, sub]…], match: 'regex on title' }.
 */
export function collectionItems(col) {
  const own = products.filter((x) => x.kind === 'product' && x.coll === col.id);
  const l = col.link;
  if (!l) return own;
  const re = l.match ? new RegExp(l.match) : null;
  const linked = products.filter((x) => x.kind === 'product' && x.id !== col.id && (
    (l.colls || []).includes(x.coll) ||
    (l.subs || []).some(([c, s]) => x.category === c && x.subs.includes(s)) ||
    (re && re.test(x.title))));
  // Own items are always shown in full; items pulled in through `link` are capped at 10.
  const extra = linked.filter((x) => !own.some((o) => o.id === x.id)).slice(0, Math.max(0, 10 - own.length));
  return [...own, ...extra];
}
