/** NEXORA wordmark; the dot is a tiny violet core (spec §2.1). */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[9px] font-display font-semibold tracking-[0.02em] md:gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        className="size-3 shrink-0 rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 30%, #fff, #B9A6FF 35%, #8765FF)",
          boxShadow: "0 0 16px #8765FF",
        }}
      />
      NEXORA
    </span>
  );
}
