// Account features switched on from Theme Options → "חשבון משתמש":
//  • Favorites — a heart on every item card, a header shortcut and "המועדפים שלי" in the personal area.
//  • Login / registration with an OTP step — a SIMULATION: no SMS or e-mail is sent and nothing is verified.
//    The demo code is always 123456. Details stay in this browser only.
import { get, set } from './state.js';
import { user, products } from './data.js';
import { e, ic, qs, qsa } from './utils.js';
import { openModal, closeModal, toast, refreshIcons, selectTab } from './ui.js';

export const DEMO_CODE = '123456';
export const favsOn = () => get().config.favs !== 'off';
export const authOn = () => get().config.auth !== 'off';
export const loggedIn = () => !authOn() || !!get().auth?.loggedIn;
export const firstName = () => (authOn() ? get().auth?.firstName || '' : user.firstName);
// Only ids of products that exist: older saved states carried two placeholder ids ('h-dead-sea', 'e-rock')
// that the badge counted but the favorites page could not show.
const known = new Set(products.map((p) => p.id));
export const favIds = () => (get().favorites || []).filter((id) => known.has(id));
export const isFav = (id) => favIds().includes(id);

/* ---------- Favorites ---------- */
export const favButton = (p) => (favsOn() ? `
  <button type="button" class="fav-btn" data-action="fav" data-id="${p.id}" aria-pressed="${isFav(p.id)}"
    aria-label="${isFav(p.id) ? 'הסרה מהמועדפים' : 'הוספה למועדפים'}: ${e(p.title)}">${ic('heart', 'size-[18px]')}</button>` : '');

function syncFav(id) {
  const on = isFav(id);
  qsa(`[data-action="fav"][data-id="${CSS.escape(id)}"]`).forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/^[^:]+/, on ? 'הסרה מהמועדפים' : 'הוספה למועדפים'));
    if (on) { b.classList.remove('is-pop'); void b.offsetWidth; b.classList.add('is-pop'); }
  });
  qsa('[data-fav-count]').forEach((n) => { n.textContent = favIds().length || ''; });
}

export function toggleFav(id) {
  if (!loggedIn()) {
    toast('כדי לשמור מועדפים צריך להתחבר', { icon: 'heart' });
    openAuth({ onDone: () => { if (!isFav(id)) toggleFav(id); } });
    return;
  }
  const on = !isFav(id);
  set((s) => { const cur = (s.favorites || []).filter((x) => known.has(x)); s.favorites = on ? [...cur, id] : cur.filter((x) => x !== id); }, 'fav');
  syncFav(id);
  toast(on ? 'נשמר במועדפים' : 'הוסר מהמועדפים', { icon: 'heart' });
}

