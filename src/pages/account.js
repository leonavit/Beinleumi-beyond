// Personal pages: wallet, order history, messages, personal details, my inquiries.
// Layout follows the reference wallet screens: total balance, deposits/redemptions toggle, plain rows.
import { user, orders, transactions, budgets, totalBalance, notifications } from '../lib/data.js';
import { get } from '../lib/state.js';
import { e, ic, money } from '../lib/utils.js';
import { emptyState, errorState, field, simNote, productGrid } from '../components/common.js';
import { products } from '../lib/data.js';
import { favIds, favsOn } from '../lib/account.js';
import { backTitle } from './catalog.js';

const ui = () => get().config.uiState;
const STATUS = { ready: 'מאושרת', processing: 'בטיפול', completed: 'הושלמה', cancelled: 'בוטלה' };
const stateGuard = (list, empty) => (ui() === 'loading' ? '<div class="space-y-2">' + Array.from({ length: 4 }, () => '<div class="skeleton h-16"></div>').join('') + '</div>' : ui() === 'error' ? errorState() : ui() === 'empty' || !list.length ? empty : null);

/** Redemption / order card — reference: "מסך תקציבים - מימושים". */
export const orderCard = (o) => `
  <li class="card overflow-hidden">
    <div class="flex gap-4 p-4">
      <dl class="grid flex-1 grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt class="font-semibold">מספר הזמנה:</dt><dd dir="ltr" class="text-end sm:text-start">${o.id}</dd>
        <dt class="font-semibold">תאריך הזמנה:</dt><dd>${o.date}</dd>
        <dt class="font-semibold">סטטוס:</dt><dd>${STATUS[o.status]}</dd>
      </dl>
      <dl class="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 border-s border-line ps-4 text-sm">
        <dt class="text-ink-3">אשראי</dt><dd class="font-semibold">${money(o.paidCard)}</dd>
        <dt class="text-ink-3">ארנק</dt><dd class="font-semibold">${money(o.paidBudget)}</dd>
        <dt class="text-ink-3">סה״כ</dt><dd class="font-bold">${money(o.total)}</dd>
      </dl>
    </div>
    <button type="button" class="focus-ring flex w-full items-center justify-between gap-3 border-t border-line px-4 py-3 text-start font-semibold hover:bg-surface-2" data-acc aria-expanded="false" aria-controls="o-${o.id}">
      <span class="truncate">${e(o.items.map((i) => i.title).join(' · '))}</span>${ic('chevron-down', 'acc-chevron size-5 shrink-0')}
    </button>
    <div class="acc-panel" id="o-${o.id}"><div><div class="space-y-2 bg-surface-2 px-4 py-3 text-sm">
      ${o.items.map((i) => `<p class="flex justify-between gap-3"><span>${e(i.title)}${i.option ? ` · <span class="text-ink-3">${e(i.option)}</span>` : ''} × ${i.qty}</span><span class="font-semibold">${money(i.price * i.qty)}</span></p>`).join('')}
      ${o.voucher ? `<p class="flex flex-wrap items-center gap-2 pt-1">קוד מימוש: <span class="rounded-sm bg-surface px-2 py-0.5 font-mono" dir="ltr">${e(o.voucher.code)}</span> <button class="btn-link text-sm" data-action="show-voucher" data-id="${o.id}">הצגה</button></p>` : ''}
    </div></div></div>
  </li>`;

