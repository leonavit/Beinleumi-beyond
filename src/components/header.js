// Global shell — modelled on the existing system templates (Bezeq / Sheba / Vaad Darom):
// a single header bar, a fixed personal menu on the right ("right slot"),
// and a mobile drawer that reuses the same menu.
import { user, notifications, categories, collectionsOf, search as searchData, category as categoryOf } from '../lib/data.js';
import { brandIcon } from './brandIcons.js';
import { cartCount, get } from '../lib/state.js';
import { e, ic, qs } from '../lib/utils.js';
import { refreshIcons } from '../lib/ui.js';
import { iconTile, TILE_VIDEOS, initTileVideos, pimg } from './cards.js';
import { initLottieIcons } from '../lib/lottieIcons.js';
import { initAutoHover } from '../lib/autoHover.js';
import { favsOn, authOn, loggedIn, firstName, favIds } from '../lib/account.js';

// Official Beyond logo ("מקבוצת הבינלאומי", updated version supplied by the client 01.12.2026).
import logoUrl from '../assets/beyond-logo.png';
import logoWhiteUrl from '../assets/beyond-logo-footer.png'; // footer logo (client file logo_footer.svg, embedded PNG)
export const logo = (cls = '', { invert = false } = {}) => `
  <a href="#/" class="focus-ring flex shrink-0 items-center rounded-md ${cls}" aria-label="Beyond מקבוצת הבינלאומי — לדף הבית">
    <img src="${invert ? logoWhiteUrl : logoUrl}" alt="Beyond מקבוצת הבינלאומי" class="h-9 w-auto md:h-11" ${invert ? 'width="823" height="264"' : 'width="835" height="274"'} />
  </a>`;

/** Personal menu — the same list in the right column and in the mobile drawer. */
export const MENU = [
  ['#/cart', 'shopping-cart', 'עגלת קניות'],
  ['#/wallet', 'wallet', 'ארנק דיגיטלי'],
  ['#/orders', 'list', 'היסטוריית הזמנות'],
  ['#/messages', 'mail', 'ההודעות שלי'],
  ['#/profile', 'circle-user', 'פרטים אישיים'],
  ['#/inquiries', 'messages-square', 'הפניות שלי'],
  ['#/contact', 'headset', 'צור קשר'],
];

/* Navigation V2 (Theme Options → הגדרות ניווט): personal links move to the user menu in the header;
   the side menus keep only the general links. */
const PERSONAL = ['#/wallet', '#/orders', '#/favorites', '#/messages', '#/profile'];
/* Theme Options → חשבון משתמש → מועדפים adds "המועדפים שלי" after the order history. */
const menu = () => (favsOn() ? MENU.flatMap((m) => (m[0] === '#/orders' ? [m, ['#/favorites', 'heart', 'המועדפים שלי']] : [m])) : MENU);
const navV2 = () => ['v2', 'v3'].includes(get().config.nav); // V3 keeps V2's personal/general split
const navV3 = () => get().config.nav === 'v3';
const dSuggestOn = () => get().config.deskSearch === 'suggest'; // Theme Options → חיפוש · דסקטופ → V2
const mSearchBar = () => get().config.mobSearch !== 'page'; // Theme Options → הגדרות ניווט → חיפוש · מובייל (bar = default since v7.99)

/** Second level of a category: sub-categories, groups (mall) or collections. Shared with the footer. */
export const subLinks = (c) => {
  if (c.groups?.length) return c.groups.map((g) => [`#/category/${c.slug}?group=${g.id}`, g.name]);
  const cols = collectionsOf(c.slug); // a category with sub-category pages links to them, not to a filter
  if (cols.length) return cols.map((x) => [`#/collection/${x.id}`, x.title]);
  return (c.subs || []).map((sub) => [`#/category/${c.slug}?sub=${encodeURIComponent(sub)}`, sub]);
};
const SUB_MAX = 8;
/* Theme Options → הגדרות ניווט → "הצג תתי קטגוריות": an arrow beside each category opens its sub-categories. */
const showSubs = () => get().config.navSubs === 'on';
/* Theme Options → mega menu: "קטגוריות" opens a full-width panel with the home "קטגוריות BEYOND" tiles. */
const megaOn = () => navV3() && get().config.megaMenu !== 'off';
const megaMenu = () => `
  <div id="mega-menu" class="mega-menu hidden" role="region" aria-label="קטגוריות">
    <div class="container-x py-5">
      <div class="grid grid-cols-3 gap-3 lg:grid-cols-6 lg:gap-4" data-auto-hover="3500" data-auto-countdown>
        ${categories.map((c, i) => `<div class="mega-menu__item" style="--i:${i}">${iconTile({ href: `#/category/${c.slug}`, icon: c.icon, label: c.name, animated: get().config.catIcons === 'lottie', video: TILE_VIDEOS[c.slug] || '' })}</div>`).join('')}
      </div>
    </div>
  </div>`;
