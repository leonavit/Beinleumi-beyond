// Theme options — a floating gear that opens a side panel, like WordPress "Theme Options" on demo themes.
// Settings are grouped into blocks. To add a setting: add a block to BLOCKS (render + bind) and its default to THEME_DEFAULTS.
import { get, set } from '../lib/state.js';
import { e, ic, qs } from '../lib/utils.js';
import { refreshIcons, toast, openModal, closeModal } from '../lib/ui.js';

export const THEME_DEFAULTS = { slider: 'default', container: '1600', slots: 'none', nav: 'v3', corners: 'rounded', radius: 'md', headings: 'center', homeCard: 'full', catIcons: 'lottie', related: 'inline', navSubs: 'off', border: 'v2', mallBg: 'v2', colCard: 'v2', headingFx: 'fadeUp', btnGrad: 'outline', mobCarousel: 'peek', mallMobile: 'carousel', drawerCats: 'tiles', mobSearch: 'bar', deskSearch: 'none', megaMenu: 'on', logoBg: 'off', pageBg: 'all', footerLogo: 'flush', footerSmallLogo: 'off', footerBg: 'animated', carouselCount: 'on', productPanel: 'wide', catLayout: 'side', favs: 'on', auth: 'on', authStyle: 'bank', notes: 'on' };

/* Container widths offered in the layout block. `css` is the max-width token applied to .container-x. */
export const LAYOUTS = [
  { id: 'full', label: 'רוחב מלא', note: 'fullwidth page · התוכן ממלא את המסך', css: 'var(--container-full)', bar: 100 },
  { id: '1600', label: '1600px', note: 'ברירת מחדל · תוכן ממורכז עד 1600 פיקסל', css: 'var(--container-1600)', bar: 84 },
  { id: '1440', label: '1440px', note: 'תוכן ממורכז עד 1440 פיקסל', css: 'var(--container-1440)', bar: 72 },
];
/* Older saved values from the review toolbar (wide/standard) fall back to the nearest option. */
const LEGACY = { wide: '1600', standard: '1440' };
export const layoutId = () => { const v = get().config.container; return LAYOUTS.some((l) => l.id === v) ? v : LEGACY[v] || '1600'; };
export const containerCss = () => LAYOUTS.find((l) => l.id === layoutId()).css;

/* Page structures offered in the layout block. Stored in config.slots (shared with the review toolbar). */
export const STRUCTURES = [
  { id: 'both', label: 'קלאסי · שלוש עמודות', note: 'סיידבר ימני · תוכן באמצע · בר שמאלי' },
  { id: 'none', label: 'V2 · תוכן בלבד', note: 'ברירת מחדל · בלי ברי צד. הניווט נפתח מכפתור המבורגר ליד הלוגו' },
];
/* V2 (no side bars) shows the hamburger on every screen size — see html[data-layout="v2"] in main.css. */
export const layoutMode = () => (get().config.slots === 'none' ? 'v2' : 'default');

/* Mini wireframes of the page structure. */
const structurePreview = (id) => `
  <span class="theme-preview" aria-hidden="true">
    <span class="theme-preview__screen theme-preview__screen--col">
      <span class="theme-preview__topbar">${id === 'none' ? '<span class="theme-preview__burger"></span>' : ''}<span class="theme-preview__logo"></span></span>
      <span class="theme-preview__cols">
        ${id === 'both' ? '<span class="theme-preview__side"></span>' : ''}
        <span class="theme-preview__main"><span></span><span></span><span></span><span></span></span>
        ${id === 'both' ? '<span class="theme-preview__side"></span>' : ''}
      </span>
    </span>
  </span>`;

/* Block corner styles (design block). V2 sets every --radius-* token to 0; pills (rounded-full) keep their shape. */
export const CORNERS = [
  { id: 'rounded', label: 'ברירת מחדל', note: 'פינות מעוגלות לכרטיסים, באנרים ושדות' },
  { id: 'square', label: 'V2 · ללא פינות מעוגלות', note: 'כרטיסים, באנרים, תמונות ושדות בפינות ישרות' },
];
/* Border-radius scale (design block). 'lg' is the original scale; md/sm shrink every --radius-* token. */
export const RADII = [
  { id: 'lg', label: 'גדול', note: 'כרטיסים 16px · שדות 12px', px: 7 },
  { id: 'md', label: 'בינוני', note: 'ברירת מחדל · כרטיסים 10px · שדות 8px', px: 4 },
  { id: 'sm', label: 'קטן', note: 'כרטיסים 6px · שדות 4px', px: 2 },
];
/* Item card border colour (design block). */
export const BORDERS = [
  { id: 'default', label: 'קו עדין', note: 'קו בהיר בצבע המערכת', color: 'rgb(220 224 234 / .7)' },
  { id: 'v2', label: 'V2 · ‎#c3cedb', note: 'ברירת מחדל · בורדר מודגש לכרטיסי האייטמים', color: '#c3cedb' },
];
/* Faded BEYOND wordmark behind the "קטגוריות BEYOND" block and the mega menu. */
export const LOGO_BGS = [
  { id: 'off', label: 'ללא', note: 'ברירת מחדל · רקע נקי' },
  { id: 'on', label: 'V2 · לוגו ברקע', note: 'המילה BEYOND שקופה ברקע של קטגוריות BEYOND ושל המגה מניו' },
];
export const logoBgMode = () => (get().config.logoBg === 'on' ? 'on' : 'off');
/* Page background gradient (#e5ecf5 → #fff, top to bottom): none, the whole site, or the contact page only. */
export const PAGE_BGS = [
  { id: 'none', label: 'לבן', note: 'רקע לבן בכל האתר' },
  { id: 'all', label: 'V2 · גרדיאנט בכל האתר', note: 'ברירת מחדל · תכלת #e5ecf5 בראש העמוד שהולך ללבן בתחתיתו, בכל העמודים' },
  { id: 'contact', label: 'V3 · גרדיאנט בצור קשר', note: 'אותו גרדיאנט, רק בעמוד צור קשר' },
];
export const productPanelMode = () => (get().config.productPanel === 'default' ? 'default' : 'wide');
export const pageBgMode = () => (['none', 'contact'].includes(get().config.pageBg) ? get().config.pageBg : 'all');
/* BEYOND wordmark peeking above the footer: the top 65% shows, the rest hides behind the footer block. */
export const FOOTER_LOGOS = [
  { id: 'off', label: 'ללא', note: 'הפוטר מתחיל ישר אחרי התוכן' },
  { id: 'flush', label: 'לוגו מלא צמוד לפוטר', note: 'ברירת מחדל · המילה BEYOND גלויה כולה ויושבת בדיוק על הקו העליון של הפוטר, בלי מרווח' },
  { id: 'full', label: 'V2 · לוגו מלא מעל הפוטר', note: 'המילה BEYOND גלויה כולה, עם מרווח מעל הפוטר. האותיות עולות מקו בלתי נראה' },
  { id: 'on', label: 'V3 · לוגו מבצבץ מעל הפוטר', note: 'המילה BEYOND מעל הפוטר, 65% ממנה גלויים והחלק התחתון מסתתר מאחוריו' },
];
export const footerLogoMode = () => (['off', 'on', 'full'].includes(get().config.footerLogo) ? get().config.footerLogo : 'flush');
export const borderMode = () => (get().config.border === 'default' ? 'default' : 'v2');
/* Buy-button gradient (design block). V2 = colours sampled from the BEYOND wordmark, left → right. */
export const BTN_GRADS = [
  { id: 'default', label: 'קלאסי', note: 'קורל ← סגול ← נייבי', grad: 'linear-gradient(to left, #18285f, #6b4a7a 55%, #d9846f)' },
  { id: 'v2', label: 'V2 · גרדיאנט הלוגו', note: 'הצבעים נדגמו מהמילה BEYOND בלוגו, משמאל לימין', grad: 'var(--brand-gradient-logo)' },
  { id: 'outline', label: 'V3 · מסגרת גרדיאנט', note: 'ברירת מחדל · רקע לבן, טקסט כהה ובורדר בגרדיאנט (כתום ← נייבי)', grad: 'var(--brand-gradient-outline)', outline: true },
];
/* Home carousels on mobile: two per row, or one centred item with its neighbours peeking. */
export const MOB_CAROUSELS = [
  { id: 'default', label: 'שני אייטמים', note: 'שני אייטמים בשורה, גלילה בזוגות' },
  { id: 'peek', label: 'V2 · מרכז עם הצצה', note: 'ברירת מחדל · אייטם אחד במרכז, הקודם מבצבץ מימין והבא משמאל' },
];
export const mobCarouselMode = () => (get().config.mobCarousel === 'default' ? 'default' : 'peek');
export const btnGradMode = () => (['default', 'v2'].includes(get().config.btnGrad) ? get().config.btnGrad : 'outline');
/* Carousel heading alignment (design block). */
export const HEADINGS = [
  { id: 'start', label: 'ימין', note: 'כותרת מימין, קישור וחיצים משמאל' },
  { id: 'center', label: 'מרכז', note: 'ברירת מחדל · כותרת במרכז, קישור וחיצים משמאל (במובייל מתחת)' },
];
/* Home category icons (design block): static brand drawings, or Lottie animations that play on hover. */
export const CAT_ICONS = [
  { id: 'static', label: 'סטטיים', note: 'אייקוני קו בגרדיאנט המותג' },
  { id: 'lottie', label: 'מונפשים', note: 'ברירת מחדל · אנימציית Lottie במעבר עכבר או בפוקוס מקלדת' },
];
const catIconPreview = (id) => `
  <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;place-items:center">
    ${ic(id === 'lottie' ? 'sparkles' : 'shapes', 'size-6 text-ink-2')}
  </span></span>`;
