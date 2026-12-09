import type { CSSProperties } from "react";
import { SculptureStill } from "@/components/art/SculptureStill";
import { heroLines, services } from "@/content/site";

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="nx-container relative flex flex-col pb-12 pt-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-6 lg:pt-14"
    >
      {/*
        Sculpture: above the headline below 1024. From 1024 it is the right column,
        centred at 72vw (spec §2.2): the right margin is solved from the container
        geometry so the left edge stays right of 52vw.
      */}
      <div
        className="mx-auto mb-4 w-[300px] max-w-full md:mb-8 md:w-[440px] lg:order-2 lg:ml-auto lg:mb-0 lg:mr-[calc(min(50vw,720px)-22vw-var(--nx-margin)-var(--art-w)/2)] lg:w-[var(--art-w)] lg:max-w-none lg:flex-none"
        style={{ "--art-w": "min(560px, 38vw)" } as CSSProperties}
      >
        <SculptureStill
          eager
          sizes="(min-width: 1024px) 600px, (min-width: 768px) 440px, 300px"
        />
      </div>

      <div className="relative z-[1] min-w-0 lg:order-1 lg:max-w-[760px] lg:flex-1">
        <p className="type-label mb-4 text-nx-lavender md:mb-7">Creative digital agency</p>
        <h1 id="hero-title" className="type-h1">
          {heroLines.map((line) => (
            <span key={line} className="block whitespace-nowrap pb-[0.04em]">
              {line}
            </span>
          ))}
        </h1>
        <p className="type-lead mt-5 max-w-[420px] text-nx-text-2 md:mt-9">
          Strategy, design and technology engineered to make an impact.
        </p>
        <div className="mt-7 flex flex-col gap-3 md:mt-10 md:flex-row md:flex-wrap md:items-center md:gap-7">
          <a
            href="#contact"
            className="nx-btn-primary h-14 text-[16px] md:h-auto md:px-[30px] md:py-5"
          >
            Start a project <span aria-hidden="true">↗</span>
          </a>
          <a
            href="#work"
            className="flex h-[52px] items-center justify-center rounded-full border border-nx-border font-display text-[15px] transition-colors duration-200 hover:border-nx-accent hover:text-nx-lavender md:h-auto md:rounded-none md:border-0 md:border-b md:border-nx-underline md:pb-1 md:text-[16px] md:hover:border-nx-lavender"
          >
            See selected work
          </a>
        </div>
      </div>

      {/* Disciplines rule + scroll cue */}
      <div className="mt-12 hidden basis-full justify-between gap-x-6 gap-y-2 border-t border-nx-hairline pt-5 text-[14px] text-nx-text-3 md:flex md:flex-wrap lg:order-3 lg:mt-6 lg:flex-nowrap">
        {services.map((s) => (
          <span key={s.kind}>{s.title}</span>
        ))}
        <span aria-hidden="true" className="text-nx-text-4">
          Scroll ↓
        </span>
      </div>
    </section>
  );
}
