import { WorkShowcase } from "@/components/work/WorkShowcase";

export function SelectedWork() {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="border-t border-nx-hairline pb-12 pt-14 md:border-t-0 md:pb-20 md:pt-[120px]"
    >
      <div className="nx-container">
        <div className="flex flex-wrap items-end justify-between gap-6 md:mb-12">
          <div>
            <p className="type-label mb-3 text-nx-lavender md:mb-[18px]">02 — Selected work</p>
            <h2 id="work-title" data-split className="type-h2">
              <span className="md:block">Digital products</span> <span className="md:block">&amp; platforms</span>
            </h2>
          </div>
          <p data-reveal className="hidden max-w-[360px] text-nx-text-3 md:block">
            Concept projects, each with its own identity and a full case study behind it.
          </p>
        </div>
      </div>
      <WorkShowcase />
    </section>
  );
}
