// Prototype review toolbar — reviewer-only, NOT part of the product UI.
// Hidden by default. Enable with ?review in the URL (e.g. index.html?review#/)
// or the keyboard shortcut Alt+Shift+R. Disable from the toolbar itself.
import { get, set, reset, DEFAULT_MODULES } from '../lib/state.js';
import { ic, qs } from '../lib/utils.js';
import { refreshIcons, toast } from '../lib/ui.js';

const KEY = 'beyond-review';
const PAGES = [
  ['#/', 'דף הבית'], ['#/category/mall', 'קניון — כל הקבוצות'], ['#/category/mall?group=electric', 'קניון — מוצרי חשמל'],
  ['#/collection/mall-261138', 'תת-קטגוריה (קניון)'], ['#/category/food', 'מתחם האוכל'], ['#/category/food?sub=' + encodeURIComponent('מסעדות'), 'מתחם האוכל — מסעדות'],
  ['#/category/shows', 'הצגות ומופעים'], ['#/category/finance', 'רכב ביטוח ופיננסיים'], ['#/category/picks', 'המומלצים שלנו'],
  ['#/product/food-272557', 'מוצר — מחיר החל מ'], ['#/product/food-272627', 'מוצר — מחיר קבוע'], ['#/product/picks-272961', 'הטבה ללא רכישה'],
  ['#/search?q=' + encodeURIComponent('חנוכה'), 'חיפוש — חנוכה'], ['#/search?q=' + encodeURIComponent('אבגד'), 'חיפוש ללא תוצאות'],
  ['#/wallet', 'ארנק דיגיטלי'], ['#/wallet?tab=redeem', 'ארנק — מימושים'], ['#/orders', 'היסטוריית הזמנות'], ['#/messages', 'ההודעות שלי'],
  ['#/profile', 'פרטים אישיים'], ['#/inquiries', 'הפניות שלי'], ['#/contact', 'צור קשר'], ['#/cart', 'עגלת קניות'],
  ['#/checkout/success?id=BY-000000', 'אישור הזמנה'], ['#/nope', 'עמוד 404'],
];
const MOD_LABELS = { hero: 'באנר ראשי', categories: 'קטגוריות BEYOND', hanukkah: 'מבצעי חנוכה', picks: 'המומלצים שלנו', food: 'מתחם האוכל', mall: 'קניון המוצרים', shows: 'הצגות ומופעים', leisure: 'ספורט בילוי ופנאי', finance: 'רכב ביטוח ופיננסיים' };

const store = { get: () => { try { return sessionStorage.getItem(KEY); } catch { return null; } }, set: (v) => { try { sessionStorage.setItem(KEY, v); } catch { /* unavailable */ } } };
export const reviewEnabled = () => store.get() === '1';

export function initReview() {
  if (new URLSearchParams(location.search).has('review')) store.set('1');
  document.addEventListener('keydown', (ev) => {
    if (ev.altKey && ev.shiftKey && ev.code === 'KeyR') { store.set(reviewEnabled() ? '0' : '1'); renderReview(); }
  });
  renderReview();
}

