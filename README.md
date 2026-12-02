# Beyond — Phase 1 High-Fidelity Greybox

Interactive, grayscale, RTL Hebrew prototype of the Beyond benefits club for bank customers.

```bash
npm install
npm run dev      # local development
npm run build    # static build → dist/
npm run preview  # serve the build
```

**Deploy to GitHub Pages:** publish the `dist/` folder (e.g. `gh-pages` branch or a Pages Action). Paths are relative and routing is hash-based, so any sub-path works.

**Review toolbar (reviewers only):** open `…/index.html?review` or press `Alt+Shift+R`.

**Phase 2 branding:** edit the tokens at the top of `src/styles/main.css` and the `logo()` placeholder in `src/components/header.js`.

Docs: see `docs/` — reference audit, sitemap, component inventory, user flows, open questions, implementation status.

> All data is fictional. Private client reference screenshots belong in `references/` (git-ignored, never published).