const catItem = (c) => {
  const subs = showSubs() ? subLinks(c) : [];
  const link = `<a href="#/category/${c.slug}" data-nav="/category/${c.slug}" data-cat-link class="cat-menu__link focus-ring">${brandIcon(c.icon, 'size-6 shrink-0')}<span class="min-w-0 flex-1">${e(c.name)}</span></a>`;
  if (!subs.length) return `<li>${link}</li>`;
  const id = `cat-sub-${c.slug}`;
  return `<li>
    <div class="flex items-center gap-1">${link}<button type="button" class="cat-menu__toggle focus-ring" aria-expanded="false" aria-controls="${id}" aria-label="תתי קטגוריות: ${e(c.name)}" data-sub-toggle>${ic('chevron-down', 'size-4 transition-transform')}</button></div>
    <ul id="${id}" class="cat-menu__subs hidden">
      ${subs.slice(0, SUB_MAX).map(([h, l]) => `<li><a href="${h}" data-cat-link class="cat-menu__sub focus-ring">${e(l)}</a></li>`).join('')}
      ${subs.length > SUB_MAX ? `<li><a href="#/category/${c.slug}" data-cat-link class="cat-menu__sub cat-menu__all focus-ring">לכל ${e(c.name)}${ic('chevron-left', 'size-3.5')}</a></li>` : ''}
    </ul>
  </li>`;
};

/* Navigation V3: a primary nav beside the logo (home · categories ▾ · contact), no hamburger. */
const primaryNav = () => `
  <nav class="primary-nav" aria-label="ניווט ראשי">
    <a href="#/" data-nav="/" class="primary-nav__link">דף הבית</a>
    <div class="relative" data-cat-menu>
      <button type="button" class="primary-nav__link" aria-haspopup="true" aria-expanded="false" aria-controls="${megaOn() ? 'mega-menu' : 'cat-menu'}" data-cat-toggle>קטגוריות${ic('chevron-down', 'size-4 transition-transform')}</button>
      ${megaOn() ? '' : `<div id="cat-menu" class="nav-dropdown ${showSubs() ? 'nav-dropdown--subs' : ''} hidden">
        <ul class="space-y-1 p-2">${categories.map(catItem).join('')}</ul>
      </div>`}
    </div>
    <a href="#/contact" data-nav="/contact" class="primary-nav__link">צור קשר</a>
  </nav>`;
const sideMenu = () => (navV2() ? menu().filter(([h]) => !PERSONAL.includes(h)) : menu());
const logoutBtn = (cls) => `<button type="button" class="focus-ring flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-ink-2 hover:bg-sunken ${cls}" ${authOn() ? 'data-action="logout"' : 'data-action="sim" data-what="התנתקות"'}>${ic('log-out', 'size-5')}להתנתק</button>`;
/* Logged out (Theme Options → התחברות והרשמה): a "התחברות" button replaces the account menu. */
const loginBtn = () => `<button type="button" class="btn btn-secondary btn-sm me-1 gap-1.5 px-3 max-sm:!size-10 max-sm:!border-0 max-sm:!bg-transparent max-sm:!p-0 max-sm:!shadow-none" data-action="login">${ic('circle-user-round', 'size-6 max-sm:[stroke-width:1.46] sm:size-[18px]')}<span class="hidden sm:inline">התחברות</span><span class="sr-only sm:hidden">התחברות</span></button>`;

const menuList = (linkAttr = '') => `
  <ul class="space-y-0.5">
    ${sideMenu().map(([h, i, l]) => `<li><a href="${h}" ${linkAttr} data-nav="${h.slice(1)}" class="focus-ring flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-ink-2 hover:bg-sunken hover:text-primary aria-[current=page]:bg-sunken aria-[current=page]:font-semibold aria-[current=page]:text-primary">${ic(i, 'size-5')}<span class="flex-1">${l}</span>${h === '#/messages' ? '<span data-msg-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden"></span>' : ''}${h === '#/favorites' ? `<span data-fav-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden">${favIds().length || ''}</span>` : ''}</a></li>`).join('')}
    ${navV2() ? '' : `<li>${logoutBtn('')}</li>`}
  </ul>`;

