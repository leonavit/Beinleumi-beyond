// Contact, cart and order confirmation.
import { byId, totalBalance, user, optionById } from '../lib/data.js';
import { get } from '../lib/state.js';
import { e, ic, money } from '../lib/utils.js';
import { emptyState, field, simNote } from '../components/common.js';
import { placeholder, pimg } from '../components/cards.js';
import { bindForm } from './account.js';
import { backTitle } from './catalog.js';

/* ======================= CONTACT ======================= */
export function contactPage({ query }) {
  const topics = ['שאלה על הטבה', 'בעיה בהזמנה או במימוש', 'ארנק ותקציבים', 'אחר'];
  const html = `
    ${backTitle('צור קשר', 'נשמח לעמוד לשירותכם')}
    <div class="mx-auto max-w-3xl">
      <form class="card anim-fadeInDown p-5 md:p-6" data-contact-form novalidate>
        <div class="grid gap-5 md:grid-cols-2">
          ${field({ name: 'name', label: 'שם מלא', value: `${user.firstName} ${user.lastName}`, required: true, autocomplete: 'name' })}
          ${field({ name: 'cphone', label: 'טלפון', type: 'tel', required: true, autocomplete: 'tel', placeholder: '050-1234567' })}
          ${field({ name: 'topic', label: 'נושא הפנייה', options: topics, value: query.order ? topics[1] : '', required: true })}
          ${field({ name: 'order', label: 'מספר הזמנה (לא חובה)', value: query.order || '' })}
          <div class="md:col-span-2">${field({ name: 'msg', label: 'תוכן הפנייה', type: 'textarea', required: true, rows: 4 })}</div>
        </div>
        <div class="mt-6 flex flex-wrap items-center gap-3"><button class="btn btn-primary">שליחה</button>${simNote('השליחה מדומה')}</div>
      </form>
      <div class="card anim-fadeInDown hidden p-8 text-center" data-contact-ok role="status" tabindex="-1">
        <span class="mx-auto grid size-14 place-items-center rounded-full bg-ink text-ink-inverse">${ic('check', 'size-7')}</span>
        <h2 class="h2 mt-4">הפנייה התקבלה</h2>
        <p class="mt-2 text-ink-2">נחזור אליכם בהקדם. ניתן לעקוב בעמוד "הפניות שלי".</p>
        <div class="mt-5 flex justify-center gap-2"><a href="#/inquiries" class="btn btn-primary">הפניות שלי</a><a href="#/" class="btn btn-secondary">לדף הבית</a></div>
      </div>
      <p class="mt-4 text-center text-sm text-ink-3">מוקד טלפוני: <span dir="ltr">*0000</span> · א׳–ה׳ 08:00–18:00</p>
    </div>`;
  return {
    html,
    after: () => bindForm('[data-contact-form]', (form) => {
      form.classList.add('hidden');
      const ok = document.querySelector('[data-contact-ok]');
      ok.classList.remove('hidden'); ok.focus();
    }),
  };
}

/* ======================= CART ======================= */
export const unitPrice = (l) => optionById(l.p, l.optId)?.price ?? 0;
export const cartLines = () => get().cart.map((l) => ({ ...l, p: byId(l.id) })).filter((l) => l.p && optionById(l.p, l.optId));

