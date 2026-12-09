import { Wordmark } from "@/components/Wordmark";
import { mailto, site } from "@/content/site";

/**
 * Static header. The full-screen menu, hide-on-scroll and glass state arrive
 * in build step 2; until then MENU jumps to the footer navigation.
 */
export function SiteHeader() {
  return (
    <header className="nx-container flex items-center justify-between gap-6 py-[18px] md:py-7">
      <a href="#top" className="nx-link text-[19px] md:text-[22px]" aria-label="NEXORA, back to top">
        <Wordmark />
      </a>
      <div className="flex items-center gap-7">
        <a href={mailto} className="nx-link hidden text-[14px] text-nx-text-3 lg:inline">
          {site.email}
        </a>
        <a
          href="#site-nav"
          className="flex min-h-11 items-center gap-2.5 rounded-full border border-nx-border bg-nx-surface/60 px-4 font-display text-[12px] font-medium tracking-[0.14em] transition-colors duration-200 hover:border-nx-accent hover:text-nx-lavender md:gap-3 md:px-[18px] md:text-[13px]"
        >
          MENU
          <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M0 1h18M0 6h18M6 11h12" />
          </svg>
        </a>
      </div>
    </header>
  );
}
