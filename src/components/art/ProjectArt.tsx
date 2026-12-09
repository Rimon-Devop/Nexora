import type { CSSProperties, ReactNode } from "react";
import type { ProjectKind } from "@/content/site";

/**
 * Concept project previews (docs/design-reference/ProjectArt.dc.html).
 * Pure CSS/SVG so they cost no image bytes. The reference uses Fraunces for
 * the serif identities; a system serif stands in to keep the font budget.
 */
type Props = {
  kind: ProjectKind;
  /** CSS aspect-ratio, e.g. "4/5". Omit to fill the parent. */
  ratio?: string;
  radius?: number | string;
  className?: string;
  /** Show the "Concept project" chip (spec: every preview carries it). */
  chip?: boolean;
};

const serif = "Georgia, 'Times New Roman', serif";
const A = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...s });

export function ProjectArt({ kind, ratio, radius = 0, className, chip = true }: Props) {
  const art: Record<ProjectKind, ReactNode> = {
    orbit: <Orbit />,
    lumen: <Lumen />,
    atlas: <Atlas />,
    mono: <Mono />,
    field: <Field />,
  };
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: "relative",
        width: "100%",
        height: ratio ? undefined : "100%",
        aspectRatio: ratio,
        overflow: "hidden",
        borderRadius: radius,
        fontFamily: "var(--font-inter), system-ui, sans-serif",
        lineHeight: 1.6,
      }}
    >
      {art[kind]}
      {chip && (
        <span
          style={A({
            left: 12,
            top: 12,
            padding: "4px 9px",
            borderRadius: 999,
            background: "rgba(10,10,15,.72)",
            color: "#F5F3FF",
            fontSize: 10,
            letterSpacing: ".04em",
            lineHeight: 1.5,
          })}
        >
          Concept project
        </span>
      )}
    </div>
  );
}

function Orbit() {
  return (
    <>
      <div style={A({ inset: 0, background: "radial-gradient(60% 70% at 70% 40%, #16305A, #0B1026 70%)" })} />
      <div
        style={A({ right: "8%", top: "50%", width: "62%", aspectRatio: "1", transform: "translateY(-50%)", borderRadius: "50%", border: "1px solid rgba(127,227,196,.25)" })}
      />
      <div
        style={A({ right: "16%", top: "50%", width: "46%", aspectRatio: "1", transform: "translateY(-50%)", borderRadius: "50%", border: "1px solid rgba(127,227,196,.4)" })}
      />
      <div
        style={A({
          right: "24%",
          top: "50%",
          width: "30%",
          aspectRatio: "1",
          borderRadius: "50%",
          border: "2px solid #7FE3C4",
          borderLeftColor: "transparent",
          borderBottomColor: "transparent",
          transform: "translateY(-50%) rotate(20deg)",
        })}
      />
      <div
        style={A({
          left: "10%",
          top: "13%",
          width: "max(40%, 140px)",
          height: "76%",
          borderRadius: 22,
          background: "#0E1733",
          border: "1px solid rgba(127,227,196,.3)",
          boxShadow: "0 20px 50px rgba(0,0,0,.5)",
          padding: "6%",
          boxSizing: "border-box",
        })}
      >
        <div style={{ fontSize: 9, color: "#8FA3C8" }}>Available</div>
        <div style={{ marginTop: 4, fontSize: "clamp(14px, 2.4vw, 30px)", fontWeight: 600, color: "#EAF7F2", letterSpacing: "-.02em" }}>€12,480</div>
        <div style={{ marginTop: "10%", height: "34%", borderRadius: 12, background: "linear-gradient(180deg, rgba(127,227,196,.35), rgba(127,227,196,0))" }} />
        <div style={{ marginTop: "8%", padding: "7%", borderRadius: 10, background: "rgba(127,227,196,.12)", fontSize: 9, color: "#BDEFE0" }}>
          Rent goes out in 3 days
        </div>
      </div>
    </>
  );
}

function Lumen() {
  const slot: CSSProperties = { padding: "6px 10px", borderRadius: 999, border: "1px solid #E7D7CC", fontSize: 10, lineHeight: 1.2 };
  return (
    <>
      <div style={A({ inset: 0, background: "linear-gradient(160deg, #FBF4EC, #F2E3D6)" })} />
      <div style={A({ right: "-10%", top: "-14%", width: "60%", aspectRatio: "1", borderRadius: "50%", background: "radial-gradient(circle, #FFB39A, rgba(255,179,154,0) 70%)" })} />
      <div
        style={A({
          left: "12%",
          top: "14%",
          right: "12%",
          bottom: "14%",
          borderRadius: 20,
          background: "#FFFFFF",
          boxShadow: "0 20px 50px rgba(43,27,46,.12)",
          padding: "7%",
          boxSizing: "border-box",
          color: "#2B1B2E",
        })}
      >
        <div style={{ fontFamily: serif, fontSize: "clamp(14px, 2.2vw, 26px)", lineHeight: 1.1 }}>Book a visit</div>
        <div style={{ marginTop: "4%", fontSize: 10, color: "#7A6470" }}>Dr. Amara · General practice</div>
        <div style={{ marginTop: "8%", display: "flex", flexWrap: "wrap", gap: 6 }}>
          <span style={slot}>09:30</span>
          <span style={{ ...slot, border: "1px solid #FF8A6B", background: "#FF8A6B", color: "#fff" }}>11:00</span>
          <span style={slot}>14:15</span>
          <span style={slot}>16:40</span>
        </div>
        <div
          style={A({ left: "7%", right: "7%", bottom: "8%", padding: "4% 0", borderRadius: 12, background: "#2B1B2E", color: "#FBF4EC", textAlign: "center", fontSize: 11, fontWeight: 600 })}
        >
          Confirm 11:00
        </div>
      </div>
    </>
  );
}

