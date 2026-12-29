# NEXORA

Homepage for NEXORA, a creative digital agency.

Live site: https://rimon-devop.github.io/Nexora/

## Features

- Studio-lit 3D hero sculpture (three.js + React Three Fiber) with physical glass materials, coloured reflections, real shadows and a camera that orbits with the mouse
- Selected Work cards with layered depth, 3D tilt and glare
- Services stage with live 3D objects that swap on hover
- Approach section with a scroll-driven 3D light tunnel
- GSAP scroll motion, full mobile menu and case-study dialogs
- Three performance tiers (full, light, still); the 3D scene loads lazily on capable desktops only, and `prefers-reduced-motion` is respected

## Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, three.js, React Three Fiber, drei, GSAP.

## Development

```bash
npm install
npm run dev
```

Checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Deployment

Every push to `main` builds a static export and deploys it to GitHub Pages through `.github/workflows/pages.yml`.

Add `?webgl=force` to the URL to force the 3D scene on for testing.
