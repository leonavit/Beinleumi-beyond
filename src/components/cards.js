// Cards — minimal, following the reference templates. Images come from the real catalogue.
import { favButton } from '../lib/account.js';
import { e, ic, money } from '../lib/utils.js';
import { fromPrice, perfDate } from '../lib/data.js';
import { get } from '../lib/state.js';
import { brandIcon } from './brandIcons.js';
import { LOTTIE_ICONS, LOTTIE_ONLY } from '../lib/lottieIcons.js';

export const placeholder = (label, { icon = 'image', cls = 'aspect-[4/3]', iconCls = 'size-8' } = {}) => `
  <div class="ph ${cls}" role="img" aria-label="${e(label)} (תמונה להמחשה)">
    ${ic(icon, `${iconCls} opacity-60`)}
    <span class="ph-label">${e(label)}</span>
  </div>`;

/**
 * Catalogue image in a fixed square frame — never cropped (object-contain on white).
 * Shows a shimmering skeleton until the image has loaded (see initImageLoading in lib/ui.js).
 * Responsive: 400w / 800w WebP, the browser picks by the `sizes` hint.
 */
export const pimg = (p, cls = 'aspect-square', sizes = '(min-width: 1536px) 18vw, (min-width: 1024px) 22vw, (min-width: 768px) 30vw, 50vw') => (p?.img
  ? `<span class="img-frame block ${cls}" data-img-frame>
      <img src="${p.img}-800.webp" sizes="${sizes}" alt="" loading="lazy" decoding="async" width="400" height="400" class="size-full object-contain" data-img />
    </span>`
  : p?.perfs ? eventVisual(p, cls)
  : p?.category === 'mall' && p.kind === 'product' ? productVisual(p, cls)
  : placeholder(p?.title || '', { cls }).replace(/<span class="ph-label">.*?<\/span>/, ''));

/** Mall products have no image in the client's sheet: category line-icon + model name, on a soft tile. */
const modelOf = (t) => (t.match(/[A-Z][A-Z0-9]*(?:[-\s][A-Z0-9]+)*-?[0-9][A-Z0-9-]*/) || [''])[0].trim().replace(/[-\s]+$/, '');
export const productVisual = (p, cls = 'aspect-square') => {
  const model = modelOf(p.title);
  return `<span class="product-visual ${cls} @container flex flex-col items-center justify-center gap-2 text-center" role="img" aria-label="${e(p.title)} (תמונה תתווסף)">
    <span class="icon-grad grid size-[38%] place-items-center rounded-full bg-white shadow-card">${ic(p.icon || 'package', 'size-1/2')}</span>
    ${model ? `<span class="max-w-[85%] truncate rounded-full bg-white/80 px-2.5 py-0.5 text-[clamp(.65rem,6cqw,.8rem)] font-semibold text-ink-2" dir="ltr">${e(model)}</span>` : ''}
  </span>`;
};

/**
 * Shows have no images in the client's export, so their visual is the next performance:
 * weekday, big date, month, city, and how many more dates there are.
 */
export const eventVisual = (p, cls = 'aspect-square') => {
  const pf = p.perfs?.[0];
  const dt = perfDate(pf?.date);
  const more = (p.perfs?.length || 0) - 1;
  return `<span class="event-visual ${cls} @container relative flex flex-col items-center justify-center overflow-hidden text-center text-primary" role="img" aria-label="${dt ? `${e(dt.day)} ${dt.d} ב${e(dt.month)}${pf.city ? `, ${e(pf.city)}` : ''}` : e(p.title)}">
    ${dt ? `
      <span class="text-[clamp(.7rem,7cqw,.95rem)] font-medium opacity-80">יום ${e(dt.day)}</span>
      <span class="brand-text text-[clamp(2.4rem,30cqw,4.5rem)] font-black leading-none">${dt.d}</span>
      <span class="text-[clamp(.8rem,9cqw,1.15rem)] font-bold">${e(dt.month)}${pf.time ? ` · ${e(pf.time)}` : ''}</span>
      ${pf.city ? `<span class="mt-1.5 max-w-[90%] truncate text-[clamp(.7rem,7cqw,.9rem)] opacity-80">${ic('map-pin', 'inline size-3.5 align-[-2px]')} ${e(pf.city)}</span>` : ''}
      ${more > 0 ? `<span class="absolute top-2 start-2 rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-semibold shadow-sm">+${more} מופעים</span>` : ''}`
    : `${ic('ticket', 'size-10 opacity-70')}`}
  </span>`;
};

