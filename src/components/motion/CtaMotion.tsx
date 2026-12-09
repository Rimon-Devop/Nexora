"use client";

import { useEffect } from "react";
import { ease, gsap } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * Final CTA, DOM side (spec §5). Light tier and WebGL fallback: the four service
 * objects enter from the corners, spiral inward and dive into the core while
 * the sculpture still re-forms (CTA top 100%→30% vh). On the full tier with a
 * live scene the canvas draws this instead and these layers are hidden by CSS.
 * At ≥30% the button scales up from 0.96 with its halo.
 */
export function CtaMotion() {
  useEffect(() => {
    const section = document.getElementById("contact");
    if (!section || getTier() === "still") return;
    const slot = section.querySelector<HTMLElement>("[data-cta-slot]")!;
    const objs = [...section.querySelectorAll<HTMLElement>("[data-cta-obj]")];
    const reform = section.querySelector("[data-cta-reform]");
    const glow = section.querySelector("[data-cta-glow]");
    const button = section.querySelector("[data-cta-button]");

    const ctx = gsap.context(() => {
      const spread = () => slot.offsetWidth * 0.62;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section, start: "top bottom", end: "top 30%", scrub: 0.6 },
      });
      tl.fromTo(glow, { opacity: 0.2 }, { opacity: 1, duration: 1, ease: "none" }, 0);
      tl.fromTo(
        reform,
        { opacity: 0, scale: 0.75, filter: "brightness(.3)" },
        { opacity: 1, scale: 1, filter: "brightness(1)", duration: 0.45, ease: "power2.inOut" },
        0.55,
      );
      objs.forEach((o, i) => {
        const dx = Number(o.dataset.dx);
        const dy = Number(o.dataset.dy);
        tl.fromTo(
          o,
          { x: () => dx * spread(), y: () => dy * spread(), rotation: 0, scale: 1, opacity: 0 },
          { opacity: 1, duration: 0.15, ease: "none" },
          i * 0.02,
        )
          // Spiral 90° inward, scale → 0.5
          .to(o, { x: () => -dy * spread() * 0.45, y: () => dx * spread() * 0.45, rotation: 90, scale: 0.5, duration: 0.4, ease: "power2.inOut" }, 0.3)
          // Dive into the core
          .to(o, { x: 0, y: 0, scale: 0.2, opacity: 0, duration: 0.3, ease: "power3.in" }, 0.7);
      });

      gsap.fromTo(
        button,
        { scale: 0.96 },
        {
          scale: 1,
          duration: 0.6,
          ease: ease.emphasis,
          scrollTrigger: { trigger: section, start: "top 30%", toggleActions: "play none none reverse" },
        },
      );
    }, section);
    return () => ctx.revert();
  }, []);
  return null;
}
