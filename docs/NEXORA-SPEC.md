# NEXORA — Approved design specification

Single source of truth for building the NEXORA homepage. The live design canvas is the visual reference:
https://claude.ai/artifact/FfrFy3Fwb9UhSpg7BYTAca

`docs/design-reference/*.dc.html` are the canvas artboards' source (HTML + inline CSS). Use them for exact layout, spacing, copy and CSS values — they are **design references, not production code**. Ignore their `<x-dc>`, `<sc-for>`, `<sc-if>`, `<dc-import>` and `{{…}}` template syntax.

---

## 1. Brand tokens

### Color
| Token | Hex | Use |
|---|---|---|
| `--nx-bg` | `#0A0A0F` | Page ground (never replaced by another background color) |
| `--nx-surface` | `#15151F` | Media, menus, glass base |
| `--nx-accent` | `#8765FF` | Violet light: glow, edges, the primary button. Never large flat fills |
| `--nx-text` | `#F5F3FF` | Primary text (18.6:1) |
| `--nx-text-2` | `#C9C4DC` | Lead / body on media |
| `--nx-text-3` | `#A7A3BD` | Supporting copy (8:1) |
| `--nx-text-4` | `#8C87A6` | Indexes, meta (5.8:1, minimum for small text) |
| `--nx-lavender` | `#B9A6FF` | Labels, glow core, active link |
| `--nx-border` | `#2A2840` | Controls, glass edges |
| `--nx-hairline` | `#1F1E2E` | Row and section rules |

Violet buttons carry **dark text** (`#0A0A0F`) — white on `#8765FF` fails contrast.

### Typography
- Headings: **Space Grotesk** 500 (400 for the About statement). Body: **Inter** 400/500. Latin subset, woff2, preload Space Grotesk 500 only.
- Scale (desktop / mobile): H1 96→84 at 1280 / 42 · H2 64 / 34 · Statement 50 / 26 · H3 32 / 22 · Lead 19 · Body 17 · Small 15 · Label 13, uppercase, +18% tracking (nav and section IDs only).
- Headline letter-spacing −3.5%, line-height 0.98. Body max 65ch.

### Layout
- 1440: 12 col, 24 gutter, 80 margin · 1280: 12/24/64 · 768: 8/20/32 · 375–430: 4/16/20.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 120, 160.
- Radius: 999 buttons/pills · 28 feature media · 20–24 previews · 14 rows.
- Content left-aligned; only the final CTA is centered.

---

## 2. Page structure and copy

1. **Nav** — NEXORA wordmark (dot = tiny violet core) · `hello@nexora.studio` · `MENU ☰` pill → full-screen menu: Work, Services, Approach, About, Contact + **Start a project** button. Focus trap, Esc closes, focus returns to MENU.
2. **Hero** — label `CREATIVE DIGITAL AGENCY` · H1 "We create digital / experiences that / move businesses / forward." (controlled line breaks) · "Strategy, design and technology engineered to make an impact." · `Start a project ↗` (primary) · `See selected work` (link) · bottom rule: the four disciplines + scroll cue. Sculpture right column, centered at 72% vw, never crossing 52% vw.
3. **02 — Selected work** — "Digital products & platforms" / "Concept projects, each with its own identity and a full case study behind it." Orbit full-width feature tile (16:8), then index of all five + preview column.
4. **03 — What we do** — "Four disciplines. One core." Sticky stage (left) + four always-open rows (right): Web development · UI/UX design · 3D & motion · AI solutions (copy in Main.dc.html).
5. **04 — Our approach** — "From first call to launch day." Discovery → Strategy → Creation → Launch on a curved path, tunnel image as section background under a dark gradient.
6. **05 — About NEXORA** — statement + three principles (Make it clear / Make it move / Make it last) + framed glass-panels image right.
7. **Final CTA** — re-formed sculpture · `HAVE AN AMBITIOUS IDEA?` · "Let's make it real." · "Let's create something extraordinary together." · `Start a project ↗` · "Or write to hello@nexora.studio".
8. **Footer** — studio line, Navigation, Services, Social, outlined NEXORA wordmark, © 2026 Nexora, Privacy / Imprint, Back to top.

### Concept projects (all labelled "Concept project": preview chip, row tag, case-study header)
| # | Project | Line | Capability | Identity |
|---|---|---|---|---|
| 01 | Orbit | Money that explains itself. | Product design, mobile app | Navy `#0B1026`, mint `#7FE3C4`, orbit rings |
| 02 | Lumen Health | Booking care in three taps, not thirty. | UX research, service design | Cream `#FBF4EC`, coral `#FF8A6B`, serif |
| 03 | Atlas Freight | Every shipment, live, on one screen. | Data platform, web dev | Charcoal `#111418`, amber `#F5B83D`, grid |
| 04 | Mono Audio | A headphone you can turn in your hand. | 3D, WebGL, motion | Black / chrome / white, MONO/01 |
| 05 | Field Notes | Long reads your audience can question. | AI, editorial | Ivory `#EEE8DC`, ink, forest `#2F5D50`, serif |

