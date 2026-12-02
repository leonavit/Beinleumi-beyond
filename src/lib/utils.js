// Small presentation helpers shared by every component.
export const e = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const fmt = (n) => `₪${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
export const money = (n, cls = '') => `<span class="tabular-nums ${cls}" dir="ltr">${n < 0 ? '−' : ''}${fmt(n)}</span>`;

export const ic = (name, cls = 'size-5') => `<i data-lucide="${name}" class="${cls} shrink-0" aria-hidden="true"></i>`;

export const pct = (orig, now) => (orig > 0 && now < orig ? Math.round((1 - now / orig) * 100) : 0);

const HE_MONTHS = ['ינו׳', 'פבר׳', 'מרץ', 'אפר׳', 'מאי', 'יוני', 'יולי', 'אוג׳', 'ספט׳', 'אוק׳', 'נוב׳', 'דצמ׳'];
const HE_DAYS = ['יום א׳', 'יום ב׳', 'יום ג׳', 'יום ד׳', 'יום ה׳', 'יום ו׳', 'שבת'];
export const dateParts = (iso) => {
  const d = new Date(iso + 'T12:00:00');
  return { day: d.getDate(), month: HE_MONTHS[d.getMonth()], weekday: HE_DAYS[d.getDay()], year: d.getFullYear(), short: `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}` };
};

export const plural = (n, one, many) => (n === 1 ? one : `${n.toLocaleString('en-US')} ${many}`);

export const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
export const signed = (n, cls = '') => `<span class="tabular-nums ${cls}" dir="ltr">${n < 0 ? '−' : '+'}${fmt(n)}</span>`;
