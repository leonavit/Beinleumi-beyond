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
export const mallCarouselOn = () => get().config.mallMobile !== 'grid'; // peek carousel is the default

function mallGroups() {
  const c = category('mall');
  const car = mallCarouselOn(); // Theme Options → קניון המוצרים במובייל → קרוסלה: Embla on mobile only, the same bento grid from sm up
  const cols = collectionsOf('mall');
  const mallBg = get().config.mallBg;
  const mallV2 = mallBg !== 'default';
  const mallDir = { v3: 'mall/v3', orig: 'mall/orig' }[mallBg] || 'mall'; // V2 (default): light pastel with gold accents · orig: the first V2 images · V3: brand-colour banners
  const tile = (g, i) => {
    const list = cols.filter((x) => x.group === g.id);
    const big = i === 0;
    const img = list[0]?.img;
    // Theme Options → הגדרות עיצוב → רקעים בקניון → V2 / V3: atmosphere images per group.
    const src = mallV2 ? `${mallDir}/${g.id}.webp` : img ? `${img}-800.webp` : '';
    const href = `#/category/mall?group=${g.id}`;
    // 3D flip card: the front is the image tile, the back lists the group's sub-categories (src/lib/mallFlip.js).
    const pos = car
      ? (big ? 'aspect-[4/5] sm:aspect-square md:aspect-auto md:h-full' : 'aspect-[4/5] sm:aspect-square')
      : (big ? 'aspect-square sm:col-span-2 sm:row-span-2 md:aspect-auto' : 'aspect-[4/3] sm:aspect-square');
    const card = `<div class="mall-flip relative ${pos}" data-flip-card data-flipped="false">
      <div class="mall-flip__inner absolute inset-0" data-flip-inner>
        <a href="${href}" class="mall-flip__face focus-ring group absolute inset-0 isolate block overflow-hidden rounded-2xl bg-primary shadow-card" data-flip-front>
          ${src ? `<span class="img-frame absolute inset-0 !bg-primary" data-img-frame>
            <img src="${src}" alt="" loading="lazy" decoding="async" class="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105" data-img />
          </span>` : ''}
          <span class="absolute inset-0 ${mallV2 ? 'bg-gradient-to-t from-primary/85 via-primary/25 via-40% to-transparent' : 'bg-gradient-to-t from-primary/90 via-primary/45 to-primary/5'}" aria-hidden="true"></span>
          <span class="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 text-white ${big ? 'sm:p-6 md:p-8' : ''}">
            <span class="font-bold leading-tight transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent ${big ? 'text-2xl md:text-4xl' : 'text-base sm:text-lg'}">${e(g.name)}</span>
            <span class="flex items-center gap-1 text-sm text-white/80 transition-colors duration-300 group-hover:text-accent group-focus-visible:text-accent">${list.length} תתי-קטגוריות ${ic('arrow-left', 'size-4 transition-transform group-hover:-translate-x-1')}</span>
          </span>
        </a>
        <div class="mall-flip__face mall-flip__back absolute inset-0 flex flex-col overflow-hidden rounded-2xl bg-primary text-white shadow-card" data-flip-back inert>
          <div class="flex min-h-9 items-center gap-2 pt-4 !pr-14 pl-4 ${big ? 'sm:pl-6 sm:pt-6 md:pl-8 md:pt-[1.4rem]' : ''}">
            <span class="font-bold leading-tight ${big ? 'text-xl md:text-3xl' : 'text-base sm:text-lg'}">${e(g.name)}</span>
          </div>
          <ul class="mall-flip__list mt-2 min-h-0 flex-1 overflow-y-auto px-4 ${big ? 'sm:px-6 md:grid md:grid-cols-2 md:content-start md:gap-x-6 md:px-8' : ''}">
            ${list.map((x) => `<li><a href="#/collection/${x.id}" class="focus-ring flex items-center justify-between gap-2 rounded-md border-b border-white/15 py-2 text-sm text-white/90 transition-colors duration-300 hover:text-accent focus-visible:text-accent ${big ? 'md:text-base' : ''}"><span class="min-w-0 truncate">${e(x.title)}</span>${ic('chevron-left', 'size-4 shrink-0 opacity-60')}</a></li>`).join('')}
          </ul>
          <a href="${href}" class="focus-ring m-3 mt-2 inline-flex items-center justify-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-white/90 ${big ? 'sm:m-6 md:m-8 md:self-start' : ''}">לכל ${e(g.name)} ${ic('arrow-left', 'size-4')}</a>
        </div>
      </div>
      <button type="button" class="mall-flip__btn focus-ring absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-primary shadow-card backdrop-blur transition-colors hover:bg-white" data-flip aria-pressed="false" aria-label="הצגת תתי-הקטגוריות"><span class="grid size-6 place-items-center" data-lottie="flip-arrow" data-lottie-host="[data-flip-card]" data-lottie-loop aria-hidden="true">${ic('rotate-3d', 'size-[18px]')}</span></button>
    </div>`;
    return car ? `<div class="embla__slide mall-slide ${big ? 'sm:col-span-2 sm:row-span-2' : ''}">${card}</div>` : card;
  };
  if (car) {
    return `<div class="embla mall-carousel"><div class="embla__container">${c.groups.map(tile).join('')}</div></div>
      <div class="embla-dots sm:!hidden" data-embla-dots aria-label="מיקום בקרוסלה"></div>`;
  }
  return `<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-[var(--gap-grid)] md:grid-cols-4">${c.groups.map(tile).join('')}</div>`;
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
    // iPhone 18 Pro Max (existing mall item) takes the place of the FreshCup dishwasher pick.
    const iphone = productsOf('mall').find((p) => p.id === 'mp-272284');
    const picks = productsOf('picks').map((p) => (p.id === 'picks-271923' && iphone ? iphone : p));
    return [...picks, ...spread.filter((p) => p !== iphone)];
  };
  const isDonut = (p) => p.title.includes('סופגני');
  // מתחם האוכל: doughnuts go last (kept in, the rest is trimmed to fit 16).
  const foodItems = () => {
    const all = productsOf('food').filter((p) => !seen.has(p.id) && !seen.has(key(p)));
    const donuts = all.filter(isDonut);
    // צ'וקה (Asian family meal) takes the place of the second Freshop item (frozen yogurt), so there are fewer Freshop cards in a row.
    const chooka = all.find((p) => p.id === 'food-270653');
    const fy = all.findIndex((p) => p.id === 'food-259125');
    if (chooka && fy > -1) { all.splice(all.indexOf(chooka), 1); all.splice(all.findIndex((p) => p.id === 'food-259125'), 1, chooka); }
    // ארוחת בוקר זוגית בקפה גרג moves up into the place of Freshop- קרפ צרפתי (the crepe leaves the carousel).
    const greg = all.find((p) => p.id === 'food-265466');
    if (greg && all.some((p) => p.id === 'food-259126')) { all.splice(all.indexOf(greg), 1); all.splice(all.findIndex((p) => p.id === 'food-259126'), 1, greg); }
    let list = [...all.filter((p) => !isDonut(p)).slice(0, Math.max(0, MAX - donuts.length)), ...donuts].slice(-MAX);
    // מארז סופגניות גולדה takes the first place, instead of פאפא ג'ונס לחנוכה (which leaves the carousel).
    const golda = all.find((p) => p.id === 'food-272547');
    const papa = list.findIndex((p) => p.id === 'food-272569');
    if (golda && papa > -1) {
      list = list.filter((p) => p !== golda); list.splice(list.findIndex((p) => p.id === 'food-272569'), 1, golda);
    }
    return mark(list);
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
        <div class="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-6" data-auto-hover data-auto-countdown>
          ${categories.map((c) => iconTile({ href: link(c.slug), icon: c.icon, label: c.name, animated: get().config.catIcons === 'lottie', video: TILE_VIDEOS[c.slug] || '' })).join('')}
        </div>
      </section>`,
    m.hanukkah && `<div class="${showLeft ? 'xl:hidden' : ''}">${productSection({ key: 'hanukkah', title: 'מבצעי חנוכה', href: `#/search?q=${encodeURIComponent('חנוכה')}`, items: fresh(hanukkahItems()), pages: 3 })}</div>`,
    m.picks && productSection({ key: 'picks', title: 'המומלצים שלנו', href: link('picks'), items: fresh(picksItems()), pages: 3 }),
    m.food && productSection({ key: 'food', title: 'מתחם האוכל', href: link('food'), items: foodItems() , pages: 3 }),
    m.mall && `
      <section class="section-gap" aria-labelledby="sec-mall" data-module="mall" ${mallCarouselOn() ? 'data-embla data-embla-mobile data-peek' : ''}>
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