/* Product page — related carousels (product block). 'band' moves them into a full-width light strip under the product. */
export const RELATED = [
  { id: 'inline', label: 'ברירת מחדל', note: 'הקרוסלות ממשיכות את עמוד המוצר, על אותו רקע' },
  { id: 'band', label: 'V2 · רצועת רקע בהירה', note: 'הקרוסלות ברצועה ברוחב מלא ברקע בהיר עדין — הפרדה בין המוצר להמלצות' },
];
const relatedPreview = (id) => `
  <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__screen--col" style="padding:0;overflow:hidden">
    <span style="flex:1;display:flex;gap:3px;padding:4px"><span style="flex:0 0 22px;border-radius:2px;background:var(--color-line-strong,#c9cede)"></span><span style="flex:1;display:grid;gap:2px;align-content:start"><i style="height:3px;background:var(--color-line-strong,#c9cede);border-radius:1px"></i><i style="height:3px;width:60%;background:var(--color-line,#dfe2ea);border-radius:1px"></i></span></span>
    <span style="flex:0 0 18px;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;padding:3px 4px;background:${id === 'band' ? '#e4e8f2' : 'transparent'};${id === 'band' ? '' : 'border-top:1px dashed #dfe2ea'}"><span style="background:#fff;border-radius:2px;box-shadow:0 0 0 1px #dfe2ea"></span><span style="background:#fff;border-radius:2px;box-shadow:0 0 0 1px #dfe2ea"></span><span style="background:#fff;border-radius:2px;box-shadow:0 0 0 1px #dfe2ea"></span></span>
  </span></span>`;
/* Carousel card style (design block): same component as the category grid, compact or full variant. */
export const CARDS = [
  { id: 'compact', label: 'קומפקטי', note: 'תמונה, כותרת, מחיר ו"לפרטים"' },
  { id: 'full', label: 'מלא, כמו בעמוד קטגוריה', note: 'ברירת מחדל · שתי שורות תיאור, שווי שוק וכפתור "לפרטים"' },
];
const cardPreview = (id) => `
  <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__cards">
    ${[0, 1].map(() => `<span class="theme-preview__card theme-preview__card--item"><span></span><i></i>${id === 'full' ? '<i></i><b></b>' : '<i class="w-1/2"></i>'}</span>`).join('')}
  </span></span>`;
export const headingMode = () => (get().config.headings === 'start' ? 'start' : 'center');
const headingPreview = (id) => `
  <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__screen--col" style="justify-content:center">
    <span class="theme-preview__heading" style="justify-content:${id === 'center' ? 'center' : 'flex-start'}"><span></span></span>
    <span class="theme-preview__cols" style="flex:0 0 16px"><span class="theme-preview__main" style="grid-template-columns:repeat(3,1fr)"><span></span><span></span><span></span></span></span>
  </span></span>`;
export const radiusMode = () => (RADII.some((r) => r.id === get().config.radius) ? get().config.radius : 'md');
export const cornerMode = () => (get().config.corners === 'square' ? 'square' : 'rounded');
const cornerPreview = (id) => `
  <span class="theme-preview" aria-hidden="true">
    <span class="theme-preview__screen theme-preview__cards">
      <span class="theme-preview__card" style="border-radius:${id === 'square' ? 0 : 5}px"><span style="border-radius:${id === 'square' ? 0 : 3}px"></span></span>
      <span class="theme-preview__card" style="border-radius:${id === 'square' ? 0 : 5}px"><span style="border-radius:${id === 'square' ? 0 : 3}px"></span></span>
    </span>
  </span>`;

/* Home hero slider modes. */
export const SLIDERS = [
  { id: 'default', label: 'קלאסי', note: 'ברירת מחדל · הסליידר בתוך עמודת התוכן, עם פינות ומרווחים' },
  { id: 'full', label: 'Full width slider', note: 'מלא מקצה לקצה, ללא ריווחים, מתחת לכותרת' },
];
const sliderPreview = (id) => `
  <span class="theme-preview" aria-hidden="true">
    <span class="theme-preview__screen theme-preview__screen--col" style="padding:${id === 'full' ? '3px 0' : '3px'}">
      <span class="theme-preview__topbar" style="${id === 'full' ? 'margin-inline:3px' : ''}"><span class="theme-preview__logo"></span></span>
      <span class="theme-preview__hero" style="${id === 'full' ? 'border-radius:0' : 'margin-inline:6px'}"></span>
      <span class="theme-preview__cols" style="${id === 'full' ? 'margin-inline:3px' : ''}"><span class="theme-preview__main"><span></span><span></span></span></span>
    </span>
  </span>`;

/* Navigation modes. */
export const NAVS = [
  { id: 'default', label: 'קלאסי', note: 'כל הקישורים בתפריט הצד' },
  { id: 'v2', label: 'V2 · חלוקה בין אישי לכללי', note: 'אייקון משתמש ליד החיפוש עם תפריט אישי. בתפריט הצד נשארים הקישורים הכלליים' },
  { id: 'v3', label: 'V3 · ניווט עליון', note: 'ברירת מחדל · בלי המבורגר. ליד הלוגו: דף הבית, קטגוריות, צור קשר. התפריט האישי באייקון המשתמש' },
];
const navPreview = (id) => `
  <span class="theme-preview" aria-hidden="true">
    <span class="theme-preview__screen theme-preview__screen--col">
      <span class="theme-preview__topbar"><span class="theme-preview__logo"></span>${id === 'v3' ? '<span class="theme-preview__links"><span></span><span></span><span></span></span>' : ''}<span class="flex-1"></span>${id !== 'default' ? '<span class="theme-preview__user"></span>' : ''}</span>
      <span class="theme-preview__cols">
        <span class="theme-preview__side theme-preview__side--list"><span></span><span></span>${id === 'default' ? '<span></span><span></span><span></span>' : ''}</span>
        <span class="theme-preview__main"><span></span><span></span></span>
      </span>
      ${id !== 'default' ? '<span class="theme-preview__dropdown"><span></span><span></span><span></span></span>' : ''}
    </span>
  </span>`;

/* A mini page wireframe: the coloured bar shows how much of the screen the content takes. */
const preview = (bar) => `
  <span class="theme-preview" aria-hidden="true">
    <span class="theme-preview__screen">
      <span class="theme-preview__page" style="width:${bar}%">
        <span class="theme-preview__head"></span>
        <span class="theme-preview__row"><span></span><span></span><span></span></span>
        <span class="theme-preview__row"><span></span><span></span><span></span></span>
      </span>
    </span>
  </span>`;