/* Header user menu (navigation V2) — a small account dropdown, as on e-commerce sites. */
const userMenu = () => {
  const items = menu().filter(([h]) => PERSONAL.includes(h));
  return `
  <div class="relative" data-user-menu>
    <button type="button" class="icon-btn" aria-label="החשבון שלי" aria-haspopup="menu" aria-expanded="false" aria-controls="user-menu" data-user-toggle>${ic('circle-user-round')}</button>
    <div id="user-menu" class="user-menu hidden" role="menu" aria-label="החשבון שלי">
      <div class="flex items-center gap-3 border-b border-line px-4 py-3">
        <span class="grid size-10 place-items-center rounded-full bg-sunken font-bold text-primary">${e(firstName().slice(0, 1))}</span>
        <span class="min-w-0"><span class="block font-bold">שלום, ${e(firstName())}</span><span class="block text-xs text-ink-3">החשבון שלי</span></span>
      </div>
      <ul class="space-y-1 p-2">
        ${items.map(([href, i, l]) => `<li><a role="menuitem" href="${href}" data-nav="${href.slice(1)}" data-user-link class="focus-ring flex items-center gap-3 rounded-md px-3 py-2 text-[15px] text-ink-2 hover:bg-sunken hover:text-primary aria-[current=page]:bg-sunken aria-[current=page]:font-semibold aria-[current=page]:text-primary">${ic(i, 'size-5')}<span class="flex-1">${l}</span>${href === '#/messages' ? '<span data-msg-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden"></span>' : ''}${href === '#/favorites' ? `<span data-fav-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden">${favIds().length || ''}</span>` : ''}</a></li>`).join('')}
      </ul>
      <div class="border-t border-line p-2">${logoutBtn('').replace('<button', '<button role="menuitem" data-user-link')}</div>
    </div>
  </div>`;
};

function openUserMenu(open) {
  const m = qs('#user-menu'); const t = qs('[data-user-toggle]');
  if (!m) return;
  m.classList.toggle('hidden', !open);
  t.setAttribute('aria-expanded', String(open));
  if (open) qs('[role="menuitem"]', m)?.focus();
}

const helpCard = () => `
  <div class="overflow-hidden rounded-lg bg-surface-2 p-5 text-center ring-1 ring-line"><div class="brand-line -mx-5 -mt-5 mb-4"></div>
    <p class="h3">זקוקים לעזרה?</p>
    <p class="mt-1 text-sm text-ink-2">נשמח לעמוד לשירותכם</p>
    <a href="#/contact" class="btn btn-secondary btn-sm mt-3 w-full">צור קשר</a>
  </div>`;

/** Account pages (the user-menu pages: ארנק, הזמנות, מועדפים, הודעות, פרטים אישיים): a right-hand navigation bar with the same
 * pages and icons as the header user menu. The current page is bold (aria-current, set by syncHeader). Desktop only. */
export const ACCOUNT_PATHS = PERSONAL.map((h) => h.slice(1));
export const accountSidebar = () => {
  const items = menu().filter(([h]) => PERSONAL.includes(h));
  return `
  <aside class="hidden w-[240px] shrink-0 lg:block" aria-label="החשבון שלי" data-slot="account">
    <div class="sticky top-[calc(var(--header-h)+1.5rem)] overflow-hidden rounded-lg border border-line bg-surface shadow-card">
      <div class="flex items-center gap-3 border-b border-line px-4 py-3">
        <span class="grid size-10 place-items-center rounded-full bg-sunken font-bold text-primary">${e(firstName().slice(0, 1))}</span>
        <span class="min-w-0"><span class="block font-bold">שלום, ${e(firstName())}</span><span class="block text-xs text-ink-3">החשבון שלי</span></span>
      </div>
      <nav aria-label="החשבון שלי">
        <ul class="space-y-1 p-2">
          ${items.map(([href, i, l]) => `<li><a href="${href}" data-nav="${href.slice(1)}" class="focus-ring flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] text-ink-2 hover:bg-sunken hover:text-primary aria-[current=page]:bg-sunken aria-[current=page]:font-bold aria-[current=page]:text-primary">${ic(i, 'size-5')}<span class="flex-1">${l}</span>${href === '#/messages' ? '<span data-msg-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden"></span>' : ''}${href === '#/favorites' ? `<span data-fav-count class="grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-primary empty:hidden">${favIds().length || ''}</span>` : ''}</a></li>`).join('')}
        </ul>
      </nav>
      <div class="border-t border-line p-2">${logoutBtn('')}</div>
    </div>
  </aside>`;
};