export function renderReview(open = false) {
  const root = qs('#review-root');
  if (!reviewEnabled()) { root.innerHTML = ''; return; }
  const c = get().config;
  const radio = (name, val, label) => `<label class="flex items-center gap-1.5"><input type="radio" name="${name}" value="${val}" ${c[name] === val ? 'checked' : ''} data-rv="${name}" />${label}</label>`;
  root.innerHTML = `
  <div class="review-toolbar fixed bottom-4 end-4 z-[80] text-[12px] text-ink" dir="rtl">
    <details class="w-[min(92vw,340px)] rounded-lg border-2 border-dashed border-ink bg-[#fffef5] shadow-pop" ${open ? 'open' : ''} data-rv-details>
      <summary class="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-bold">
        <span class="flex items-center gap-2">${ic('settings', 'size-4')}PROTOTYPE REVIEW · כלי סקירה</span>${ic('chevron-down', 'size-4')}
      </summary>
      <div class="max-h-[70vh] space-y-3 overflow-y-auto border-t border-dashed border-ink px-3 py-3">
        <p class="text-[11px] text-ink-2">כלי פנימי לסוקרים — אינו חלק מממשק הלקוח.</p>
        <label class="block"><span class="mb-1 block font-bold">מעבר לתבנית עמוד</span>
          <select class="w-full rounded border border-ink bg-white px-2 py-1.5" data-rv="page"><option value="">בחרו עמוד…</option>${PAGES.map(([h, l]) => `<option value="${h}">${l}</option>`).join('')}</select></label>
        <fieldset><legend class="mb-1 font-bold">מודולים בדף הבית</legend>
          <div class="grid grid-cols-2 gap-1">${Object.keys(DEFAULT_MODULES).map((k) => `<label class="flex items-center gap-1.5"><input type="checkbox" data-rv="mod" value="${k}" ${c.modules[k] ? 'checked' : ''}/>${MOD_LABELS[k]}</label>`).join('')}</div></fieldset>
        <fieldset><legend class="mb-1 font-bold">שטחים פרסומיים צדדיים</legend>
          <div class="flex flex-wrap gap-3">${radio('slots', 'both', 'שניהם')}${radio('slots', 'right', 'ימין — תפריט אישי')}${radio('slots', 'left', 'שמאל — פרסומי')}${radio('slots', 'none', 'ללא')}</div></fieldset>
        <fieldset><legend class="mb-1 font-bold">תצוגת אזורי מוצרים</legend>
          <div class="flex gap-3">${radio('sectionLayout', 'carousel', 'קרוסלה')}${radio('sectionLayout', 'grid', 'גריד')}</div></fieldset>
        <fieldset><legend class="mb-1 font-bold">רוחב תוכן מרבי</legend>
          <div class="flex flex-wrap gap-3">${radio('container', 'full', 'מלא (fullwidth)')}${radio('container', 'wide', '1520px')}${radio('container', 'standard', '1280px')}</div></fieldset>
        <fieldset><legend class="mb-1 font-bold">תצוגת מצב UI</legend>
          <div class="flex flex-wrap gap-3">${radio('uiState', 'normal', 'רגיל')}${radio('uiState', 'loading', 'טעינה')}${radio('uiState', 'empty', 'ריק')}${radio('uiState', 'error', 'שגיאה')}</div></fieldset>
        <div class="flex gap-2 border-t border-dashed border-ink pt-3">
          <button type="button" class="flex-1 rounded border border-ink bg-white px-2 py-1.5 font-bold hover:bg-ink hover:text-white" data-rv="reset">${ic('rotate-ccw', 'inline size-3.5')} איפוס נתונים</button>
          <button type="button" class="rounded border border-ink bg-white px-2 py-1.5 hover:bg-ink hover:text-white" data-rv="hide">הסתרה</button>
        </div>
        <p class="text-[11px] text-ink-3">קיצור: Alt+Shift+R · הפעלה: ‎?review‎ בכתובת</p>
      </div>
    </details>
  </div>`;
  refreshIcons(root);
  root.onchange = (ev) => {
    const k = ev.target.dataset.rv;
    if (k === 'page') { if (ev.target.value) location.hash = ev.target.value; return; }
    if (k === 'mod') set((s) => { s.config.modules[ev.target.value] = ev.target.checked; }, 'config');
    else if (k) set((s) => { s.config[k] = ev.target.value; }, 'config');
    renderReview(true);
  };
  root.onclick = (ev) => {
    const k = ev.target.closest('[data-rv]')?.dataset.rv;
    if (k === 'reset') { reset(); renderReview(true); toast('נתוני הדמו אופסו'); }
    if (k === 'hide') { store.set('0'); renderReview(); }
  };
}
