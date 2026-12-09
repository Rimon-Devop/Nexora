"use client";

import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * About (spec §6): words brighten from --nx-text-4 to --nx-text-2 as the reading
 * line passes; the two key phrases end at --nx-text. Image parallax ±60 px.
 */
export function AboutMotion() {
  useEffect(() => {
    if (getTier() === "still") return;
    const section = document.getElementById("about");
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const words = section.querySelectorAll<HTMLElement>("[data-word]");
      const css = getComputedStyle(document.documentElement);
      const c = (v: string) => css.getPropertyValue(v).trim();
      gsap.set(words, { color: c("--nx-text-4") });
      const tl = gsap.timeline({
        scrollTrigger: { trigger: section.querySelector("[data-statement]"), start: "top 75%", end: "bottom 45%", scrub: 0.5 },
      });
      words.forEach((w, i) => {
        tl.to(w, { color: w.dataset.word === "key" ? c("--nx-text") : c("--nx-text-2"), duration: 1, ease: "none" }, i * 0.35);
      });
      const img = section.querySelector("[data-parallax]");
      if (img) {
        gsap.fromTo(img, { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
      }
    });
    return () => mm.revert();
  }, []);
  return null;
}
