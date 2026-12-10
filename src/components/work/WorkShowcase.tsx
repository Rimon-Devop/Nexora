"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectArt } from "@/components/art/ProjectArt";
import { CaseStudy, type CaseState } from "@/components/work/CaseStudy";
import { projects, type Project, type ProjectKind } from "@/content/site";
import { Flip, gsap } from "@/lib/gsap";
import { getTier } from "@/lib/tier";

/**
 * Selected work (spec §2.3, §6 Work preview).
 * 1024+: Orbit feature tile, index of five, preview column that cross-fades
 *        (240 ms) and trails the cursor vertically (lerp 0.15); focus moves it.
 * 768:   feature tile + 2-column previews.
 * <768:  five swipe cards (300 px, snap) with "n / 5" and progress.
 * Any project opens its case-study panel with a shared-element Flip (700 ms).
 */
export function WorkShowcase() {
  const [feature, ...rest] = projects;
  const [active, setActive] = useState<ProjectKind>(feature.kind);
  const [open, setOpen] = useState<CaseState | null>(null);
  const show = (project: Project, source: HTMLElement | null, opener: HTMLElement | null) =>
    setOpen({ project, source, flip: source ? Flip.getState(source) : null, opener });
  const activeProject = projects.find((p) => p.kind === active)!;

  const listRef = useRef<HTMLOListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);

  // Preview trails the cursor vertically within its column.
  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    const column = columnRef.current;
    if (!list || !preview || !column || getTier() !== "full") return;
    let target = 0;
    let current = 0;
    const clampY = (y: number) => gsap.utils.clamp(0, Math.max(0, column.offsetHeight - preview.offsetHeight), y);
    const tick = () => {
      current += (target - current) * 0.15;
      if (Math.abs(target - current) < 0.1) current = target;
      preview.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
    };
    const move = (e: PointerEvent) => {
      const r = column.getBoundingClientRect();
      target = clampY(e.clientY - r.top - preview.offsetHeight / 2);
    };
    const focus = (e: FocusEvent) => {
      const row = (e.target as HTMLElement).closest("li");
      if (!row) return;
      target = clampY(row.offsetTop + row.offsetHeight / 2 - preview.offsetHeight / 2);
    };
    gsap.ticker.add(tick);
    list.addEventListener("pointermove", move);
    list.addEventListener("focusin", focus);
    return () => {
      gsap.ticker.remove(tick);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("focusin", focus);
    };
  }, []);

  const openCase = (project: Project, e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    const source = (e.currentTarget.querySelector("[data-art]") as HTMLElement) ?? e.currentTarget;
    show(project, source, e.currentTarget);
  };

  return (
    <>
      <div className="nx-container">
        {/* Feature tile (768+) */}
        <a
          href={`#case-${feature.kind}`}
          onClick={(e) => openCase(feature, e)}
          data-reveal
          data-tilt="flat"
          className="group relative hidden aspect-[16/8] overflow-hidden rounded-feature border border-nx-media-edge bg-[#0B1026] md:block"
        >
          <div data-art className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.02]">
            <ProjectArt kind="orbit" />
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-nx-bg/0 from-50% to-nx-bg/90" />
          <div className="absolute inset-x-[clamp(20px,4vw,48px)] bottom-[clamp(20px,3vw,40px)] flex items-end justify-between gap-4">
            <div>
              <p className="mb-2.5 text-[14px] text-nx-text-2">{feature.featureMeta}</p>
              <span className="block font-display text-[clamp(28px,3.6vw,52px)] font-medium leading-none tracking-[-0.03em]">
                {feature.line}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="flex size-14 flex-none items-center justify-center rounded-full bg-nx-text text-[22px] text-nx-bg transition-transform duration-300 group-hover:rotate-45 group-hover:scale-105 lg:size-[72px] lg:text-[24px]"
            >
              ↗
            </span>
          </div>
        </a>

        {/* Index + preview column (1024+) */}
        <div className="mt-14 hidden items-stretch gap-12 lg:flex">
          <ol ref={listRef} className="min-w-0 flex-[999_1_560px] self-start border-t border-nx-hairline">
            {projects.map((p) => {
              const on = p.kind === active;
              return (
                <li key={p.kind} className="border-b border-nx-hairline">
                  <a
                    href={`#case-${p.kind}`}
                    onMouseEnter={() => setActive(p.kind)}
                    onFocus={() => setActive(p.kind)}
                    onClick={(e) => {
                      setActive(p.kind);
                      e.preventDefault();
                      show(p, previewRef.current?.querySelector<HTMLElement>(`[data-art="${p.kind}"]`) ?? null, e.currentTarget);
                    }}
                    aria-describedby="work-preview-caption"
                    className={`group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-5 rounded-row px-4 py-[26px] transition-colors duration-[240ms] ${on ? "bg-nx-surface/90" : "hover:bg-nx-surface/90"}`}
                  >
                    <span className={`font-display text-[14px] transition-colors ${on ? "text-nx-lavender" : "text-nx-text-4"}`}>{p.num}</span>
                    <span
                      className={`font-display text-[clamp(26px,3.2vw,46px)] font-medium leading-[1.05] tracking-[-0.03em] transition-colors duration-[240ms] ${on ? "text-nx-text" : "text-nx-text-4"}`}
                    >
                      {p.name}
                    </span>
                    <span className="flex items-center gap-4 text-right text-[14px] text-nx-text-3">
                      {p.tag}
                      <span aria-hidden="true" className={`text-nx-text transition-opacity duration-[240ms] ${on ? "opacity-100" : "opacity-0"}`}>
                        ↗
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
          <div ref={columnRef} className="relative max-w-[440px] flex-[1_1_360px]">
            <div ref={previewRef} className="will-change-transform">
              <div data-tilt="card" className="relative aspect-[4/5] overflow-hidden rounded-preview border border-nx-media-edge bg-nx-bg">
                {projects.map((p) => (
                  <div
                    key={p.kind}
                    data-art={p.kind}
                    className="absolute inset-0 transition-[opacity,transform] duration-[240ms] ease-[cubic-bezier(.2,.7,.1,1)]"
                    style={{ opacity: p.kind === active ? 1 : 0, transform: p.kind === active ? "scale(1)" : "scale(1.04)" }}
                  >
                    <ProjectArt kind={p.kind} />
                  </div>
                ))}
              </div>
              <div id="work-preview-caption" aria-live="polite">
                <p className="mx-1 mt-4 font-display text-[22px] font-medium tracking-[-0.02em]">{activeProject.name}</p>
                <p className="mx-1 mt-1 text-[15px] text-nx-text-2">{activeProject.line}</p>
                <p className="mx-1 mt-1 text-[13px] text-nx-lavender">{activeProject.capability}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Two-column previews (768–1023) */}
        <ul className="mt-10 hidden grid-cols-2 gap-x-5 gap-y-10 md:grid lg:hidden">
          {rest.map((p) => (
            <li key={p.kind} data-reveal>
              <ProjectCard project={p} ratio="4/5" onOpen={openCase} />
            </li>
          ))}
        </ul>
      </div>

      <SwipeCards onOpen={openCase} />

      <CaseStudy state={open} onClose={() => setOpen(null)} />
    </>
  );
}

function SwipeCards({ onOpen }: { onOpen: (p: Project, e: React.MouseEvent<HTMLElement>) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const card = el.firstElementChild as HTMLElement | null;
        if (!card) return;
        const step = card.offsetWidth + 12;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
        setIndex(atEnd ? projects.length - 1 : Math.round(el.scrollLeft / step));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="md:hidden">
      <ul
        ref={ref}
        aria-label="Concept projects"
        className="nx-no-scrollbar mt-7 flex snap-x snap-mandatory scroll-px-margin gap-3 overflow-x-auto overscroll-x-contain px-margin"
      >
        {projects.map((p) => (
          <li key={p.kind} className="flex-[0_0_300px] snap-start">
            <ProjectCard project={p} ratio="300/360" onOpen={onOpen} />
          </li>
        ))}
      </ul>
      <div className="mx-margin mt-5 flex items-center justify-between text-[14px] text-nx-text-3">
        <span>
          {index + 1} / {projects.length} · Swipe the concept projects
        </span>
        <span aria-hidden="true" className="flex gap-1.5">
          {projects.map((p, i) => (
            <span
              key={p.kind}
              className={`h-[3px] rounded-sm transition-all duration-[240ms] ${i === index ? "w-[22px] bg-nx-accent" : "w-2 bg-nx-underline"}`}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  ratio,
  onOpen,
}: {
  project: Project;
  ratio: string;
  onOpen: (p: Project, e: React.MouseEvent<HTMLElement>) => void;
}) {
  return (
    <a href={`#case-${project.kind}`} onClick={(e) => onOpen(project, e)} className="group block active:scale-[.98] transition-transform">
      <div data-art data-tilt="card" className="overflow-hidden rounded-[22px] border border-nx-media-edge transition-colors duration-200 group-hover:border-nx-border md:rounded-preview">
        <ProjectArt kind={project.kind} ratio={ratio} />
      </div>
      <p className="mx-1 mt-3 font-display text-[22px] font-medium tracking-[-0.02em]">{project.name}</p>
      <p className="mx-1 mt-0.5 text-[13px] text-nx-text-3">{project.tag}</p>
    </a>
  );
}
