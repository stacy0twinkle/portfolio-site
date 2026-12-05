# Anastasiia Voronina — Hospitality Web Design

One-page portfolio built with [Astro](https://astro.build) (`output: 'static'`, no server).

- All contacts and demo links live in `src/data/siteConfig.js`.
- Scroll reveals: `public/main.js` (IntersectionObserver, transform/opacity only, honours `prefers-reduced-motion`).
- Deploy: Render Static Site via `render.yaml` (security headers + CSP included).

```bash
npm ci
npm run dev     # http://localhost:4321
npm run build   # outputs ./dist
```
