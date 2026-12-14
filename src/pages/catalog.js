// Category, collection, product and search pages.
import { category, inCategory, productsOf, collectionsOf, inSub, byId, search, options, fromPrice, perfDate, collectionItems, cleanLabel } from '../lib/data.js';
import { get } from '../lib/state.js';
import { toast } from '../lib/ui.js';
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

const GRID = 'grid grid-cols-2 gap-3 sm:gap-[var(--gap-grid)] md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5';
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
  if (c.groups) return groupedCategory(c, query);
  // Old ?sub= links in a category whose sub-categories are pages: open that sub-category page.
  const col = query.sub && collectionsOf(c.slug).find((x) => x.title === query.sub);
  if (col) return collectionPage({ params: { id: col.id } });
  return standardCategory(c, query);
}

/** Standard category: sub-category tiles (if any) + product grid with sub-category chips. */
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
    ${cols.length ? `
      <section class="mb-10" aria-labelledby="cols-h">
        <h2 id="cols-h" class="h3 mb-3">בחרו תת-קטגוריה</h2>
        <div class="${TILE_GRID}">${cols.map(collectionCard).join('')}</div>
      </section>` : ''}
    ${all.length ? `
      <section aria-labelledby="prod-h">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="prod-h" class="h3">${active ? e(active) : cols.length ? `הטבות נוספות ב${e(c.name)}` : 'כל ההטבות'} <span class="text-sm font-normal text-ink-3">(${items.length})</span></h2>
          ${sortSelect(sort, all.some((x) => x.perfs))}
        </div>
        ${c.subs.length > 1 && !cols.length ? `<nav class="mb-6" aria-label="סינון לפי תת-קטגוריה"><ul class="hscroll -mx-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
          ${['', ...c.subs].map((s) => `<li class="shrink-0"><a href="${url(s)}" ${s === active ? 'aria-current="page"' : ''} class="chip aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-ink-inverse">${s ? e(s) : 'הכול'}<span class="text-xs opacity-60">${s ? inSub(c.slug, s).length : all.length}</span></a></li>`).join('')}
        </ul></nav>` : ''}
        ${grid(items)}
      </section>` : ''}`;
  return { html, after: () => bindSort((so) => url(active, so)) };
}

/**
 * קניון המוצרים — 43 sub-categories consolidated into 5 groups.
 * "הכול" shows every group as a short row with a link to the full group;
 * a group tab shows its tiles, split into sections where defined (e.g. מוצרי חשמל: למטבח / לבית).
 */
function groupedCategory(c, query) {
  const cols = collectionsOf(c.slug);
  const active = c.groups.find((g) => g.id === query.group);
  const inGroup = (g) => cols.filter((x) => x.group === g.id);
  // Theme Options → קניון המוצרים: big group buttons with icons (default) or the same chips as the other categories
  const chips = get().config.mallTabs === 'chips';
  const tabs = chips ? `
    <nav class="mb-6" aria-label="קבוצות מוצרים"><ul class="hscroll -mx-[var(--gutter)] px-[var(--gutter)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0">
      ${[{ id: '', name: 'הכול' }, ...c.groups].map((g) => `<li class="shrink-0"><a href="#/category/${c.slug}${g.id ? `?group=${g.id}` : ''}" ${(active?.id || '') === g.id ? 'aria-current="page"' : ''} class="chip aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-ink-inverse">${e(g.name)}<span class="text-xs opacity-60">${g.id ? inGroup(g).length : cols.length}</span></a></li>`).join('')}
    </ul></nav>` : `
    <nav class="sticky top-[var(--header-offset,var(--header-h))] z-30 -mx-[var(--gutter)] mb-8 border-b border-line bg-canvas/95 px-[var(--gutter)] py-3 backdrop-blur lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0" aria-label="קבוצות מוצרים">
      <ul class="hscroll lg:flex-wrap lg:overflow-visible">
        ${[{ id: '', name: 'הכול', icon: 'layout-grid' }, ...c.groups].map((g) => {
          const on = (active?.id || '') === g.id;
          return `<li class="shrink-0"><a href="#/category/${c.slug}${g.id ? `?group=${g.id}` : ''}" ${on ? 'aria-current="page"' : ''} class="focus-ring flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-[15px] font-medium shadow-card hover:border-primary aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-ink-inverse">
            <span class="${on ? '' : 'icon-grad'}">${ic(g.icon, 'size-5')}</span>${e(g.name)}<span class="text-xs opacity-60">${g.id ? inGroup(g).length : cols.length}</span></a></li>`;
        }).join('')}
      </ul>
    </nav>`;
  let body;
  if (!active) {
    body = c.groups.map((g) => {
      const list = inGroup(g);
      return `<section class="mb-10" data-embla aria-labelledby="g-${g.id}">
        ${sectionHeading({ title: g.name, href: `#/category/${c.slug}?group=${g.id}`, hrefLabel: `לכל ה-${list.length}`, controls: true, id: `g-${g.id}` })}
        ${productCarousel(list)}
      </section>`;
    }).join('');
  } else {
    const list = inGroup(active);
    const sections = active.sections.filter(Boolean);
    body = sections.length
      ? sections.map((sname) => `<section class="mb-10"><h2 class="h3 mb-3">${e(active.name)} ${e(sname)}</h2><div class="${TILE_GRID}">${list.filter((x) => x.groupSection === sname).map(collectionCard).join('')}</div></section>`).join('')
      : `<div class="${TILE_GRID}">${list.map(collectionCard).join('')}</div>`;
  }
  const html = `
    ${backTitle(e(active ? active.name : c.name), active ? `${e(c.name)} · ${inGroup(active).length} תתי-קטגוריות` : `${cols.length} תתי-קטגוריות ב-${c.groups.length} קבוצות`, c.icon)}
    ${tabs}
    ${body}`;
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
  return { html, after: () => bindSort(url) };
}

/* ======================= PRODUCT ======================= */
const stepper = (o) => `
  <div class="flex items-center gap-1 rounded-full border border-line-strong bg-surface p-0.5" role="group" aria-label="כמות — ${e(o.name)}">
    <button type="button" class="focus-ring grid size-8 place-items-center rounded-full hover:bg-sunken disabled:opacity-30 disabled:hover:bg-transparent" data-step="1" data-for="${o.id}" aria-label="הוספה">${ic('plus', 'size-4')}</button>
    <output class="w-6 text-center font-semibold tabular-nums" data-opt="${o.id}" data-price="${o.price}" data-max="${o.max}" data-qty="0" aria-live="polite">0</output>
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
        ${variant ? `<p class="mb-2 font-semibold leading-snug">${e(cleanLabel(variant))}</p>` : ''}
        <ul class="space-y-2">
          ${rows.map((o) => `<li class="flex items-center gap-3">
            <p class="min-w-0 flex-1 text-sm ${variant ? 'text-ink-2' : 'font-semibold text-ink'}">${e(o.tierLabel || (variant ? 'מחיר' : 'מחיר להזמנה'))}
              <span class="ms-1 text-base font-bold text-ink">${money(o.price)}</span></p>
            ${stepper(o)}
          </li>`).join('')}
        </ul>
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
          <figure><div class="overflow-hidden rounded-xl ring-1 ring-line">${pimg(p, 'aspect-square', '(min-width: 768px) 320px, 100vw')}</div>${p.imgStock ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">תמונה להמחשה${p.imgCredit ? ` · ${e(p.imgCredit)}` : ''}</figcaption>` : ''}${p.imgWeb ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">מקור התמונה: ${e(new URL(p.imgSource).hostname.replace(/^www\./, ''))}</figcaption>` : ''}${p.webItem ? `<figcaption class="mt-1.5 text-[11px] text-ink-3">פריט להמחשה מאתר ${e(new URL(p.source).hostname.replace(/^www\./, ''))} · עדיין לא הטבה במועדון, המחיר משוער</figcaption>` : ''}</figure>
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
  return { html, bottom: band && relatedHtml ? `<div class="related-band"><div class="container-x py-8 md:py-10">${relatedHtml}</div></div>` : '', after: () => { bindProduct(p); fillDesc(p); } };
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
    document.querySelectorAll('[data-step]').forEach((b) => {
      const o = first.querySelector(`[data-opt="${b.dataset.for}"]`);
      b.disabled = b.dataset.step === '-1' ? +o.dataset.qty <= 0 : +o.dataset.qty >= +o.dataset.max;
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