/* ---------- Login / registration (simulated OTP) ---------- */
export function logout() {
  // Signing out clears the session's cart too, so the header shows no leftover counts (notification count hides while logged out).
  set((s) => { s.auth = { loggedIn: false, firstName: '' }; s.cart = []; }, 'auth');
  toast('התנתקת מהחשבון', { icon: 'log-out' });
  if (location.hash.match(/^#\/(wallet|orders|messages|profile|inquiries|favorites|cart|checkout)/)) location.hash = '#/';
}


const input = (name, label, { type = 'text', mode = '', auto = '', dir = '' } = {}) => `
  <div data-field="${name}">
    <label class="label" for="au-${name}">${label} <span class="text-ink-3" aria-hidden="true">*</span></label>
    <input id="au-${name}" name="${name}" type="${type}" class="input" required aria-required="true" ${mode ? `inputmode="${mode}"` : ''} ${auto ? `autocomplete="${auto}"` : ''} ${dir ? `dir="${dir}"` : ''} aria-describedby="au-${name}-err" />
    <p class="field-error hidden" id="au-${name}-err"></p>
  </div>`;

const loginForm = () => `
  <form class="space-y-4" data-auth-form="login" novalidate>
    <p class="text-sm text-ink-2">נשלח קוד חד־פעמי לטלפון הנייד שמעודכן אצלנו.</p>
    ${input('lphone', 'טלפון נייד', { type: 'tel', mode: 'numeric', auto: 'tel', dir: 'ltr' })}
    <button class="btn btn-primary w-full justify-center">שליחת קוד אימות${ic('arrow-left', 'size-4')}</button>
  </form>`;

const registerForm = () => `
  <form class="space-y-4" data-auth-form="register" novalidate>
    <p class="text-sm text-ink-2">הפרטים נשמרים רק בהדגמה, בדפדפן הזה.</p>
    <div class="grid grid-cols-2 gap-3 sm:gap-4">${input('first', 'שם פרטי', { auto: 'given-name' })}${input('last', 'שם משפחה', { auto: 'family-name' })}</div>
    ${input('email', 'דוא״ל', { type: 'email', auto: 'email', dir: 'ltr' })}
    <div class="grid gap-4 sm:grid-cols-2">${input('tz', 'תעודת זהות', { mode: 'numeric', dir: 'ltr' })}${input('phone', 'טלפון נייד', { type: 'tel', mode: 'numeric', auto: 'tel', dir: 'ltr' })}</div>
    <div data-field="terms">
      <label class="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
        <input type="checkbox" name="terms" class="check mt-0.5 shrink-0" required aria-describedby="au-terms-err" />
        <span><span class="text-ink" aria-hidden="true">* </span>קראתי ואני מאשר/ת את <a href="#/legal/privacy" target="_blank" class="font-semibold text-primary underline">מדיניות הפרטיות</a>, את <a href="#/legal/terms-of-use" target="_blank" class="font-semibold text-primary underline">תנאי השימוש</a> ואת <a href="#/legal/terms" target="_blank" class="font-semibold text-primary underline">תקנון ביונד</a>, ומסכים/ה שהמידע שמסרתי יישמר לצורך ניהול החשבון והזמנות.</span>
      </label>
      <p class="field-error hidden" id="au-terms-err"></p>
    </div>
    <label class="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
      <input type="checkbox" name="marketing" class="check mt-0.5 shrink-0" />
      <span>מאשר/ת לשלוח אליי עדכונים, מבצעים והטבות ב־SMS, וואטסאפ ודוא״ל. אפשר לבטל בכל עת.</span>
    </label>
    <button class="btn btn-primary w-full justify-center">הרשמה ושליחת קוד אימות${ic('arrow-left', 'size-4')}</button>
  </form>`;

const otpStep = (phone) => `
  <form class="space-y-5 text-center" data-auth-form="otp" novalidate>
    <span class="mx-auto grid size-14 place-items-center rounded-full bg-sunken text-primary">${ic('message-square-lock', 'size-7')}</span>
    <div>
      <p class="h3">הזנת קוד אימות</p>
      <p class="mt-1 text-sm text-ink-2">שלחנו (לכאורה) קוד בן 6 ספרות ל־<span dir="ltr" class="font-semibold">${e(maskPhone(phone))}</span></p>
    </div>
    <fieldset>
      <legend class="sr-only">קוד אימות בן 6 ספרות</legend>
      <div class="otp" dir="ltr">${Array.from({ length: 6 }, (_, i) => `<input class="otp__box" inputmode="numeric" autocomplete="${i ? 'off' : 'one-time-code'}" maxlength="1" aria-label="ספרה ${i + 1}" data-otp />`).join('')}</div>
      <p class="field-error hidden mt-2" data-otp-err></p>
    </fieldset>
    <button class="btn btn-primary w-full justify-center">אימות והתחברות</button>
    <p class="text-sm text-ink-3">לא קיבלת? <button type="button" class="font-semibold text-primary underline disabled:no-underline disabled:opacity-50" data-otp-resend disabled>שליחה חוזרת <span data-otp-timer>(30)</span></button>
      · <button type="button" class="font-semibold text-primary underline" data-otp-back>עריכת הפרטים</button></p>
  </form>`;

const maskPhone = (p) => { const d = p.replace(/\D/g, ''); return d.length >= 7 ? `${d.slice(0, 3)}-XXX-${d.slice(-4)}` : d; };
const PHONE = /^05\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function fieldError(form, name, msg) {
  const inp = form.querySelector(`[name="${name}"]`);
  const err = form.querySelector(`#au-${name}-err`);
  inp?.setAttribute('aria-invalid', String(!!msg));
  if (err) { err.textContent = msg || ''; err.classList.toggle('hidden', !msg); }
  return !msg;
}

/* Theme Options → חשבון משתמש → סגנון התחברות → "כמו אתר הבנק": a dark card with user code + password,
   built like the bank's own login, in Beyond's colours. Simulation — any code and password are accepted. */
export const authStyle = () => (get().config.authStyle === 'popup' ? 'popup' : 'bank'); // bank-style card is the default since v7.67
const bankField = (name, label, hint, type = 'text', auto = '') => `
  <div class="bank-field" data-field="${name}">
    <input id="au-${name}" name="${name}" type="${type}" placeholder=" " required aria-required="true" ${auto ? `autocomplete="${auto}"` : ''} aria-describedby="au-${name}-hint au-${name}-err" />
    <label for="au-${name}">${label}</label>
    <button type="button" class="bank-field__help" aria-expanded="false" aria-controls="au-${name}-hint" aria-label="עזרה: ${label}" data-bank-help>?</button>
    <p class="bank-field__hint" id="au-${name}-hint" hidden>${hint}</p>
    <p class="field-error hidden" id="au-${name}-err"></p>
  </div>`;

function openBankAuth({ onDone } = {}) {
  openModal({
    id: 'auth', size: 'md', center: true, cls: 'modal-bank', title: 'כניסה עם קוד משתמש וסיסמה',
    lead: `<span class="modal-bank__avatar" aria-hidden="true">${ic('user-round', 'size-8')}</span>`,
    sub: 'שכחת? ניתן לשחזר <a href="#/" data-bank-forgot>באתר הבנק</a>',
    body: `
      <form class="bank-form" data-bank-form novalidate>
        ${bankField('ucode', 'קוד משתמש', 'קוד המשתמש שאיתו נכנסים לאתר הבנק ולאפליקציה', 'text', 'username')}
        ${bankField('upass', 'סיסמה', 'הסיסמה של אתר הבנק. Beyond לא שומר אותה', 'password', 'current-password')}
        <button class="bank-cta">המשך לאתר Beyond</button>
        <p class="bank-alt">לקוח/ה בלי גישה לאתר הבנק? <button type="button" data-bank-register>הרשמה עם טלפון נייד</button></p>
      </form>`,
  });
  const f = qs('[data-bank-form]');
  qs('#au-ucode')?.focus();
  f.addEventListener('click', (ev) => {
    const h = ev.target.closest('[data-bank-help]');
    if (h) { const hint = document.getElementById(h.getAttribute('aria-controls')); const open = hint.hidden; hint.hidden = !open; h.setAttribute('aria-expanded', String(open)); return; }
    if (ev.target.closest('[data-bank-register]')) { closeModal(); openAuth({ tab: 'register', onDone, style: 'popup' }); }
  });
  f.addEventListener('input', (ev) => { if (ev.target.name && ev.target.getAttribute('aria-invalid') === 'true') fieldError(f, ev.target.name, ''); });
  qs('[data-bank-forgot]')?.addEventListener('click', (ev) => { ev.preventDefault(); toast('שחזור קוד משתמש וסיסמה נעשה באתר הבנק', { sim: true, icon: 'info' }); });
  f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = (n) => (f.querySelector(`[name="${n}"]`)?.value || '').trim();
    const ok = [fieldError(f, 'ucode', v('ucode') ? '' : 'יש להזין קוד משתמש'), fieldError(f, 'upass', v('upass') ? '' : 'יש להזין סיסמה')].every(Boolean);
    if (!ok) return f.querySelector('[aria-invalid="true"]')?.focus();
    set((s) => { s.auth = { loggedIn: true, firstName: user.firstName }; }, 'auth');
    closeModal();
    toast(`שלום ${user.firstName}, התחברת בהצלחה`, { icon: 'circle-check' });
    onDone?.();
  });
}