Preview designs: `ProjectArt.dc.html`.

---

## 3. The NEXORA sculpture (hero 3D) — definitive

One organic, translucent glass sculpture with violet ribbons wrapping a luminous inner core; four service objects sleep inside. **Look reference: `public/images/hero-sculpture.webp`.**

| Part | Geometry (radius 1.0) | Tris |
|---|---|---|
| Glass shell | Organic sphere, three lobes, two eye-like openings; cut into **4 segments** along folds, pivots at center | 12,000 |
| Violet ribbons | 3 swept ribbons, w 0.12, t 0.02, between shell and core; morph targets *wrapped* / *stretched* | 4,500 |
| Inner core | Sphere r 0.28 + camera-facing halo sprite (1.6 wide) | 1,000 |
| Service objects | Hidden at 0.25 scale: layered slabs (web), interface frame (UI/UX), faceted chrome gem + glass ring (3D), node cluster (AI); ~0.5 across at full size | 3,200 |
| Dust | 300 points, 6×4×3 volume | — |

**Materials** — Shell: MeshPhysical, transmission 1, thickness 0.6, roughness 0.05, IOR 1.5, clearcoat 1, iridescence 0.3, attenuation `#8765FF` @1.5. Ribbons: base `#8765FF`, transmission 0.4, roughness 0.15, emissive `#6B4BFF` 0.6, gradient texture lavender→violet. Core: unlit fresnel white→`#8765FF`, additive halo, no bloom. Lower tier: no transmission, 40% opacity + fresnel rim.

**Lighting** — 512×256 env map baked in Blender (black room, violet strip top-left, cool white back-right 30%, faint magenta kicker). Core point light `#8765FF` 2.4 (breathing 2.0–2.8), distance 6, decay 2. Rim directional `#F5F3FF` 0.6 from (−3, 2, −4). ACES Filmic, exposure 1, transparent bg, fog `#0A0A0F` 6–11. No shadows, no SSR.

**Camera** — Perspective FOV 30°, (0, 0.1, 6.4) → origin. Sculpture ≈46% vh diameter.

**Idle** — Y 0.05 rad/s, fixed 7° tilt; ribbon texture offset 0.02/s; shell segments breathe ±1.5% (7 s, quarter-cycle apart); core scale 1→1.05 + light on 6 s sine; dust drifts up 0.02/s.

**Pointer** (full tier, fine pointer, hero in view) — tilt ≤6° X / 10° Y, damping `1 − e^(−4·dt)`; ribbons lag 120 ms; core light shifts 0.15 toward pointer; ease back over 1 s on leave.

**Assembly** (T0 = first ready frame; headline never waits — if not ready 1.2 s after first paint, show the still)
| ms | Event |
|---|---|
| 0–400 | Violet haze |
| 200–700 | Core ignites (expo-out) |
| 400–1300 | Ribbons morph loose → wrapped |
| 600–1600 | Shell segments close from 1.4× radius, 120 ms stagger, 900 ms each, `cubic-bezier(.16,1,.3,1)` |
| 1200–1900 | Dust fades in |
| 600–1570 | H1: 4 masked lines, 700 ms each, 90 ms stagger |
| 1400–1800 | Supporting copy |
| 1550–1950 | Buttons |

---

## 4. Sequence 1 — Hero → Services (scroll-linked, reversible, no pinning)

One GSAP ScrollTrigger timeline, `scrub: 0.6`. The 3D canvas is fixed behind the page; content scrolls normally. vh = viewport heights scrolled from page top.