function Atlas() {
  const bars = [
    ["40%", "rgba(245,184,61,.4)"],
    ["65%", "rgba(245,184,61,.6)"],
    ["52%", "rgba(245,184,61,.5)"],
    ["90%", "#F5B83D"],
    ["72%", "rgba(245,184,61,.7)"],
  ];
  return (
    <>
      <div
        style={A({
          inset: 0,
          background: "#111418",
          backgroundImage: "linear-gradient(rgba(245,184,61,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(245,184,61,.07) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        })}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={A({ inset: 0, width: "100%", height: "100%" })}>
        <g fill="none" strokeWidth={0.6}>
          <path d="M8 78 C 30 60, 40 70, 58 40 S 80 20, 92 18" stroke="#F5B83D" />
          <path d="M10 30 C 30 36, 50 50, 70 62 S 86 80, 94 84" stroke="rgba(245,184,61,.45)" strokeDasharray="2 2" />
          <path d="M20 90 C 40 70, 46 40, 62 28" stroke="rgba(245,245,245,.35)" />
        </g>
        <g fill="#F5B83D">
          <circle cx={8} cy={78} r={1.4} />
          <circle cx={58} cy={40} r={1.4} />
          <circle cx={92} cy={18} r={1.8} />
        </g>
      </svg>
      <div style={A({ left: "6%", top: "16%", padding: "3% 4%", borderRadius: 10, background: "rgba(17,20,24,.85)", border: "1px solid rgba(245,184,61,.3)", color: "#F3F1EC" })}>
        <div style={{ fontSize: 9, color: "#A9A39A", letterSpacing: ".04em" }}>Shipments in transit</div>
        <div style={{ fontFamily: "var(--font-space-grotesk), sans-serif", fontSize: "clamp(14px, 2.2vw, 26px)" }}>1,284</div>
      </div>
      <div
        style={A({
          right: "6%",
          bottom: "7%",
          width: "38%",
          height: "22%",
          padding: "3%",
          borderRadius: 10,
          background: "rgba(17,20,24,.9)",
          border: "1px solid rgba(245,245,245,.12)",
          display: "flex",
          alignItems: "flex-end",
          gap: "6%",
          boxSizing: "border-box",
        })}
      >
        {bars.map(([h, bg], i) => (
          <span key={i} style={{ flex: 1, height: h, background: bg }} />
        ))}
      </div>
    </>
  );
}

function Mono() {
  return (
    <>
      <div style={A({ inset: 0, background: "radial-gradient(50% 60% at 50% 30%, #3A3A3A, #050505 75%)" })} />
      <div
        style={A({
          left: "26%",
          top: "16%",
          width: "48%",
          height: "52%",
          borderRadius: "50% 50% 0 0",
          borderStyle: "solid",
          borderWidth: "clamp(6px, 1.6vw, 16px)",
          borderColor: "#D9D9D9 #F2F2F2 transparent #8A8A8A",
          borderBottom: "none",
          boxSizing: "border-box",
        })}
      />
      <div style={A({ left: "20%", top: "46%", width: "18%", height: "30%", borderRadius: "40%", background: "linear-gradient(120deg, #FFFFFF, #9A9A9A 35%, #1A1A1A 60%, #CFCFCF)" })} />
      <div style={A({ right: "20%", top: "46%", width: "18%", height: "30%", borderRadius: "40%", background: "linear-gradient(240deg, #FFFFFF, #9A9A9A 35%, #1A1A1A 60%, #CFCFCF)" })} />
      <div
        style={A({
          left: 0,
          right: 0,
          bottom: "7%",
          textAlign: "center",
          fontFamily: "var(--font-space-grotesk), sans-serif",
          fontSize: "clamp(12px, 1.8vw, 22px)",
          letterSpacing: ".5em",
          color: "#E8E8E8",
        })}
      >
        MONO/01
      </div>
      <div style={A({ left: "50%", top: "84%", width: "44%", height: "3%", transform: "translateX(-50%)", borderRadius: "50%", background: "radial-gradient(rgba(255,255,255,.25), transparent 70%)" })} />
    </>
  );
}

function Field() {
  const rule: CSSProperties = { display: "block", height: 4, background: "#CFC6B5" };
  return (
    <>
      <div style={A({ inset: 0, background: "#EEE8DC" })} />
      <div style={A({ left: "10%", right: "10%", top: "17%", color: "#1C1A17" })}>
        <div style={{ fontSize: 9, letterSpacing: ".12em", color: "#2F5D50" }}>FIELD NOTES · CLIMATE</div>
        <div style={{ marginTop: "4%", fontFamily: serif, fontWeight: 600, fontSize: "clamp(15px, 2.6vw, 32px)", lineHeight: 1.05 }}>What the river remembers</div>
        <div style={{ marginTop: "6%", display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={rule} />
          <span style={{ ...rule, width: "92%" }} />
          <span style={{ ...rule, width: "96%" }} />
          <span style={{ ...rule, width: "70%" }} />
        </div>
      </div>
      <div
        style={A({
          right: "8%",
          bottom: "8%",
          width: "min(58%, 220px)",
          padding: "4%",
          borderRadius: "14px 14px 4px 14px",
          background: "#2F5D50",
          color: "#F4EFE6",
          fontSize: 10,
          lineHeight: 1.4,
          boxShadow: "0 12px 30px rgba(28,26,23,.25)",
        })}
      >
        Ask this article: “How fast is the delta shrinking?”
      </div>
    </>
  );
}
