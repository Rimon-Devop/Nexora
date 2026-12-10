"use client";

import { useEffect } from "react";
import { prefersReducedMotion } from "@/lib/tier";

/**
 * Gives every `[data-tilt]` element real perspective depth, on every tier.
 *
 * - Fine pointer over the element: it turns toward the cursor (±9° / ±12°).
 * - Otherwise it is never still: a slow idle sway, plus a scroll term so cards
 *   enter tilted back and settle flat at the centre of the viewport.
 *
 * Writes CSS variables only (--rx, --ry in degrees, --gx/--gy glare position),
 * which `[data-tilt]` and its `[data-z]` layers turn into rotation, layer
 * parallax and a moving specular glare (globals.css). One rAF loop for the
 * whole page, limited to elements on screen; nothing runs with reduced motion.
 */
export function DepthField() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const fine = matchMedia("(pointer: fine)").matches;
    type S = { rx: number; ry: number; gx: number; gy: number; ph: number; hover: boolean; px: number; py: number; seen: boolean };
    const state = new Map<HTMLElement, S>();
    const visible = new Set<HTMLElement>();

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? visible.add(e.target as HTMLElement) : visible.delete(e.target as HTMLElement))),
      { rootMargin: "120px" },
    );
    const onEnter = (e: PointerEvent) => {
      const s = state.get(e.currentTarget as HTMLElement);
      if (s && e.pointerType === "mouse") s.hover = true;
    };
    const onMove = (e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      const s = state.get(el);
      if (!s || e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      s.hover = true;
      s.px = (e.clientX - r.left) / r.width;
      s.py = (e.clientY - r.top) / r.height;
    };
    const onLeave = (e: PointerEvent) => {
      const s = state.get(e.currentTarget as HTMLElement);
      if (s) s.hover = false;
    };

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-tilt]").forEach((el) => {
        if (state.has(el)) return;
        state.set(el, { rx: 0, ry: 0, gx: 30, gy: 20, ph: Math.random() * 6.28, hover: false, px: 0.5, py: 0.5, seen: false });
        io.observe(el);
        if (fine) {
          el.addEventListener("pointerenter", onEnter);
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);
        }
      });
      state.forEach((_, el) => {
        if (!el.isConnected) {
          state.delete(el);
          visible.delete(el);
          io.unobserve(el);
        }
      });
    };
    scan();
    let pending = 0;
    const mo = new MutationObserver(() => {
      if (!pending) pending = requestAnimationFrame(() => ((pending = 0), scan()));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;
      const vh = innerHeight;
      const k = 1 - Math.exp(-6 * dt);
      visible.forEach((el) => {
        const s = state.get(el);
        if (!s) return;
        const flat = el.dataset.tilt === "flat";
        let tx: number;
        let ty: number;
        if (s.hover) {
          tx = (0.5 - s.py) * (flat ? 6 : 18);
          ty = (s.px - 0.5) * (flat ? 8 : 24);
        } else {
          const r = el.getBoundingClientRect();
          const c = Math.max(-1, Math.min(1, (r.top + r.height / 2) / vh - 0.5));
          tx = Math.sin(t * 0.55 + s.ph) * 2.6 + c * (flat ? -4 : -9);
          ty = Math.sin(t * 0.42 + s.ph * 1.3) * 4.2;
        }
        s.rx += (tx - s.rx) * k;
        s.ry += (ty - s.ry) * k;
        s.gx += ((s.hover ? s.px * 100 : 50 + s.ry * 6) - s.gx) * k;
        s.gy += ((s.hover ? s.py * 100 : 30 - s.rx * 6) - s.gy) * k;
        el.style.setProperty("--rx", s.rx.toFixed(3));
        el.style.setProperty("--ry", s.ry.toFixed(3));
        el.style.setProperty("--gx", `${s.gx.toFixed(1)}%`);
        el.style.setProperty("--gy", `${s.gy.toFixed(1)}%`);
      });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pending);
      mo.disconnect();
      io.disconnect();
      state.forEach((_, el) => {
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      });
    };
  }, []);
  return null;
}
