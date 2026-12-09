/**
 * Phones only (spec §7): floating "Have a project in mind?" pill after the hero.
 * Rendered as the last child of the post-hero wrapper with position: sticky, so
 * it pins to the viewport bottom once the hero is gone and parks before the
 * final CTA, without JavaScript.
 */
export function ProjectPill() {
  return (
    <div className="pointer-events-none sticky bottom-4 z-20 mb-6 px-margin md:hidden">
      <a
        href="#contact"
        className="pointer-events-auto flex h-14 items-center justify-between rounded-full border border-nx-border bg-nx-surface/85 pl-[22px] pr-2 font-display text-[15px] shadow-[0_12px_40px_rgba(0,0,0,.5)] backdrop-blur-[14px]"
      >
        Have a project in mind?
        <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-nx-accent text-nx-bg">
          ↗
        </span>
      </a>
    </div>
  );
}
