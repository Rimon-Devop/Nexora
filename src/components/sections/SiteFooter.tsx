import { navLinks, services, site } from "@/content/site";

const colTitle = "type-label mb-1 text-nx-text-4 md:mb-1.5";

export function SiteFooter() {
  return (
    <footer className="border-t border-nx-hairline">
      <div className="nx-container pt-12 md:pt-[72px]">
        <div className="grid grid-cols-2 gap-x-5 gap-y-8 text-[15px] md:grid-cols-4 md:gap-6 lg:grid-cols-[repeat(auto-fit,minmax(180px,1fr))] lg:gap-10">
          <div className="hidden md:block">
            <p className={`${colTitle} md:mb-4`}>Studio</p>
            <p className="max-w-[240px] text-nx-text-2">Creative technology studio for ambitious brands and products.</p>
          </div>
          <nav id="site-nav" aria-label="Footer navigation" className="flex flex-col gap-2 md:gap-2.5">
            <p className={colTitle}>Navigation</p>
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="nx-underline self-start">
                {l.label}
              </a>
            ))}
          </nav>
          <div className="hidden flex-col gap-2.5 md:flex">
            <p className={colTitle}>Services</p>
            {services.map((s) => (
              <a key={s.kind} href="#services" className="nx-underline self-start">
                {s.title}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-2 md:gap-2.5">
            <p className={colTitle}>Social</p>
            {site.social.map((s) => (
              <a key={s.label} href={s.href} className="nx-underline self-start">
                {s.label}
              </a>
            ))}
          </div>
        </div>

        <div
          aria-hidden="true"
          className="mt-10 whitespace-nowrap font-display text-[86px] font-semibold leading-[0.8] tracking-[-0.055em] text-transparent md:mt-[72px] md:text-[clamp(80px,19vw,280px)] md:leading-[0.78]"
          style={{ WebkitTextStroke: "1px var(--nx-outline-word)" }}
        >
          NEXORA
        </div>

        <div className="mt-6 flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-nx-hairline py-5 text-[13px] text-nx-text-4 md:mt-0 md:py-7">
          <span>© 2026 Nexora. All rights reserved.</span>
          <span>Privacy / Imprint</span>
          <a href="#top" className="nx-underline text-nx-text-3">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
