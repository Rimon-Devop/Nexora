import type { CSSProperties } from "react";
import Image from "next/image";
import approachTunnel from "../../../public/images/approach-tunnel.webp";
import { steps, type StepState } from "@/content/site";

const nodeClass: Record<StepState, string> = {
  done: "bg-nx-accent md:shadow-[0_0_0_6px_rgba(135,101,255,.18)]",
  current: "bg-nx-text shadow-[0_0_18px_4px_#8765FF] md:shadow-[0_0_24px_6px_#8765FF]",
  upcoming: "border border-nx-underline bg-nx-bg",
};

/** Static first state: Creation is current. Scroll-driven progress arrives in step 3. */
export function Approach() {
  return (
    <section id="approach" aria-labelledby="approach-title" className="relative overflow-hidden border-t border-nx-hairline md:border-t-0">
      {/* Tunnel background under a dark gradient */}
      <div
        aria-hidden="true"
        className="absolute left-[-40%] top-0 h-[420px] w-[180%] opacity-40 [mask-image:linear-gradient(180deg,#000,transparent)] md:inset-0 md:h-auto md:w-auto md:opacity-55 md:[mask-image:none]"
      >
        <Image src={approachTunnel} alt="" fill sizes="(min-width: 768px) 100vw, 180vw" className="object-cover" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden md:block"
        style={{
          background: "linear-gradient(180deg, #0A0A0F 0%, rgba(10,10,15,.55) 30%, rgba(10,10,15,.7) 65%, #0A0A0F 100%)",
        }}
      />

      <div className="nx-container relative py-14 md:py-[140px]">
        <p className="type-label mb-3 text-nx-lavender md:mb-[18px]">04 — Our approach</p>
        <h2 id="approach-title" className="type-h2 mb-8 md:mb-20">
          <span className="md:block">From first call</span> <span className="md:block">to launch day.</span>
        </h2>

        <div className="relative">
          {/* Desktop: curved path behind four columns */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1280 60"
            preserveAspectRatio="none"
            className="absolute -top-[18px] left-0 hidden h-[60px] w-full lg:block"
          >
            <path d="M0 30 C 160 30, 220 6, 400 18 S 700 52, 860 30 S 1120 10, 1280 30" fill="none" stroke="#23223A" strokeWidth="1.5" />
            <path
              d="M0 30 C 160 30, 220 6, 400 18 S 700 52, 860 30"
              fill="none"
              stroke="#8765FF"
              strokeWidth="2.5"
              style={{ filter: "drop-shadow(0 0 6px #8765FF)" }}
            />
          </svg>

          <ol
            className="relative flex flex-col gap-8 pl-9 md:grid md:auto-rows-fr md:grid-cols-2 md:gap-x-[var(--gx)] md:gap-y-[var(--gy)] md:pl-0 lg:auto-rows-auto lg:grid-cols-4 lg:gap-8"
            style={{ "--gx": "32px", "--gy": "64px" } as CSSProperties}
          >
            {/* Phone: vertical track + progress */}
            <span aria-hidden="true" className="absolute bottom-1.5 left-[9px] top-1.5 w-px bg-nx-media-edge md:hidden" />
            <span
              aria-hidden="true"
              className="absolute left-2 top-1.5 h-[62%] w-[3px] rounded-sm md:hidden"
              style={{ background: "linear-gradient(180deg, rgba(135,101,255,0), #8765FF)", boxShadow: "0 0 14px #8765FF" }}
            />
            {/* Tablet: S-path through the 2×2 grid (rows are equal height, so 50% is the row-gap centre) */}
            <span aria-hidden="true" className="absolute left-[22px] right-0 top-[11px] hidden h-[calc(50%-11px)] rounded-r-[32px] border-2 border-l-0 border-nx-accent md:block lg:hidden" />
            <span aria-hidden="true" className="absolute left-[11px] top-1/2 hidden size-[11px] rounded-tl-[11px] border-l-2 border-t-2 border-nx-accent md:block lg:hidden" />
            <span
              aria-hidden="true"
              className="absolute left-[11px] top-[calc(50%+11px)] hidden h-[calc(var(--gy)/2)] w-[calc(50%+var(--gx)/2)] border-b-[1.5px] border-l-2 border-b-nx-media-edge border-l-nx-accent md:block lg:hidden"
            />

            {steps.map((s) => (
              <li
                key={s.num}
                aria-current={s.state === "current" ? "step" : undefined}
                className={`relative md:pr-10 lg:pr-0 ${s.state === "upcoming" ? "md:opacity-55" : ""}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-9 top-1 box-border size-5 rounded-full md:static md:block md:size-[22px] ${nodeClass[s.state]}`}
                />
                <h3 className="mb-1.5 font-display text-[22px] font-medium md:mb-3 md:mt-9 md:text-[30px] md:tracking-[-0.02em]">
                  <span
                    className={`mr-2.5 text-[14px] md:mb-2 md:mr-0 md:block md:tracking-normal ${s.state === "current" ? "text-nx-lavender" : "text-nx-text-4"}`}
                  >
                    {s.num}
                    {s.state === "current" && <span className="hidden md:inline"> · Current</span>}
                  </span>
                  {s.title}
                </h3>
                <p className={`text-[15px] ${s.state === "current" ? "text-nx-text-2" : "text-nx-text-3"}`}>
                  <span className="md:hidden">{s.short}</span>
                  <span className="hidden md:inline">{s.text}</span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