const priceLabel = (p) => {
  const v = fromPrice(p);
  if (v == null) return '';
  return `<span class="font-bold">${p.priceFrom ? `<span class="text-sm font-normal text-ink-3">החל מ-</span>` : ''}${money(v)}</span>`;
};

/** Sub-category tile (an image tile from the catalogue that opens a collection). */
/* Sub-category tile (leads to a category / collection page, not to an item).
   default — image + title on white (as before).
   v2      — Theme Options → הגדרות עיצוב → כרטיס תת־קטגוריה: the whole tile is the image with a navy
             see-through shade and a white title, like the home mall tiles — reads as "a place", not a product. */
const collectionCardV2 = (p) => `
  <a href="#/collection/${p.id}" class="card card-hover focus-ring group relative isolate flex aspect-square flex-col justify-end overflow-hidden !border-transparent bg-primary text-white">
    ${p.img ? `<span class="absolute inset-0 -z-10"><span class="img-frame block size-full !bg-primary" data-img-frame>
      <img src="${p.img}-800.webp" alt="" loading="lazy" decoding="async" class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" data-img />
    </span></span>` : ''}
    <span class="absolute inset-0 -z-10 bg-gradient-to-t from-primary/90 via-primary/40 to-primary/0" aria-hidden="true"></span>
    <span class="flex items-end justify-between gap-2 p-4">
      <span class="line-clamp-2 text-lg font-bold leading-snug [text-shadow:0_1px_8px_rgb(0_0_0/.35)]">${e(p.title)}</span>
      <span class="grid size-8 shrink-0 place-items-center rounded-full bg-white/20 backdrop-blur-sm transition-colors group-hover:bg-white group-hover:text-primary">${ic('chevron-left', 'size-4')}</span>
    </span>
  </a>`;

export const collectionCard = (p) => (get().config.colCard !== 'default' ? collectionCardV2(p) : `
  <a href="#/collection/${p.id}" class="card card-hover focus-ring group flex h-full flex-col overflow-hidden">
    ${pimg(p)}
    <span class="flex flex-1 items-center justify-between gap-2 px-4 py-3">
      <span class="line-clamp-2 min-h-[2.75em] font-semibold leading-snug">${e(p.title)}</span>
      ${ic('chevron-left', 'size-4 shrink-0 text-ink-3 group-hover:text-primary')}
    </span>
  </a>`);

/* ---------- Item card: one component, two variants ----------
   Shared by both: image, title, price scale, market value, the no-price wording and spacing.
   compact — carousels (home, related): browsing; whole card is one link, quiet "לפרטים".
   full    — category / collection grids: deciding; two lines of text and a clear call to action. */
const noPriceText = (p) => (p.ext === 'buy' ? 'מימוש באתר בית העסק' : 'הטבה ללא רכישה');
const marketBadge = (p) => `<span class="ms-1 rounded-full bg-success/10 px-1.5 py-px text-xs font-semibold text-success" dir="ltr">-${Math.round((1 - p.price / p.market) * 100)}%</span>`;
const hasMarket = (p) => p.market && p.price && p.market > p.price;

export const itemCard = (p, variant = 'full') => {
  if (p.kind === 'collection') return collectionCard(p);
  const price = priceLabel(p);
  // the 2-line reserve keeps narrow cards aligned; wide cards (≥ 17rem, e.g. 4 a row beside the category sidebar) drop it,
  // and the price row stays at the bottom (mt-auto), so short titles / descriptions don't leave holes
  const title = `<h3 class="line-clamp-2 min-h-[2.75em] font-semibold leading-snug @[17rem]:min-h-0"><a href="#/product/${p.id}" class="focus-ring rounded-sm after:absolute after:inset-0 after:content-['']">${e(p.title)}</a></h3>`;
  // "מימוש באתר בית העסק" is emphasised (bold, brand colour, no icon — the card opens the product page, not the business site); 12px keeps it on one line.
  const priceEl = price ? `<span class="whitespace-nowrap text-lg">${price}</span>`
    : p.ext === 'buy' ? `<span class="whitespace-nowrap text-xs font-semibold text-primary">${noPriceText(p)}</span>`
    : `<span class="text-sm text-ink-3">${noPriceText(p)}</span>`;
  if (variant === 'compact') {
    return `
  <article class="card card-hover group relative flex h-full flex-col overflow-hidden">
    ${pimg(p)}${favButton(p)}
    <div class="flex flex-1 flex-col p-4">
      ${title}
      ${hasMarket(p) ? `<p class="mt-1 text-sm text-ink-3"><span class="line-through">${money(p.market)}</span>${marketBadge(p)}</p>` : ''}
      <div class="mt-auto flex items-center justify-between gap-2 pt-3">
        ${priceEl}
        ${!price && p.ext === 'buy' ? '' : `<span class="hidden items-center gap-0.5 text-sm text-ink-3 group-hover:text-primary sm:flex" aria-hidden="true">לפרטים${ic('chevron-left', 'size-4')}</span>`}
      </div>
    </div>
  </article>`;
  }
  return `
  <article class="@container card card-hover group relative flex h-full flex-col overflow-hidden">
    ${pimg(p)}${favButton(p)}
    <div class="flex flex-1 flex-col p-4">
      ${title}
      <p class="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-ink-3 @[17rem]:min-h-0">${hasMarket(p) ? `<span class="whitespace-nowrap"><span class="hidden @[15rem]:inline">שווי שוק </span><span class="line-through">${money(p.market)}</span>${marketBadge(p)}</span>` : e(p.short || '')}</p>
      <div class="mt-auto flex flex-col items-stretch gap-2 pt-3 @[15rem]:flex-row @[15rem]:items-center @[15rem]:justify-between @[15rem]:gap-3">
        ${priceEl}
        ${/* client request: one CTA on every item card — "לפרטים" in the brand (gradient-border) button */ ''}<span class="btn btn-brand btn-sm w-full justify-center px-5 @[15rem]:w-auto" aria-hidden="true">לפרטים${ic('chevron-left', 'size-4')}</span>
      </div>
    </div>
  </article>`;
};