| Phase | Scroll | Shell | Ribbons / core | Objects | Easing |
|---|---|---|---|---|---|
| 0 Rest | hero in view | closed, idle | wrapped, core 2.4 | hidden, 0.25 | — |
| 1 Open | 0→25 vh | segments part 0→8°, 0→0.15 out | stretch 0→0.3, light leaks | hidden | power2.in |
| 2 Reveal | 25→50 vh | rotate 8→38°, 0.15→0.6 out | stretch 0.3→1, unwind and part; core 2.4→4.0, halo 1→1.6 | scale 0.25→0.4 at center | power2.inOut |
| 3 Emerge | 50→75 vh | fade to 30%, z −1.5 | each ribbon thins to a thread trailing one object | scale 0.4→1 to diamond: web (−1.1, 0.8), UI/UX (1.1, 0.8), 3D (−1.1, −0.8), AI (1.1, −0.8) | expo.out, 6% stagger |
| 4 Disperse | 75→100 vh | fade to 0 | threads fade, core out | group turns 25°; fly to right-margin rail at 30/42/54/66% vh, ~28 px, opacity 0.35 | power3.inOut, curved paths |
| 5 Wait | Selected Work | — | — | parked in rail (outside 1280 content width), bob 4 px / 4 s; render at 30 fps | sine |
| 6 Land | Services top 100%→30% vh | — | thread trails each | web → services stage (full size), others → their row icons (DOM-measured targets); 150 ms cross-fade hand-off to stage view / icons | expo.out, 8% stagger |
| 7 Active | Services in view | — | active ribbon fragment lights | row nearest viewport center is active | 600 ms opacity / 900 ms transform |

### Service identities (resting → active)
- **Web development** — four glass slabs stacked like floors, lit grid lines; scattered → even stack bottom-to-top, 60 ms apart, grid lights.
- **UI/UX design** — glass interface frame with nav, sidebar, modules; frame straightens, modules snap into grid.
- **3D & motion** — faceted chrome gem (metalness 1, roughness 0.1) in a glass orbit ring; gem turns 20° to camera, facet flash, ring swings.
- **AI solutions** — glass nodes linked to a small core; links light outward node by node, 60 ms apart.
Active: glow 12%→42%, ribbon fragment lights, row text brightens; others stay readable at lower contrast. Hover, focus and click also activate. All rows open on desktop (no accordion). Reference: `ServiceArt.dc.html`.

## 5. Sequence 2 — Final CTA convergence (CTA top edge vs viewport)
| Range | What happens |
|---|---|
| 100%→70% | Objects enter from section corners at full size; glow rises from 20% |
| 70%→45% | Spiral 90° inward, scale →0.5, ribbons re-wrap the core, shell segments fade in |
| 45%→30% | Objects dive into the core, segments close, core flares 6.0 → settles 2.4 |
| ≥30% | Sculpture whole at 70% hero size above headline; H1 mask reveal; button scales from 0.96 with halo; magnet on (12 px) |

---

## 6. Global motion system
- **Durations:** xs 150 · s 240 · m 400 · l 600–700 · xl 800–900 · xxl 1.5–1.9 s (hero assembly, once per session).
- **Easing:** Enter `cubic-bezier(.2,.7,.1,1)` · Exit `cubic-bezier(.4,0,.2,1)` · Emphasis `cubic-bezier(.16,1,.3,1)` · Spring (pointer only) stiffness 120, damping 20 · Scrub: linear, smoothing 0.4–0.6.
- **Scroll:** reveals fire once at 80% vh, never reverse. Five scroll-linked timelines only: hero sequence, services landing, process path, About highlight, CTA convergence. No pinning (services stage = CSS sticky). Native scroll; `scroll-margin-top` for anchors.
- **Type:** H1/H2 split by rendered line, each line rises 105% through an overflow mask, 600–700 ms, 80–90 ms stagger, re-split on resize. Body: opacity only. Never per-character.
- **Hover:** underline grows from left 240 ms; rows brighten; primary buttons halo + magnet ≤8 px (12 px final CTA). Touch: pressed state scale 0.98.
- **Work preview:** cross-fade 240 ms, trails cursor vertically within its column (lerp 0.15), never covers rows; keyboard focus moves it; click → shared-element expand into case study (GSAP Flip, 700 ms).
- **Menu:** circle clip-path from MENU pill 600 ms; links rise 60 ms apart; Start a project last; close 400 ms. Header hides on scroll down, returns on scroll up after 80 px, glass after hero.
- **Approach:** path draws with scroll (scrub 0.4); node activates near viewport center (400 ms); tunnel background pushes in (scale 1→1.14) with scroll.
- **About:** words brighten from `--nx-text-4` to `--nx-text-2` as the reading line passes; "strategy, design and engineering meet in one room" and "small and senior" end at `--nx-text`. Image parallax ±60 px.
- **Sections:** no wipes, no background color changes; at most one self-moving thing per viewport.

## 7. Responsive
| | Nav | Hero | Work | Services / Process | 3D & motion |
|---|---|---|---|---|---|
| 1440+ | wordmark, email, MENU | 84–96 px H1 + live sculpture | feature + index + cursor preview | sticky stage + rows / horizontal path | full tier |
| 1280 | same | 84 px | preview col 360 px | same | full tier |
| 768 | MENU (email in menu) | still above 64 px H1; cross-fades assembled→open→separated on scroll | feature + 2-col previews | stage above list (stills) / 2×2 S-path | light tier |
| 375–430 | MENU sheet + pinned CTA | 300 px still above 42 px H1, full-width buttons | 5 swipe cards (300 px, snap, "1 / 5" + progress) | stacked rows, 44 px icons / vertical timeline | light tier; floating "Have a project in mind?" pill after hero |

