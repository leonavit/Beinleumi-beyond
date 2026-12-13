// Homepage — sections built from the real catalogue.
import { categories, campaigns, category, products, productsOf, collectionsOf, collectionItems, inCategory, matching } from '../lib/data.js';
import { get } from '../lib/state.js';
import { e, ic } from '../lib/utils.js';
import { productSection, sectionHeading } from '../components/common.js';
import { iconTile, TILE_VIDEOS } from '../components/cards.js';
import { heroCarousel, leftSlot } from '../components/layout.js';

/**
 * Mall groups as a bento of full-bleed image blocks (breaks the white-card rhythm of the page):
 * one large tile + four small ones, a navy wash over the image and light text on top.
 */
function mallGroups() {
  const c = category('mall');
  const cols = collectionsOf('mall');
  const mallV2 = get().config.mallBg !== 'default';
  const tile = (g, i) => {
    const list = cols.filter((x) => x.group === g.id);
    const big = i === 0;
    const img = list[0]?.img;
    // Theme Options → הגדרות עיצוב → רקעים בקניון → V2: client atmosphere images per group.
    const src = mallV2 ? `mall/${g.id}.webp` : img ? `${img}-800.webp` : '';
    return `<a href="#/category/mall?group=${g.id}" class="focus-ring group relative isolate block overflow-hidden rounded-2xl bg-primary shadow-card ${big ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'}">
      ${src ? `<span class="img-frame absolute inset-0 !bg-primary" data-img-frame>
        <img src="${src}" alt="" loading="lazy" decoding="async" class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" data-img />
      </span>` : ''}
      <span class="absolute inset-0 ${mallV2 ? 'bg-gradient-to-t from-primary/85 via-primary/25 via-40% to-transparent' : 'bg-gradient-to-t from-primary/90 via-primary/45 to-primary/5'}" aria-hidden="true"></span>
      <span class="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 text-white ${big ? 'sm:p-6 md:p-8' : ''}">
        <span class="grid ${big ? 'size-11' : 'size-9'} place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">${ic(g.icon, big ? 'size-6' : 'size-5')}</span>
        <span class="mt-1 font-bold leading-tight ${big ? 'text-2xl md:text-4xl' : 'text-base sm:text-lg'}">${e(g.name)}</span>
        <span class="flex items-center gap-1 text-sm text-white/80">${list.length} תתי-קטגוריות ${ic('arrow-left', 'size-4 transition-transform group-hover:-translate-x-1')}</span>
        ${big ? `<span class="mt-2 hidden flex-wrap gap-1.5 sm:flex">${list.slice(0, 5).map((x) => `<span class="rounded-full bg-white/15 px-2.5 py-0.5 text-xs ring-1 ring-white/25 backdrop-blur-sm">${e(x.title)}</span>`).join('')}</span>` : ''}
      </span>
    </a>`;
  };
  return `<div class="grid grid-cols-2 gap-3 sm:gap-[var(--gap-grid)] md:grid-cols-4">${c.groups.map(tile).join('')}</div>`;
}

// Background videos on hover for category tiles (client-supplied, re-encoded for web).

