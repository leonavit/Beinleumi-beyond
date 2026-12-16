// Footer, hero carousel and the left promo slot — kept as simple as the reference templates.
import { categories } from '../lib/data.js';
import { e, ic } from '../lib/utils.js';
import { placeholder, pimg } from './cards.js';
import { logo, subLinks } from './header.js';
import { LEGAL } from '../pages/legal.js';

/* Footer sub-links per category: named subs (food, shows), mall groups, or the category's collections. Max 5. */

import { footerWordmark } from '../lib/footerWordmark.js';

export function footer() {
  const col = (c) => `
    <div>
      <h2 class="text-lg font-semibold text-accent"><a href="#/category/${c.slug}" class="focus-ring rounded-sm hover:underline">${e(c.name)}</a></h2>
      <span class="mt-3 block h-0.5 w-8 bg-white/50"></span>
      <ul class="mt-4 space-y-3 text-sm text-white/80">${subLinks(c).slice(0, 5).map(([h, l]) => `<li><a href="${h}" class="focus-ring flex items-start gap-1.5 rounded-sm hover:text-white">${ic('chevron-left', 'mt-0.5 size-4 shrink-0')}<span>${e(l)}</span></a></li>`).join('')}</ul>
    </div>`;
  return `
  <footer class="site-footer mt-16 bg-primary text-ink-inverse">
    ${footerWordmark()}
    <div class="brand-line"></div>
    <div class="footer-small-logo container-x pt-10">${logo('', { invert: true })}</div>
    <nav class="container-x grid grid-cols-2 gap-x-6 gap-y-10 pb-12 pt-8 sm:grid-cols-3 lg:grid-cols-6" aria-label="קטגוריות BEYOND">
      ${categories.map(col).join('')}
    </nav>
    <div class="border-t border-white/15">
      <div class="container-x flex flex-col items-center gap-3 py-5 text-center text-meta text-white md:flex-row md:justify-between md:text-start">
        <p class="order-2 md:order-none">© 2026 Beyond</p>
        <nav class="order-1 flex flex-wrap justify-center gap-x-5 gap-y-2 md:order-none md:justify-start" aria-label="מידע משפטי">
          ${LEGAL.map((d) => `<a href="#/legal/${d.slug}" class="focus-ring rounded-sm underline-offset-4 hover:underline">${d.title}</a>`).join('')}
        </nav>
      </div>
    </div>
  </footer>`;
}

/** Hero: one image per slide, a title, one line and one button — nothing else. */
/**
 * Hero: desktop (≥768px) — text over the image with prev/next arrows.
 * Mobile — image on top, title / text / CTA below it, no arrows (swipe + dots).
 */
