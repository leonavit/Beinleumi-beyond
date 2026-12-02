// Writes each brand category icon as a standalone SVG to docs/icons/ (for the design team).
import { mkdirSync, writeFileSync } from 'node:fs';
import { BRAND_ICONS, GRADIENT_STOPS } from '../src/components/brandIcons.js';

mkdirSync('docs/icons', { recursive: true });
for (const [key, paths] of Object.entries(BRAND_ICONS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48" fill="none" stroke="url(#g)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
  <defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="4" y1="44" x2="44" y2="4">${GRADIENT_STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
  ${paths.map((d) => `<path d="${d}"/>`).join('\n  ')}
</svg>
`;
  writeFileSync(`docs/icons/${key}.svg`, svg);
}
console.log(`exported ${Object.keys(BRAND_ICONS).length} icons to docs/icons/`);