/* ---------- Wallet ---------- */
export function walletPage({ query }) {
  const tab = query.tab === 'redeem' ? 'redeem' : 'deposit';
  const deposits = transactions().filter((t) => t.kind === 'deposit');
  const bname = Object.fromEntries(budgets().map((b) => [b.id, b]));
  const depositsHTML = stateGuard(deposits, emptyState({ icon: 'wallet', title: 'אין הפקדות להצגה' }))
    ?? `<ul class="space-y-2">${deposits.map((t) => `<li class="card flex items-center justify-between gap-4 px-4 py-3">
        <div><p class="font-semibold">${e(t.title)}</p><p class="text-sm text-ink-3">${t.date} (בתוקף עד: ${bname[t.budget]?.validUntil || '—'})</p></div>
        <p class="text-lg font-bold">${money(t.amount)}</p></li>`).join('')}</ul>`;
  const ords = orders().filter((o) => o.paidBudget > 0);
  const redeemHTML = stateGuard(ords, emptyState({ icon: 'receipt', title: 'אין מימושים להצגה' })) ?? `<ul class="space-y-3" data-redeem-list>${ords.map(orderCard).join('')}</ul>
      <div class="hidden" data-redeem-empty>${emptyState({ icon: 'search-x', title: 'לא נמצאו מימושים תואמים' })}</div>`;
  const html = `
    ${backTitle('ארנק דיגיטלי')}
    <div class="mx-auto max-w-3xl">
      <div class="card p-5">
        <button type="button" class="focus-ring flex w-full items-center justify-between rounded-md" data-acc aria-expanded="false" aria-controls="budgets">
          <span class="text-lg font-semibold">יתרה כוללת</span>
          <span class="flex items-center gap-1 text-3xl font-black">${money(totalBalance())}${ic('chevron-down', 'acc-chevron size-5')}</span>
        </button>
        <div class="acc-panel" id="budgets"><div><ul class="mt-4 divide-y divide-line border-t border-line text-sm">
          ${budgets().map((b) => `<li class="flex justify-between gap-3 py-2.5"><span>${e(b.name)} <span class="text-ink-3">· בתוקף עד ${b.validUntil}</span></span><span class="font-semibold">${money(b.left)}</span></li>`).join('')}
        </ul></div></div>
        <div class="mt-5 grid grid-cols-2 gap-2 rounded-full bg-sunken p-1" role="tablist" aria-label="סוג תנועה">
          ${[['deposit', 'הפקדות'], ['redeem', 'מימושים']].map(([k, l]) => `<button type="button" role="tab" id="wt-${k}" aria-controls="wp-${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}" class="focus-ring rounded-full py-2 text-sm font-semibold text-ink-2 aria-selected:bg-primary aria-selected:text-ink-inverse">${l}</button>`).join('')}
        </div>
        <div class="mt-3 ${tab === 'redeem' ? '' : 'hidden'}" data-redeem-search><label for="rs" class="sr-only">חיפוש מימוש</label><input id="rs" type="search" class="input rounded-full" placeholder="חיפוש" /></div>
      </div>
      <div class="mt-3" role="tabpanel" id="wp-deposit" aria-labelledby="wt-deposit" ${tab === 'deposit' ? '' : 'hidden'}>${depositsHTML}</div>
      <div class="mt-3" role="tabpanel" id="wp-redeem" aria-labelledby="wt-redeem" ${tab === 'redeem' ? '' : 'hidden'}>${redeemHTML}</div>
    </div>`;
  return {
    html,
    after: () => {
      document.querySelector('[role="tablist"]').addEventListener('tabchange', () => {
        document.querySelector('[data-redeem-search]').classList.toggle('hidden', document.getElementById('wt-redeem').getAttribute('aria-selected') !== 'true');
      });
      document.getElementById('rs').addEventListener('input', (ev) => {
        const v = ev.target.value.trim();
        let n = 0;
        document.querySelectorAll('[data-redeem-list] > li').forEach((li) => { const s = !v || li.textContent.includes(v); li.hidden = !s; n += s; });
        document.querySelector('[data-redeem-empty]')?.classList.toggle('hidden', n > 0);
      });
    },
  };
}

/* ---------- Order history ---------- */
export function ordersPage() {
  const list = orders();
  const body = stateGuard(list, emptyState({ icon: 'package', title: 'עדיין לא בוצעו הזמנות', action: '<a href="#/" class="btn btn-primary">לכל ההטבות</a>' }))
    ?? `<ul class="space-y-3">${list.map(orderCard).join('')}</ul>`;
  return { html: `${backTitle('היסטוריית הזמנות')}<div class="mx-auto max-w-3xl">${body}</div>` };
}

/* ---------- Messages ---------- */
export function messagesPage() {
  const list = notifications();
  const unread = list.filter((n) => !n.read).length;
  const body = stateGuard(list, emptyState({ icon: 'mail', title: 'אין הודעות' })) ?? `
    <ul class="card divide-y divide-line overflow-hidden">${list.map((n) => `
      <li><a href="${n.href}" data-action="read-notif" data-id="${n.id}" class="focus-ring flex gap-3 p-4 hover:bg-surface-2">
        <span class="mt-1.5 size-2.5 shrink-0 rounded-full ${n.read ? '' : 'bg-ink'}" aria-hidden="true"></span>
        <span class="min-w-0 flex-1"><span class="flex justify-between gap-3"><span class="${n.read ? '' : 'font-bold'}">${e(n.title)}</span><span class="shrink-0 text-xs text-ink-3">${n.date}</span></span>
        <span class="mt-0.5 block text-sm text-ink-2">${e(n.text)}</span>${n.read ? '' : '<span class="sr-only">לא נקראה</span>'}</span>
      </a></li>`).join('')}</ul>`;
  const html = `
    <div class="flex flex-wrap items-start justify-between gap-3">${backTitle('ההודעות שלי', `${unread} הודעות חדשות`)}
      ${unread ? `<button class="btn btn-secondary btn-sm" data-action="mark-all-read">סימון הכול כנקרא</button>` : ''}</div>
    <div class="mx-auto max-w-3xl">${body}</div>`;
  return { html };
}

