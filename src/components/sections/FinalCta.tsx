import { SculptureStill } from "@/components/art/SculptureStill";
import { mailto, site } from "@/content/site";

/** The only centred section (spec §1 Layout). Shows the re-formed sculpture still. */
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
      <SculptureStill
        glow="cta"
        bright
        sizes="(min-width: 768px) 440px, 240px"
        className="mx-auto mb-2 w-[240px] md:-mb-[60px] md:w-[min(440px,80%)]"
      />
      <p className="type-label relative mb-4 text-nx-lavender md:mb-6">Have an ambitious idea?</p>
      <h2
        id="contact-title"
        className="relative mx-auto max-w-[1100px] font-display text-[52px] font-medium leading-[0.98] tracking-[-0.04em] md:text-[clamp(44px,7.4vw,112px)] md:leading-[0.95]"
      >
        Let&apos;s make it real.
      </h2>
      <p className="type-lead relative mx-auto mt-5 max-w-[460px] text-nx-text-2 md:mt-7">
        Let&apos;s create something extraordinary together.
      </p>
      <a
        href={mailto}
        className="nx-btn-primary relative mt-8 flex h-[60px] w-full text-[15px] uppercase tracking-[0.12em] md:mt-12 md:inline-flex md:h-auto md:w-auto md:px-10 md:py-6 md:text-[18px] md:normal-case md:tracking-normal"
      >
        Start a project <span aria-hidden="true">↗</span>
      </a>
      <p className="relative mt-5 text-[15px] text-nx-text-3 md:mt-8">
        <span className="hidden md:inline">Or write to </span>
        <a href={mailto} className="nx-link md:border-b md:border-nx-underline md:text-nx-text">
          {site.email}
        </a>
      </p>
    </section>
  );
}
