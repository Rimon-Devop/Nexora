import type { CSSProperties } from "react";
import Image from "next/image";
import { ServiceArt } from "@/components/art/ServiceArt";
import type { ServiceKind } from "@/content/site";
import heroSculpture from "../../../public/images/hero-sculpture.webp";

/**
 * Layered hero still (Main.dc.html hero art): the sculpture still split into two
 * shell halves, two ribbons, the core and the four service objects. At rest only
 * the still and glow show; the light-tier scroll sequence (HeroMotion) opens it.
 * On the full tier the WebGL sculpture replaces it (html[data-scene=live]).
 */
const objects: { kind: ServiceKind; dx: string; dy: string }[] = [
  { kind: "web", dx: "-30%", dy: "-27%" },
  { kind: "ux", dx: "30%", dy: "-27%" },
  { kind: "motion", dx: "-30%", dy: "27%" },
  { kind: "ai", dx: "30%", dy: "27%" },
];

const mask: CSSProperties = { WebkitMaskImage: "radial-gradient(circle,#000 52%,transparent 70%)", maskImage: "radial-gradient(circle,#000 52%,transparent 70%)" };

export function HeroStill({ sizes }: { sizes: string }) {
  return (
    <div data-hero-still aria-hidden="true" className="relative aspect-square">
      <div data-intro-glow className="absolute inset-[12%]">
        <div
          data-breathe
          data-h-glow
          className="size-full rounded-full"
          style={{ background: "radial-gradient(circle, rgba(135,101,255,.55), rgba(135,101,255,.12) 45%, rgba(10,10,15,0) 70%)" }}
        />
      </div>
      <div data-intro-still className="absolute inset-0">
        <div data-float className="absolute inset-0">
          {(["left", "right"] as const).map((side) => (
            <div
              key={side}
              data-h-half={side}
              className="absolute inset-0"
              style={{ clipPath: side === "left" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }}
            >
              <Image src={heroSculpture} alt="" sizes={sizes} loading="eager" className="size-full object-cover" style={mask} />
            </div>
          ))}
        </div>
      </div>
      <div
        data-h-rib
        className="absolute left-[16%] top-[34%] h-[32%] w-[68%] rounded-full border-2 border-transparent opacity-0"
        style={{ borderTopColor: "#B9A6FF", borderLeftColor: "rgba(135,101,255,.6)", filter: "drop-shadow(0 0 6px #8765FF)" }}
      />
      <div
        data-h-rib
        className="absolute left-[20%] top-[38%] h-[24%] w-[60%] rounded-full border-2 border-transparent opacity-0"
        style={{ borderBottomColor: "#8765FF", borderRightColor: "rgba(185,166,255,.6)", filter: "drop-shadow(0 0 6px #8765FF)", rotate: "12deg" }}
      />
      <div
        data-h-core
        className="absolute left-1/2 top-1/2 size-[16%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{
          background: "radial-gradient(circle at 38% 32%, #fff, #E4DCFF 18%, #B9A6FF 40%, #8765FF 70%, #3B2A8F)",
          boxShadow: "0 0 40px 12px rgba(135,101,255,.7), 0 0 120px 40px rgba(135,101,255,.35)",
        }}
      />
      {objects.map((o) => (
        <div
          key={o.kind}
          data-h-obj
          data-dx={o.dx}
          data-dy={o.dy}
          className="absolute left-[37%] top-[37%] w-[26%] scale-[.3] opacity-0"
        >
          <ServiceArt kind={o.kind} bare />
        </div>
      ))}
    </div>
  );
}
