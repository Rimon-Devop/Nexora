import type { CSSProperties } from "react";
import { HeroStill } from "@/components/art/HeroStill";
import { MagneticLink } from "@/components/motion/MagneticLink";
import { heroLines, services } from "@/content/site";

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="nx-container relative flex flex-col pb-12 pt-2 lg:flex-row lg:flex-wrap lg:items-center lg:gap-6 lg:pt-14"
    >
      {/*
        Sculpture slot: above the headline below 1024. From 1024 it is the right
        column, centred at 72vw (spec §2.2); the right margin is solved from the
        container geometry so the left edge stays right of 52vw. The WebGL scene
        reads this element's rect to place the live sculpture.
      */}
      <div
        data-hero-slot
        className="mx-auto mb-4 w-[300px] max-w-full md:mb-8 md:w-[440px] lg:order-2 lg:mb-0 lg:ml-auto lg:mr-[calc(min(50vw,720px)-22vw-var(--nx-margin)-var(--art-w)/2)] lg:w-[var(--art-w)] lg:max-w-none lg:flex-none"
        style={{ "--art-w": "min(560px, 38vw)" } as CSSProperties}
      >
        <HeroStill sizes="(min-width: 1024px) 560px, (min-width: 768px) 440px, 300px" />
      </div>

      <div className="relative z-[1] min-w-0 lg:order-1 lg:max-w-[760px] lg:flex-1">
        <p data-intro className="type-label mb-4 text-nx-lavender md:mb-7" style={{ "--d": "400ms" } as CSSProperties}>
          Creative digital agency
        </p>
        <h1 id="hero-title" className="type-h1">
          {heroLines.map((line, i) => (
            <span key={line} className="nx-line">
              <span style={{ "--i": i } as CSSProperties}>{line}</span>
            </span>
          ))}
        </h1>
        <p data-intro className="type-lead mt-5 max-w-[420px] text-nx-text-2 md:mt-9" style={{ "--d": "1400ms" } as CSSProperties}>
          Strategy, design and technology engineered to make an impact.
        </p>
        <div
          data-intro
          className="mt-7 flex flex-col gap-3 md:mt-10 md:flex-row md:flex-wrap md:items-center md:gap-7"
          style={{ "--d": "1550ms" } as CSSProperties}
        >
          <MagneticLink href="#contact" strength={8} className="nx-btn-primary h-14 text-[16px] md:h-auto md:px-[30px] md:py-5">
            Start a project <span aria-hidden="true">↗</span>
          </MagneticLink>
          <a
            href="#work"
            className="nx-tap flex h-[52px] items-center justify-center rounded-full border border-nx-border font-display text-[15px] transition-colors duration-200 hover:border-nx-accent hover:text-nx-lavender active:scale-[.98] md:h-auto md:rounded-none md:border-0 md:border-b md:border-nx-underline md:pb-1 md:text-[16px] md:hover:border-nx-lavender"
          >
            See selected work
          </a>
        </div>
      </div>

      <div
        data-intro
        className="mt-12 hidden basis-full justify-between gap-x-6 gap-y-2 border-t border-nx-hairline pt-5 text-[14px] text-nx-text-3 md:flex md:flex-wrap lg:order-3 lg:mt-6 lg:flex-nowrap"
        style={{ "--d": "1700ms" } as CSSProperties}
      >
        {services.map((s) => (
          <a key={s.kind} href="#services" className="nx-underline hover:text-nx-text">
            {s.title}
          </a>
        ))}
        <a href="#work" aria-label="Scroll to selected work" className="nx-link text-nx-text-4">
          Scroll ↓
        </a>
      </div>
    </section>
  );
}
