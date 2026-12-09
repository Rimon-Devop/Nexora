import { ProjectArt } from "@/components/art/ProjectArt";
import { projects, type Project } from "@/content/site";

/** Placeholder target until case-study pages exist (build step 3). */
const caseStudyHref = "#work";

export function SelectedWork() {
  const [feature, ...rest] = projects;
  const active = feature; // Static first state; hover/focus selection arrives in step 3.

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
            <h2 id="work-title" className="type-h2">
              <span className="md:block">Digital products</span> <span className="md:block">&amp; platforms</span>
            </h2>
          </div>
          <p className="hidden max-w-[360px] text-nx-text-3 md:block">
            Concept projects, each with its own identity and a full case study behind it.
          </p>
        </div>

        {/* Feature tile (768+) */}
        <a
          href={caseStudyHref}
          className="group relative hidden aspect-[16/8] overflow-hidden rounded-feature border border-nx-media-edge bg-[#0B1026] md:block"
        >
          <ProjectArt kind="orbit" className="absolute inset-0" />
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
              className="flex size-14 flex-none items-center justify-center rounded-full bg-nx-text text-[22px] text-nx-bg transition-transform duration-300 group-hover:scale-105 lg:size-[72px] lg:text-[24px]"
            >
              ↗
            </span>
          </div>
        </a>

        {/* Index + preview column (1024+) */}
        <div className="mt-14 hidden items-start gap-12 lg:flex">
          <ol className="min-w-0 flex-[999_1_560px] border-t border-nx-hairline">
            {projects.map((p) => {
              const isActive = p.kind === active.kind;
              return (
                <li key={p.kind} className="border-b border-nx-hairline">
                  <a
                    href={caseStudyHref}
                    aria-current={isActive ? "true" : undefined}
                    className="group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-5 rounded-row px-4 py-[26px] transition-colors duration-200 hover:bg-nx-surface/90 focus-visible:bg-nx-surface/90"
                  >
                    <span className="font-display text-[14px] text-nx-text-4">{p.num}</span>
                    <span
                      className={`font-display text-[clamp(26px,3.2vw,46px)] font-medium leading-[1.05] tracking-[-0.03em] transition-colors duration-200 group-hover:text-nx-text group-focus-visible:text-nx-text ${
                        isActive ? "text-nx-text" : "text-nx-text-4"
                      }`}
                    >
                      {p.name}
                    </span>
                    <span className="text-right text-[14px] text-nx-text-3">{p.tag}</span>
                  </a>
                </li>
              );
            })}
          </ol>
          <div className="max-w-[440px] flex-[1_1_360px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-preview border border-nx-media-edge bg-nx-bg">
              {projects.map((p) => (
                <div
                  key={p.kind}
                  className="absolute inset-0"
                  style={{
                    opacity: p.kind === active.kind ? 1 : 0,
                    transform: p.kind === active.kind ? "scale(1)" : "scale(1.04)",
                  }}
                >
                  <ProjectArt kind={p.kind} />
                </div>
              ))}
            </div>
            <p className="mx-1 mt-4 font-display text-[22px] font-medium tracking-[-0.02em]">{active.name}</p>
            <p className="mx-1 mt-1 text-[15px] text-nx-text-2">{active.line}</p>
            <p className="mx-1 mt-1 text-[13px] text-nx-lavender">{active.capability}</p>
          </div>
        </div>

        {/* Two-column previews (768–1023) */}
        <ul className="mt-10 hidden grid-cols-2 gap-x-5 gap-y-10 md:grid lg:hidden">
          {rest.map((p) => (
            <li key={p.kind}>
              <ProjectCard project={p} ratio="4/5" />
            </li>
          ))}
        </ul>
      </div>

      {/* Swipe cards (< 768) */}
      <div className="md:hidden">
        <ul
          aria-label="Concept projects"
          className="nx-no-scrollbar mt-7 flex snap-x snap-mandatory scroll-px-margin gap-3 overflow-x-auto px-margin"
        >
          {projects.map((p) => (
            <li key={p.kind} className="flex-[0_0_300px] snap-start">
              <ProjectCard project={p} ratio="300/360" />
            </li>
          ))}
        </ul>
        <div className="mx-margin mt-5 flex items-center justify-between text-[14px] text-nx-text-3">
          <span>1 / {projects.length} · Swipe the concept projects</span>
          <span aria-hidden="true" className="flex gap-1.5">
            {projects.map((p, i) => (
              <span key={p.kind} className={`h-[3px] rounded-sm ${i === 0 ? "w-[22px] bg-nx-accent" : "w-2 bg-nx-underline"}`} />
            ))}
          </span>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, ratio }: { project: Project; ratio: string }) {
  return (
    <a href={caseStudyHref} className="group block">
      <div className="overflow-hidden rounded-[22px] border border-nx-media-edge transition-colors duration-200 group-hover:border-nx-border md:rounded-preview">
        <ProjectArt kind={project.kind} ratio={ratio} />
      </div>
      <p className="mx-1 mt-3 font-display text-[22px] font-medium tracking-[-0.02em]">{project.name}</p>
      <p className="mx-1 mt-0.5 text-[13px] text-nx-text-3">{project.tag}</p>
    </a>
  );
}
