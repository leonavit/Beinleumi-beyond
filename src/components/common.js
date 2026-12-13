// Small shared building blocks: section headings, grids/carousels, breadcrumbs,
// accordions, empty/loading/error states, form fields.
import { e, ic } from '../lib/utils.js';
import { get } from '../lib/state.js';
import { productCard } from './cards.js';

export const sectionHeading = ({ title, desc = '', href = '', hrefLabel = 'לכל ההטבות', controls = false, id = '', cls = '', count = null }) => `
  <div class="section-heading mb-5 flex items-center justify-between gap-3 ${cls}">
    <div class="section-heading__title min-w-0">
      <h2 class="h2" ${id ? `id="${id}"` : ''}>${e(title)}${count != null ? ` <span class="section-heading__count">(<span data-embla-count>${count}</span>)</span>` : ''}</h2>
      ${desc ? `<p class="mt-1 text-ink-2">${e(desc)}</p>` : ''}
    </div>
    <div class="section-heading__actions flex shrink-0 items-center gap-2">
      ${href ? `<a href="${href}" class="btn-link whitespace-nowrap text-sm">${e(hrefLabel)}${ic('arrow-left', 'size-4')}</a>` : ''}
      ${controls ? `<span class="ms-1 flex gap-1">
        <button type="button" class="icon-btn !size-9 border border-line bg-surface disabled:opacity-35 sm:!size-11" data-embla-prev aria-label="הקודם">${ic('chevron-right')}</button>
        <button type="button" class="icon-btn !size-9 border border-line bg-surface disabled:opacity-35 sm:!size-11" data-embla-next aria-label="הבא">${ic('chevron-left')}</button>
      </span>` : ''}
    </div>
  </div>`;