/** Right slot: greeting + personal menu + help card. */
export const personalSidebar = () => `
  <aside class="hidden w-[220px] shrink-0 lg:block" aria-label="תפריט אישי" data-slot="right">
    <div class="sticky top-[calc(var(--header-h)+1.5rem)] space-y-5">
      ${loggedIn() ? `<p class="px-3 text-xl font-semibold">שלום, ${e(firstName())}</p>` : '<button type="button" class="btn btn-primary w-full" data-action="login">התחברות</button>'}
      <nav aria-label="תפריט אישי">${menuList()}</nav>
      ${helpCard()}
    </div>
  </aside>`;

/* V3 on mobile: the hamburger drawer carries the primary nav's categories as a collapsible list. */
const drawerCats = () => `
  <div class="mb-1 border-b border-line pb-2">
    <button type="button" class="focus-ring flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[15px] hover:bg-sunken" aria-expanded="false" aria-controls="drawer-cats" data-drawer-cats>${ic('layout-grid', 'size-5')}<span class="flex-1 text-start">קטגוריות</span>${ic('chevron-down', 'size-4 transition-transform')}</button>
    <ul id="drawer-cats" class="hidden space-y-0.5 ps-2">
      ${categories.map((c) => {
        const subs = subLinks(c);
        const id = `drawer-sub-${c.slug}`;
        return `<li>
          <div class="flex items-center gap-1">
            <a href="#/category/${c.slug}" data-drawer-link class="focus-ring flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-3 py-2 text-[15px] text-ink-2 hover:bg-sunken hover:text-primary">${brandIcon(c.icon, 'size-6 shrink-0')}<span class="min-w-0 flex-1">${e(c.name)}</span></a>
            ${subs.length ? `<button type="button" class="cat-menu__toggle focus-ring" aria-expanded="false" aria-controls="${id}" aria-label="תתי קטגוריות: ${e(c.name)}" data-sub-toggle>${ic('chevron-down', 'size-4 transition-transform')}</button>` : ''}
          </div>
          ${subs.length ? `<ul id="${id}" class="cat-menu__subs hidden">
            ${subs.slice(0, SUB_MAX).map(([h, l]) => `<li><a href="${h}" data-drawer-link class="cat-menu__sub focus-ring">${e(l)}</a></li>`).join('')}
            ${subs.length > SUB_MAX ? `<li><a href="#/category/${c.slug}" data-drawer-link class="cat-menu__sub cat-menu__all focus-ring">לכל ${e(c.name)}${ic('chevron-left', 'size-3.5')}</a></li>` : ''}
          </ul>` : ''}
        </li>`;
      }).join('')}
    </ul>
  </div>`;

/* Theme Options → הגדרות ניווט → תפריט · מובייל V2: "קטגוריות" (closed by default) opens the
   "קטגוריות BEYOND" tiles, two per row. */
