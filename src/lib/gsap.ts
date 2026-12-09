/** Single registration point for GSAP and its plugins (spec §8: one animation engine). */
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

let registered = false;
if (!registered && typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, Flip, SplitText);
  gsap.defaults({ ease: "power2.out" });
  registered = true;
}

/** Motion tokens (spec §6) as GSAP values. */
export const ease = {
  enter: "nxEnter",
  exit: "nxExit",
  emphasis: "nxEmphasis",
};

if (typeof window !== "undefined") {
  // cubic-bezier tokens expressed as custom eases via a sampled curve.
  const bezier = (x1: number, y1: number, x2: number, y2: number) => (t: number) => {
    // Newton–Raphson on x(t) then evaluate y(t).
    let u = t;
    for (let i = 0; i < 6; i++) {
      const x = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3 - t;
      const dx = 3 * (1 - u) ** 2 * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u ** 2 * (1 - x2);
      if (Math.abs(dx) < 1e-6) break;
      u = Math.min(1, Math.max(0, u - x / dx));
    }
    return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3;
  };
  gsap.registerEase("nxEnter", bezier(0.2, 0.7, 0.1, 1));
  gsap.registerEase("nxExit", bezier(0.4, 0, 0.2, 1));
  gsap.registerEase("nxEmphasis", bezier(0.16, 1, 0.3, 1));
}

export { gsap, Flip, ScrollTrigger, SplitText };
