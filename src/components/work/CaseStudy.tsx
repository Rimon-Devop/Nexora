"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import { ProjectArt } from "@/components/art/ProjectArt";
import { mailto, type Project } from "@/content/site";
import { ease, Flip, gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/lib/tier";
import { useModal } from "@/lib/useModal";

/**
 * Case-study panel. The clicked preview expands into the panel's artwork with a
 * shared-element GSAP Flip (700 ms, emphasis ease, spec §6 Work preview).
 * Header content comes from the spec; the long-form case study is not written yet.
 */
export type CaseState = { project: Project; source: HTMLElement | null; flip: Flip.FlipState | null; opener: HTMLElement | null };

export function CaseStudy({ state, onClose }: { state: CaseState | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const shown = state;

  // The source rect was captured at click time; Flip from it into place.
  useLayoutEffect(() => {
    if (!state) return;
    const flipState = state.flip;
    {
      const panel = ref.current;
      const art = artRef.current;
      if (!panel || !art) return;
      closeRef.current?.focus({ preventScroll: true });
      if (prefersReducedMotion() || !flipState) {
        gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.15 });
        return;
      }
      gsap.fromTo(panel, { backgroundColor: "rgba(10,10,15,0)" }, { backgroundColor: "rgba(10,10,15,1)", duration: 0.4 });
      // Jump the panel artwork onto the clicked preview, then let it travel home.
      Flip.fit(art, flipState, { scale: true });
      gsap.to(art, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.7, ease: ease.emphasis, clearProps: "transform" });
      gsap.fromTo(panel.querySelectorAll("[data-case-copy]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, ease: ease.enter, stagger: 0.06, delay: 0.25 });
    }
  }, [state]);

  const close = useCallback(() => {
    const panel = ref.current;
    const opener = shown?.opener;
    const done = () => {
      onClose();
      opener?.focus({ preventScroll: true });
    };
    if (!panel) return done();
    gsap.to(panel, { opacity: 0, duration: prefersReducedMotion() ? 0.15 : 0.24, ease: ease.exit, onComplete: done });
  }, [shown, onClose]);

  useModal(!!shown, ref, close);

  if (!shown) return null;
  const p = shown.project;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-nx-bg"
    >
      <div className="nx-container flex items-center justify-between py-[18px] md:py-7">
        <span data-case-copy className="rounded-full bg-nx-surface px-3 py-1.5 text-[13px] text-nx-text-2">
          Concept project
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={close}
          className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-nx-accent bg-nx-accent/12 px-4 font-display text-[12px] font-medium tracking-[0.14em] md:px-[18px] md:text-[13px]"
        >
          CLOSE
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>
      </div>
      <div className="nx-container grid gap-10 pb-16 pt-4 lg:grid-cols-12 lg:gap-6 lg:pt-10">
        <div className="lg:col-span-6 lg:pr-10">
          <p data-case-copy className="type-label mb-4 text-nx-lavender">
            {p.num} — Case study
          </p>
          <h2 id="case-title" data-case-copy className="type-h2">
            {p.name}
          </h2>
          <p data-case-copy className="mt-6 font-display text-[clamp(24px,2.6vw,36px)] leading-[1.15] tracking-[-0.02em] text-nx-text-2">
            {p.line}
          </p>
          <dl data-case-copy className="mt-10 grid grid-cols-[auto_1fr] gap-x-8 gap-y-4 border-t border-nx-hairline pt-8 text-[15px]">
            <dt className="text-nx-text-4">Type</dt>
            <dd className="text-nx-text-2">{p.tag}</dd>
            <dt className="text-nx-text-4">Capabilities</dt>
            <dd className="text-nx-text-2">{p.capability.replace(/^Shows: /, "")}</dd>
            <dt className="text-nx-text-4">Identity</dt>
            <dd className="flex flex-wrap items-center gap-3 text-nx-text-2">
              {p.identity.palette.map((c) => (
                <span key={c.hex} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="size-4 rounded-full border border-nx-border" style={{ background: c.hex }} />
                  {c.name}
                </span>
              ))}
              <span className="text-nx-text-4">· {p.identity.motif}</span>
            </dd>
          </dl>
          <p data-case-copy className="mt-8 max-w-[52ch] text-[15px] text-nx-text-3">
            The full case study for this concept project is in preparation. Want something like it built for your product?
          </p>
          <div data-case-copy className="mt-8 flex flex-wrap items-center gap-6">
            <a href={mailto} className="nx-btn-primary h-14 px-[30px] text-[16px]">
              Start a project <span aria-hidden="true">↗</span>
            </a>
            <button type="button" onClick={close} className="nx-underline min-h-11 cursor-pointer font-display text-[16px]">
              Back to selected work
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div ref={artRef} data-tilt="card" className="overflow-hidden rounded-feature border border-nx-media-edge lg:ml-auto lg:max-w-[min(100%,calc((100vh-160px)*0.8))]">
            <ProjectArt kind={p.kind} ratio="4/5" />
          </div>
        </div>
      </div>
    </div>
  );
}
