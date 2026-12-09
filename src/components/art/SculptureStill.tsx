import Image from "next/image";
import heroSculpture from "../../../public/images/hero-sculpture.webp";

/**
 * The hero still (public/images/hero-sculpture.webp) with its violet glow.
 * Stands in for the WebGL sculpture on every tier until the model exists.
 * Decorative: always aria-hidden.
 */
type Props = {
  className?: string;
  /** Glow placement: "hero" sits inside the frame, "cta" bleeds past it. */
  glow?: "hero" | "cta";
  sizes: string;
  eager?: boolean;
  /** Slightly brighter re-formed state used by the final CTA. */
  bright?: boolean;
};

export function SculptureStill({ className = "", glow = "hero", sizes, eager = false, bright = false }: Props) {
  return (
    <div aria-hidden="true" className={`relative aspect-square ${className}`}>
      <div
        className={glow === "hero" ? "absolute inset-[12%] rounded-full" : "absolute -inset-[10%] rounded-full"}
        style={{
          background:
            glow === "hero"
              ? "radial-gradient(circle, rgba(135,101,255,.55), rgba(135,101,255,.12) 45%, rgba(10,10,15,0) 70%)"
              : "radial-gradient(circle, rgba(135,101,255,.55), rgba(10,10,15,0) 65%)",
        }}
      />
      <Image
        src={heroSculpture}
        alt=""
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        className="nx-sculpture-mask relative size-full object-cover"
        style={bright ? { filter: "brightness(1.15)" } : undefined}
      />
    </div>
  );
}
