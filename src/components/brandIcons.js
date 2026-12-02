// Category icons in the Beyond icon language: thin rounded outline (1.35px at 48px),
// gradient stroke gold → coral → mauve → navy running from bottom-start to top-end.
// Original drawings for this project. Export as standalone SVG: `npm run icons:export`.

export const GRADIENT_STOPS = [
  ['0', '#fbbc2c'],
  ['0.38', '#ef917b'],
  ['0.7', '#8a4d77'],
  ['1', '#18285f'],
];

/** 48×48 line drawings, one path list per category key. */
export const BRAND_ICONS = {
  // מתחם האוכל — serving cloche with steam
  'cat-food': [
    'M6 37H42',
    'M10 34a14 14 0 0 1 28 0',
    'M24 17.6a2 2 0 1 0 0.01 0',
    'M16 29a8.5 8.5 0 0 1 5-5',
    'M18 12.5c-1.6-1.6 1.6-3.2 0-5',
    'M30 12.5c-1.6-1.6 1.6-3.2 0-5',
    'M13 40.5h22',
  ],
  // רכב ביטוח ופיננסיים — car with a protective shield
  'cat-finance': [
    'M9 38H4v-5.5a2 2 0 0 1 2-2h2.5l4.5-6.5h14l5.5 6.5h3a3 3 0 0 1 3 3v4.5h-3.5',
    'M16.5 38h11',
    'M20.5 24v6.5',
    'M12.75 34.5a3.5 3.5 0 1 0 0.01 0',
    'M31.5 34.5a3.5 3.5 0 1 0 0.01 0',
    'M37 5l6.5 2.3v5c0 4.2-2.8 7-6.5 8.4c-3.7-1.4-6.5-4.2-6.5-8.4v-5z',
    'M34.2 12.6l1.9 1.9l3.6-3.6',
  ],
  // קניון המוצרים — shopping bag
  'cat-mall': [
    'M11 16h26a1 1 0 0 1 1 1.1L36.2 41a2 2 0 0 1-2 1.9H13.8a2 2 0 0 1-2-1.9L10 17.1A1 1 0 0 1 11 16z',
    'M18 21v-8a6 6 0 0 1 12 0v8',
    'M19 28a5 5 0 0 0 10 0',
  ],
  // הצגות ומופעים — stage curtains with a spotlight sparkle
  'cat-shows': [
    'M5 8H43',
    'M7 8q2.5 3 5 0q2.5 3 5 0q2.5 3 5 0q2.5 3 5 0q2.5 3 5 0q2.5 3 5 0q2.5 3 4 0',
    'M7 8v32',
    'M17 11c0 9-5 12-7 15c2 4 2 9 1 14',
    'M8 26h4',
    'M41 8v32',
    'M31 11c0 9 5 12 7 15c-2 4-2 9-1 14',
    'M36 26h4',
    'M24 18.5l1.4 3.6l3.6 1.4l-3.6 1.4L24 28.5l-1.4-3.6L19 23.5l3.6-1.4z',
    'M4 40H44',
  ],
  // ספורט בילוי ופנאי — bicycle
  'cat-leisure': [
    'M13 24a8 8 0 1 0 0.01 0',
    'M35 24a8 8 0 1 0 0.01 0',
    'M13 32l6-12h12l-7 12z',
    'M19 20l5 12',
    'M31 20l4 12',
    'M19 20v-2.5M16 17.5h6',
    'M31 20l-1-5h4',
  ],
  // המומלצים שלנו — rosette with star
  'cat-picks': [
    'M24 8a12 12 0 1 0 0.01 0',
    'M24.0 13.5L25.7 17.7L30.2 18.0L26.8 20.9L27.8 25.3L24.0 22.9L20.2 25.3L21.2 20.9L17.8 18.0L22.3 17.7Z',
    'M17 29.6L13 42l5-2l3 4l3-12',
    'M31 29.6L35 42l-5-2l-3 4l-3-12',
  ],
};

let uid = 0;
/** Inline SVG string for a category icon. */
export function brandIcon(key, cls = 'size-10') {
  const paths = BRAND_ICONS[key];
  if (!paths) return '';
  const id = `bg-${key}-${uid++}`;
  return `<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke="url(#${id})" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="4" y1="44" x2="44" y2="4">${GRADIENT_STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
    ${paths.map((d) => `<path d="${d}"/>`).join('')}
  </svg>`;
}
