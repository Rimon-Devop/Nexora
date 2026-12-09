/**
 * Capability tiers (spec §8).
 *  full  — ≥1024 px, fine pointer, ≥4 GB memory, no reduced-motion / data-saver.
 *          WebGL2 is checked later, when the scene loads; failure drops to the still.
 *  light — tablets, phones, weaker desktops: stills, CSS float/glow, reveals.
 *  still — prefers-reduced-motion: final states, 150 ms fades only.
 *
 * TIER_SCRIPT runs inline in <head> before first paint so CSS can key off
 * html[data-tier] without a flash. It also marks a repeat visit in the session
 * so the hero assembly (xxl duration) plays once per session.
 */
export type Tier = "full" | "light" | "still";

export const TIER_SCRIPT = `(function(){try{var d=document.documentElement,n=navigator,c=n.connection,m=function(q){return matchMedia(q).matches};d.classList.add('js');var t=m('(prefers-reduced-motion: reduce)')?'still':(innerWidth>=1024&&m('(pointer: fine)')&&!(c&&c.saveData)&&!(n.deviceMemory&&n.deviceMemory<4))?'full':'light';d.dataset.tier=t;if(sessionStorage.getItem('nx-intro'))d.classList.add('nx-seen');else sessionStorage.setItem('nx-intro','1')}catch(e){}})();`;

export function getTier(): Tier {
  if (typeof document === "undefined") return "light";
  const t = document.documentElement.dataset.tier;
  return t === "full" || t === "still" ? t : "light";
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    return !!c.getContext("webgl2");
  } catch {
    return false;
  }
}