const drawerTilesOn = () => get().config.drawerCats !== 'list'; // tiles are the default
const drawerCatTiles = () => `
  <div class="drawer-tiles mb-1 border-b border-line pb-2">
    <button type="button" class="focus-ring flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[15px] hover:bg-sunken" aria-expanded="false" aria-controls="drawer-cat-tiles" data-drawer-cats>${ic('layout-grid', 'size-5')}<span class="flex-1 text-start">קטגוריות</span>${ic('chevron-down', 'size-4 transition-transform')}</button>
    <div id="drawer-cat-tiles" class="hidden grid-cols-2 gap-2 pb-1 pt-2 [&:not(.hidden)]:grid">
      ${categories.map((c) => iconTile({ href: `#/category/${c.slug}`, icon: c.icon, label: c.name, animated: get().config.catIcons === 'lottie' }).replace('<a ', '<a data-drawer-link ')).join('')}
    </div>
  </div>`;

function drawer() {
  return `
  <div id="drawer" class="fixed inset-0 z-[55] hidden" aria-hidden="true">
    <div class="drawer-backdrop absolute inset-0 bg-black/45" data-drawer-close></div>
    <aside class="drawer-panel absolute inset-y-0 start-0 flex w-[min(86vw,320px)] flex-col bg-surface shadow-pop" role="dialog" aria-modal="true" aria-label="תפריט">
      <div class="flex items-center justify-between border-b border-line px-4 py-3">
        ${loggedIn() ? `<p class="text-lg font-bold">שלום, ${e(firstName())}</p>` : '<button type="button" class="btn btn-primary btn-sm" data-action="login" data-drawer-close>התחברות</button>'}
        <button class="icon-btn" data-drawer-close aria-label="סגירת התפריט">${ic('x')}</button>
      </div>
      <nav class="flex-1 overflow-y-auto p-3" aria-label="תפריט ראשי">
        <a href="#/" data-drawer-link class="focus-ring mb-1 flex items-center gap-3 rounded-md px-3 py-2.5 text-[15px] hover:bg-sunken">${ic('house', 'size-5')}דף הבית</a>
        ${drawerTilesOn() ? drawerCatTiles() : navV3() ? drawerCats() : ''}
        ${menuList('data-drawer-link')}
      </nav>
      <div class="p-4">${helpCard()}</div>
    </aside>
  </div>`;
}

export function renderHeader() {
  const unread = loggedIn() ? notifications().filter((n) => !n.read).length : 0; // notifications belong to the account: no count while logged out
  const root = qs('#header-root');
  const links = [[`#/search?q=${encodeURIComponent('חנוכה')}`, 'מבצעי חנוכה'], ['#/inquiries', 'הפניות שלי'], ['#/contact', 'צור קשר']];
  root.innerHTML = `
  <header class="sticky top-0 z-50 bg-surface/95 text-primary backdrop-blur" id="site-header">
    <div class="container-x flex items-center gap-3 md:gap-6" style="min-height:var(--header-h)">
      ${navV3() ? `<button class="nav-burger icon-btn -ms-2 md:hidden" data-drawer-open aria-label="פתיחת התפריט" aria-controls="drawer" aria-expanded="false">${ic('menu')}</button>`
        : `<button class="icon-btn -ms-2 lg:hidden" data-drawer-open aria-label="פתיחת התפריט" aria-controls="drawer">${ic('menu')}</button>`}
      ${logo()}
      ${navV3() ? primaryNav() : `<nav class="hidden items-center lg:flex" aria-label="ניווט ראשי">
        ${links.map(([h, l], i) => `${i ? '<span class="h-5 w-px bg-line-strong"></span>' : ''}<a href="${h}" class="focus-ring rounded-sm px-4 text-[15px] font-medium hover:text-coral">${l}</a>`).join('')}
      </nav>`}
      <form class="relative ms-auto hidden w-full max-w-xs md:block" role="search" data-search-form>
        <label for="q" class="sr-only">חיפוש</label>
        <input id="q" type="search" autocomplete="off" class="input h-10 !min-h-10 rounded-full !border-primary bg-surface-2 pe-10 text-sm" placeholder="חפש מוצר…" data-search-input
          ${dSuggestOn() ? 'role="combobox" aria-expanded="false" aria-controls="dsearch-list" aria-autocomplete="list"' : ''} />
        <button class="absolute inset-y-0 end-1 grid w-9 place-items-center text-ink-2" aria-label="חיפוש">${ic('search', 'size-[18px]')}</button>
        ${dSuggestOn() ? '<ul id="dsearch-list" class="msearch__list dsearch__list" role="listbox" aria-label="הצעות חיפוש" hidden></ul>' : ''}
      </form>
      <div class="ms-auto flex items-center md:ms-0">
        ${mSearchBar() ? `<button type="button" class="icon-btn md:hidden" data-msearch-toggle aria-expanded="false" aria-controls="msearch" aria-label="פתיחת החיפוש">${ic('search')}</button>`
          : `<a href="#/search" class="icon-btn md:hidden" aria-label="חיפוש">${ic('search')}</a>`}
        ${navV2() ? (loggedIn() ? userMenu() : loginBtn()) : ''}
        <a href="#/messages" class="icon-btn" aria-label="ההודעות שלי">${ic('bell')}<span id="badge-notif" class="absolute top-1 end-1 grid min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-[18px] text-primary ${unread ? '' : 'hidden'}">${unread}</span></a>
        <a href="#/cart" class="icon-btn" aria-label="עגלת קניות">${ic('shopping-cart')}<span id="badge-cart" class="absolute top-1 end-1 grid min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[11px] font-bold leading-[18px] text-primary ${cartCount() ? '' : 'hidden'}">${cartCount()}</span></a>
      </div>
    </div>
    <div class="brand-line"></div>
    ${mSearchBar() ? `<div id="msearch" class="msearch md:hidden" hidden>
      <form role="search" class="container-x pt-3 pb-3" data-msearch-form>
        <div class="relative">
          <label for="mq" class="sr-only">חיפוש</label>
          <input id="mq" type="search" autocomplete="off" enterkeyhint="search" class="input h-11 !min-h-11 rounded-full !border-primary bg-surface-2 pe-11 ps-4" placeholder="חפש מוצר…"
            role="combobox" aria-expanded="false" aria-controls="msearch-list" aria-autocomplete="list" data-msearch-input />
          <button class="absolute inset-y-0 end-1 grid w-10 place-items-center text-primary" aria-label="חיפוש">${ic('search', 'size-5')}</button>
        </div>
      </form>
      <ul id="msearch-list" class="msearch__list" role="listbox" aria-label="הצעות חיפוש" hidden></ul>
    </div>` : ''}
    ${megaOn() ? megaMenu() : ''}
  </header>
  ${drawer()}`;
  refreshIcons(root);
  bindHeader();
  typePlaceholder(qs('[data-search-input]', root));
}