export const heroCarousel = (campaigns, { full = false } = {}) => `
  <section class="relative max-md:overflow-hidden max-md:rounded-2xl max-md:bg-surface max-md:pb-3 max-md:shadow-card max-md:ring-1 max-md:ring-line" data-embla data-loop="true" aria-roledescription="carousel" aria-label="באנרים" data-module="hero">
    <div class="embla overflow-hidden md:rounded-2xl ${full ? '' : 'md:shadow-card md:ring-1 md:ring-line'}">
      <div class="embla__container">
        ${campaigns.map((c, i) => {
          const dark = c.tone === 'dark'; // navy wash + light text on desktop (e.g. the mall banner); mobile text sits below the image as usual
          const text = (cls, onImg = false) => `
            ${c.eyebrow ? `<p class="mb-1.5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold md:mb-3 md:text-sm ${onImg && dark ? 'bg-white/10 text-accent ring-1 ring-white/20' : 'bg-accent/15 text-primary'}">${ic('sparkles', 'size-3.5')}${e(c.eyebrow)}</p>` : ''}
            <h2 class="text-[1.4rem] font-bold leading-tight ${onImg && dark ? 'text-white' : 'text-primary'} md:text-[2.6rem]">${e(c.title)}</h2>
            <p class="mt-1.5 ${onImg && dark ? 'text-white/80' : 'text-ink-2'} md:mt-2">${e(c.text)}</p>
            <div><a href="${c.href}" class="btn btn-primary hero-cta ${cls} rounded-full px-6">${e(c.cta)}${ic('chevron-left', 'size-4')}</a></div>`;
          return `
          <div class="embla__slide w-full" role="group" aria-roledescription="slide" aria-label="${i + 1} מתוך ${campaigns.length}">
            <div class="relative aspect-[16/9] overflow-hidden bg-sunken md:aspect-[21/7] md:rounded-2xl">
              ${c.img ? `${c.imgWide ? '<picture>' : ''}${c.imgWide ? `<source media="(min-width: 768px)" srcset="${c.imgWide}-1600.webp 1600w, ${c.imgWide}-2400.webp 2400w" sizes="${full ? '100vw' : '75vw'}">` : ''}<img src="${c.img}-1600.webp" srcset="${c.img}-800.webp 800w, ${c.img}-1600.webp 1600w" sizes="${full ? '100vw' : '(min-width: 1024px) 75vw, 100vw'}" alt="${e(c.imgAlt || '')}" class="absolute inset-0 size-full object-cover" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" />${c.imgWide ? '</picture>' : ''}` : ''}
              <div class="absolute inset-0 hidden bg-gradient-to-l ${dark ? 'from-primary via-primary/75 via-30% to-transparent to-60%' : 'from-white via-white/85 via-35% to-transparent to-65%'} md:block" aria-hidden="true"></div>
              <div class="relative z-[1] hidden h-full flex-col justify-center md:flex ${full ? 'container-x' : 'max-w-xl px-14'}"><div class="${full ? 'max-w-xl ps-14' : ''}">${text('mt-4', true)}</div></div>
            </div>
            <div class="px-4 pt-4 md:hidden">${text('mt-3 w-full')}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
    <button type="button" class="icon-btn !rounded-full absolute top-1/2 start-3 hidden -translate-y-1/2 bg-surface/90 shadow-card md:inline-flex" data-embla-prev aria-label="הקודם">${ic('chevron-right')}</button>
    <button type="button" class="icon-btn !rounded-full absolute top-1/2 end-3 hidden -translate-y-1/2 bg-surface/90 shadow-card md:inline-flex" data-embla-next aria-label="הבא">${ic('chevron-left')}</button>
    <div class="mt-3 flex justify-center gap-1.5" data-embla-dots></div>
    <p class="sr-only" aria-live="polite" data-embla-live></p>
  </section>`;

/** Left slot: a promotional column (title + one tall banner + small tiles). */
export const leftSlot = (deals) => `
  <aside class="hidden w-[280px] shrink-0 xl:block" aria-label="שטח פרסומי" data-slot="left">
    <div class="sticky top-[calc(var(--header-h)+1.5rem)] space-y-4">
      <div>
        <p class="text-2xl font-black leading-tight">פותחים את השבוע בכיף</p>
        <p class="mt-1 text-ink-2">כל העדכונים החמים נמצאים כאן</p>
      </div>
      <a href="#/search?q=%D7%97%D7%A0%D7%95%D7%9B%D7%94" class="focus-ring group relative block aspect-[4/5] overflow-hidden rounded-lg bg-primary shadow-card" aria-label="מבצעי חנוכה — לכל ההטבות">
        <img src="catalog/prod-mp-263178-800.webp" alt="" loading="lazy" class="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105">
        <span class="absolute inset-0 bg-gradient-to-t from-primary via-primary/70 via-45% to-primary/10"></span>
        <span class="brand-line absolute inset-x-0 top-0 !h-1"></span>
        <span class="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-5 text-white">
          <span class="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur-sm">חג אורים שמח</span>
          <span class="text-[1.7rem] font-black leading-[1.1]">מבצעי חנוכה<br><span class="text-accent">ב־BEYOND</span></span>
          <span class="text-sm leading-snug text-white/85">מארזים, מאפים, חוויות ומתנות לכל המשפחה — בהטבות לחברי המועדון</span>
          <span class="btn-primary mt-1 inline-flex items-center gap-1.5 px-4 py-2 text-sm">לכל ההטבות ${ic('chevron-left', 'size-4')}</span>
        </span>
      </a>
      <p class="pt-2 font-bold">מבצעי חנוכה</p>
      <div class="grid grid-cols-2 gap-3">
        ${deals.slice(0, 4).map((p) => `<a href="#/${p.kind === 'collection' ? 'collection' : 'product'}/${p.id}" class="focus-ring group block rounded-md"><span class="block overflow-hidden rounded-md">${pimg(p, 'aspect-square', '140px')}</span><span class="mt-1.5 line-clamp-2 block text-sm group-hover:underline">${e(p.title)}</span></a>`).join('')}
      </div>
    </div>
  </aside>`;
