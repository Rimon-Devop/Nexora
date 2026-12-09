"use client";

import { useEffect } from "react";
import { ease, gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * Page-wide motion (spec §6):
 *  - [data-split] H2s split by rendered line; each line rises 105% through an
 *    overflow mask, 650 ms, 85 ms stagger, once at 80% vh; re-split on resize.
 *  - [data-reveal] body blocks: opacity only, once at 80% vh.
 *  - Hero DOM sequence (light tier, and WebGL fallback): the layered still opens
 *    over the first 100 vh — shell parts, ribbons stretch, core ignites, the four
 *    service objects emerge to the diamond.
 * The still tier (reduced motion) gets none of it: final states on arrival.
 */
export function MotionRoot() {
  useEffect(() => {
    const tier = getTier();
    if (tier === "still") return;
    const root = document.documentElement;

    const ctx = gsap.context(() => {
      // Body reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (ScrollTrigger.isInViewport(el, 0.05)) {
          el.dataset.revealed = "";
          return;
        }
        ScrollTrigger.create({
          trigger: el,
          start: "top 80%",
          once: true,
          onEnter: () => {
            el.dataset.revealed = "";
            gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: ease.enter, clearProps: "opacity" });
          },
        });
      });
      root.dataset.motion = "on";

      // Heading line reveals
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        if (ScrollTrigger.isInViewport(el, 0.05)) return;
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.65,
              ease: ease.enter,
              stagger: 0.085,
              scrollTrigger: { trigger: el, start: "top 80%", once: true },
            }),
        });
      });
    });

    // Hero opening sequence on the DOM still (768+)
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const art = document.querySelector<HTMLElement>("[data-hero-still]");
      if (!art) return;
      const q = gsap.utils.selector(art);
      const size = () => art.offsetWidth;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { start: 0, end: () => innerHeight, scrub: 0.6, invalidateOnRefresh: true },
      });
      // Phase 1 — open (0→25 vh)
      tl.to(q("[data-h-half=left]"), { xPercent: -6, rotation: -4, duration: 0.25, ease: "power2.in" }, 0)
        .to(q("[data-h-half=right]"), { xPercent: 6, rotation: 4, duration: 0.25, ease: "power2.in" }, 0)
        .to(q("[data-h-rib]"), { opacity: 1, duration: 0.25 }, 0.05)
        // Phase 2 — reveal (25→50 vh)
        .to(q("[data-h-half=left]"), { xPercent: -24, rotation: -16, opacity: 0.3, duration: 0.25, ease: "power2.inOut" }, 0.25)
        .to(q("[data-h-half=right]"), { xPercent: 24, rotation: 16, opacity: 0.3, duration: 0.25, ease: "power2.inOut" }, 0.25)
        .to(q("[data-h-rib]"), { scaleX: 1.9, rotation: "-=18", opacity: 0.6, duration: 0.25, ease: "power2.inOut" }, 0.25)
        .fromTo(q("[data-h-core]"), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.25, duration: 0.25, ease: "power2.inOut" }, 0.25)
        .to(q("[data-h-glow]"), { scale: 1.2, duration: 0.25 }, 0.25)
        // Phase 3 — emerge (50→75 vh), 6% stagger
        .fromTo(
          q("[data-h-obj]"),
          { opacity: 0, scale: 0.3, x: 0, y: 0 },
          {
            opacity: 1,
            scale: 1,
            x: (_: number, el: HTMLElement) => (parseFloat(el.dataset.dx!) / 100) * size(),
            y: (_: number, el: HTMLElement) => (parseFloat(el.dataset.dy!) / 100) * size(),
            duration: 0.25,
            ease: "expo.out",
            stagger: 0.015,
          },
          0.5,
        );
    });

    return () => {
      ctx.revert();
      mm.revert();
      delete root.dataset.motion;
    };
  }, []);
  return null;
}