/* Search placeholder that types itself: "חפש קטגוריה…", "חפש ביטוי…", "חפש מוצר…", letter by letter, then
 * erases and moves on. It stops while the field has focus or text; with reduced motion it stays static. */
const PHRASES = ['חפש קטגוריה…', 'חפש ביטוי…', 'חפש מוצר…'];
const typeTimers = new WeakMap(); // one timer per field: the header field and the mobile search page field run side by side
export function typePlaceholder(input) {
  if (!input) return;
  clearTimeout(typeTimers.get(input));
  let typeTimer;
  const later = (fn, ms) => { typeTimer = setTimeout(fn, ms); typeTimers.set(input, typeTimer); return typeTimer; };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { input.placeholder = PHRASES[2]; return; }
  let p = 0, i = 0, deleting = false;
  const tick = () => {
    if (!input.isConnected) return;
    if (document.activeElement === input || input.value) { input.placeholder = PHRASES[p]; later(tick, 600); return; }
    const word = PHRASES[p];
    i += deleting ? -1 : 1;
    input.placeholder = word.slice(0, i) || '\u200f';
    let wait = deleting ? 40 : 85 + Math.random() * 70; // a human-ish, uneven typing rhythm
    if (!deleting && i >= word.length) { deleting = true; wait = 1600; }
    else if (deleting && i <= 0) { deleting = false; p = (p + 1) % PHRASES.length; wait = 350; }
    later(tick, wait);
  };
  input.placeholder = '\u200f';
  later(tick, 600);
}

// Mobile drawer: slides in from the right edge (right → left) and out back to the right (left → right).
let drawerTimer;
function openDrawer(open) {
  const d = qs('#drawer');
  clearTimeout(drawerTimer);
  d.setAttribute('aria-hidden', String(!open));
  qs('[data-drawer-open]')?.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) {
    d.classList.remove('hidden');
    requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
    qs('[data-drawer-close].icon-btn', d).focus();
  } else {
    d.classList.remove('is-open');
    drawerTimer = setTimeout(() => d.classList.add('hidden'), 300);
  }
}