/* ---------- Personal details ---------- */
export function profilePage() {
  const html = `
    ${backTitle('פרטים אישיים')}
    <form class="card mx-auto max-w-3xl p-5 md:p-6" data-details-form novalidate>
      <div class="grid gap-5 md:grid-cols-2">
        ${field({ name: 'first', label: 'שם פרטי', value: user.firstName, disabled: true })}
        ${field({ name: 'last', label: 'שם משפחה', value: user.lastName, disabled: true })}
        ${field({ name: 'city', label: 'עיר', value: user.city })}
        ${field({ name: 'email', label: 'דוא״ל', type: 'email', value: user.email, required: true, autocomplete: 'email' })}
        ${field({ name: 'phone', label: 'טלפון נייד', type: 'tel', value: user.phone, required: true, autocomplete: 'tel' })}
      </div>
      <div class="mt-6 flex flex-wrap items-center gap-3"><button class="btn btn-primary">שמירה</button>${simNote('השמירה מדומה')}</div>
      <p class="mt-4 hidden rounded-md bg-sunken p-3 text-sm" data-form-ok role="status">הפרטים נשמרו (הדמיה).</p>
    </form>`;
  return { html, after: () => bindForm('[data-details-form]') };
}

/* ---------- My inquiries ---------- */
const INQUIRIES = [
  { id: 'SR-48211', date: '20.11.2026', topic: 'בעיה במימוש שובר', status: 'בטיפול' },
  { id: 'SR-47730', date: '02.10.2026', topic: 'עדכון כתובת למשלוח מתנה', status: 'נסגרה' },
];
export function inquiriesPage() {
  const body = stateGuard(INQUIRIES, emptyState({ icon: 'messages-square', title: 'אין פניות פתוחות' })) ?? `
    <ul class="space-y-2">${INQUIRIES.map((i) => `<li class="card flex items-center justify-between gap-4 px-4 py-3">
      <div><p class="font-semibold">${e(i.topic)}</p><p class="text-sm text-ink-3"><span dir="ltr">${i.id}</span> · ${i.date}</p></div>
      <span class="badge ${i.status === 'בטיפול' ? 'badge-strong' : ''}">${i.status}</span></li>`).join('')}</ul>`;
  const html = `
    <div class="flex flex-wrap items-start justify-between gap-3">${backTitle('הפניות שלי')}<a href="#/contact" class="btn btn-primary btn-sm">${ic('plus', 'size-4')}פנייה חדשה</a></div>
    <div class="mx-auto max-w-3xl">${body}</div>`;
  return { html };
}

export async function bindForm(sel, onOk) {
  const { validateForm } = await import('../components/common.js');
  const form = document.querySelector(sel);
  form?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const ok = validateForm(form);
    form.querySelector('[data-form-ok]')?.classList.toggle('hidden', !ok);
    if (ok) onOk?.(form);
  });
}

/** המועדפים שלי — items saved with the heart (Theme Options → חשבון משתמש → הוספה למועדפים). */
export function favoritesPage() {
  const ids = favIds();
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  const body = !favsOn()
    ? emptyState({ icon: 'heart', title: 'המועדפים כבויים', text: 'אפשר להפעיל אותם בהגדרות התבנית, תחת "חשבון משתמש".' })
    : items.length
      ? productGrid(items, 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4')
      : emptyState({ icon: 'heart', title: 'עוד לא שמרת מועדפים', text: 'לוחצים על הלב בכרטיס של הטבה כדי לשמור אותה כאן.', action: '<a href="#/" class="btn btn-primary">לגלות הטבות</a>' });
  return `
    ${backTitle('המועדפים שלי', items.length === 1 ? 'הטבה אחת שמורה' : items.length ? `${items.length} הטבות שמורות` : '', 'heart')}
    ${body}`;
}

/** Personal pages while logged out (Theme Options → התחברות והרשמה). */
export const loginGate = (title) => `
  ${backTitle(title)}
  <div class="flex flex-col items-center rounded-lg border border-line bg-surface px-6 py-14 text-center">
    <span class="grid size-14 place-items-center rounded-full bg-sunken text-primary">${ic('lock-keyhole', 'size-7')}</span>
    <p class="h3 mt-4">צריך להתחבר כדי לראות את העמוד הזה</p>
    <p class="mt-1 max-w-sm text-ink-2">התחברות עם קוד חד־פעמי לנייד. בהדגמה הקוד הוא 123456.</p>
    <div class="mt-5 flex flex-wrap justify-center gap-2">
      <button type="button" class="btn btn-primary" data-action="login">התחברות</button>
      <button type="button" class="btn btn-secondary" data-action="login" data-tab="register">הרשמה</button>
    </div>
  </div>`;
