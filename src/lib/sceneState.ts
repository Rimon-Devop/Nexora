/**
 * Mutable state shared between the GSAP scroll timelines (writers) and the
 * WebGL frame loop (reader). Plain numbers, no React state: nothing re-renders.
 */
export const sceneState = {
  /** Sequence 1, 0→1 over the first 100 vh of scroll (spec §4 phases 1–4). */
  hero: 0,
  /** Phase 6, Services top 100%→30% vh. */
  land: 0,
  /** Sequence 2, CTA top 100%→30% vh (spec §5). */
  cta: 0,
  /** Index of the active service row (phase 7). */
  activeService: 0,
  pointer: { x: 0, y: 0, inside: false },
};

export type SceneStatus = "pending" | "live" | "still" | "off";

/** html[data-scene] drives the DOM ⇄ WebGL hand-off in CSS. */
export function setSceneStatus(s: SceneStatus) {
  document.documentElement.dataset.scene = s;
}