export const productGrid = (items, cols = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5') =>
  `<div class="grid ${cols} grid-gap">${items.map((p) => productCard(p)).join('')}</div>`;

export const productCarousel = (items) => `
  <div class="embla embla--lift -m-1 p-1">
    <div class="embla__container -ms-[var(--gap-grid)]">
      ${items.map((p) => `<div class="embla__slide ps-[var(--gap-grid)] ${items.every((x) => x.kind === 'collection')
        ? 'w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5 2xl:w-1/6'
        : 'w-1/2 md:w-1/3 lg:w-1/4 2xl:w-1/5'}">${productCard(p)}</div>`).join('')}
    </div>
  </div>`;

/** Product section: honours the reviewer's grid/carousel setting and UI-state preview. */
export function productSection({ key, title, desc, href, items, layout, pages = 0 }) {
  const mode = layout || get().config.sectionLayout;
  const id = `sec-${key}`;
  const state = get().config.uiState;
  let body;
  if (state === 'loading') body = skeletonGrid(4);
  else if (state === 'error') body = errorState();
  else if (state === 'empty' || !items.length) body = emptyState({ icon: 'inbox', title: 'אין כרגע הטבות להצגה', text: 'הטבות חדשות יתווספו בקרוב.' });
  else body = mode === 'carousel' ? productCarousel(items) : productGrid(items.slice(0, 10));
  const carousel = mode === 'carousel' && state === 'normal' && items.length;
  return `
  <section class="section-gap" aria-labelledby="${id}" ${carousel ? 'data-embla' : ''} ${carousel && get().config.mobCarousel !== 'default' ? 'data-peek' : ''} ${carousel && pages ? `data-pages="${pages}"` : ''} data-module="${key}">
    ${sectionHeading({ title, desc, href, controls: carousel, id, cls: 'section-heading--carousel', count: carousel && get().config.carouselCount === 'on' ? items.length : null })}
    ${body}
    ${carousel ? '<div class="embla-dots" data-embla-dots data-embla-progress-ok aria-label="מיקום בקרוסלה"></div>' : ''}
  </section>`;
}

export const breadcrumbs = (trail) => `
  <nav aria-label="פירורי לחם" class="mb-4 text-meta text-ink-3">
    <ol class="flex flex-wrap items-center gap-1">
      <li><a href="#/" class="focus-ring flex items-center gap-1 rounded-sm hover:text-ink hover:underline">${ic('house', 'size-3.5')}דף הבית</a></li>
      ${trail.map(([label, href], i) => `
        <li class="flex items-center gap-1">${ic('chevron-left', 'size-3.5')}
          ${href && i < trail.length - 1 ? `<a href="${href}" class="focus-ring rounded-sm hover:text-ink hover:underline">${e(label)}</a>` : `<span class="text-ink-2" aria-current="page">${e(label)}</span>`}
        </li>`).join('')}
    </ol>
  </nav>`;

export const accordion = (items, { single = false, cls = '' } = {}) => `
  <div class="divide-y divide-line rounded-lg border border-line bg-surface ${cls}" ${single ? 'data-acc-group="single"' : ''}>
    ${items.map(({ title, body, open = false, icon = '' }, i) => {
      const id = `acc-${Math.random().toString(36).slice(2, 7)}-${i}`;
      return `<div>
        <h3><button type="button" class="focus-ring flex w-full items-center gap-3 px-4 py-4 text-start font-semibold hover:bg-surface-2 md:px-5" data-acc aria-expanded="${open}" aria-controls="${id}">
          ${icon ? ic(icon, 'size-5 text-ink-2') : ''}<span class="flex-1">${title}</span>${ic('chevron-down', 'acc-chevron size-5 text-ink-3')}
        </button></h3>
        <div class="acc-panel" id="${id}" role="region"><div><div class="px-4 pb-5 text-ink-2 md:px-5">${body}</div></div></div>
      </div>`;
    }).join('')}
  </div>`;

export const emptyState = ({ icon = 'inbox', title, text = '', action = '' }) => `
  <div class="flex flex-col items-center rounded-lg border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
    <span class="grid size-14 place-items-center rounded-full bg-sunken text-ink-2">${ic(icon, 'size-7')}</span>
    <p class="h3 mt-4">${title}</p>
    ${text ? `<p class="mt-1 max-w-md text-ink-2">${text}</p>` : ''}
    ${action ? `<div class="mt-5 flex flex-wrap justify-center gap-2">${action}</div>` : ''}
  </div>`;

export const errorState = () => emptyState({
  icon: 'wifi-off', title: 'לא הצלחנו לטעון את התוכן',
  text: 'אירעה תקלה זמנית. ניתן לנסות שוב בעוד רגע.',
  action: '<button class="btn btn-primary" data-action="retry">נסו שוב</button>',
});

export const skeletonGrid = (n = 4) => `
  <div class="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 grid-gap" aria-busy="true" aria-label="טוען">
    ${Array.from({ length: n }, () => `<div class="card overflow-hidden"><div class="skeleton aspect-[4/3] rounded-none"></div><div class="space-y-2 p-4"><div class="skeleton h-3 w-1/3"></div><div class="skeleton h-4 w-3/4"></div><div class="skeleton h-3 w-full"></div><div class="skeleton mt-4 h-9 w-full"></div></div></div>`).join('')}
  </div>`;

export const field = ({ name, label, type = 'text', value = '', required = false, hint = '', options = null, rows = 4, autocomplete = '', disabled = false, placeholder = '' }) => {
  const id = `f-${name}`;
  const common = `id="${id}" name="${name}" class="input" ${required ? 'required aria-required="true"' : ''} ${disabled ? 'disabled' : ''} aria-describedby="${id}-err ${hint ? id + '-hint' : ''}"`;
  let control;
  if (options) control = `<select ${common}><option value="">בחרו…</option>${options.map((o) => `<option ${o === value ? 'selected' : ''}>${e(o)}</option>`).join('')}</select>`;
  else if (type === 'textarea') control = `<textarea ${common} rows="${rows}" placeholder="${e(placeholder)}">${e(value)}</textarea>`;
  else control = `<input ${common} type="${type}" value="${e(value)}" ${autocomplete ? `autocomplete="${autocomplete}"` : ''} placeholder="${e(placeholder)}" />`;
  return `<div data-field="${name}">
    <label class="label" for="${id}">${label}${required ? ' <span class="text-ink-3" aria-hidden="true">*</span>' : ''}</label>
    ${control}
    ${hint ? `<p class="field-hint" id="${id}-hint">${hint}</p>` : ''}
    <p class="field-error hidden" id="${id}-err"></p>
  </div>`;
};

/** Validates [required] fields + email/phone; shows inline errors. Returns true when valid. */
export function validateForm(form) {
  let ok = true;
  let first = null;
  form.querySelectorAll('[data-field]').forEach((wrap) => {
    const input = wrap.querySelector('input, select, textarea');
    const err = wrap.querySelector('.field-error');
    if (!input || input.disabled) return;
    let msg = '';
    const v = input.value.trim();
    if (input.required && !v) msg = 'שדה חובה';
    else if (v && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'כתובת הדוא״ל אינה תקינה';
    else if (v && input.type === 'tel' && !/^0\d{1,2}-?\d{7}$/.test(v)) msg = 'מספר הטלפון אינו תקין (לדוגמה 050-1234567)';
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.classList.toggle('hidden', !msg);
    err.textContent = msg ? `⚠ ${msg}` : '';
    if (msg) { ok = false; first ||= input; }
  });
  first?.focus();
  return ok;
}

export const simNote = (text = 'פעולה מדומה — אין חיבור למערכות אמת') => `<span class="sim-tag">${ic('flask-conical', 'size-3')}${text}</span>`;

export const pageHeader = ({ title, desc = '', eyebrow = '', actions = '' }) => `
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      ${eyebrow ? `<p class="eyebrow mb-1">${eyebrow}</p>` : ''}
      <h1 class="h1">${title}</h1>
      ${desc ? `<p class="mt-2 max-w-2xl text-ink-2">${desc}</p>` : ''}
    </div>
    ${actions}
  </div>`;