/** Carousel card — compact by default; Theme Options → הגדרות עיצוב → סגנון כרטיס בקרוסלות can switch it to full. */
export const productCard = (p) => itemCard(p, get().config.homeCard === 'compact' ? 'compact' : 'full');
/** Category / collection grid card — always full. */
export const listingCard = (p) => itemCard(p, 'full');

/** Icon tile — categories and shortcuts. */
/* Hover background videos for the "קטגוריות BEYOND" tiles (home grid + mega menu). */
export const TILE_VIDEOS = {
  food: 'video/food.mp4', mall: 'video/mall.mp4', shows: 'video/shows.mp4', leisure: 'video/leisure.mp4', finance: 'video/finance.mp4',
  // TEMP placeholder until the client sends a dedicated video — reuses an existing one.
  picks: 'video/mall.mp4',
};
export const iconTile = ({ href, icon, label, animated = false, video = '' }) => `
  <a href="${href}" class="card card-hover focus-ring group flex h-full flex-col items-center justify-start gap-2 px-2 pb-3 pt-4 text-center sm:gap-3 sm:pt-5 ${video ? 'tile-video' : ''}" ${video ? 'data-tile-video' : ''}>
    ${video ? `<video class="tile-video__media" src="${video}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video><span class="tile-video__shade" aria-hidden="true"></span>` : ''}
    ${(animated || LOTTIE_ONLY.includes(icon)) && LOTTIE_ICONS.includes(icon)
    ? `<span class="lottie-icon grid size-[70px] shrink-0 place-items-center sm:size-20" data-lottie="${icon}" ${animated ? '' : 'data-lottie-still'}>${LOTTIE_ONLY.includes(icon) ? '' : `<span class="icon-grad grid place-items-center">${brandIcon(icon, 'size-[70px]')}</span>`}</span>`
    : `<span class="icon-grad grid size-[70px] shrink-0 place-items-center transition-transform duration-200 group-hover:-translate-y-0.5 sm:size-20">${icon.startsWith('cat-') ? brandIcon(icon, 'size-[70px]') : ic(icon, 'size-[50px] [stroke-width:1.1]')}</span>`}
    <span class="line-clamp-2 min-h-[2.5em] text-sm font-semibold leading-tight">${e(label)}</span>
  </a>`;

/* Background video on hover (home "קטגוריות BEYOND" → מתחם האוכל). Loads on first hover/focus only,
   plays muted while hovered, fades out and rewinds on leave. Skipped for prefers-reduced-motion. */
export function initTileVideos(root = document) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // touch devices still get it through the automatic hover
  root.querySelectorAll('[data-tile-video]').forEach((tile) => {
    const v = tile.querySelector('video');
    if (!v) return;
    const on = () => { v.play().then(() => tile.classList.add('is-playing')).catch(() => {}); };
    const off = () => { tile.classList.remove('is-playing'); v.pause(); setTimeout(() => { if (!tile.classList.contains('is-playing')) v.currentTime = 0; }, 350); };
    tile.addEventListener('mouseenter', on); tile.addEventListener('focus', on);
    tile.addEventListener('mouseleave', off); tile.addEventListener('blur', off);
  });
}