export function homePage() {
  const { modules: m, slots } = get().config;
  const showLeft = slots === 'both' || slots === 'left';
  const hanukkah = matching('חנוכה').filter((p) => p.kind === 'product'); // carousels show item cards only — collections (category tiles) stay in the category pages
  const link = (slug) => `#/category/${slug}`;

  // Each product appears in one home carousel only: the first one in page order. Products listed twice in the
  // catalog under different ids but with the same title count as one.
  // A carousel never drops below 5 items: if de-duplication would leave fewer, repeats fill it back up.
  // Every carousel shows exactly 3 pages (ui.js trims to 3 × items-per-view), so at most 15 items (5 per view)
  // are ever visible: only those count as "used", and the rest stay free for later carousels.
  const seen = new Set();
  const MIN = 5, MAX = 15;
  const key = (p) => p.title.trim();
  const fresh = (list) => {
    const out = [];
    for (const p of list) { if (out.length >= MAX) break; if (!seen.has(p.id) && !seen.has(key(p)) && !out.includes(p)) out.push(p); }
    for (const p of list) { if (out.length >= MIN) break; if (!out.includes(p)) out.push(p); }
    return mark(out);
  };
  const mark = (list) => { list.forEach((p) => { seen.add(p.id); seen.add(key(p)); }); return list; };
  // מבצעי חנוכה: everything with "חנוכ" in the title (deals, hanukkiya tours, a hanukkiya craft kit), then kids'
  // shows for the holiday — enough for 3 pages. The plain doughnut packs stay in מתחם האוכל.
  const hanukkahItems = () => {
    const holiday = products.filter((p) => p.kind === 'product' && p.title.includes('חנוכ'));
    const kids = productsOf('shows').filter((p) => p.subs.some((x) => x === 'הצגות ילדים' || x === 'מופעים לילדים ונוער'));
    return [...holiday, ...kids];
  };
  // המומלצים שלנו: the 5 picks, then a spread of priced mall items — one from each mall group in turn.
  const picksItems = () => {
    const groups = {};
    productsOf('mall').filter((p) => p.price).forEach((p) => { (groups[p.group] ||= []).push(p); });
    const lists = Object.values(groups); const spread = [];
    for (let i = 0; spread.length < 40 && lists.some((l) => l[i]); i += 1) lists.forEach((l) => { if (l[i]) spread.push(l[i]); });
    return [...productsOf('picks'), ...spread];
  };
  const isDonut = (p) => p.title.includes('סופגני');
  // מתחם האוכל: doughnuts go last (kept in, the rest is trimmed to fit 16).
  const foodItems = () => {
    const all = productsOf('food').filter((p) => !seen.has(p.id) && !seen.has(key(p)));
    const donuts = all.filter(isDonut);
    return mark([...all.filter((p) => !isDonut(p)).slice(0, Math.max(0, MAX - donuts.length)), ...donuts].slice(-MAX));
  };
  // הצגות ומופעים: Itay Levi and Shlomo Artzi lead (Itay Levi · Shlomo Artzi · Itay Levi, so the two Itay Levi cards are not side by side).
  const showsItems = () => {
    const list = productsOf('shows').filter((p) => !seen.has(p.id) && !seen.has(key(p)));
    const itay = list.filter((p) => p.title.includes('איתי לוי'));
    const artzi = list.filter((p) => p.title.includes('שלמה ארצי'));
    const lead = [itay[0], ...artzi, ...itay.slice(1)].filter(Boolean);
    return mark([...lead, ...list.filter((p) => !lead.includes(p))].slice(0, MAX));
  };
  // ספורט בילוי ופנאי: its own 5 products are topped up with the items its sub-category tiles link to
  // (kids' shows, culinary tours, lectures, cooking courses, card discounts), so it also fills 3 pages.
  const leisureItems = () => fresh([...productsOf('leisure'), ...collectionsOf('leisure').flatMap((c) => collectionItems(c))]);

  const fullSlider = get().config.slider === 'full'; // Theme Options → הגדרות סליידר → V2
  const main = [
    m.hero && !fullSlider && heroCarousel(campaigns),
    m.categories && `
      <section class="section-gap" aria-labelledby="sec-cats" data-module="categories">
        ${sectionHeading({ title: 'קטגוריות BEYOND', id: 'sec-cats', cls: 'section-heading--carousel' })}
        <div class="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-6" data-auto-hover>
          ${categories.map((c) => iconTile({ href: link(c.slug), icon: c.icon, label: c.name, animated: get().config.catIcons === 'lottie', video: TILE_VIDEOS[c.slug] || '' })).join('')}
        </div>
      </section>`,
    m.hanukkah && `<div class="${showLeft ? 'xl:hidden' : ''}">${productSection({ key: 'hanukkah', title: 'מבצעי חנוכה', href: `#/search?q=${encodeURIComponent('חנוכה')}`, items: fresh(hanukkahItems()), pages: 3 })}</div>`,
    m.picks && productSection({ key: 'picks', title: 'המומלצים שלנו', href: link('picks'), items: fresh(picksItems()), pages: 3 }),
    m.food && productSection({ key: 'food', title: 'מתחם האוכל', href: link('food'), items: foodItems() , pages: 3 }),
    m.mall && `
      <section class="section-gap" aria-labelledby="sec-mall" data-module="mall">
        ${sectionHeading({ title: 'קניון המוצרים', href: link('mall'), hrefLabel: 'לכל הקניון', id: 'sec-mall' })}
        ${mallGroups()}
      </section>`,
    m.shows && productSection({ key: 'shows', title: 'הצגות ומופעים', href: link('shows'), items: showsItems() , pages: 3 }),
    m.leisure && productSection({ key: 'leisure', title: 'ספורט בילוי ופנאי', href: link('leisure'), items: leisureItems(), pages: 3 }),
    m.finance && productSection({ key: 'finance', title: 'רכב ביטוח ופיננסיים', href: link('finance'), items: fresh(productsOf('finance')) , pages: 3 }),
  ].filter(Boolean).join('');

  const html = `<div class="flex gap-8"><div class="min-w-0 flex-1">${main}</div>${showLeft ? leftSlot(hanukkah) : ''}</div>`;
  return fullSlider && m.hero ? { html, top: `<div class="hero-full">${heroCarousel(campaigns, { full: true })}</div>` } : html;
}
