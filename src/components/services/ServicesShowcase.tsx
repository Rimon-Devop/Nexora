"use client";

import { useEffect, useRef, useState } from "react";
import { ServiceArt } from "@/components/art/ServiceArt";
import { services } from "@/content/site";
import { sceneState } from "@/lib/sceneState";

/**
 * Services (spec §4 phase 7, §2.4). 768+: stage + four always-open rows. The row
 * nearest the viewport centre is active; hover, focus and click also activate.
 * Active: glow 12%→42%, ribbon fragment lights, row brightens (600 ms opacity /
 * 900 ms transform via ServiceArt). Below 768: native disclosure rows.
 */
export function ServicesShowcase() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    sceneState.activeService = active;
  }, [active]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let raf = 0;
    const update = () => {
      if (!matchMedia("(min-width: 768px)").matches) return;
      const r = list.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const mid = innerHeight / 2;
      let best = 0;
      let bestD = Infinity;
      list.querySelectorAll("li").forEach((li, i) => {
        const b = li.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setActive(best);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="hidden flex-wrap items-start gap-14 md:flex">
        <div
          data-reveal
          data-svc-card
          className="relative box-border w-full max-w-[540px] flex-[1_1_420px] rounded-feature border border-nx-hairline p-6 lg:sticky lg:top-24"
          style={{ background: "radial-gradient(70% 70% at 50% 45%, #16152A, #0A0A0F 75%)" }}
        >
          <div data-svc-stage data-tilt="flat" className="relative aspect-square">
            <div data-svc-art className="absolute inset-0">
              {services.map((s, i) => (
                <div
                  key={s.kind}
                  className="absolute inset-0 transition-[opacity,transform] duration-[600ms,900ms] ease-[cubic-bezier(.2,.7,.1,1),cubic-bezier(.16,1,.3,1)]"
                  style={{
                    opacity: i === active ? 1 : 0,
                    transform: i === active ? "scale(1)" : "scale(.86) rotate(-8deg)",
                  }}
                >
                  <ServiceArt kind={s.kind} active={i === active} />
                </div>
              ))}
            </div>
          </div>
          <p aria-live="polite" className="mt-3 text-center text-[13px] text-nx-text-4">
            {services[active].num} — {services[active].title}
          </p>
        </div>

        <ol ref={listRef} className="min-w-0 flex-[999_1_480px] border-t border-nx-hairline">
          {services.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.kind} className="border-b border-nx-hairline">
                <button
                  type="button"
                  aria-pressed={on}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="grid w-full cursor-pointer grid-cols-[72px_minmax(0,1fr)] items-center gap-6 py-7 text-left"
                >
                  <span
                    data-svc-icon={s.kind}
                    className={`block size-[72px] overflow-hidden rounded-2xl border bg-[#0F0F18] transition-colors duration-[400ms] ${on ? "border-nx-accent" : "border-nx-hairline"}`}
                  >
                    <span data-svc-art className="block">
                      <ServiceArt kind={s.kind} active={on} bare />
                    </span>
                  </span>
                  <span className="block">
                    <span className="flex items-baseline gap-3.5">
                      <span className={`font-display text-[14px] transition-colors duration-[600ms] ${on ? "text-nx-lavender" : "text-nx-text-4"}`}>{s.num}</span>
                      <span
                        role="heading"
                        aria-level={3}
                        className={`font-display text-[30px] font-medium leading-[1.1] tracking-[-0.02em] transition-colors duration-[600ms] lg:text-[34px] ${on ? "text-nx-text" : "text-nx-text-3"}`}
                      >
                        {s.title}
                      </span>
                    </span>
                    <span className={`mt-2.5 block max-w-[520px] text-[16px] transition-colors duration-[600ms] ${on ? "text-nx-text-2" : "text-nx-text-4"}`}>{s.text}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="border-b border-nx-hairline md:hidden">
        {services.map((s, i) => (
          <details key={s.kind} open={i === 0} className="group border-t border-nx-hairline">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-4 py-5 group-open:pb-2.5 [&::-webkit-details-marker]:hidden">
              <span className="block size-11 flex-none overflow-hidden rounded-xl border border-nx-hairline bg-[#0F0F18] transition-colors duration-[400ms] group-open:border-nx-accent">
                <span className="block opacity-50 transition-opacity duration-[400ms] group-open:opacity-100">
                  <ServiceArt kind={s.kind} active bare />
                </span>
              </span>
              <span role="heading" aria-level={3} className="flex-1 font-display text-[22px] font-medium">
                {s.title}
              </span>
              <span aria-hidden="true" className="text-[22px] text-nx-text-4 group-open:text-nx-lavender">
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            <p className="mb-5 ml-14 text-[15px] text-nx-text-3">{s.text}</p>
            <div
              data-tilt="card"
              className="mb-6 ml-14 max-w-[300px] overflow-hidden rounded-[22px] border border-nx-hairline"
              style={{ background: "radial-gradient(70% 70% at 50% 45%, #16152A, #0A0A0F 75%)" }}
            >
              <ServiceArt kind={s.kind} active />
            </div>
          </details>
        ))}
      </div>
    </>
  );
}
