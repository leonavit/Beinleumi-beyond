// Category, collection, product and search pages.
import { categories, category, inCategory, productsOf, collectionsOf, inSub, byId, search, options, fromPrice, perfDate, collectionItems, cleanLabel } from '../lib/data.js';
import { get } from '../lib/state.js';
import { toast, openModal } from '../lib/ui.js';
import { e, ic, money } from '../lib/utils.js';
import { productCarousel, sectionHeading, emptyState, errorState, skeletonGrid } from '../components/common.js';
import { listingCard, collectionCard, pimg } from '../components/cards.js';
import { brandIcon } from '../components/brandIcons.js';
import { typePlaceholder } from '../components/header.js';

const backTitle = (title, sub = '', icon = '') => `
  <div class="mb-6 flex items-center gap-3">
    <button type="button" class="icon-btn -ms-2" onclick="history.length > 1 ? history.back() : (location.hash = '#/')" aria-label="חזרה">${ic('arrow-right', 'size-6')}</button>
    ${icon ? brandIcon(icon, 'size-12 shrink-0') : ''}
    <div><h1 class="h1">${title}</h1>${sub ? `<p class="mt-0.5 text-ink-2">${sub}</p>` : ''}</div>
  </div>`;

const SORTS = [['recommended', 'מומלץ'], ['price-asc', 'מחיר: מהנמוך לגבוה'], ['price-desc', 'מחיר: מהגבוה לנמוך'], ['new', 'חדש ביותר'], ['buy', 'לרכישה'], ['nobuy', 'הטבה ללא רכישה']];
/* 'לרכישה' puts priced items first; 'הטבה ללא רכישה' puts benefits without a price first. Ties keep the recommended order. */
const isBuy = (p) => p.kind !== 'collection' && fromPrice(p) != null;
const isNoBuy = (p) => p.kind !== 'collection' && fromPrice(p) == null; // no purchase on BEYOND (incl. redeemed on the business site)
/* Collections (sub-category tiles) go after the items in both sorts. */
const rank = (p, first) => (first(p) ? 0 : p.kind === 'collection' ? 2 : 1);
const priceKey = (p, dir) => (fromPrice(p) ?? (dir > 0 ? Infinity : -Infinity));
const sortItems = (items, k) => [...items].sort({
  recommended: (a, b) => a.order - b.order,
  'price-asc': (a, b) => priceKey(a, 1) - priceKey(b, 1),
  'price-desc': (a, b) => priceKey(b, -1) - priceKey(a, -1),
  new: (a, b) => b.ite - a.ite,
  date: (a, b) => (a.perfs?.[0]?.date || '9999').localeCompare(b.perfs?.[0]?.date || '9999'),
  buy: (a, b) => rank(a, isBuy) - rank(b, isBuy) || a.order - b.order,
  nobuy: (a, b) => rank(a, isNoBuy) - rank(b, isNoBuy) || a.order - b.order,
}[k] || ((a, b) => a.order - b.order));

const GRID = 'prod-grid grid grid-cols-2 gap-3 sm:gap-[var(--gap-grid)] md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5';
const TILE_GRID = 'grid grid-cols-2 gap-3 sm:gap-[var(--gap-grid)] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6';

function grid(items, empty) {
  const ui = get().config.uiState;
  if (ui === 'loading') return skeletonGrid(6);
  if (ui === 'error') return errorState();
  if (ui === 'empty' || !items.length) return empty || emptyState({ icon: 'inbox', title: 'אין כרגע פריטים כאן', text: 'פריטים חדשים יתווספו בקרוב.', action: '<a href="#/" class="btn btn-secondary">חזרה לדף הבית</a>' });
  return `<div class="${GRID}">${items.map(listingCard).join('')}</div>`;
}