function bindHeader() {
  qs('[data-drawer-open]')?.addEventListener('click', () => openDrawer(true));
  const cm = qs('[data-cat-menu]');
  if (cm) {
    const panel = qs('#mega-menu') || qs('#cat-menu');
    let megaReady = false;
    const toggle = (open) => {
      panel.classList.toggle('hidden', !open);
      const b = qs('[data-cat-toggle]'); b.setAttribute('aria-expanded', String(open)); qs('svg, i', b)?.classList.toggle('rotate-180', open);
      if (open && panel.id === 'mega-menu' && !megaReady) { megaReady = true; initLottieIcons(panel); initTileVideos(panel); initAutoHover(panel, 'mega'); }
    };
    if (panel.id === 'mega-menu') {
      panel.addEventListener('click', (ev) => { if (ev.target.closest('a')) toggle(false); });
      panel.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { toggle(false); qs('[data-cat-toggle]').focus(); } });
    }
    cm.addEventListener('click', (ev) => {
      const sub = ev.target.closest('[data-sub-toggle]');
      if (sub) {
        const open = sub.getAttribute('aria-expanded') !== 'true';
        sub.setAttribute('aria-expanded', String(open));
        qs(`#${sub.getAttribute('aria-controls')}`).classList.toggle('hidden', !open);
        qs('svg, i', sub)?.classList.toggle('rotate-180', open);
        return;
      }
      if (ev.target.closest('[data-cat-toggle]')) toggle(panel.classList.contains('hidden'));
      else if (ev.target.closest('[data-cat-link]')) toggle(false);
    });
    document.addEventListener('click', (ev) => { if (!ev.target.closest('[data-cat-menu], #mega-menu, #note-compose, .note-pin')) toggle(false); });
    cm.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { toggle(false); qs('[data-cat-toggle]').focus(); } });
  }
  const um = qs('[data-user-menu]');
  if (um) {
    um.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-user-toggle]')) openUserMenu(qs('#user-menu').classList.contains('hidden'));
      else if (ev.target.closest('[data-user-link]')) openUserMenu(false);
    });
    document.addEventListener('click', (ev) => { if (!ev.target.closest('[data-user-menu], #note-compose, .note-pin')) openUserMenu(false); });
    um.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { openUserMenu(false); qs('[data-user-toggle]').focus(); } });
  }
  qs('#drawer').addEventListener('click', (ev) => {
    const tg = ev.target.closest('[data-drawer-cats], #drawer [data-sub-toggle]');
    if (tg) {
      const open = tg.getAttribute('aria-expanded') !== 'true';
      tg.setAttribute('aria-expanded', String(open));
      qs(`#${tg.getAttribute('aria-controls')}`).classList.toggle('hidden', !open);
      [...tg.querySelectorAll('svg, i')].pop()?.classList.toggle('rotate-180', open);
      const tiles = tg.getAttribute('aria-controls') === 'drawer-cat-tiles' && qs('#drawer-cat-tiles');
      if (open && tiles && !tiles.dataset.lottieReady) { tiles.dataset.lottieReady = '1'; initLottieIcons(tiles); }
      return;
    }
    if (ev.target.closest('[data-drawer-close]') || ev.target.closest('[data-drawer-link]')) openDrawer(false);
  });
  bindMobileSearch();
  qs('[data-search-form]').addEventListener('submit', (ev) => {
    ev.preventDefault();
    dSuggest?.hide();
    location.hash = `#/search?q=${encodeURIComponent(qs('[data-search-input]').value.trim())}`;
  });
  // Theme Options → חיפוש · דסקטופ → V2: suggestions under the header search field
  dSuggest = null;
  const dList = qs('#dsearch-list');
  if (dList) {
    const dIn = qs('[data-search-input]');
    dSuggest = attachSuggest(dIn, dList, { pre: 'ds', onEscape: () => { dSuggest.hide(); } });
    dList.addEventListener('click', (ev) => { if (ev.target.closest('a')) dSuggest.hide(); });
    document.addEventListener('click', (ev) => { if (!ev.target.closest('[data-search-form], #note-compose, .note-pin')) dSuggest?.hide(); });
    dIn.addEventListener('focus', () => { if (dIn.value.trim()) dIn.dispatchEvent(new Event('input')); });
  }
}
/* Search suggestions as you type (categories with icon + items with image and name, "לכל התוצאות"), with keyboard
 * navigation — used by the mobile drop-down bar and, as an option, by the desktop header search. */