export function cartPage() {
  const lines = cartLines();
  if (!lines.length) return { html: `${backTitle('עגלת קניות')}${emptyState({ icon: 'shopping-cart', title: 'העגלה ריקה', action: '<a href="#/" class="btn btn-primary">לכל ההטבות</a>' })}` };
  const total = lines.reduce((a, l) => a + unitPrice(l) * l.qty, 0);
  const maxWallet = Math.min(total, totalBalance());
  // Wallet use is opt-in: off by default, the customer chooses the amount (kept across re-renders).
  if (walletPick.amount == null || walletPick.amount > maxWallet) walletPick.amount = maxWallet;
  const fromWallet = walletPick.on ? walletPick.amount : 0;
  const html = `
    ${backTitle('עגלת קניות')}
    <div class="mx-auto grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <ul class="min-w-0 space-y-2">
        ${lines.map((l) => {
          const o = optionById(l.p, l.optId);
          const optName = o.name === 'מחיר להזמנה' ? '' : o.name;
          return `<li class="card flex min-w-0 gap-3 p-3 sm:items-center">
          <a href="#/product/${l.p.id}" class="block size-16 shrink-0 overflow-hidden rounded-md ring-1 ring-line sm:size-20" tabindex="-1" aria-hidden="true">${pimg(l.p, 'aspect-square', '80px')}</a>
          <div class="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <div class="min-w-0 flex-1">
              <a href="#/product/${l.p.id}" class="focus-ring line-clamp-2 rounded-sm font-semibold leading-snug hover:underline">${e(l.p.title)}</a>
              ${optName ? `<p class="mt-0.5 line-clamp-2 text-sm text-ink-3">${e(optName)}</p>` : ''}
              <p class="text-sm text-ink-3">${money(unitPrice(l))} ליחידה</p>
            </div>
            <div class="flex items-center gap-3">
              <div class="flex items-center rounded-full border border-line-strong" role="group" aria-label="כמות">
                <button class="icon-btn !size-8" data-action="cart-qty" data-key="${l.key}" data-d="1" ${l.qty >= o.max ? 'disabled' : ''} aria-label="הוספה">${ic('plus', 'size-4')}</button>
                <span class="w-6 text-center text-sm font-semibold">${l.qty}</span>
                <button class="icon-btn !size-8" data-action="cart-qty" data-key="${l.key}" data-d="-1" ${l.qty <= 1 ? 'disabled' : ''} aria-label="הפחתה">${ic('minus', 'size-4')}</button>
              </div>
              <span class="ms-auto whitespace-nowrap font-bold sm:ms-0 sm:w-16 sm:text-end">${money(unitPrice(l) * l.qty)}</span>
              <button class="icon-btn -me-1" data-action="cart-remove" data-key="${l.key}" aria-label="הסרה">${ic('trash-2', 'size-[18px]')}</button>
            </div>
          </div>
        </li>`;
        }).join('')}
      </ul>
      <aside class="card h-fit p-5">
        <div class="rounded-lg bg-surface-2 p-3 ring-1 ring-line">
          <label class="flex cursor-pointer items-center gap-3">
            <span class="min-w-0 flex-1">
              <span class="block font-semibold">מימוש מהארנק</span>
              <span class="block text-xs text-ink-3">יתרה זמינה: ${money(totalBalance())}</span>
            </span>
            <input type="checkbox" role="switch" class="peer sr-only" data-wallet-on ${walletPick.on ? 'checked' : ''} ${maxWallet ? '' : 'disabled'} />
            <span class="relative h-6 w-11 shrink-0 rounded-full bg-line-strong transition-colors after:absolute after:top-0.5 after:start-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-primary peer-checked:after:-translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-disabled:opacity-40" aria-hidden="true"></span>
          </label>
          <div class="mt-3 ${walletPick.on ? '' : 'hidden'}" data-wallet-box>
            <label for="wallet-amt" class="text-sm text-ink-2">סכום למימוש</label>
            <div class="mt-1 flex items-center gap-2">
              <div class="relative flex-1">
                <span class="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-ink-3">₪</span>
                <input id="wallet-amt" type="number" inputmode="numeric" min="0" max="${maxWallet}" step="1" value="${walletPick.amount}" class="input ps-8 tabular-nums" data-wallet-amt />
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-wallet-max>מקסימום</button>
            </div>
            <p class="mt-1 text-xs text-ink-3">עד ${money(maxWallet)}</p>
          </div>
        </div>
        <dl class="mt-4 space-y-2 text-sm">
          <div class="flex justify-between"><dt>סה״כ</dt><dd class="font-semibold">${money(total)}</dd></div>
          <div class="flex justify-between ${fromWallet ? '' : 'hidden'}" data-wallet-row><dt>מימוש מהארנק</dt><dd data-wallet-val>${money(-fromWallet)}</dd></div>
          <div class="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>לתשלום באשראי</dt><dd data-card-val>${money(total - fromWallet)}</dd></div>
        </dl>
        <button class="btn btn-primary mt-4 w-full" data-action="checkout" data-subtotal="${total}" data-use="${fromWallet}">לתשלום</button>
      </aside>
    </div>`;
  return { html, after: () => bindWallet(total, maxWallet) };
}