const sortSelect = (sort, withDate = false) => `
  <label class="flex items-center gap-2 text-sm"><span class="text-ink-3">מיון</span>
    <select class="input !min-h-9 w-auto rounded-full py-0 text-sm" data-sort>${(withDate ? [...SORTS, ['date', 'המופע הקרוב']] : SORTS).map(([v, l]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${l}</option>`).join('')}</select>
  </label>`;

const bindSort = (makeUrl) => document.querySelector('[data-sort]')?.addEventListener('change', (ev) => {
  history.replaceState(null, '', makeUrl(ev.target.value));
  window.dispatchEvent(new HashChangeEvent('hashchange'));
});

/* ======================= CATEGORY ======================= */
export function categoryPage({ params, query }) {
  const c = category(params.slug);
  if (!c) return { html: notFound() };
  // Old ?sub= links in a category whose sub-categories are pages: open that sub-category page.
  const col = !c.groups && query.sub && collectionsOf(c.slug).find((x) => x.title === query.sub);
  if (col) return collectionPage({ params: { id: col.id } });
  const page = c.groups ? groupedCategory(c, query) : standardCategory(c, query);
  return withSideNav(page, { cat: c.slug, group: query.group, sub: query.sub });
}

/*
 * Theme Options → הגדרות פריסה → עמוד קטגוריה → "בר ניווט ימני" (catLayout: 'side', the default).
 * Desktop (≥1024px): a right-hand navigation of all categories; the open category shows its first level
 * (sub-categories / product groups / filters) and, in the mall, the open group's sub-categories. The current page is
 * marked (aria-current="page"), its parents are highlighted. The chip bar is hidden there (the sidebar replaces it).
 * Below 1024px the page is the same as the default layout.
 */
const sideOn = () => get().config.catLayout !== 'top'; // right navigation bar is the default since v7.83
function sideNav({ cat, group, sub, col }) {
  const link = (href, label, current, cls = '') => `<a href="${href}" class="cat-side__link ${cls}" ${current ? 'aria-current="page"' : ''}>${label}</a>`;
  const children = (c) => {
    if (c.groups) {
      return c.groups.map((g) => {
        const open = g.id === group;
        const cols = open ? collectionsOf(c.slug).filter((x) => x.group === g.id) : [];
        return `<li>${link(`#/category/${c.slug}?group=${g.id}`, e(g.name), open && !col, open ? 'is-open' : '')}
          ${cols.length ? `<ul class="cat-side__sub cat-side__sub--3">${cols.map((x) => `<li>${link(`#/collection/${x.id}`, e(x.title), x.id === col)}</li>`).join('')}</ul>` : ''}</li>`;
      }).join('');
    }
    const cols = collectionsOf(c.slug);
    if (cols.length) return cols.map((x) => `<li>${link(`#/collection/${x.id}`, e(x.title), x.id === col)}</li>`).join('');
    return c.subs.map((s) => `<li>${link(`#/category/${c.slug}?sub=${encodeURIComponent(s)}`, e(s), s === sub)}</li>`).join('');
  };
  return `<aside class="cat-side" aria-label="ניווט קטגוריות"><nav><ul class="cat-side__list">
    ${categories.map((c) => {
      const open = c.slug === cat;
      return `<li class="${open ? 'is-open' : ''}">
        ${link(`#/category/${c.slug}`, `${brandIcon(c.icon, 'size-6 shrink-0')}<span>${e(c.name)}</span>`, open && !group && !sub && !col, 'cat-side__top')}
        ${open ? `<ul class="cat-side__sub">${children(c)}</ul>` : ''}
      </li>`;
    }).join('')}
  </ul></nav></aside>`;
}
const withSideNav = (page, ctx) => (sideOn() ? { ...page, html: `<div class="cat-side-layout">${sideNav(ctx)}<div class="min-w-0">${page.html}</div></div>` } : page);

/*
 * One category page template for every category (dev handoff: a single "category page" template).
 *   1. Title row (back · icon · name · counts)
 *   2. Filter chips — the category's first level (sub-categories, or the mall's product groups). Same chip component everywhere;
 *      a chip sets ?sub= / ?group= and the page re-renders filtered.
 *   3. Sub-category tiles in the standard tile grid, under a section heading (in the mall: one section per group).
 *   4. Benefits in the standard product grid with sorting (benefits not inside any sub-category tile).
 * Parts with no data are simply left out; there are no carousels on category pages.
 */
const chipBar = (label, items, activeId, href) => items.length > 1 ? `
  <nav class="cat-chips mb-6" aria-label="${label}"><ul class="hscroll -mx-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
    ${items.map(({ id, name, count }) => `<li class="shrink-0"><a href="${href(id)}" ${id === activeId ? 'aria-current="page"' : ''} class="chip aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-ink-inverse">${e(name)}<span class="text-xs opacity-60">${count}</span></a></li>`).join('')}
  </ul></nav>` : '';
const tileSection = (id, title, tiles) => `
  <section class="mb-10" aria-labelledby="${id}">
    <h2 id="${id}" class="h3 mb-3">${title} <span class="text-sm font-normal text-ink-3">(${tiles.length})</span></h2>
    <div class="${TILE_GRID}">${tiles.map(collectionCard).join('')}</div>
  </section>`;

function standardCategory(c, query) {
  const sort = query.sort || 'recommended';
  const active = c.subs.includes(query.sub) ? query.sub : '';
  const cols = collectionsOf(c.slug);
  // In a category with sub-category tiles, every benefit lives inside its sub-category (product.coll).
  // Only a benefit not assigned to any of them is listed under the tiles.
  const loose = (p) => !cols.some((x) => x.id === p.coll);
  const all = productsOf(c.slug).filter(loose);
  const total = productsOf(c.slug).length;
  const items = sortItems(active ? inSub(c.slug, active).filter(loose) : all, sort);
  const url = (s, so = sort) => `#/category/${c.slug}?${new URLSearchParams({ ...(s ? { sub: s } : {}), ...(so !== 'recommended' ? { sort: so } : {}) })}`;
  const html = `
    ${backTitle(e(c.name), `${total ? `${total} הטבות` : ''}${total && cols.length ? ' · ' : ''}${cols.length ? `${cols.length} תתי-קטגוריות` : ''}`, c.icon)}
    ${cols.length ? '' : chipBar('סינון לפי תת-קטגוריה', [{ id: '', name: 'הכול', count: all.length }, ...c.subs.map((s) => ({ id: s, name: s, count: inSub(c.slug, s).length }))], active, (s) => url(s))}
    ${cols.length ? tileSection('cols-h', 'תתי-קטגוריות', cols) : ''}
    ${all.length ? `
      <section aria-labelledby="prod-h">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="prod-h" class="h3">${active ? e(active) : cols.length ? `הטבות נוספות ב${e(c.name)}` : 'כל ההטבות'} <span class="text-sm font-normal text-ink-3">(${items.length})</span></h2>
          ${sortSelect(sort, all.some((x) => x.perfs))}
        </div>
        ${grid(items)}
      </section>` : ''}`;
  return { html, after: () => bindSort((so) => url(active, so)) };
}

/** קניון המוצרים: the same template — chips are the 5 product groups, tiles are its 43 sub-categories (one section per group). */
function groupedCategory(c, query) {
  const cols = collectionsOf(c.slug);
  const active = c.groups.find((g) => g.id === query.group);
  const inGroup = (g) => cols.filter((x) => x.group === g.id);
  const chips = chipBar('קבוצות מוצרים', [{ id: '', name: 'הכול', count: cols.length }, ...c.groups.map((g) => ({ id: g.id, name: g.name, count: inGroup(g).length }))],
    active?.id || '', (id) => `#/category/${c.slug}${id ? `?group=${id}` : ''}`);
  const sectionsOf = (g) => {
    const list = inGroup(g);
    const parts = (g.sections || []).filter(Boolean);
    return parts.length
      ? parts.map((sname, i) => tileSection(`g-${g.id}-${i}`, `${e(g.name)} ${e(sname)}`, list.filter((x) => x.groupSection === sname))).join('')
      : tileSection(`g-${g.id}`, e(g.name), list);
  };
  const html = `
    ${backTitle(e(c.name), `${cols.length} תתי-קטגוריות ב-${c.groups.length} קבוצות`, c.icon)}
    ${chips}
    ${(active ? [active] : c.groups).map(sectionsOf).join('')}`;
  return { html };
}

/* ======================= COLLECTION (sub-category landing) ======================= */
export function collectionPage({ params, query = {} }) {
  const p = byId(params.id);
  if (!p || p.kind !== 'collection') return { html: notFound() };
  const c = category(p.category);
  const group = c.groups?.find((g) => g.id === p.group);
  const siblings = inCategory(p.category).filter((x) => x.kind === 'collection' && x.id !== p.id && (!group || x.group === p.group));
  const sort = query.sort || 'recommended';
  const items = sortItems(collectionItems(p), sort);
  const linked = !!p.link;
  const url = (so) => `#/collection/${p.id}${so !== 'recommended' ? `?sort=${so}` : ''}`;
  const html = `
    <nav class="mb-4 text-meta text-ink-3" aria-label="פירורי לחם"><ol class="flex flex-wrap items-center gap-1">
      <li><a href="#/category/${c.slug}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(c.name)}</a></li>
      ${group ? `<li class="flex items-center gap-1">${ic('chevron-left', 'size-3.5')}<a href="#/category/${c.slug}?group=${group.id}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(group.name)}</a></li>` : ''}
    </ol></nav>
    <div class="grid items-center gap-6 rounded-xl bg-surface-2 p-4 ring-1 ring-line sm:grid-cols-[200px_1fr] md:p-6">
      <div class="overflow-hidden rounded-lg">${pimg(p, 'aspect-square', '200px')}</div>
      <div><h1 class="h1">${e(p.title)}</h1><p class="mt-2 text-ink-2">${e(c.name)}${group ? ` · ${e(group.name)}` : ''}${items.length ? ` · ${items.length} מוצרים` : ''}</p></div>
    </div>
    ${items.length ? `<section class="mt-8" aria-labelledby="items-h">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 id="items-h" class="h3">${linked ? 'הטבות מכל האתר' : 'כל המוצרים'} <span class="text-sm font-normal text-ink-3">(${items.length})</span></h2>${sortSelect(sort)}</div>
      ${grid(items)}
    </section>` : `<div class="mt-8">${emptyState({ icon: 'package-search', title: 'המוצרים של תת-קטגוריה זו ייטענו מהמערכת', text: 'קובץ הקטלוג כולל את דף הנחיתה של תת-הקטגוריה בלבד. בגרסת הייצור יוצגו כאן המוצרים שלה, עם מיון כמו בשאר הקטגוריות.' })}</div>`}
    ${siblings.length ? `<section class="section-gap" data-embla aria-labelledby="sib">${sectionHeading({ title: group ? `עוד ב${group.name}` : `עוד ב${c.name}`, href: `#/category/${c.slug}${group ? `?group=${group.id}` : ''}`, controls: true, id: 'sib' })}${productCarousel(siblings)}</section>` : ''}`;
  return withSideNav({ html, after: () => bindSort(url) }, { cat: c.slug, group: group?.id, col: p.id });
}

/* ======================= PRODUCT ======================= */
const stepper = (o) => `
  <div class="flex items-center gap-1 rounded-full border border-line-strong bg-surface p-0.5" role="group" aria-label="כמות — ${e(o.name)}">
    <button type="button" class="focus-ring grid size-8 place-items-center rounded-full hover:bg-sunken disabled:opacity-30 disabled:hover:bg-transparent" data-step="1" data-for="${o.id}" aria-label="הוספה">${ic('plus', 'size-4')}</button>
    <output class="w-6 text-center font-semibold tabular-nums" data-opt="${o.id}" data-price="${o.price}" data-max="${o.max}" ${o.gmax ? `data-group="${e(o.group ?? o.variant ?? '')}" data-gmax="${o.gmax}"` : ''} data-qty="0" aria-live="polite">0</output>
    <button type="button" class="focus-ring grid size-8 place-items-center rounded-full hover:bg-sunken disabled:opacity-30 disabled:hover:bg-transparent" data-step="-1" data-for="${o.id}" aria-label="הפחתה" disabled>${ic('minus', 'size-4')}</button>
  </div>`;

/** Options grouped by variant, keeping the file's order: [[variant, [club, reduced]], …] */
const groups = (opts) => [...opts.reduce((m, o) => m.set(o.variant || '', [...(m.get(o.variant || '') || []), o]), new Map())];

/** Designed external link — for illustration only (no real address in the prototype). */
const extLink = (p, cls = 'mt-4') => `
  <a href="#" role="button" data-ext-link class="${cls} focus-ring group flex items-center gap-3 rounded-xl bg-primary p-3 text-white shadow-card transition hover:brightness-110">
    <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-white/15 ring-1 ring-white/25">${ic('globe', 'size-5')}</span>
    <span class="min-w-0 flex-1">
      <span class="block font-semibold leading-tight">${p.ext === 'buy' ? 'למימוש ההטבה באתר' : 'לפרטים נוספים באתר'}</span>
      <span class="block truncate text-xs text-white/70" dir="ltr">www.example.co.il/ashmoret</span>
    </span>
    <span class="grid size-8 place-items-center rounded-full bg-white text-primary transition-transform group-hover:-translate-x-0.5">${ic('arrow-up-left', 'size-4')}</span>
  </a>`;

const optionList = (list) => `
    <ul class="divide-y divide-line">
      ${groups(list).map(([variant, rows]) => `<li class="px-5 py-4">
        ${variant ? `<p class="mb-2 font-semibold leading-snug">${e(cleanLabel(variant))}${rows[0].gmax ? `<span class="opt-limit">עד ${rows[0].gmax} בהזמנה</span>` : ''}</p>` : ''}
        <ul class="space-y-2">
          ${rows.map((o) => `<li class="flex items-center gap-3">
            <p class="min-w-0 flex-1 text-sm ${variant ? 'text-ink-2' : 'font-semibold text-ink'}">${e(o.tierLabel || (variant ? 'מחיר' : 'מחיר להזמנה'))}
              <span class="ms-1 text-base font-bold text-ink">${money(o.price)}</span></p>
            ${stepper(o)}
          </li>`).join('')}
        </ul>
        ${rows[0].gmax ? `<p class="opt-limit-hit" data-limit-hit="${e(rows[0].group ?? variant ?? '')}" hidden>${ic('info', 'size-3.5 shrink-0')}הגעת לכמות המרבית לאפשרות זו (${rows[0].gmax})</p>` : ''}
      </li>`).join('')}
    </ul>`;

/** Shows: pick a performance (date · time · city · venue), then its ticket options. */
const perfPicker = (p, opts) => {
  const perfs = p.perfs.filter((pf) => pf.opts.length);
  const card = (pf, i) => {
    const dt = perfDate(pf.date);
    return `<label class="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface p-2.5 has-[:checked]:border-primary has-[:checked]:ring-1 has-[:checked]:ring-primary has-[:focus-visible]:ring-2">
      <input type="radio" name="perf" value="${pf.id}" class="sr-only" data-perf-pick ${i === 0 ? 'checked' : ''} />
      <span class="grid w-12 shrink-0 place-items-center rounded-md bg-sunken py-1 text-primary">
        <span class="text-[11px] leading-none">${dt ? e(dt.day) : ''}</span>
        <span class="text-xl font-black leading-tight">${dt ? dt.d : '—'}</span>
        <span class="text-[11px] leading-none">${dt ? e(dt.month) : ''}</span>
      </span>
      <span class="min-w-0 flex-1 text-sm">
        <span class="block font-semibold">${e(pf.city || 'מיקום יעודכן')}${pf.time ? ` · ${e(pf.time)}` : ''}</span>
        <span class="block truncate text-ink-3">${e(pf.venue)}</span>
      </span>
    </label>`;
  };
  return `
    ${perfs.length > 1 ? `<fieldset class="border-b border-line px-5 py-4">
      <legend class="mb-2 text-sm font-semibold">בחירת מופע <span class="font-normal text-ink-3">(${perfs.length} מועדים)</span></legend>
      <div class="grid max-h-72 gap-2 overflow-y-auto overscroll-contain p-0.5">${perfs.map(card).join('')}</div>
    </fieldset>` : perfs[0] ? `<div class="border-b border-line px-5 py-4">${card(perfs[0], 0).replace('cursor-pointer', '')}</div>` : ''}
    ${perfs.map((pf, i) => `<div data-perf-panel="${pf.id}" ${i ? 'hidden' : ''}>${optionList(opts.filter((o) => o.perf === pf.id))}</div>`).join('')}`;
};

function purchasePanel(p, opts) {
  if (!opts.length && p.perfs) {
    return `<div class="card overflow-hidden">
      <div class="brand-line"></div>
      <div class="p-5">
        <span class="badge bg-sunken text-primary">${ic('ticket', 'size-3.5')}כרטיסים</span>
        <p class="h3 mt-3">${p.perfs.length ? 'הכרטיסים יעלו למכירה בקרוב' : 'פרטי המופע בתיאור'}</p>
        ${p.perfs.length ? `<ul class="mt-3 space-y-1.5 text-sm">${p.perfs.map((pf) => { const dt = perfDate(pf.date); return `<li class="flex gap-2"><span class="font-semibold tabular-nums">${dt ? dt.short : ''}</span><span class="text-ink-2">${e([pf.city, pf.venue].filter(Boolean).join(' · '))}${pf.time ? ` · ${e(pf.time)}` : ''}</span></li>`; }).join('')}</ul>` : ''}
        <a href="#/product/${p.id}" class="btn btn-secondary mt-4 w-full" data-jump-desc>לתיאור המופע${ic('arrow-down', 'size-4')}</a>
      </div>
    </div>`;
  }
  if (!opts.length && p.ext === 'buy') {
    return `<div class="card overflow-hidden">
      <div class="brand-line"></div>
      <div class="p-5">
        <span class="badge bg-sunken text-primary">${ic('external-link', 'size-3.5')}הטבה באתר בית העסק</span>
        <p class="h3 mt-3">הרכישה מתבצעת באתר בית העסק</p>
        <p class="mt-1 text-sm text-ink-2">ההטבה ממומשת דרך הקישור הייעודי לחברי המועדון. התנאים מפורטים בתיאור.</p>
        ${extLink(p)}
      </div>
    </div>`;
  }
  if (!opts.length) {
    return `<div class="card overflow-hidden">
      <div class="brand-line"></div>
      <div class="p-5">
        <span class="badge bg-sunken text-primary">${ic('badge-percent', 'size-3.5')}הטבה</span>
        <p class="h3 mt-3">ההטבה ממומשת ישירות מול בית העסק</p>
        <p class="mt-1 text-sm text-ink-2">אופן המימוש והתנאים מפורטים בתיאור ההטבה.</p>
        <a href="#/product/${p.id}" class="btn btn-primary mt-4 w-full" data-jump-desc>לפרטי המימוש${ic('arrow-down', 'size-4')}</a>
      </div>
    </div>`;
  }
  return `
  <div class="card overflow-hidden" data-options>
    <div class="border-b border-line px-5 py-4">
      <p class="text-sm text-ink-3">${p.priceFrom ? 'החל מ-' : ''}<span class="text-2xl font-black text-ink">${money(p.price)}</span>${p.market ? ` <span class="ms-1 line-through">${money(p.market)}</span> <span class="badge ms-1 bg-success/10 text-success">חיסכון ${Math.round((1 - p.price / p.market) * 100)}%</span>` : ''}${opts.some((o) => o.tier === 'club') ? ' · מחיר מועדון' : ''}</p>
      ${!p.perfs && groups(opts).length > 1 ? `<p class="mt-1 text-sm text-ink-2">${groups(opts).length} אפשרויות לבחירה · אפשר לשלב כמה בהזמנה אחת</p>` : ''}
    </div>
    ${p.perfs ? perfPicker(p, opts) : optionList(opts)}
    <div class="space-y-3 bg-surface-2 px-5 py-4">
      <div class="flex items-baseline justify-between">
        <span class="text-ink-2">סה״כ <span class="text-sm text-ink-3" data-count></span></span>
        <span class="text-2xl font-black" data-total>${money(0)}</span>
      </div>
      <button class="btn btn-primary w-full text-base" data-action="add-cart" data-id="${p.id}" data-buy disabled>${ic('shopping-cart', 'size-5')}הוספה לסל</button>
      <button class="btn btn-ghost w-full rounded-full" data-action="buy-now" data-id="${p.id}" data-buy disabled>קנייה מהירה${ic('arrow-left', 'size-4')}</button>
      <p class="text-center text-xs text-ink-3" data-hint>בחרו כמות כדי להמשיך</p>
    </div>
  </div>`;
}

// Descriptions are fetched once, on the first product-page visit, to keep them out of the main bundle.
let descCache;
const loadDescriptions = () => (descCache ??= fetch(`${import.meta.env.BASE_URL}data/descriptions.json`).then((r) => r.json()).catch(() => ({})));
const descSkeleton = () => `<div class="space-y-2.5" aria-hidden="true">${[100, 96, 92, 98, 60].map((w) => `<div class="img-frame h-3.5 rounded" data-img-frame style="width:${w}%"></div>`).join('')}</div>`;
function fillDesc(p) {
  if (!p.dl) return;
  loadDescriptions().then((all) => {
    const box = document.querySelector('[data-desc-text]');
    if (!box || location.hash.indexOf(p.id) === -1) return;
    const el = document.createElement('p');
    el.className = 'whitespace-pre-line leading-relaxed text-ink-2';
    // Source descriptions sometimes carry decorative rule lines ("_____"); they become a plain paragraph break.
    el.textContent = (all[p.id] || '').replace(/[ \t]*[_=~—–*-]{4,}[ \t]*/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    box.replaceChildren(el);
  });
}

/* Benefit details table (product.info: { rows: [{ label, value | link, href, action, demo }], note }) — the label / value
 * list some client benefits carry (validity, opening hours, location, phone, terms…). demo = illustrative value. */
function infoTable(p) {
  if (!p.info?.rows?.length) return '';
  const val = (r) => {
    if (r.action === 'terms') return `<button type="button" class="btn-link" data-info-terms>${e(r.link)}</button>`;
    if (r.href) return `<a href="${e(r.href)}" ${r.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="btn-link" ${r.href === '#' ? 'data-info-demo' : ''}>${e(r.link || r.value)}</a>`;
    // time ranges and phone numbers read left to right inside the Hebrew text
    return e(r.value).replace(/(\d{1,2}:\d{2}\s*[–-]\s*\d{1,2}:\d{2}|\d{2,3}-\d{6,7})/g, '<bdi dir="ltr">$1</bdi>');
  };
  return `<section class="info-table mt-6 rounded-xl bg-surface p-5 ring-1 ring-line md:p-6" aria-labelledby="info-h">
    <h2 id="info-h" class="h3">פרטים נוספים</h2>
    <dl class="mt-3">
      ${p.info.rows.map((r) => `<div class="info-table__row"><dt>${e(r.label)}</dt><dd>${val(r)}${r.demo ? ' <span class="info-table__demo">להמחשה</span>' : ''}</dd></div>`).join('')}
    </dl>
    ${p.info.note ? `<p class="mt-4 text-sm text-ink-2">${e(p.info.note)}</p>` : ''}
  </section>`;
}

/* Product photo gallery (product.gallery: [{ img, credit, source }]): swipeable slides, arrows, dots, thumbnails and a counter. */
function gallery(p) {
  const n = p.gallery.length;
  return `<figure class="pgal" data-gallery>
    <div class="relative overflow-hidden rounded-xl ring-1 ring-line">
      <div class="pgal__track" tabindex="0" role="region" aria-roledescription="קרוסלה" aria-label="תמונות המוצר · ${n} תמונות" data-gal-track>
        ${p.gallery.map((g, i) => `<div class="pgal__slide" role="group" aria-roledescription="שקופית" aria-label="תמונה ${i + 1} מתוך ${n}" data-gal-slide="${i}">
          <img src="${g.img}-800.webp" alt="${i ? '' : e(p.title)}" ${i ? 'loading="lazy"' : ''} decoding="async" width="800" height="800" class="size-full object-cover" /></div>`).join('')}
      </div>
      <button type="button" class="pgal__arrow pgal__arrow--prev" aria-label="התמונה הקודמת" data-gal-prev>${ic('chevron-right', 'size-5')}</button>
      <button type="button" class="pgal__arrow pgal__arrow--next" aria-label="התמונה הבאה" data-gal-next>${ic('chevron-left', 'size-5')}</button>
      <span class="pgal__count" aria-live="polite" data-gal-count>1 / ${n}</span>
      <div class="pgal__dots" aria-hidden="true">${p.gallery.map((_, i) => `<span class="pgal__dot ${i ? '' : 'is-on'}" data-gal-dot="${i}"></span>`).join('')}</div>
    </div>
    <div class="pgal__thumbs" role="tablist" aria-label="בחירת תמונה">
      ${p.gallery.map((g, i) => `<button type="button" role="tab" class="pgal__thumb" aria-selected="${!i}" aria-label="תמונה ${i + 1}" data-gal-go="${i}"><img src="${g.img}-800.webp" alt="" loading="lazy" decoding="async" class="size-full object-cover" /></button>`).join('')}
    </div>
    <figcaption class="mt-1.5 text-[11px] text-ink-3" data-gal-credit ${p.gallery[0].credit ? '' : 'hidden'}>${p.gallery[0].credit ? `צילום: <a href="${e(p.gallery[0].source)}" target="_blank" rel="noopener" class="underline">${e(p.gallery[0].credit)}</a>` : ''}</figcaption>
  </figure>`;
}
function bindGallery(p) {
  const root = document.querySelector('[data-gallery]'); if (!root) return;
  const track = root.querySelector('[data-gal-track]'); const slides = [...root.querySelectorAll('[data-gal-slide]')];
  let cur = 0;
  const show = (i) => {
    cur = i;
    root.querySelector('[data-gal-count]').textContent = `${i + 1} / ${slides.length}`;
    root.querySelectorAll('[data-gal-dot]').forEach((d, k) => d.classList.toggle('is-on', k === i));
    root.querySelectorAll('[data-gal-go]').forEach((t, k) => t.setAttribute('aria-selected', String(k === i)));
    const g = p.gallery[i]; const cap = root.querySelector('[data-gal-credit]'); cap.hidden = !g.credit; cap.innerHTML = g.credit ? `צילום: <a href="${e(g.source)}" target="_blank" rel="noopener" class="underline">${e(g.credit)}</a>` : '';
    root.querySelector('[data-gal-prev]').disabled = i === 0; root.querySelector('[data-gal-next]').disabled = i === slides.length - 1;
  };
  const go = (i) => { const k = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: slides[k].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' }); show(k); };
  // swiping: the slide that fills most of the frame becomes current
  const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting && en.intersectionRatio > 0.6) show(+en.target.dataset.galSlide); }), { root: track, threshold: [0.6] });
  slides.forEach((s) => io.observe(s));
  root.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-gal-prev]')) go(cur - 1);
    else if (ev.target.closest('[data-gal-next]')) go(cur + 1);
    else { const t = ev.target.closest('[data-gal-go]'); if (t) go(+t.dataset.galGo); }
  });
  track.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(cur + 1); } if (ev.key === 'ArrowRight') { ev.preventDefault(); go(cur - 1); } });
  show(0);
}

