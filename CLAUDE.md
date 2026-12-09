# NEXORA website

Homepage for NEXORA, a creative digital agency. The design is approved; build it, don't redesign it.

## Read first
- `docs/NEXORA-SPEC.md` is the single source of truth: tokens, copy, layout, 3D sculpture, scroll sequences, motion system, responsive rules, budgets, build order.
- `docs/design-reference/*.dc.html` are the design artboards (HTML + inline CSS). Take exact layout, spacing, copy and colors from them. They use a design-tool template syntax (`<sc-for>`, `<sc-if>`, `<dc-import>`, `{{…}}`); never copy that syntax into the app.
- Live design canvas: https://claude.ai/artifact/FfrFy3Fwb9UhSpg7BYTAca

## Stack
Next.js App Router, React, TypeScript, Tailwind (tokens as CSS variables), three.js + React Three Fiber + drei, GSAP (ScrollTrigger, Flip, SplitText). No Framer Motion. No Lenis unless asked.

## Rules
- Keep the brand palette, Space Grotesk + Inter, copy and section order exactly as specified.
- Headline is the LCP element; the 3D canvas is lazy, optional and full-tier only. Respect `prefers-reduced-motion`.
- No pinned sections; services stage uses CSS sticky.
- Label all five portfolio items "Concept project".
- Stay within the budgets in section 8 of the spec; check them with a production build.
- `sculpture.glb` does not exist yet: use the hero still and a placeholder behind a feature flag.