const BLOCKS = [
  {
    id: 'slider',
    icon: 'gallery-horizontal',
    title: 'הגדרות סליידר',
    desc: 'הבאנר הראשי בדף הבית.',
    render: () => {
      const cur = get().config.slider === 'full' ? 'full' : 'default';
      return `
      <fieldset class="space-y-2">
        <legend class="sr-only">תצוגת הסליידר</legend>
        ${SLIDERS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-slider" value="${o.id}" class="sr-only" data-theme="slider" ${cur === o.id ? 'checked' : ''}>
            ${sliderPreview(o.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>`;
    },
  },
  {
    id: 'layout',
    icon: 'layout-template',
    title: 'הגדרות רוחב',
    desc: 'רוחב התוכן המרבי באתר — חל על הכותרת, כל העמודים והפוטר.',
    render: () => `
      <fieldset class="space-y-2">
        <legend class="sr-only">רוחב תוכן מרבי</legend>
        ${LAYOUTS.map((l) => `
          <label class="theme-option">
            <input type="radio" name="theme-container" value="${l.id}" class="sr-only" data-theme="container" ${layoutId() === l.id ? 'checked' : ''}>
            ${preview(l.bar)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${l.label}</span>
              <span class="block text-sm text-ink-2">${l.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mt-3 flex gap-2 text-xs text-ink-3">${ic('info', 'size-4')}ההבדל נראה במסכים רחבים מהרוחב שנבחר. במסך צר יותר התוכן תמיד ממלא את המסך.</p>`,
  },
  {
    id: 'structure',
    icon: 'columns-3',
    title: 'הגדרות פריסה',
    desc: 'מבנה העמוד — ברי צד ומיקום הניווט.',
    render: () => {
      const cur = STRUCTURES.some((s) => s.id === get().config.slots) ? get().config.slots : null;
      return `
      <fieldset class="space-y-2">
        <legend class="sr-only">מבנה העמוד</legend>
        ${STRUCTURES.map((s) => `
          <label class="theme-option">
            <input type="radio" name="theme-slots" value="${s.id}" class="sr-only" data-theme="slots" ${cur === s.id ? 'checked' : ''}>
            ${structurePreview(s.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${s.label}</span>
              <span class="block text-sm text-ink-2">${s.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      ${cur ? '' : `<p class="mt-3 flex gap-2 text-xs text-ink-3">${ic('info', 'size-4')}בכלי הסקירה נבחר מבנה חלקי (בר צד אחד).</p>`}
      <p class="mb-2 mt-5 text-sm font-bold">עמוד קטגוריה</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">פריסת עמוד קטגוריה</legend>
        ${[
          { id: 'side', label: 'בר ניווט ימני', note: 'ברירת מחדל · בדסקטופ: רשימת כל הקטגוריות מימין, עם תתי־הקטגוריות של הקטגוריה הפתוחה וסימון העמוד הפעיל. גם בעמודי תת־קטגוריה' },
          { id: 'top', label: 'V2 · סינון למעלה', note: 'צ׳יפים מעל התוכן, ברוחב מלא' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-catlayout" value="${o.id}" class="sr-only" data-theme="catLayout" ${(get().config.catLayout === 'top' ? 'top' : 'side') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;gap:3px;padding:5px 8px;grid-template-columns:${o.id === 'side' ? '1fr 2.6fr' : '1fr'};grid-template-rows:${o.id === 'side' ? '1fr' : '5px 1fr'}">
              ${o.id === 'side' ? '<span style="border-radius:2px;background:#b9c2d6;order:0"></span><span style="border-radius:2px;background:#18285f;order:-1"></span>' : '<span style="border-radius:2px;background:#b9c2d6"></span><span style="border-radius:2px;background:#18285f"></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">עמוד מוצר</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">רוחב בלוק הרכישה בעמוד מוצר</legend>
        ${[
          { id: 'wide', label: 'V2 · בלוק רכישה רחב', note: 'ברירת מחדל · במסכים רחבים הבלוק השמאלי רחב ב־150px (530px) ועמודת התוכן מימין צרה בהתאם' },
          { id: 'default', label: 'בלוק רכישה רגיל', note: '380px משמאל, התוכן מימין' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-ppanel" value="${o.id}" class="sr-only" data-theme="productPanel" ${productPanelMode() === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;gap:3px;padding:5px 8px;grid-template-columns:${o.id === 'wide' ? '1fr 1.1fr' : '1.6fr 1fr'}">
              <span style="border-radius:2px;background:#b9c2d6"></span><span style="border-radius:2px;background:#18285f"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>`;
    },
  },
  {
    id: 'product',
    icon: 'package',
    title: 'הגדרות עמוד מוצר',
    desc: 'הפרדה ויזואלית בין המוצר לקרוסלות ההמלצה שמתחתיו.',
    render: () => `
      <fieldset class="space-y-2">
        <legend class="sr-only">קרוסלות בתחתית עמוד המוצר</legend>
        ${RELATED.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-related" value="${o.id}" class="sr-only" data-theme="related" ${(get().config.related === 'band' ? 'band' : 'inline') === o.id ? 'checked' : ''}>
            ${relatedPreview(o.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>`,
  },
  {
    id: 'navigation',
    icon: 'menu',
    title: 'הגדרות ניווט',
    desc: 'איך מתחלקים הקישורים בין התפריט האישי לתפריט הכללי.',
    render: () => {
      const cur = NAVS.some((n) => n.id === get().config.nav) ? get().config.nav : 'default';
      return `
      <fieldset class="space-y-2">
        <legend class="sr-only">מבנה הניווט</legend>
        ${NAVS.map((n) => `
          <label class="theme-option">
            <input type="radio" name="theme-nav" value="${n.id}" class="sr-only" data-theme="nav" ${cur === n.id ? 'checked' : ''}>
            ${navPreview(n.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${n.label}</span>
              <span class="block text-sm text-ink-2">${n.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <label class="theme-check mt-4">
        <input type="checkbox" class="check" data-theme="navSubs" ${get().config.navSubs === 'on' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">הצג תתי קטגוריות</span>
          <span class="block text-sm text-ink-2">חץ ליד כל קטגוריה בתפריט "קטגוריות" פותח את תתי הקטגוריות שלה (ניווט V3)</span>
        </span>
      </label>
      <label class="theme-check mt-2">
        <input type="checkbox" class="check" data-theme="megaMenu" ${get().config.megaMenu !== 'off' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">מגה מניו <span class="text-sm font-normal text-ink-2">· ברירת מחדל</span></span>
          <span class="block text-sm text-ink-2">"קטגוריות" פותח פאנל ברוחב מלא עם הבלוקים של קטגוריות BEYOND, נכנסים מלמעלה אחד אחרי השני (מחליף את תת־התפריט, ניווט V3)</span>
        </span>
      </label>
      <p class="mb-2 mt-5 text-sm font-bold">תפריט · מובייל</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">קטגוריות בתפריט המובייל</legend>
        ${[
          { id: 'list', label: 'רשימת קטגוריות', note: '"קטגוריות" נפתח לרשימה עם תתי־קטגוריות' },
          { id: 'tiles', label: 'V2 · בלוקים כמו קטגוריות BEYOND', note: 'ברירת מחדל · "קטגוריות" סגור, ולחיצה פותחת את אריחי האייקונים מדף הבית, שני בלוקים בשורה' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-drawercats" value="${o.id}" class="sr-only" data-theme="drawerCats" ${(get().config.drawerCats === 'list' ? 'list' : 'tiles') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;gap:3px;padding:4px 10px;${o.id === 'tiles' ? 'grid-template-columns:1fr 1fr' : 'grid-template-columns:1fr'}">
              ${o.id === 'tiles'
                ? '<span style="border-radius:2px;background:#18285f"></span><span style="border-radius:2px;background:#18285f"></span><span style="border-radius:2px;background:#b9c2d6"></span><span style="border-radius:2px;background:#b9c2d6"></span>'
                : '<span style="border-radius:2px;background:#18285f"></span><span style="border-radius:2px;background:#b9c2d6"></span><span style="border-radius:2px;background:#b9c2d6"></span><span style="border-radius:2px;background:#b9c2d6"></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">חיפוש · דסקטופ</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">חיפוש בדסקטופ</legend>
        ${[
          { id: 'none', label: 'שדה חיפוש רגיל', note: 'ברירת מחדל · Enter פותח את עמוד החיפוש' },
          { id: 'suggest', label: 'V2 · השלמה אוטומטית', note: 'בזמן ההקלדה נפתחת מתחת לשדה רשימת תוצאות עם תמונה ושם פריט, כמו בחיפוש במובייל' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-desksearch" value="${o.id}" class="sr-only" data-theme="deskSearch" ${(get().config.deskSearch === 'suggest' ? 'suggest' : 'none') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;align-content:start;gap:3px;padding:5px 8px">
              <span style="height:6px;border-radius:999px;border:1px solid #18285f;background:#fff;margin-inline-start:30%"></span>
              ${o.id === 'suggest' ? '<span style="margin-inline-start:30%;display:grid;gap:2px;padding:2px;border-radius:2px;background:#fff;box-shadow:0 1px 3px rgb(24 40 95/.3)"><span style="display:flex;gap:2px"><span style="width:6px;height:6px;border-radius:1px;background:#b9c2d6"></span><span style="flex:1;height:2px;margin-top:2px;background:#b9c2d6"></span></span><span style="display:flex;gap:2px"><span style="width:6px;height:6px;border-radius:1px;background:#b9c2d6"></span><span style="flex:1;height:2px;margin-top:2px;background:#b9c2d6"></span></span></span>' : ''}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">חיפוש · מובייל</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">חיפוש במובייל</legend>
        ${[
          { id: 'bar', label: 'בר חיפוש נפתח', note: 'ברירת מחדל · אייקון החיפוש פותח בר מתחת להאדר בהנפשה מלמעלה למטה, עם השלמה אוטומטית של תוצאות: תמונה ושם פריט' },
          { id: 'page', label: 'V2 · עמוד חיפוש', note: 'אייקון החיפוש פותח עמוד חיפוש נפרד' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-mobsearch" value="${o.id}" class="sr-only" data-theme="mobSearch" ${(get().config.mobSearch === 'page' ? 'page' : 'bar') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;align-content:start;gap:3px;padding:4px 8px">
              <span style="height:5px;border-radius:2px;background:#18285f"></span>
              ${o.id === 'bar'
                ? '<span style="height:6px;border-radius:999px;border:1px solid #18285f;background:#fff"></span><span style="display:flex;gap:3px"><span style="width:8px;height:8px;border-radius:2px;background:#b9c2d6"></span><span style="flex:1;height:3px;margin-top:2px;border-radius:2px;background:#b9c2d6"></span></span><span style="display:flex;gap:3px"><span style="width:8px;height:8px;border-radius:2px;background:#b9c2d6"></span><span style="flex:1;height:3px;margin-top:2px;border-radius:2px;background:#b9c2d6"></span></span>'
                : '<span style="height:6px;border-radius:999px;background:#b9c2d6"></span><span style="flex:1;height:14px;border-radius:2px;background:#fff"></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>`;
    },
  },
  {
    id: 'account',
    icon: 'user-round',
    title: 'חשבון משתמש',
    desc: 'מועדפים, התחברות והרשמה עם קוד חד־פעמי (הדמיה), והערות בקליק ימני.',
    render: () => `
      <label class="theme-check">
        <input type="checkbox" class="check" data-theme="favs" ${get().config.favs !== 'off' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">הוספה למועדפים <span class="text-sm font-normal text-ink-2">· ברירת מחדל</span></span>
          <span class="block text-sm text-ink-2">לב על כל כרטיס הטבה, קיצור דרך בבר העליון ועמוד "המועדפים שלי" באזור האישי</span>
        </span>
      </label>
      <label class="theme-check mt-2">
        <input type="checkbox" class="check" data-theme="auth" ${get().config.auth !== 'off' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">התחברות והרשמה עם קוד OTP <span class="text-sm font-normal text-ink-2">· ברירת מחדל</span></span>
          <span class="block text-sm text-ink-2">האתר נפתח במצב מנותק. כפתור "התחברות" בבר העליון פותח טופס לקוח קיים / הרשמה ואחריו הזנת קוד. הדמיה בלבד, בלי SMS. הקוד הוא 123456</span>
        </span>
      </label>
      ${get().config.auth !== 'off' ? `
      <p class="mb-2 mt-4 text-sm font-bold">סגנון התחברות</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">סגנון חלון ההתחברות</legend>
        ${[
          { id: 'bank', label: 'כמו אתר הבנק', note: 'ברירת מחדל · כרטיס כהה עם קוד משתמש וסיסמה, במבנה של ההתחברות באתר הבנק' },
          { id: 'popup', label: 'V2 · פופאפ לקוח קיים / הרשמה', note: 'טלפון נייד וקוד חד־פעמי, עם לשוניות כניסה והרשמה' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-authstyle" value="${o.id}" class="sr-only" data-theme="authStyle" ${(get().config.authStyle === 'popup' ? 'popup' : 'bank') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:grid;align-content:center;gap:4px;padding:6px 10px;${o.id === 'bank' ? 'background:#18285f' : ''}">
              <span style="height:3px;border-radius:2px;background:${o.id === 'bank' ? '#fbbc2c' : '#b9c2d6'}"></span>
              <span style="height:3px;border-radius:2px;background:${o.id === 'bank' ? '#8592ab' : '#b9c2d6'}"></span>
              <span style="height:6px;border-radius:2px;background:${o.id === 'bank' ? 'linear-gradient(90deg,#fde7a6,#fbbc2c)' : '#18285f'}"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>` : ''}
      <label class="theme-check mt-2">
        <input type="checkbox" class="check" data-theme="notes" ${get().config.notes !== 'off' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">הערות בקליק ימני <span class="text-sm font-normal text-ink-2">· ברירת מחדל</span></span>
          <span class="block text-sm text-ink-2">קליק ימני על כל אזור באתר מוסיף הערה במקום הזה. ההערות נשמרות, מסומנות במספר על העמוד ומרוכזות בכפתור "הערות" עם ייצוא ל־CSV</span>
        </span>
      </label>
      ${get().config.auth !== 'off' ? `<p class="mt-3 text-sm text-ink-2">מצב נוכחי: ${get().auth?.loggedIn ? `מחובר/ת כ${e(get().auth.firstName)}` : 'לא מחובר/ת'}</p>` : ''}`,
  },
  {
    id: 'design',
    icon: 'palette',
    title: 'הגדרות עיצוב',
    desc: 'מראה הרכיבים באתר.',
    render: () => `
      <p class="mb-2 text-sm font-bold">הגדרת בלוקים</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">פינות הבלוקים</legend>
        ${CORNERS.map((c) => `
          <label class="theme-option">
            <input type="radio" name="theme-corners" value="${c.id}" class="sr-only" data-theme="corners" ${cornerMode() === c.id ? 'checked' : ''}>
            ${cornerPreview(c.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${c.label}</span>
              <span class="block text-sm text-ink-2">${c.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mt-3 flex gap-2 text-xs text-ink-3">${ic('info', 'size-4')}כפתורים, תגיות ועיגולים נשארים בצורתם.</p>
      <p class="mb-2 mt-5 text-sm font-bold">בורדר רדיוס</p>
      <fieldset class="space-y-2 ${cornerMode() === 'square' ? 'opacity-50' : ''}">
        <legend class="sr-only">גודל עיגול הפינות</legend>
        ${RADII.map((r) => `
          <label class="theme-option">
            <input type="radio" name="theme-radius" value="${r.id}" class="sr-only" data-theme="radius" ${radiusMode() === r.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__cards">
              <span class="theme-preview__card" style="border-radius:${r.px}px"><span style="border-radius:${Math.max(1, r.px - 2)}px"></span></span>
              <span class="theme-preview__card" style="border-radius:${r.px}px"><span style="border-radius:${Math.max(1, r.px - 2)}px"></span></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${r.label}</span>
              <span class="block text-sm text-ink-2">${r.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      ${cornerMode() === 'square' ? `<p class="mt-3 flex gap-2 text-xs text-ink-3">${ic('info', 'size-4')}כשנבחר "ללא פינות מעוגלות" הרדיוס לא חל.</p>` : ''}
      <p class="mb-2 mt-5 text-sm font-bold">צבע בורדר לאייטמים</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">צבע בורדר לאייטמים</legend>
        ${BORDERS.map((b) => `
          <label class="theme-option">
            <input type="radio" name="theme-border" value="${b.id}" class="sr-only" data-theme="border" ${borderMode() === b.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__cards">
              <span class="theme-preview__card" style="border:1.5px solid ${b.color};background:#fff"></span>
              <span class="theme-preview__card" style="border:1.5px solid ${b.color};background:#fff"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${b.label}</span>
              <span class="block text-sm text-ink-2">${b.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">קרוסלות בעמוד הבית · מובייל</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">קרוסלות בעמוד הבית במובייל</legend>
        ${MOB_CAROUSELS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-mobcarousel" value="${o.id}" class="sr-only" data-theme="mobCarousel" ${mobCarouselMode() === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;align-items:center;gap:3px;overflow:hidden;padding:4px ${o.id === 'peek' ? '0' : '4px'}">
              ${o.id === 'peek'
                ? '<span style="flex:0 0 18%;height:70%;border-radius:2px;background:#dde2ec"></span><span style="flex:0 0 58%;height:85%;border-radius:2px;background:#b9c2d6"></span><span style="flex:0 0 18%;height:70%;border-radius:2px;background:#dde2ec"></span>'
                : '<span style="flex:1;height:85%;border-radius:2px;background:#b9c2d6"></span><span style="flex:1;height:85%;border-radius:2px;background:#b9c2d6"></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">קניון המוצרים · מובייל</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">קניון המוצרים במובייל</legend>
        ${[
          { id: 'grid', label: 'בלוק בכל שורה', note: 'הבלוקים אחד מתחת לשני' },
          { id: 'carousel', label: 'V2 · קרוסלה עם הצצה', note: 'ברירת מחדל · בלוק אחד במרכז, הקודם מבצבץ מימין והבא משמאל' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-mallmobile" value="${o.id}" class="sr-only" data-theme="mallMobile" ${(get().config.mallMobile === 'grid' ? 'grid' : 'carousel') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;${o.id === 'carousel' ? 'align-items:center;gap:3px;overflow:hidden;padding:4px 0' : 'flex-direction:column;gap:3px;padding:4px 10px'}">
              ${o.id === 'carousel'
                ? '<span style="flex:0 0 16%;height:68%;border-radius:2px;background:#dde2ec"></span><span style="flex:0 0 60%;height:88%;border-radius:2px;background:#18285f"></span><span style="flex:0 0 16%;height:68%;border-radius:2px;background:#dde2ec"></span>'
                : '<span style="flex:1;border-radius:2px;background:#18285f"></span><span style="flex:1;border-radius:2px;background:#b9c2d6"></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">רקע עמוד</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">רקע עמוד</legend>
        ${PAGE_BGS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-pagebg" value="${o.id}" class="sr-only" data-theme="pageBg" ${pageBgMode() === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="background:${o.id === 'none' ? '#fff' : 'linear-gradient(to bottom,#e5ecf5 0%,#fff 100%)'}"></span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">לוגו מעל הפוטר</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">לוגו מבצבץ מעל הפוטר</legend>
        ${FOOTER_LOGOS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-footerlogo" value="${o.id}" class="sr-only" data-theme="footerLogo" ${footerLogoMode() === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden">
              ${o.id === 'on' ? '<span style="display:block;text-align:center;font-weight:800;letter-spacing:.08em;font-size:15px;line-height:1;margin-bottom:-6px;color:#c98a7a">BEYOND</span>' : ''}
              ${o.id === 'full' ? '<span style="display:block;text-align:center;font-weight:800;letter-spacing:.08em;font-size:13px;line-height:1;margin-bottom:5px;color:#c98a7a">BEYOND</span>' : ''}
              ${o.id === 'flush' ? '<span style="display:block;text-align:center;font-weight:800;letter-spacing:.08em;font-size:13px;line-height:.78;margin-bottom:0;color:#c98a7a">BEYOND</span>' : ''}
              <span style="display:block;height:40%;background:#18285f;position:relative"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <label class="theme-check mt-3">
        <input type="checkbox" class="check" data-theme="footerSmallLogo" ${get().config.footerSmallLogo === 'on' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">לוגו לבן קטן בתוך הפוטר</span>
          <span class="block text-sm text-ink-2">הלוגו של BEYOND מעל רשימת הקטגוריות בפוטר. כבוי כברירת מחדל</span>
        </span>
      </label>
      <p class="mb-2 mt-5 text-sm font-bold">רקע הפוטר</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">רקע הפוטר</legend>
        ${[
          { id: 'animated', label: 'גרדיאנט מונפש', note: 'ברירת מחדל · כחול ביונד, ובתחתית, בעיקר משמאל, כתמי ורוד, אפרסק וזהב (דגומים מהרקע) שנעים לאט ב־GSAP' },
          { id: 'beyond', label: 'V2 · רקע ביונד', note: 'כמו באתר bynd.co.il: כחול #0f286b עם הילה בגווני ורוד וזהב בתחתית' },
          { id: 'plain', label: 'V3 · כחול אחיד', note: 'צבע המותג' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-footerbg" value="${o.id}" class="sr-only" data-theme="footerBg" ${(['beyond', 'plain'].includes(get().config.footerBg) ? get().config.footerBg : 'animated') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden">
              <span style="display:block;height:55%;${o.id === 'beyond' ? 'background:radial-gradient(60% 50% at 10% 100%,#f39a88,transparent 70%),radial-gradient(50% 40% at 45% 100%,#c9a23c,transparent 70%),#0f286b' : o.id === 'animated' ? 'background:radial-gradient(45% 55% at 18% 105%,#ed908c,transparent 70%),radial-gradient(40% 45% at 45% 110%,#c49351,transparent 70%),radial-gradient(30% 50% at 4% 70%,#775477,transparent 70%),#0f286b' : 'background:#18285f'}"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">רקע לוגו · קטגוריות BEYOND</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">רקע לוגו באזור קטגוריות BEYOND</legend>
        ${LOGO_BGS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-logobg" value="${o.id}" class="sr-only" data-theme="logoBg" ${logoBgMode() === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;align-items:center;justify-content:center;font-weight:800;letter-spacing:.08em;font-size:15px;color:${o.id === 'on' ? 'rgb(24 40 95 / .18)' : 'transparent'}">BEYOND</span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">גרדיאנט כפתורי רכישה</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">גרדיאנט כפתורי רכישה</legend>
        ${BTN_GRADS.map((b) => `
          <label class="theme-option">
            <input type="radio" name="theme-btngrad" value="${b.id}" class="sr-only" data-theme="btnGrad" ${btnGradMode() === b.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="align-items:center;justify-content:center">
              <span style="display:block;width:70%;height:12px;border-radius:999px;${b.outline ? `border:2px solid transparent;background:linear-gradient(#fff,#fff) padding-box,${b.grad} border-box` : `background-image:${b.grad}`}"></span>
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${b.label}</span>
              <span class="block text-sm text-ink-2">${b.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">אנימציית כותרות</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">כותרות עמוד וכותרות אזורים — בכניסה למסך</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">אנימציית כותרות</legend>
        ${[
          { id: 'none', label: 'ללא', note: 'הכותרות מופיעות מיד' },
          { id: 'fadeUp', label: 'Fade Up Words', note: 'ברירת מחדל · המילים עולות ומתבהרות אחת אחרי השנייה (GSAP)' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-headingfx" value="${o.id}" class="sr-only" data-theme="headingFx" ${(get().config.headingFx === 'fadeUp' ? 'fadeUp' : 'none') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="display:flex;align-items:center;justify-content:center;gap:3px">
              ${o.id === 'fadeUp'
                ? '<i style="width:14px;height:5px;border-radius:2px;background:#18285f"></i><i style="width:12px;height:5px;border-radius:2px;background:#18285f;opacity:.55;transform:translateY(3px)"></i><i style="width:10px;height:5px;border-radius:2px;background:#18285f;opacity:.2;transform:translateY(6px)"></i>'
                : '<i style="width:14px;height:5px;border-radius:2px;background:#18285f"></i><i style="width:12px;height:5px;border-radius:2px;background:#18285f"></i><i style="width:10px;height:5px;border-radius:2px;background:#18285f"></i>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">כרטיס תת־קטגוריה</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">כרטיסים שמובילים לעמוד קטגוריה — להבדיל מכרטיס פריט</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">כרטיס תת־קטגוריה</legend>
        ${[
          { id: 'default', label: 'כותרת על לבן', note: 'תמונה וכותרת על רקע לבן, כמו כרטיס פריט' },
          { id: 'v2', label: 'V2 · תמונה מלאה', note: 'ברירת מחדל · כל הכרטיס תמונה, כיסוי שקוף וכותרת לבנה' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-colcard" value="${o.id}" class="sr-only" data-theme="colCard" ${(get().config.colCard === 'default' ? 'default' : 'v2') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen theme-preview__cards">
              ${o.id === 'v2'
                ? '<span class="theme-preview__card" style="background:linear-gradient(to top,#18285f,#5a6aa0);position:relative"><i style="position:absolute;inset-inline:3px;bottom:4px;height:3px;border-radius:1px;background:#fff"></i></span><span class="theme-preview__card" style="background:linear-gradient(to top,#18285f,#8a4d77);position:relative"><i style="position:absolute;inset-inline:3px;bottom:4px;height:3px;border-radius:1px;background:#fff"></i></span>'
                : '<span class="theme-preview__card" style="background:#fff;border:1px solid #c3cedb;display:grid;grid-template-rows:1fr 6px"><i style="background:#dfe3ec"></i><i></i></span><span class="theme-preview__card" style="background:#fff;border:1px solid #c3cedb;display:grid;grid-template-rows:1fr 6px"><i style="background:#dfe3ec"></i><i></i></span>'}
            </span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">רקעים בקניון</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">בלוק "קניון המוצרים" בדף הבית</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">רקעים בקניון</legend>
        ${[
          { id: 'default', label: 'תמונות מוצר', note: 'תמונת מוצר מהקבוצה', img: '' },
          { id: 'v2', label: 'V2 · תמונות אווירה', note: 'ברירת מחדל · אווירה בהירה בפסטל עם נגיעות זהב', img: 'mall/electric.webp' },
          { id: 'orig', label: 'V2 מקורי · תמונות אווירה', note: 'סדרת האווירה הראשונה, בהירה ללא זהב', img: 'mall/orig/electric.webp' },
          { id: 'v3', label: 'V3 · באנרים בצבעי המותג', note: 'מוצרים ממלאים את הפריים, נייבי, סגול, קורל וזהב', img: 'mall/v3/electric.webp' },
        ].map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-mallbg" value="${o.id}" class="sr-only" data-theme="mallBg" ${(['default', 'orig', 'v3'].includes(get().config.mallBg) ? get().config.mallBg : 'v2') === o.id ? 'checked' : ''}>
            <span class="theme-preview" aria-hidden="true"><span class="theme-preview__screen" style="padding:0;overflow:hidden;background:${o.img ? `url(${o.img}) center/cover` : '#18285f'}">${o.img ? '' : ic('image', 'size-6 text-white/70 m-auto')}</span></span>
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">אייקוני קטגוריות</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">"קטגוריות BEYOND" בדף הבית, מתחת לסליידר</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">אייקוני קטגוריות</legend>
        ${CAT_ICONS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-caticons" value="${o.id}" class="sr-only" data-theme="catIcons" ${(get().config.catIcons === 'lottie' ? 'lottie' : 'static') === o.id ? 'checked' : ''}>
            ${catIconPreview(o.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">סגנון כרטיס בקרוסלות</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">דף הבית ו"מוצרים נוספים". בעמודי קטגוריה הכרטיס תמיד מלא.</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">סגנון כרטיס בקרוסלות</legend>
        ${CARDS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-homecard" value="${o.id}" class="sr-only" data-theme="homeCard" ${(get().config.homeCard === 'compact' ? 'compact' : 'full') === o.id ? 'checked' : ''}>
            ${cardPreview(o.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <p class="mb-2 mt-5 text-sm font-bold">יישור כותרות קרוסלות</p>
      <p class="-mt-1 mb-2 text-xs text-ink-3">כולל "קטגוריות BEYOND" בדף הבית</p>
      <fieldset class="space-y-2">
        <legend class="sr-only">יישור כותרות קרוסלות</legend>
        ${HEADINGS.map((o) => `
          <label class="theme-option">
            <input type="radio" name="theme-headings" value="${o.id}" class="sr-only" data-theme="headings" ${headingMode() === o.id ? 'checked' : ''}>
            ${headingPreview(o.id)}
            <span class="min-w-0 flex-1">
              <span class="block font-bold">${o.label}</span>
              <span class="block text-sm text-ink-2">${o.note}</span>
            </span>
            <span class="theme-option__check">${ic('check', 'size-4')}</span>
          </label>`).join('')}
      </fieldset>
      <label class="theme-check mt-4">
        <input type="checkbox" class="check" data-theme="carouselCount" ${get().config.carouselCount === 'on' ? 'checked' : ''}>
        <span class="min-w-0 flex-1">
          <span class="block font-bold">כמות פריטים ליד הכותרת <span class="text-sm font-normal text-ink-2">· ברירת מחדל</span></span>
          <span class="block text-sm text-ink-2">מספר הפריטים בקרוסלה בסוגריים משמאל לכותרת, למשל "מתחם האוכל (16)", כמו בעמודי הקטגוריה</span>
        </span>
      </label>`,
  },
];

let lastFocus = null;
let timer;

export function initThemeOptions() {
  const root = qs('#theme-root');
  if (location.hostname.endsWith('github.io')) document.documentElement.dataset.host = 'gh'; // GitHub Pages: no Theme Options gear on mobile (CSS)
  root.innerHTML = `
    <button type="button" class="theme-gear" data-theme-open aria-label="הגדרות תבנית" aria-expanded="false" aria-controls="theme-panel">${ic('settings', 'size-6')}</button>
    <button type="button" class="version-fab" data-version-toggle aria-pressed="false">V1</button>
    <div id="theme-panel" class="theme-panel hidden" aria-hidden="true">
      <div class="theme-panel__backdrop" data-theme-close></div>
      <aside class="theme-panel__sheet" role="dialog" aria-modal="true" aria-labelledby="theme-title">
        <header class="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <p id="theme-title" class="flex items-center gap-2 text-lg font-black">${ic('settings', 'size-5')}הגדרות תבנית</p>
            <p class="mt-0.5 text-sm text-ink-2">Theme Options · שינויים נשמרים בדפדפן הזה</p>
            ${location.hostname.endsWith('github.io') ? '' : `<a href="https://leonavit.github.io/Beinleumi-beyond/" target="_blank" rel="noopener noreferrer" class="focus-ring mt-1 inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-primary underline-offset-2 hover:underline">${ic('external-link', 'size-3.5')}לאתר ב־GitHub Pages<span class="sr-only"> (נפתח בטאב חדש)</span></a>`}
          </div>
          <button type="button" class="icon-btn" data-theme-close aria-label="סגירה">${ic('x')}</button>
        </header>
        <div class="flex-1 space-y-3 overflow-y-auto px-5 py-4" data-theme-body></div>
        <footer class="space-y-3 border-t border-line px-5 py-3">
          <form class="flex gap-2" data-version-form>
            <label class="sr-only" for="version-name">שם הגרסה</label>
            <input id="version-name" class="input min-w-0 flex-1 text-sm" maxlength="40" placeholder="שם לגרסה, למשל: הצעה ללקוח" autocomplete="off" required>
            <button type="submit" class="btn btn-secondary shrink-0 gap-1.5 px-3 text-sm">${ic('save', 'size-4')}שמירת גרסה</button>
          </form>
          <div data-version-list></div>
          <button type="button" class="btn-navy inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm" data-theme-reset>${ic('rotate-ccw', 'size-4')}איפוס להגדרות ברירת המחדל</button>
        </footer>
      </aside>
    </div>`;
  renderBlocks();
  renderVersions();
  syncVersionFab();

  root.addEventListener('submit', (ev) => {
    if (!ev.target.matches('[data-version-form]')) return;
    ev.preventDefault();
    const input = ev.target.querySelector('input');
    const name = input.value.trim();
    if (!name) return;
    const list = loadVersions();
    const snap = snapshot();
    const i = list.findIndex((v) => v.name === name && !v.builtin);
    const entry = { id: i >= 0 ? list[i].id : `v${Date.now()}`, name, saved: new Date().toISOString(), config: snap };
    if (i >= 0) list[i] = entry; else list.unshift(entry);
    saveVersions(list);
    input.value = '';
    renderVersions();
    toast(i >= 0 ? `הגרסה "${name}" עודכנה` : `הגרסה "${name}" נשמרה`);
  });

  root.addEventListener('click', (ev) => {
    const load = ev.target.closest('[data-version-load]');
    const del = ev.target.closest('[data-version-del]');
    if (load) {
      const v = loadVersions().find((x) => x.id === load.dataset.versionLoad);
      if (!v) return;
      set((s) => { Object.assign(s.config, THEME_DEFAULTS, v.config); }, 'config');
      renderBlocks(); renderVersions(v.id); showVersionChanges(v);
      return;
    }
    if (del) {
      const list = loadVersions();
      const v = list.find((x) => x.id === del.dataset.versionDel);
      saveVersions(list.filter((x) => x !== v));
      renderVersions(); if (v) toast(`הגרסה "${v.name}" נמחקה`);
      return;
    }
    if (ev.target.closest('[data-version-toggle]')) { toggleVersion(); return; }
    if (ev.target.closest('[data-theme-open]')) openPanel(true);
    else if (ev.target.closest('[data-theme-close]')) openPanel(false);
    else if (ev.target.closest('[data-theme-reset]')) {
      set((s) => { Object.assign(s.config, THEME_DEFAULTS); }, 'config');
      renderBlocks(); renderVersions(); toast('הגדרות התבנית אופסו');
    }
  });
  root.addEventListener('change', (ev) => {
    const key = ev.target.dataset.theme;
    if (!key) return;
    const val = ev.target.type === 'checkbox' ? (ev.target.checked ? 'on' : 'off') : ev.target.value;
    set((s) => { s.config[key] = val; }, 'config');
    renderVersions();
    if (key === 'corners') { const open = [...document.querySelectorAll('.theme-block[open]')].map((d) => d.dataset.block); renderBlocks(open); }
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && !qs('#theme-panel').classList.contains('hidden')) openPanel(false);
  });
  refreshIcons(root);
}

/* Floating 1 / 2 button (under the notes button): switches between the defaults (1) and the saved version (2) —
 * "beyond -002" if it exists (the browser's own copy first), otherwise the first saved version. */
const toggleTarget = () => { const list = loadVersions(); return list.find((v) => v.name.trim() === 'beyond -002' && !v.builtin) || list.find((v) => v.name.trim() === 'beyond -002') || list[0]; };
export function syncVersionFab() {
  const b = qs('[data-version-toggle]'); if (!b) return;
  const v = toggleTarget();
  b.hidden = !v;
  if (!v) return;
  const two = matchesCurrent(v);
  b.textContent = two ? 'V2' : 'V1';
  b.setAttribute('aria-pressed', String(two));
  b.setAttribute('aria-label', two ? `V2 פעילה ("${v.name}") · מעבר לברירת המחדל` : `V1 · ברירת המחדל פעילה · מעבר לגרסה "${v.name}"`);
  b.title = b.getAttribute('aria-label');
}
function toggleVersion() {
  const v = toggleTarget(); if (!v) return;
  const two = matchesCurrent(v);
  set((s) => { Object.assign(s.config, THEME_DEFAULTS, two ? {} : v.config); }, 'config');
  renderBlocks(); renderVersions(); syncVersionFab();
  if (two) toast('V1 · ברירת המחדל'); else showVersionChanges(v); // 1 → 2: the same changes popup as loading the version from the panel
}

/* Loading a saved version → it is applied, the panel closes and a simple popup lists what this version changes compared
 * with the defaults: one plain line per change, with the same illustration as in the panel. */
const SIMPLE = {
  slider: { full: 'סליידר ראשי ברוחב 100%', default: 'סליידר ראשי קלאסי' },
  container: { full: 'רוחב תוכן מלא', 1600: 'רוחב תוכן 1600px', 1440: 'רוחב תוכן 1440px' },
  slots: { both: 'שלוש עמודות עם באנרים בצדדים', none: 'תוכן בלבד, בלי באנרים בצדדים' },
  catLayout: { side: 'בר ניווט קטגוריות בעמודי קטגוריה', top: 'סינון קטגוריות מעל התוכן, בלי בר ניווט' },
  productPanel: { default: 'בלוק רכישה רגיל בעמוד מוצר', wide: 'בלוק רכישה רחב בעמוד מוצר' },
  related: { band: 'מוצרים דומים על רצועת רקע בהירה', inline: 'מוצרים דומים בלי רקע' },
  nav: { default: 'ניווט קלאסי', v2: 'ניווט עם חלוקה בין אישי לכללי', v3: 'ניווט עליון ליד הלוגו' },
  navSubs: { on: 'תתי קטגוריות בתפריט', off: 'בלי תתי קטגוריות בתפריט' },
  megaMenu: { on: 'מגה מניו לקטגוריות', off: 'בלי מגה מניו' },
  drawerCats: { list: 'רשימת קטגוריות בתפריט הנייד', tiles: 'בלוקי קטגוריות בתפריט הנייד' },
  deskSearch: { suggest: 'השלמה אוטומטית בחיפוש בדסקטופ', none: 'חיפוש רגיל בדסקטופ' },
  mobSearch: { bar: 'בר חיפוש נפתח בנייד עם השלמה אוטומטית', page: 'עמוד חיפוש נפרד בנייד' },
  favs: { on: 'הוספה למועדפים', off: 'בלי הוספה למועדפים' },
  auth: { on: 'התחברות והרשמה', off: 'בלי התחברות והרשמה' },
  authStyle: { popup: 'פופאפ התחברות בעיצוב שונה', bank: 'פופאפ התחברות כמו באתר הבנק' },
  notes: { on: 'הערות בקליק ימני', off: 'בלי הערות בקליק ימני' },
  corners: { square: 'ללא פינות מעוגלות', rounded: 'פינות מעוגלות' },
  radius: { lg: 'פינות מעוגלות גדולות', md: 'פינות מעוגלות בינוניות', sm: 'פינות מעוגלות קטנות' },
  border: { default: 'מסגרת כרטיסים עדינה', v2: 'מסגרת כרטיסים כהה יותר' },
  mobCarousel: { default: 'שני פריטים בקרוסלות בנייד', peek: 'קרוסלות בנייד עם הצצה' },
  mallMobile: { grid: 'קניון המוצרים בנייד: בלוק בכל שורה', carousel: 'קניון המוצרים בנייד: קרוסלה' },
  pageBg: { none: 'רקע לבן לאתר', all: 'רקע גרדיאנט בכל האתר', contact: 'רקע גרדיאנט רק בצור קשר' },
  footerLogo: { off: 'בלי לוגו מעל הפוטר', full: 'לוגו מונפש בתחתית, מלא ללא הסתרה', on: 'לוגו מונפש בתחתית, מבצבץ מאחורי הפוטר', flush: 'לוגו מונפש בתחתית, מלא וצמוד לפוטר' },
  footerSmallLogo: { on: 'לוגו לבן קטן בתוך הפוטר', off: 'בלי לוגו קטן בפוטר' },
  footerBg: { beyond: 'רקע מיוחד בתחתית כמו באתר ביונד', animated: 'פוטר בגרדיאנט מונפש', plain: 'פוטר בכחול אחיד' },
  logoBg: { on: 'לוגו ברקע העמוד', off: 'בלי לוגו ברקע' },
  btnGrad: { default: 'כפתורים בגרדיאנט קלאסי', v2: 'כפתורים בגרדיאנט הלוגו', outline: 'כפתורים עם מסגרת גרדיאנט' },
  headingFx: { none: 'כותרות בלי הנפשה', fadeUp: 'כותרות מונפשות' },
  colCard: { default: 'כרטיסי תתי קטגוריה עם כותרת על לבן', v2: 'כרטיסי תתי קטגוריה עם תמונה מלאה' },
  mallBg: { default: 'קניון המוצרים: תמונות מוצר', v2: 'קניון המוצרים: תמונות אווירה', orig: 'קניון המוצרים: תמונות אווירה (מקורי)', v3: 'קניון המוצרים: באנרים בצבעי המותג' },
  catIcons: { static: 'אייקוני קטגוריות סטטיים', lottie: 'אייקוני קטגוריות מונפשים' },
  homeCard: { compact: 'כרטיסים קומפקטיים בדף הבית', full: 'כרטיסים מלאים בדף הבית' },
  headings: { start: 'כותרות מיושרות לימין', center: 'כותרות במרכז' },
  carouselCount: { on: 'כמות פריטים ליד הכותרות', off: 'בלי כמות פריטים ליד הכותרות' },
};
function versionChanges(cfg) {
  const body = qs('[data-theme-body]');
  const text = (el) => (el?.textContent || '').replace(/\s+/g, ' ').trim();
  return Object.keys(THEME_DEFAULTS).filter((k) => (cfg[k] ?? THEME_DEFAULTS[k]) !== THEME_DEFAULTS[k]).map((k) => {
    const val = cfg[k];
    const inputs = [...body.querySelectorAll(`[data-theme="${k}"]`)];
    const input = inputs.find((i) => i.type === 'checkbox' || i.value === val) || inputs[0];
    // illustration: the option's own preview in the panel, or the panel block's icon for on / off settings
    const art = input?.closest('label')?.querySelector('.theme-preview')?.outerHTML
      || `<span class="grid size-full place-items-center rounded-md bg-sunken text-primary">${input?.closest('.theme-block')?.querySelector('summary > span')?.innerHTML || ic('settings', 'size-5')}</span>`;
    const label = SIMPLE[k]?.[val] || `${text(input?.closest('label')?.querySelector('.font-bold')).replace(/^V\d[^·]*·\s*/, '')}`;
    return { art, label };
  });
}
function showVersionChanges(v) {
  const list = versionChanges(v.config);
  openPanel(false);
  if (!list.length) { toast(`נטענה הגרסה "${v.name}" · זהה לברירת המחדל`); return; }
  openModal({
    id: 'theme-diff', size: 'md', center: true,
    title: `מה שונה בגרסה "${e(v.name)}"`,
    sub: `${list.length} שינויים מברירת המחדל`,
    body: `<ul class="version-changes">${list.map((d) => `<li><span class="version-changes__art" aria-hidden="true">${d.art}</span><span>${e(d.label)}</span></li>`).join('')}</ul>`,
  });
  refreshIcons(document.getElementById('modal-root'));
}

/* Saved versions: named snapshots of every Theme Option (the THEME_DEFAULTS keys), kept in this browser.
 * Loading one applies it in a single step; options added after it was saved fall back to their defaults. */
const VERSIONS_KEY = 'beyond-theme-versions';
/* Built-in versions ship with the site (every browser sees them, they can't be deleted). Browser-saved ones come after. */
const BUILTIN_VERSIONS = [
  { id: 'builtin-beyond-002', name: 'beyond -002', builtin: true, saved: '2026-12-15T19:15:00Z',
    config: { slider: 'full', corners: 'square', footerLogo: 'on', footerBg: 'beyond', catLayout: 'side', authStyle: 'popup' } },
];
const storedVersions = () => { try { return JSON.parse(localStorage.getItem(VERSIONS_KEY)) || []; } catch { return []; } };
// A browser-saved version with the same name as a built-in one replaces it (one entry per name).
const loadVersions = () => {
  const stored = storedVersions();
  const names = new Set(stored.map((v) => v.name.trim()));
  return [...BUILTIN_VERSIONS.filter((v) => !names.has(v.name)).map((v) => ({ ...v, config: { ...THEME_DEFAULTS, ...v.config } })), ...stored];
};
const saveVersions = (list) => { try { localStorage.setItem(VERSIONS_KEY, JSON.stringify(list.filter((v) => !v.builtin))); } catch { toast('לא ניתן לשמור בדפדפן הזה'); } };
const snapshot = () => Object.fromEntries(Object.keys(THEME_DEFAULTS).map((k) => [k, get().config[k] ?? THEME_DEFAULTS[k]]));
const matchesCurrent = (v) => Object.keys(THEME_DEFAULTS).every((k) => (v.config[k] ?? THEME_DEFAULTS[k]) === (get().config[k] ?? THEME_DEFAULTS[k]));

function renderVersions() {
  const box = qs('[data-version-list]');
  if (!box) return;
  const list = loadVersions();
  const fmt = (iso) => { try { return new Date(iso).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch { return ''; } };
  box.innerHTML = list.length ? `
    <p class="mb-1.5 text-xs font-bold text-ink-2">גרסאות שמורות</p>
    <ul class="max-h-40 space-y-1 overflow-y-auto">
      ${list.map((v) => {
        const cur = matchesCurrent(v);
        return `<li class="flex items-center gap-1 rounded-md border ${cur ? 'border-primary bg-sunken' : 'border-line'} ps-3 pe-1 py-1">
          <span class="min-w-0 flex-1">
            <span class="block truncate text-sm font-semibold">${e(v.name)}${v.builtin ? ' <span class="text-xs font-normal text-ink-2">· מובנית</span>' : ''}${cur ? ' <span class="text-xs font-normal text-ink-2">· פעילה</span>' : ''}</span>
            <span class="block text-xs text-ink-3">${fmt(v.saved)}</span>
          </span>
          <button type="button" class="btn btn-secondary shrink-0 px-2.5 py-1 text-xs" data-version-load="${v.id}" ${cur ? 'disabled' : ''}>טעינה</button>
          ${v.builtin ? '' : `<button type="button" class="icon-btn shrink-0" data-version-del="${v.id}" aria-label="מחיקת הגרסה ${e(v.name)}">${ic('trash-2', 'size-4')}</button>`}
        </li>`;
      }).join('')}
    </ul>` : '';
  refreshIcons(box);
}

function renderBlocks(open = []) {
  const body = qs('[data-theme-body]');
  body.innerHTML = BLOCKS.map((b) => `
    <details class="theme-block" data-block="${b.id}" ${open.includes(b.id) ? 'open' : ''}>
      <summary class="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
        <span class="grid size-9 shrink-0 place-items-center rounded-md bg-sunken text-primary">${ic(b.icon, 'size-5')}</span>
        <span class="min-w-0 flex-1"><span class="block font-bold">${b.title}</span><span class="block text-xs text-ink-2">${b.desc}</span></span>
        <span class="theme-block__chev">${ic('chevron-down', 'size-4')}</span>
      </summary>
      <div class="border-t border-line px-4 py-4">${b.render()}</div>
    </details>`).join('');
  refreshIcons(body);
}

/* Open slides the sheet in from the left edge; close slides it back out. */
function openPanel(open) {
  const panel = qs('#theme-panel');
  const gear = qs('[data-theme-open]');
  clearTimeout(timer);
  panel.setAttribute('aria-hidden', String(!open));
  gear.setAttribute('aria-expanded', String(open));
  if (open) {
    lastFocus = document.activeElement;
    renderBlocks();
    panel.classList.remove('hidden');
    requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('is-open')));
    qs('.theme-panel__sheet [data-theme-close]').focus();
  } else {
    panel.classList.remove('is-open');
    timer = setTimeout(() => panel.classList.add('hidden'), 300);
    (lastFocus || gear).focus?.();
  }
}