export function productPage({ params }) {
  const p = byId(params.id);
  if (!p) return { html: notFound() };
  if (p.kind === 'collection') return collectionPage({ params });
  const c = category(p.category);
  const opts = options(p);
  const col = p.coll ? byId(p.coll) : null; // the sub-category page this benefit belongs to
  const related = (col ? collectionItems(col) : productsOf(p.category).filter((x) => !p.subs[0] || x.subs.includes(p.subs[0])))
    .filter((x) => x.id !== p.id).slice(0, 12);
  const relTitle = col ? `עוד ב${col.title}` : p.subs[0] ? `עוד ב${p.subs[0]}` : `עוד ב${c.name}`;
  const relHref = col ? `#/collection/${col.id}` : `#/category/${c.slug}${p.subs[0] ? `?sub=${encodeURIComponent(p.subs[0])}` : ''}`;
  const longDesc = p.dl > 700;
  // Theme Options → הגדרות עמוד מוצר → V2: related carousels move to a full-width light band under the page.
  const band = get().config.related === 'band';
  const relatedHtml = related.length ? `<section class="${band ? '' : 'section-gap'}" data-embla aria-labelledby="rel">${sectionHeading({ title: relTitle, href: relHref, controls: true, id: 'rel' })}${productCarousel(related)}</section>` : '';
  const html = `
    <nav class="mb-4 text-meta text-ink-3" aria-label="פירורי לחם"><ol class="flex flex-wrap items-center gap-1">
      <li><a href="#/category/${c.slug}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(c.name)}</a></li>
      ${p.coll ? (() => { const col = byId(p.coll); const g = c.groups?.find((x) => x.id === col?.group); return `${g ? `<li class="flex items-center gap-1">${ic('chevron-left', 'size-3.5')}<a href="#/category/${c.slug}?group=${g.id}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(g.name)}</a></li>` : ''}<li class="flex items-center gap-1">${ic('chevron-left', 'size-3.5')}<a href="#/collection/${p.coll}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(col?.title || '')}</a></li>`; })()
      : p.subs[0] ? `<li class="flex items-center gap-1">${ic('chevron-left', 'size-3.5')}<a href="#/category/${c.slug}?sub=${encodeURIComponent(p.subs[0])}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(p.subs[0])}</a></li>` : ''}
    </ol></nav>
    <div class="product-layout grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:grid-rows-[auto_1fr]">
      <div class="min-w-0 xl:col-start-1 xl:row-start-1">
        <div class="grid gap-6 md:grid-cols-[minmax(0,320px)_1fr] md:items-start">
          ${p.gallery?.length > 1 ? gallery(p) : `<figure><div class="overflow-hidden rounded-xl ring-1 ring-line">${pimg(p, 'aspect-square', '(min-width: 768px) 320px, 100vw')}</div>${p.imgStock ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">תמונה להמחשה${p.imgCredit ? ` · ${e(p.imgCredit)}` : ''}</figcaption>` : ''}${p.imgWeb ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">מקור התמונה: ${e(new URL(p.imgSource).hostname.replace(/^www\./, ''))}</figcaption>` : ''}${p.webItem ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">פריט להמחשה מאתר ${e(new URL(p.source).hostname.replace(/^www\./, ''))} · עדיין לא הטבה במועדון, המחיר משוער</figcaption>` : ''}</figure>`}
          <div>
            <h1 class="h1">${e(p.title)}</h1>
            ${p.short ? `<p class="mt-2 text-lg text-ink-2">${e(p.short)}</p>` : ''}
            ${p.subs.length ? `<ul class="mt-4 flex flex-wrap gap-2">${p.subs.map((s) => `<li><a href="#/category/${c.slug}?sub=${encodeURIComponent(s)}" class="chip">${e(s)}</a></li>`).join('')}</ul>` : ''}
          </div>
        </div>
      </div>

      <aside class="xl:col-start-2 xl:row-span-2 xl:row-start-1" aria-label="רכישה">
        <div class="xl:sticky xl:top-[calc(var(--header-h)+1.5rem)]" data-panel>${purchasePanel(p, opts)}</div>
      </aside>

      <div class="min-w-0 xl:col-start-1 xl:row-start-2">
        <section id="desc" class="scroll-mt-32 rounded-xl bg-surface p-5 ring-1 ring-line md:p-6" aria-labelledby="desc-h">
          <h2 id="desc-h" class="h3">על ההטבה</h2>
          <div class="relative mt-3 ${longDesc ? 'max-h-80 overflow-hidden' : ''}" data-desc>
            <div data-desc-text>${p.dl ? descSkeleton() : '<p class="text-ink-3">אין תיאור נוסף להטבה זו.</p>'}</div>
            ${longDesc ? '<div class="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surface"></div>' : ''}
          </div>
          ${p.ext && !(p.ext === 'buy' && !options(p).length) ? `<div class="mt-4 max-w-md">${extLink(p, '')}<p class="mt-1.5 text-xs text-ink-3">${ic('info', 'inline size-3.5 align-[-2px]')} קישור להמחשה — בגרסת הייצור יוביל לאתר בית העסק</p></div>` : ''}
          ${longDesc ? `<button type="button" class="btn-link mt-3 text-sm" data-more-desc aria-expanded="false">קריאת התיאור המלא${ic('chevron-down', 'size-4 transition-transform')}</button>` : ''}
        </section>
        ${infoTable(p)}
      </div>
    </div>

    ${band ? '' : relatedHtml}

    ${opts.length ? `
    <div class="fixed inset-x-0 bottom-0 z-40 translate-y-full border-t border-line bg-surface/95 px-4 py-3 shadow-pop backdrop-blur transition-transform duration-200 xl:hidden" data-mini-bar aria-hidden="true">
      <div class="flex items-center gap-3">
        <div class="min-w-0 flex-1"><p class="text-xs text-ink-3" data-count-mini></p><p class="text-lg font-black" data-total-mini>${money(0)}</p></div>
        <button class="btn btn-primary px-6" data-action="add-cart" data-id="${p.id}" data-buy tabindex="-1">הוספה לסל</button>
      </div>
    </div>` : ''}`;
  return { html, bottom: band && relatedHtml ? `<div class="related-band"><div class="container-x py-8 md:py-10">${relatedHtml}</div></div>` : '', after: () => {
    bindProduct(p); fillDesc(p); bindGallery(p);
    document.querySelector('[data-info-terms]')?.addEventListener('click', () => openModal({ id: 'terms', title: `תקנון · ${p.title}`, size: 'md',
      body: '<p class="text-sm text-ink-2">כאן יוצג תקנון ההטבה של בית העסק, כפי שהוא מופיע באתר המועדון.</p><p class="mt-2 text-xs text-ink-3">תוכן להמחשה בלבד.</p>' }));
    document.querySelectorAll('[data-info-demo]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); toast('קישור להמחשה · בגרסת הייצור יוביל לאתר בית העסק', { sim: true, icon: 'info' }); }));
  } };
}

function bindProduct() {
  document.querySelector('[data-jump-desc]')?.addEventListener('click', (ev) => { ev.preventDefault(); document.getElementById('desc').scrollIntoView({ behavior: 'smooth' }); });
  const more = document.querySelector('[data-more-desc]');
  more?.addEventListener('click', () => {
    const box = document.querySelector('[data-desc]');
    const open = more.getAttribute('aria-expanded') !== 'true';
    box.classList.toggle('max-h-80', !open); box.classList.toggle('overflow-hidden', !open);
    box.querySelector('.absolute')?.classList.toggle('hidden', open);
    more.setAttribute('aria-expanded', String(open));
    more.firstChild.textContent = open ? 'הצגת פחות' : 'קריאת התיאור המלא';
    more.querySelector('svg, i')?.classList.toggle('rotate-180', open);
  });
  // Steppers — both panels (inline + side) stay in sync.
  const sync = () => {
    const first = document.querySelector('[data-options]');
    if (!first) return;
    const qty = {};
    first.querySelectorAll('[data-opt]').forEach((o) => (qty[o.dataset.opt] = +o.dataset.qty));
    const outs = [...first.querySelectorAll('[data-opt]')];
    const total = outs.reduce((a, o) => a + +o.dataset.qty * +o.dataset.price, 0);
    const count = outs.reduce((a, o) => a + +o.dataset.qty, 0);
    document.querySelectorAll('[data-options] [data-opt]').forEach((o) => { o.dataset.qty = qty[o.dataset.opt]; o.textContent = qty[o.dataset.opt]; });
    // per-option limit (product.variantMax): club + reduced of the same option together
    const inGroup = (g) => outs.filter((x) => x.dataset.group === g).reduce((a, x) => a + +x.dataset.qty, 0);
    document.querySelectorAll('[data-step]').forEach((b) => {
      const o = first.querySelector(`[data-opt="${b.dataset.for}"]`);
      const full = o.dataset.gmax && inGroup(o.dataset.group) >= +o.dataset.gmax;
      b.disabled = b.dataset.step === '-1' ? +o.dataset.qty <= 0 : (+o.dataset.qty >= +o.dataset.max || !!full);
    });
    document.querySelectorAll('[data-limit-hit]').forEach((h) => {
      const g = h.dataset.limitHit; const max = +(outs.find((x) => x.dataset.group === g)?.dataset.gmax || 0);
      h.hidden = !(max && inGroup(g) >= max);
    });
    document.querySelectorAll('[data-total], [data-total-mini]').forEach((t) => (t.innerHTML = money(total)));
    document.querySelectorAll('[data-count], [data-count-mini]').forEach((t) => (t.textContent = count ? `(${count} פריטים)` : ''));
    document.querySelectorAll('[data-buy]').forEach((b) => (b.disabled = !count));
    document.querySelectorAll('[data-hint]').forEach((h) => h.classList.toggle('hidden', !!count));
    miniState.count = count; updateMini();
  };
  const miniState = { count: 0, panelVisible: true };
  const mini = document.querySelector('[data-mini-bar]');
  const updateMini = () => {
    if (!mini) return;
    const show = miniState.count > 0 && !miniState.panelVisible;
    mini.classList.toggle('translate-y-full', !show);
    mini.setAttribute('aria-hidden', String(!show));
    mini.querySelector('button').tabIndex = show ? 0 : -1;
  };
  const inlineBtn = document.querySelector('[data-panel] [data-action="add-cart"]');
  if (inlineBtn && mini) {
    new IntersectionObserver(([en]) => { miniState.panelVisible = en.isIntersecting; updateMini(); }).observe(inlineBtn);
  }
  document.querySelectorAll('[data-options]').forEach((panel) => panel.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-step]');
    if (!b || b.disabled) return;
    const o = document.querySelector(`[data-options] [data-opt="${b.dataset.for}"]`);
    o.dataset.qty = Math.max(0, Math.min(+o.dataset.max, +o.dataset.qty + +b.dataset.step));
    sync();
  }));
  // Shows: switching performance shows its tickets and clears quantities picked for another date.
  document.querySelectorAll('[data-perf-pick]').forEach((r) => r.addEventListener('change', () => {
    document.querySelectorAll('[data-perf-panel]').forEach((panel) => {
      const on = panel.dataset.perfPanel === r.value;
      panel.hidden = !on;
      if (!on) panel.querySelectorAll('[data-opt]').forEach((o) => (o.dataset.qty = 0));
    });
    sync();
  }));
  document.querySelectorAll('[data-ext-link]').forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); toast('קישור להמחשה בלבד — בגרסת הייצור ייפתח אתר בית העסק'); }));
  window.__productSync = sync;
  sync();
}

/* ======================= SEARCH ======================= */
export function searchPage({ query }) {
  const q = (query.q || '').trim();
  const r = search(q);
  const body = !q
    ? emptyState({ icon: 'search', title: 'מה לחפש לך?', text: 'הקלידו שם הטבה, מקום או סוג חוויה.' })
    : r.products.length ? grid(r.products)
      : emptyState({ icon: 'search-x', title: `לא נמצאו תוצאות עבור "${e(q)}"`, text: 'נסו מילה אחרת או עיינו בקטגוריות.', action: '<a href="#/" class="btn btn-secondary">לדף הבית</a>' });
  const html = `
    ${backTitle(q ? `תוצאות חיפוש: "${e(q)}"` : 'חיפוש', q ? `${r.products.length} תוצאות` : '')}
    <form class="relative mb-6 max-w-xl md:hidden" role="search" data-page-search>
      <label for="pq" class="sr-only">חיפוש</label>
      <input id="pq" type="search" class="input rounded-full pe-11" value="${e(q)}" placeholder="חפש מוצר…" />
      <button class="absolute inset-y-0 end-1 grid w-10 place-items-center" aria-label="חיפוש">${ic('search', 'size-5')}</button>
    </form>
    ${body}`;
  return {
    html,
    after: () => {
      document.querySelector('[data-page-search]')?.addEventListener('submit', (ev) => {
        ev.preventDefault();
        location.hash = `#/search?q=${encodeURIComponent(document.getElementById('pq').value.trim())}`;
      });
      typePlaceholder(document.getElementById('pq')); // same typing placeholder as the header search (mobile search page)
    },
  };
}

export const notFound = () => emptyState({ icon: 'circle-help', title: 'העמוד לא נמצא', text: 'ייתכן שהקישור שגוי או שהעמוד הוסר.', action: '<a href="#/" class="btn btn-primary">חזרה לדף הבית</a>' });
export { backTitle };
