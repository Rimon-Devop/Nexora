import type { CSSProperties } from "react";
import Image from "next/image";
import { ServiceArt } from "@/components/art/ServiceArt";
import { CtaMotion } from "@/components/motion/CtaMotion";
import { MagneticLink } from "@/components/motion/MagneticLink";
import { mailto, site, type ServiceKind } from "@/content/site";
import heroSculpture from "../../../public/images/hero-sculpture.webp";

const corners: { kind: ServiceKind; dx: number; dy: number }[] = [
  { kind: "web", dx: -1, dy: -1 },
  { kind: "ux", dx: 1, dy: -1 },
  { kind: "motion", dx: -1, dy: 1 },
  { kind: "ai", dx: 1, dy: 1 },
];

const mask: CSSProperties = { WebkitMaskImage: "radial-gradient(circle,#000 52%,transparent 70%)", maskImage: "radial-gradient(circle,#000 52%,transparent 70%)" };

/** The only centred section (spec §1). Sequence 2 converges the four objects back into the sculpture. */
export function FinalCta() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="nx-container relative overflow-x-clip border-t border-nx-hairline py-20 text-center md:border-t-0 md:pb-[140px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full md:hidden"
        style={{ background: "radial-gradient(circle, rgba(135,101,255,.35), rgba(10,10,15,0) 65%)" }}
      />
      <div data-cta-slot aria-hidden="true" className="relative mx-auto mb-2 aspect-square w-[240px] md:-mb-[60px] md:w-[min(440px,80%)]">
        <div data-cta-still className="absolute inset-0">
          <div
            data-cta-glow
            className="absolute -inset-[10%] rounded-full"
            style={{ background: "radial-gradient(circle, rgba(135,101,255,.55), rgba(10,10,15,0) 65%)" }}
          />
          <div data-cta-reform className="absolute inset-0">
            <Image
              src={heroSculpture}
              alt=""
              sizes="(min-width: 768px) 440px, 240px"
              className="relative size-full object-cover"
              style={{ ...mask, filter: "brightness(1.15)" }}
            />
          </div>
          {corners.map((c) => (
            <div key={c.kind} data-cta-obj data-dx={c.dx} data-dy={c.dy} className="absolute left-[38%] top-[38%] w-[24%] opacity-0">
              <ServiceArt kind={c.kind} bare />
            </div>
          ))}
        </div>
      </div>
      <p data-reveal className="type-label relative mb-4 text-nx-lavender md:mb-6">
        Have an ambitious idea?
      </p>
      <h2
        id="contact-title"
        data-split
        className="relative mx-auto max-w-[1100px] font-display text-[52px] font-medium leading-[0.98] tracking-[-0.04em] md:text-[clamp(44px,7.4vw,112px)] md:leading-[0.95]"
      >
        Let&apos;s make it real.
      </h2>
      <p data-reveal className="type-lead relative mx-auto mt-5 max-w-[460px] text-nx-text-2 md:mt-7">
        Let&apos;s create something extraordinary together.
      </p>
      <div data-cta-button className="relative mt-8 md:mt-12">
        <MagneticLink
          href={mailto}
          strength={12}
          className="nx-btn-primary flex h-[60px] w-full text-[15px] uppercase tracking-[0.12em] md:inline-flex md:h-auto md:w-auto md:px-10 md:py-6 md:text-[18px] md:normal-case md:tracking-normal"
        >
          Start a project <span aria-hidden="true">↗</span>
        </MagneticLink>
      </div>
      <p className="relative mt-5 text-[15px] text-nx-text-3 md:mt-8">
        <span className="hidden md:inline">Or write to </span>
        <a href={mailto} className="nx-link md:border-b md:border-nx-underline md:text-nx-text">
          {site.email}
        </a>
      </p>
      <CtaMotion />
    </section>
  );
}
