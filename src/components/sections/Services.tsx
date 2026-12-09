import { ServicesShowcase } from "@/components/services/ServicesShowcase";

export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="nx-container border-t border-nx-hairline py-14 md:border-t-0 md:py-[120px]"
    >
      <p className="type-label mb-3 text-nx-lavender md:mb-[18px]">03 — What we do</p>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-14">
        <h2 id="services-title" data-split className="type-h2">
          <span className="md:block">Four disciplines.</span> <span className="md:block">One core.</span>
        </h2>
        <p data-reveal className="max-w-[420px] text-[15px] text-nx-text-3 md:text-[17px]">
          <span className="md:hidden">The hero sculpture becomes four identities. Open one to see its visual come together.</span>
          <span className="hidden md:inline">
            The sculpture from the hero evolves into four distinct visual identities, each representing one of the ways
            Nexora builds.
          </span>
        </p>
      </div>
      <ServicesShowcase />
    </section>
  );
}
