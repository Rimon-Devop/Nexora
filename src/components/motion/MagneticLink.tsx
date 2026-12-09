"use client";

import { useEffect, useRef, type AnchorHTMLAttributes } from "react";
import { gsap } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * Primary button with magnetic pull (spec §6 Hover: ≤8 px, 12 px on the final
 * CTA). Full tier with a fine pointer only; touch gets the CSS pressed state.
 */
export function MagneticLink({
  strength = 8,
  className = "",
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { strength?: number }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() !== "full" || !matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      xTo(gsap.utils.clamp(-1, 1, dx) * strength);
      yTo(gsap.utils.clamp(-1, 1, dy) * strength);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [strength]);

  return (
    <a ref={ref} className={`${className} active:scale-[.98]`} {...rest}>
      {children}
    </a>
  );
}
