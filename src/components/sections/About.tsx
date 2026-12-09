import Image from "next/image";
import { AboutMotion } from "@/components/motion/AboutMotion";
import { principles } from "@/content/site";
import aboutPanels from "../../../public/images/about-panels.webp";

/** Statement parts; `key` phrases end at --nx-text, the rest at --nx-text-2 (spec §6 About). */
const statement: { text: string; key?: boolean }[] = [
  { text: "Nexora is where" },
  { text: "strategy, design and engineering meet in one room.", key: true },
  { text: "We keep teams" },
  { text: "small and senior,", key: true },
  { text: "and we ship work that has to perform, not just impress." },
];

export function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="nx-container relative border-t border-nx-hairline py-14 md:border-t-0 md:py-[140px]"
    >
      <h2 id="about-title" className="type-label relative mb-5 text-nx-lavender md:mb-10">
        05 — About NEXORA
      </h2>

      <div
        aria-hidden="true"
        className="relative mb-6 h-[220px] overflow-hidden rounded-[18px] border border-nx-hairline md:absolute md:right-margin md:top-[120px] md:mb-0 md:aspect-[3/4] md:h-auto md:w-[min(30%,380px)] md:rounded-preview"
      >
        <div data-parallax className="absolute inset-x-0 top-0 h-full will-change-transform md:-top-[9%] md:h-[118%]">
          <Image
            src={aboutPanels}
            alt=""
            fill
            sizes="(min-width: 1440px) 380px, (min-width: 768px) 30vw, 100vw"
            className="object-cover object-[50%_70%] md:object-center"
          />
        </div>
      </div>

      <p className="type-statement relative text-nx-text md:max-w-[62%] md:text-nx-text-2">
        <span className="md:hidden">
          Nexora is where strategy, design and engineering meet in one room. Small, senior teams shipping work that has
          to perform.
        </span>
        <span data-statement className="hidden md:inline">
          {statement.map((part, i) => (
            <span key={i} className={part.key ? "text-nx-text" : undefined}>
              {part.text.split(" ").map((w, j) => (
                <span key={j} data-word={part.key ? "key" : "body"}>
                  {w}{" "}
                </span>
              ))}
            </span>
          ))}
        </span>
      </p>

      <ul className="relative mt-8 flex flex-col gap-5 md:mt-[88px] md:grid md:grid-cols-3 md:gap-10 md:border-t md:border-nx-hairline md:pt-10 lg:max-w-[62%]">
        {principles.map((p) => (
          <li key={p.title} data-reveal>
            <h3 className="mb-1 font-display text-[19px] font-medium md:mb-3 md:text-[24px]">{p.title}</h3>
            <p className="text-[15px] text-nx-text-3">
              <span className="md:hidden">{p.short}</span>
              <span className="hidden md:inline">{p.text}</span>
            </p>
          </li>
        ))}
      </ul>
      <AboutMotion />
    </section>
  );
}