const walletPick = { on: false, amount: null };
function bindWallet(total, max) {
  const q = (sel) => document.querySelector(sel);
  const on = q('[data-wallet-on]'), amt = q('[data-wallet-amt]');
  if (!on) return;
  const sync = () => {
    const v = Math.max(0, Math.min(max, Math.round(Number(amt.value) || 0)));
    walletPick.on = on.checked; walletPick.amount = v;
    const use = on.checked ? v : 0;
    q('[data-wallet-box]').classList.toggle('hidden', !on.checked);
    q('[data-wallet-row]').classList.toggle('hidden', !use);
    q('[data-wallet-val]').innerHTML = money(-use);
    q('[data-card-val]').innerHTML = money(total - use);
    q('[data-action="checkout"]').dataset.use = use;
  };
  on.addEventListener('change', () => { sync(); if (on.checked) amt.focus(); });
  amt.addEventListener('input', sync);
  amt.addEventListener('change', () => { sync(); amt.value = walletPick.amount; });
  q('[data-wallet-max]').addEventListener('click', () => { amt.value = max; sync(); });
}

/* ======================= CHECKOUT (one page) ======================= */
/* Cart → "לתשלום" opens this page (no popup): buyer details, payment, terms and a sticky order summary.
 * Fields are prefilled where we know the customer and nothing is validated. "תשלום" places the order
 * and goes to the success page. */
/* Physical goods that are shipped to the customer: mall products, and any item whose title says it is delivered.
 * Benefits, vouchers, tickets and digital products are not shipped (they arrive by e-mail / SMS). */
const NOT_SHIPPED = /שובר|תו |תו-|גיפט|gift|כרטיס|קוד|דיגיטל|מנוי|קורס|סדנ|כניסה/i;
export const isShipped = (p) => !!p && (/משלוח עד הבית|הובלה/.test(p.title) || (p.category === 'mall' && !NOT_SHIPPED.test(p.title)));

