"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * Process path (spec §6 Approach): the path draws with scroll (scrub 0.4), the
 * node the path has reached becomes current (400 ms CSS transition), and the
 * tunnel background pushes in from scale 1 to 1.14.
 */
export function ApproachMotion() {
  useEffect(() => {
    if (getTier() === "still") return;
    const section = document.getElementById("approach");
    const process = section?.querySelector<HTMLElement>("[data-process]");
    if (!section || !process) return;
    const steps = [...section.querySelectorAll<HTMLElement>("[data-step]")];
    const path = section.querySelector<SVGPathElement>("[data-path]");
    const bar = section.querySelector<HTMLElement>("[data-progress]");
    const segs = [...section.querySelectorAll<HTMLElement>("[data-seg]")];
    const tunnel = section.querySelector<HTMLElement>("[data-tunnel]");

    const apply = (p: number) => {
      path?.setAttribute("stroke-dashoffset", String(1 - p));
      if (bar) bar.style.transform = `scaleY(${p})`;
      const cur = Math.min(steps.length - 1, Math.floor(p * (steps.length - 1) + 0.04));
      steps.forEach((li, i) => {
        const state = i < cur ? "done" : i === cur ? "current" : "upcoming";
        if (li.dataset.state !== state) {
          li.dataset.state = state;
          if (state === "current") li.setAttribute("aria-current", "step");
          else li.removeAttribute("aria-current");
        }
      });
      segs.forEach((s) => (s.dataset.on = String(cur >= Number(s.dataset.seg))));
    };

    const ctx = gsap.context(() => {
      apply(0);
      const proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        onUpdate: () => apply(proxy.p),
        scrollTrigger: { trigger: process, start: "top 70%", end: "bottom 50%", scrub: 0.4 },
      });
      if (tunnel) {
        gsap.fromTo(
          tunnel,
          { scale: 1 },
          { scale: 1.14, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.4 } },
        );
      }
    }, section);
    return () => ctx.revert();
  }, []);
  return null;
}