function attachSuggest(input, list, { pre, onEscape }) {
  const mark = (txt, q) => {
    const safe = e(txt); const w = q.trim().split(/\s+/).filter(Boolean).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return w.length ? safe.replace(new RegExp(`(${w.join('|')})`, 'gi'), '<mark>$1</mark>') : safe;
  };
  let active = -1;
  const items = () => [...list.querySelectorAll('[role="option"]')];
  const setActive = (i) => {
    const all = items(); active = all.length ? (i + all.length) % all.length : -1;
    all.forEach((o, k) => o.setAttribute('aria-selected', String(k === active)));
    input.setAttribute('aria-activedescendant', active >= 0 ? all[active].id : '');
    all[active]?.scrollIntoView({ block: 'nearest' });
  };
  const render = () => {
    const q = input.value.trim();
    active = -1; input.removeAttribute('aria-activedescendant');
    if (!q) { list.hidden = true; list.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); return; }
    const res = searchData(q);
    const cats = res.cats.slice(0, 2); const prods = res.products.slice(0, 8);
    const total = res.products.length;
    list.innerHTML = `
      ${cats.map((c, i) => `<li id="${pre}-c${i}" role="option" aria-selected="false"><a href="#/category/${c.slug}" class="msearch__item" tabindex="-1">
        <span class="msearch__thumb msearch__thumb--icon">${brandIcon(c.icon, 'size-8')}</span>
        <span class="min-w-0"><span class="block truncate font-semibold">${mark(c.name, q)}</span><span class="block text-xs text-ink-3">קטגוריה</span></span></a></li>`).join('')}
      ${prods.map((p, i) => `<li id="${pre}-p${i}" role="option" aria-selected="false"><a href="#/${p.kind === 'collection' ? 'collection' : 'product'}/${p.id}" class="msearch__item" tabindex="-1">
        <span class="msearch__thumb">${pimg(p, 'size-full', '56px')}</span>
        <span class="min-w-0"><span class="msearch__title">${mark(p.title, q)}</span><span class="block truncate text-xs text-ink-3">${e(categoryOf(p.category)?.name || '')}</span></span></a></li>`).join('')}
      ${total || cats.length ? `<li id="${pre}-all" role="option" aria-selected="false"><a href="#/search?q=${encodeURIComponent(q)}" class="msearch__all" tabindex="-1">${total ? `לכל ${total} התוצאות` : 'לעמוד החיפוש'} ל״${e(q)}״${ic('chevron-left', 'size-4')}</a></li>`
        : `<li class="msearch__empty">לא נמצאו תוצאות ל״${e(q)}״</li>`}`;
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    refreshIcons(list);
  };
  let deb;
  input.addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(render, 120); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); setActive(active + 1); }
    else if (ev.key === 'ArrowUp') { ev.preventDefault(); setActive(active - 1); }
    else if (ev.key === 'Enter' && active >= 0) { ev.preventDefault(); items()[active].querySelector('a')?.click(); }
    else if (ev.key === 'Escape') { ev.preventDefault(); onEscape(); }
  });
  return { hide: () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); } };
}
/* Mobile search bar (Theme Options → חיפוש · מובייל → V2): the search icon drops a bar down from under the header's
 * brand line; typing lists matching categories and items (image + name) as you type; Enter / "לכל התוצאות" opens the
 * search page. Esc, the icon again, a click outside or any navigation closes it. */
let msTimer;
let dSuggest = null;
export function closeMobileSearch(focusBack = false) {
  const box = qs('#msearch'); const t = qs('[data-msearch-toggle]');
  if (!box || box.hidden) return;
  box.classList.remove('is-open'); t?.setAttribute('aria-expanded', 'false');
  clearTimeout(msTimer); msTimer = setTimeout(() => { box.hidden = true; }, 280);
  if (focusBack) t?.focus();
}
function bindMobileSearch() {
  const box = qs('#msearch'); if (!box) return;
  const toggle = qs('[data-msearch-toggle]'); const input = qs('[data-msearch-input]'); const list = qs('#msearch-list');
  const open = () => {
    clearTimeout(msTimer); box.hidden = false; toggle.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-open')));
    input.focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => (box.hidden ? open() : closeMobileSearch()));
  typePlaceholder(input);
  attachSuggest(input, list, { pre: 'ms', onEscape: () => closeMobileSearch(true) });
  qs('[data-msearch-form]').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const q = input.value.trim(); if (!q) return;
    closeMobileSearch();
  dSuggest?.hide(); location.hash = `#/search?q=${encodeURIComponent(q)}`;
  });
  list.addEventListener('click', (ev) => { if (ev.target.closest('a')) closeMobileSearch(); });
  document.addEventListener('click', (ev) => { if (!box.hidden && !ev.target.closest('#msearch, [data-msearch-toggle], #note-compose, .note-pin')) closeMobileSearch(); });
}

let escBound = false;
export function bindDrawerEsc() {
  if (escBound) return; escBound = true;
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !qs('#drawer')?.classList.contains('hidden')) openDrawer(false); });
}

export function syncHeader(path) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (path === a.dataset.nav || (a.dataset.nav !== '/' && path.startsWith(a.dataset.nav + '/'))) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const unread = loggedIn() ? notifications().filter((n) => !n.read).length : 0; // notifications belong to the account: no count while logged out
  const set = (id, n) => { const b = qs('#' + id); if (b) { b.textContent = n; b.classList.toggle('hidden', !n); } };
  set('badge-cart', cartCount());
  set('badge-notif', unread);
  document.querySelectorAll('[data-msg-count]').forEach((x) => (x.textContent = unread || ''));
  const q = qs('[data-search-input]');
  if (q && !path.startsWith('/search')) q.value = '';
  closeMobileSearch();
  void get;
}
