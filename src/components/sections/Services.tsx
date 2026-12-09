import { ServiceArt } from "@/components/art/ServiceArt";
import { services } from "@/content/site";

/**
 * Static first state: Web development is active. Hover/focus/scroll activation
 * and the 3D landing arrive in steps 3 and 6.
 */
const activeKind = services[0].kind;

export function Services() {
  return (
    <section
      id="services"
      aria-labelledby="services-title"
      className="nx-container border-t border-nx-hairline py-14 md:border-t-0 md:py-[120px]"
    >
      <p className="type-label mb-3 text-nx-lavender md:mb-[18px]">03 — What we do</p>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-14">
        <h2 id="services-title" className="type-h2">
          <span className="md:block">Four disciplines.</span> <span className="md:block">One core.</span>
        </h2>
        <p className="max-w-[420px] text-[15px] text-nx-text-3 md:text-[17px]">
          <span className="md:hidden">The hero sculpture becomes four identities. Open one to see its visual come together.</span>
          <span className="hidden md:inline">
            The sculpture from the hero evolves into four distinct visual identities, each representing one of the ways
            Nexora builds.
          </span>
        </p>
      </div>

      {/* 768+: stage + always-open rows (stage wraps above the list below 1024) */}
      <div className="hidden flex-wrap items-start gap-14 md:flex">
        <div className="relative box-border w-full max-w-[540px] flex-[1_1_420px] rounded-feature border border-nx-hairline p-6 lg:sticky lg:top-24"
          style={{ background: "radial-gradient(70% 70% at 50% 45%, #16152A, #0A0A0F 75%)" }}
        >
          <div className="relative aspect-square">
            {services.map((s) => (
              <div
                key={s.kind}
                className="absolute inset-0"
                style={{
                  opacity: s.kind === activeKind ? 1 : 0,
                  transform: s.kind === activeKind ? "scale(1)" : "scale(.86) rotate(-8deg)",
                }}
              >
                <ServiceArt kind={s.kind} active={s.kind === activeKind} />
              </div>
            ))}
          </div>
        </div>

        <ol className="min-w-0 flex-[999_1_480px] border-t border-nx-hairline">
          {services.map((s) => {
            const on = s.kind === activeKind;
            return (
              <li key={s.kind} className="border-b border-nx-hairline">
                <div className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-6 py-7">
                  <div
                    className={`size-[72px] overflow-hidden rounded-2xl border bg-[#0F0F18] ${on ? "border-nx-accent" : "border-nx-hairline"}`}
                  >
                    <ServiceArt kind={s.kind} active={on} bare />
                  </div>
                  <div>
                    <h3 className="flex items-baseline gap-3.5">
                      <span className={`font-display text-[14px] ${on ? "text-nx-lavender" : "text-nx-text-4"}`}>{s.num}</span>
                      <span
                        className={`font-display text-[30px] font-medium leading-[1.1] tracking-[-0.02em] lg:text-[34px] ${on ? "text-nx-text" : "text-nx-text-3"}`}
                      >
                        {s.title}
                      </span>
                    </h3>
                    <p className={`mt-2.5 max-w-[520px] text-[16px] ${on ? "text-nx-text-2" : "text-nx-text-4"}`}>{s.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* < 768: stacked rows, 44 px icons, native disclosure */}
      <div className="border-b border-nx-hairline md:hidden">
        {services.map((s, i) => (
          <details key={s.kind} open={i === 0} className="group border-t border-nx-hairline">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-4 py-5 group-open:pb-2.5 [&::-webkit-details-marker]:hidden">
              <span className="block size-11 flex-none overflow-hidden rounded-xl border border-nx-hairline bg-[#0F0F18] group-open:border-nx-accent">
                <span className="block opacity-50 transition-opacity duration-300 group-open:opacity-100">
                  <ServiceArt kind={s.kind} active bare />
                </span>
              </span>
              <h3 className="flex-1 font-display text-[22px] font-medium">{s.title}</h3>
              <span aria-hidden="true" className="text-[22px] text-nx-text-4 group-open:text-nx-lavender">
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            <p className="mb-5 ml-14 text-[15px] text-nx-text-3">{s.text}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