Reference: `Mobile.dc.html`, `MobileMenu.dc.html`.

---

## 8. Technical plan

**Stack:** Next.js (App Router) + React + TypeScript + Tailwind (tokens as CSS variables) · three.js + React Three Fiber + drei (only `View`, `useGLTF`, meshopt decoder) · GSAP + ScrollTrigger + Flip + SplitText as the **single** animation engine. **No Framer Motion.** Lenis: off; test later on full tier only.

**Architecture:** server components render all content/markup. Client islands: `MotionProvider` (registers GSAP once), `SplitReveal`, `MagneticButton`, `ProjectPreview`, `ServiceStage`, `ProcessPath`, `MenuOverlay`. `SceneRoot`: one fixed R3F canvas, dynamically imported in idle time on full tier only, views: HeroScene, MarginRail, ServicesStage, CtaScene. Pauses when nothing is on screen or the tab is hidden.

**Tiers:**
- Full: ≥1024 px, fine pointer, WebGL2, ≥4 GB memory, no reduced-motion/data-saver → live sculpture, pointer, scroll sequences, magnet.
- Light: tablets, phones, weaker desktops → rendered stills, CSS float/glow, reveals, native scroll, no cursor behaviour.
- Still: `prefers-reduced-motion` → stills, final states on arrival, 150 ms fades only.

**Budgets** (compressed transfer sizes, production build — ceilings to test against):
| Item | Ceiling | Includes | Loads |
|---|---|---|---|
| HTML + critical CSS | 60 KB | SSR HTML, inline critical CSS, rest of CSS | first request |
| Initial JS | 120 KB | Next runtime, React, components, GSAP core + ScrollTrigger + Flip + SplitText. **Excludes** three/R3F/model | with page |
| Fonts | 90 KB | Space Grotesk 500, Inter 400/500 | with page |
| Hero still | 70 KB | AVIF 1200 px (40 KB at 800 px mobile); not LCP | with page |
| **Initial page transfer** | **400 KB** (mobile 300) | all of the above + icons | before first interaction |
| 3D JS chunk | 170 KB | three modules used, R3F, drei helpers, meshopt decoder, scene code | full tier, after load, idle (2 s timeout) |
| `sculpture.glb` | 180 KB | meshes, morph targets, two 512 px WebP textures | full tier |
| Env map | 90 KB | 512×256 RGBM WebP | full tier |
| **Deferred 3D total** | **440 KB** | the three rows above; never on light/still tiers | full tier |
| Other media | 160 KB each | tunnel, About, previews, tablet stills; AVIF, lazy, explicit dimensions | near viewport |

Targets: LCP (headline) < 2.5 s on 4G · CLS < 0.05 · INP < 200 ms · desktop frame ≤ 16.7 ms · ≤ 30k tris · DPR cap 1.5.
Degradation: frames > 22 ms for 2 s → transmission off → dust off → DPR 1 → swap to still.

**Accessibility:** all text ≥ 4.5:1 · 2 px violet focus ring, 4 px offset · skip link · sculpture/icons `aria-hidden` · every hover has a focus equivalent · menu is a modal dialog · `prefers-reduced-motion` everywhere · touch targets ≥ 44 px · route changes announced.

## 9. Assets
| File | Use |
|---|---|
| `public/images/hero-sculpture.webp/.jpg` | Hero still / fallback and Blender look reference |
| `public/images/approach-tunnel.webp/.jpg` | Approach section background |
| `public/images/about-panels.webp/.jpg` | About image |
| `public/images/services-material-reference.webp/.jpg` | Glass material reference for the service objects (not placed on page) |

**Not yet made (needs a 3D artist / Blender):** `sculpture.glb`, the env map, and the rendered stills (open, separated, re-formed, four service objects). Until they exist, build with the hero still and CSS/SVG service identities (as in `ServiceArt.dc.html`) behind a feature flag, and keep the scene API ready for the model.

## 10. Build order
1. Tokens, fonts, every section as static responsive HTML.
2. Menu, heading reveals, hover/focus states.
3. Project preview, services active state, process path.
4. Stills, capability tiers, reduced-motion path.
5. WebGL hero + assembly (placeholder sculpture until `sculpture.glb` exists).
6. Scroll sequences: hero → rail → services landing, CTA convergence.
7. QA at 1440 / 1280 / 768 / 375–430 and the performance budget.