export function openAuth({ tab = 'login', onDone, style } = {}) {
  if ((style || authStyle()) === 'bank') return openBankAuth({ onDone });
  openModal({
    id: 'auth', size: 'md', center: true, title: 'כניסה לחשבון BEYOND',
    body: `
      <div class="space-y-5" data-auth>
        <div data-auth-tabs>
          <div class="auth-tabs" role="tablist" aria-label="כניסה או הרשמה">
            ${[['login', 'לקוח קיים'], ['register', 'להרשמה']].map(([k, l]) => `<button type="button" role="tab" id="at-${k}" aria-controls="ap-${k}" aria-selected="${tab === k}" tabindex="${tab === k ? 0 : -1}" data-value="${k}" class="auth-tab focus-ring">${l}</button>`).join('')}
          </div>
          <div role="tabpanel" id="ap-login" aria-labelledby="at-login" class="pt-5" ${tab === 'login' ? '' : 'hidden'}>${loginForm()}</div>
          <div role="tabpanel" id="ap-register" aria-labelledby="at-register" class="pt-5" ${tab === 'register' ? '' : 'hidden'}>${registerForm()}</div>
        </div>
        <div data-auth-otp hidden></div>
      </div>`,
  });
  const root = qs('[data-auth]');
  let pending = null; // { firstName, phone }
  let timer;

  const showOtp = (p) => {
    pending = p;
    qs('[data-auth-tabs]', root).hidden = true;
    const box = qs('[data-auth-otp]', root);
    box.hidden = false; box.innerHTML = otpStep(p.phone); refreshIcons(box);
    qsa('[data-otp]', box)[0].focus();
    let left = 30;
    clearInterval(timer);
    timer = setInterval(() => {
      left -= 1;
      const t = qs('[data-otp-timer]', box); const r = qs('[data-otp-resend]', box);
      if (!t) return clearInterval(timer);
      t.textContent = left > 0 ? `(${left})` : ''; if (left <= 0) { r.disabled = false; clearInterval(timer); }
    }, 1000);
    toast(`קוד ההדגמה: ${DEMO_CODE}`, { sim: true, icon: 'message-square' });
  };

  root.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = ev.target; const kind = f.dataset.authForm; const v = (n) => (f.querySelector(`[name="${n}"]`)?.value || '').trim();
    if (kind === 'login') {
      const ph = v('lphone').replace(/\D/g, '');
      if (!fieldError(f, 'lphone', PHONE.test(ph) ? '' : 'יש להזין מספר נייד תקין, 10 ספרות שמתחיל ב־05')) return f.querySelector('[aria-invalid="true"]')?.focus();
      showOtp({ firstName: user.firstName, phone: ph });
    } else if (kind === 'register') {
      const ph = v('phone').replace(/\D/g, ''); const tz = v('tz').replace(/\D/g, '');
      const ok = [
        fieldError(f, 'first', v('first') ? '' : 'יש להזין שם פרטי'),
        fieldError(f, 'last', v('last') ? '' : 'יש להזין שם משפחה'),
        fieldError(f, 'email', EMAIL.test(v('email')) ? '' : 'יש להזין כתובת דוא״ל תקינה'),
        fieldError(f, 'tz', /^\d{9}$/.test(tz) ? '' : 'יש להזין 9 ספרות'),
        fieldError(f, 'phone', PHONE.test(ph) ? '' : 'יש להזין מספר נייד תקין, 10 ספרות שמתחיל ב־05'),
        fieldError(f, 'terms', f.querySelector('[name="terms"]').checked ? '' : 'יש לאשר את מדיניות הפרטיות ותנאי השימוש'),
      ].every(Boolean);
      if (!ok) return f.querySelector('[aria-invalid="true"]')?.focus();
      showOtp({ firstName: v('first'), phone: ph });
    } else if (kind === 'otp') {
      const code = qsa('[data-otp]', f).map((i) => i.value).join('');
      const err = qs('[data-otp-err]', f);
      if (code !== DEMO_CODE) {
        err.textContent = code.length < 6 ? 'יש להזין את כל 6 הספרות' : `הקוד שגוי. בהדגמה הקוד הוא ${DEMO_CODE}`;
        err.classList.remove('hidden');
        qsa('[data-otp]', f).forEach((i) => i.setAttribute('aria-invalid', 'true'));
        f.querySelector('.otp').classList.remove('is-shake'); void f.offsetWidth; f.querySelector('.otp').classList.add('is-shake');
        return;
      }
      clearInterval(timer);
      set((s) => { s.auth = { loggedIn: true, firstName: pending.firstName }; }, 'auth');
      closeModal();
      toast(`שלום ${pending.firstName}, התחברת בהצלחה`, { icon: 'circle-check' });
      onDone?.();
    }
  });

  root.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-otp-back]')) { clearInterval(timer); qs('[data-auth-otp]', root).hidden = true; qs('[data-auth-tabs]', root).hidden = false; return; }
    if (ev.target.closest('[data-otp-resend]')) { showOtp(pending); }
  });

  // OTP boxes: one digit each, auto-advance, backspace goes back, paste fills all.
  root.addEventListener('input', (ev) => {
    const b = ev.target.closest('[data-otp]'); if (!b) return;
    b.value = b.value.replace(/\D/g, '').slice(-1);
    b.removeAttribute('aria-invalid');
    if (b.value) b.nextElementSibling?.focus();
    const boxes = qsa('[data-otp]', root);
    if (boxes.every((x) => x.value)) b.closest('form').requestSubmit();
  });
  root.addEventListener('keydown', (ev) => {
    const b = ev.target.closest('[data-otp]');
    if (b && ev.key === 'Backspace' && !b.value) b.previousElementSibling?.focus();
  });
  root.addEventListener('paste', (ev) => {
    const b = ev.target.closest('[data-otp]'); if (!b) return;
    const d = (ev.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!d) return;
    ev.preventDefault();
    qsa('[data-otp]', root).forEach((x, i) => { x.value = d[i] || ''; });
    if (d.length === 6) b.closest('form').requestSubmit();
  });
  // Tab switch keeps focus inside the right form.
  qs('[role="tablist"]', root).addEventListener('tabchange', (ev) => qs(`#ap-${ev.detail} input`, root)?.focus());
  void selectTab;
}