export function checkoutPage({ query }) {
  const lines = cartLines();
  if (!lines.length) return { html: `${backTitle('תשלום')}${emptyState({ icon: 'shopping-cart', title: 'העגלה ריקה', action: '<a href="#/" class="btn btn-primary">לכל ההטבות</a>' })}` };
  const total = lines.reduce((a, l) => a + unitPrice(l) * l.qty, 0);
  const use = Math.max(0, Math.min(total, totalBalance(), Number(query.use) || 0));
  const card = total - use;
  const name = get().auth?.loggedIn ? get().auth.firstName : user.firstName;
  const shipped = lines.filter((l) => isShipped(l.p));
  let n = 0; const num = () => (n += 1);
  const step = (n, title, body) => `
    <section class="card p-5 md:p-6" aria-labelledby="co-${n}">
      <h2 id="co-${n}" class="mb-4 flex items-center gap-3 text-lg font-bold"><span class="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-ink-inverse">${n}</span>${title}</h2>
      ${body}
    </section>`;
  const inp = (id, label, { val = '', type = 'text', auto = '', mode = '', dir = '', ph = '', cls = '' } = {}) => `
    <div class="${cls}"><label class="label" for="co-${id}">${label}</label>
      <input id="co-${id}" type="${type}" class="input" value="${e(val)}" ${auto ? `autocomplete="${auto}"` : ''} ${mode ? `inputmode="${mode}"` : ''} ${dir ? `dir="${dir}"` : ''} ${ph ? `placeholder="${e(ph)}"` : ''} /></div>`;
  const html = `
    ${backTitle('תשלום', `${lines.reduce((a, l) => a + l.qty, 0)} פריטים · ${money(total)}`)}
    <div class="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <form class="min-w-0 space-y-4" data-checkout-form novalidate>
        ${step(num(), 'פרטי המזמין', `
          <div class="grid gap-4 sm:grid-cols-2">
            ${inp('first', 'שם פרטי', { val: name, auto: 'given-name' })}
            ${inp('last', 'שם משפחה', { val: user.lastName, auto: 'family-name' })}
            ${inp('phone', 'טלפון נייד', { val: user.phone, type: 'tel', auto: 'tel', dir: 'ltr' })}
            ${inp('email', 'דוא״ל', { val: user.email, type: 'email', auto: 'email', dir: 'ltr' })}
          </div>
          <p class="mt-3 text-sm text-ink-3">${ic('mail', 'me-1 inline size-4 align-[-3px]')}השוברים וקבלה יישלחו לדוא״ל ול־SMS.</p>`)}
        ${shipped.length ? step(num(), 'כתובת למשלוח', `
          <p class="mb-4 flex items-start gap-2 rounded-md bg-sunken p-3 text-sm">${ic('truck', 'size-5 shrink-0 text-primary')}<span>${shipped.length === lines.length ? 'המוצרים בהזמנה' : `${shipped.length} מתוך ${lines.length} הפריטים בהזמנה`} יישלחו עד הבית. הטבות, שוברים ומוצרים דיגיטליים יישלחו לדוא״ל ול־SMS.</span></p>
          <div class="grid grid-cols-2 gap-4 sm:grid-cols-6">
            ${inp('city', 'עיר / יישוב', { auto: 'address-level2', cls: 'col-span-2 sm:col-span-3' })}
            ${inp('street', 'רחוב', { auto: 'address-line1', cls: 'col-span-2 sm:col-span-3' })}
            ${inp('house', 'מספר בית', { mode: 'numeric', cls: 'sm:col-span-2' })}
            ${inp('apt', 'דירה', { mode: 'numeric', cls: 'sm:col-span-2' })}
            ${inp('floor', 'קומה', { mode: 'numeric', cls: 'sm:col-span-2' })}
            ${inp('zip', 'מיקוד (לא חובה)', { auto: 'postal-code', mode: 'numeric', dir: 'ltr', cls: 'sm:col-span-2' })}
            ${inp('ship-phone', 'טלפון לתיאום משלוח', { val: user.phone, type: 'tel', auto: 'tel', dir: 'ltr', cls: 'col-span-2 sm:col-span-4' })}
            <div class="col-span-2 sm:col-span-6"><label class="label" for="co-ship-note">הערות לשליח (לא חובה)</label>
              <textarea id="co-ship-note" rows="2" class="input" placeholder="קוד כניסה לבניין, שעות נוחות למסירה…"></textarea></div>
          </div>
          <p class="mt-3 text-sm text-ink-3">${ic('clock-3', 'me-1 inline size-4 align-[-3px]')}זמן אספקה משוער: עד 14 ימי עסקים. השליח יתאם מראש בטלפון.</p>`) : ''}
        ${step(num(), 'אמצעי תשלום', card > 0 ? `
          <div class="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-3">
            ${['VISA', 'Mastercard', 'ישראכרט', 'MAX', 'AMEX'].map((b) => `<span class="rounded-md border border-line bg-surface-2 px-2.5 py-1">${b}</span>`).join('')}
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            ${inp('cc-name', 'שם בעל הכרטיס', { val: `${name} ${user.lastName}`, auto: 'cc-name', cls: 'sm:col-span-2' })}
            ${inp('cc-num', 'מספר כרטיס', { auto: 'cc-number', mode: 'numeric', dir: 'ltr', ph: '0000 0000 0000 0000', cls: 'sm:col-span-2' })}
            ${inp('cc-exp', 'תוקף', { auto: 'cc-exp', mode: 'numeric', dir: 'ltr', ph: 'MM/YY' })}
            ${inp('cc-cvv', 'CVV', { auto: 'cc-csc', mode: 'numeric', dir: 'ltr', ph: '123' })}
            ${inp('cc-id', 'תעודת זהות של בעל הכרטיס', { mode: 'numeric', dir: 'ltr' })}
            <div><label class="label" for="co-pay">מספר תשלומים</label>
              <select id="co-pay" class="input">${[1, 2, 3].map((n) => `<option>${n === 1 ? 'תשלום אחד' : `${n} תשלומים ללא ריבית`}</option>`).join('')}</select></div>
          </div>
          <p class="mt-3 flex items-center gap-1.5 text-sm text-ink-3">${ic('lock-keyhole', 'size-4')}התשלום מאובטח בתקן PCI DSS</p>`
        : `<p class="flex items-center gap-2 rounded-md bg-sunken p-4 text-sm">${ic('wallet', 'size-5 text-primary')}<span>ההזמנה משולמת במלואה מהארנק הדיגיטלי. אין צורך בכרטיס אשראי.</span></p>`)}
        ${step(num(), 'אישור', `
          <label class="flex items-start gap-3 text-sm"><input type="checkbox" class="check mt-0.5 shrink-0" checked /><span>קראתי ואני מסכים/ה ל<a href="#/legal/terms" target="_blank" class="font-semibold text-primary underline">תקנון ביונד</a> ול<a href="#/legal/terms-of-use" target="_blank" class="font-semibold text-primary underline">תנאי השימוש</a></span></label>
          <label class="mt-3 flex items-start gap-3 text-sm"><input type="checkbox" class="check mt-0.5 shrink-0" /><span>אשמח לקבל עדכונים על הטבות חדשות</span></label>`)}
      </form>
      <aside class="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
        <div class="card p-5">
          <h2 class="mb-3 font-bold">סיכום הזמנה</h2>
          <ul class="divide-y divide-line">
            ${lines.map((l) => `<li class="flex gap-3 py-3">
              <span class="size-14 shrink-0 overflow-hidden rounded-md bg-sunken">${l.p.img ? `<img src="${l.p.img}-800.webp" alt="" class="size-full object-cover" loading="lazy" />` : ''}</span>
              <span class="min-w-0 flex-1 text-sm"><span class="line-clamp-2 font-semibold">${e(l.p.title)}</span><span class="block text-ink-3">${e(optionById(l.p, l.optId).name)} · ${l.qty} יח׳</span>${shipped.length && isShipped(l.p) ? `<span class="mt-0.5 flex items-center gap-1 text-xs font-semibold text-primary">${ic('truck', 'size-3.5')}משלוח עד הבית</span>` : ''}</span>
              <span class="shrink-0 text-sm font-semibold">${money(unitPrice(l) * l.qty)}</span></li>`).join('')}
          </ul>
          <dl class="mt-3 space-y-2 border-t border-line pt-3 text-sm">
            <div class="flex justify-between"><dt>סה״כ</dt><dd class="font-semibold">${money(total)}</dd></div>
            ${use ? `<div class="flex justify-between"><dt>מימוש מהארנק</dt><dd>${money(-use)}</dd></div>` : ''}
            <div class="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>לתשלום</dt><dd>${money(card)}</dd></div>
          </dl>
          <button type="button" class="btn btn-primary mt-4 w-full" data-action="place-order" data-use="${use}" data-subtotal="${total}">${card > 0 ? `תשלום ${money(card)}` : 'אישור הזמנה'}</button>
          <a href="#/cart" class="mt-2 block text-center text-sm font-semibold text-primary hover:underline">חזרה לעגלה</a>
        </div>
      </aside>
    </div>`;
  return html;
}

export function successPage({ query }) {
  return {
    html: `<div class="mx-auto max-w-xl py-10 text-center">
      <span class="mx-auto grid size-16 place-items-center rounded-full bg-ink text-ink-inverse">${ic('check', 'size-8')}</span>
      <h1 class="h1 mt-5">ההזמנה התקבלה</h1>
      <p class="mt-2 text-ink-2">מספר הזמנה <strong dir="ltr">${e(query.id || '')}</strong>. אישור יישלח לדוא״ל.</p>
      <p class="mt-1 text-sm text-ink-3">(הדמיה — לא בוצע חיוב)</p>
      <div class="mt-6 flex justify-center gap-2"><a href="#/orders" class="btn btn-primary">היסטוריית הזמנות</a><a href="#/" class="btn btn-secondary">לדף הבית</a></div>
    </div>`,
  };
}
