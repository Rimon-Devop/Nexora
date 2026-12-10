import type { CSSProperties } from "react";
import type { ServiceKind } from "@/content/site";

/**
 * CSS/SVG service identities (docs/design-reference/ServiceArt.dc.html).
 * Stand-ins for the four 3D service objects until rendered stills exist
 * (spec §9). `bare` drops the glow for small icon use.
 */
type Props = {
  kind: ServiceKind;
  active?: boolean;
  bare?: boolean;
  className?: string;
};

const ease: CSSProperties = {
  transition:
    "transform .9s cubic-bezier(.16,1,.3,1), opacity .6s cubic-bezier(.2,.7,.1,1), border-color .6s, background .6s, box-shadow .6s",
};

const abs = (s: CSSProperties): CSSProperties => ({ position: "absolute", ...ease, ...s });

export function ServiceArt({ kind, active = true, bare = false, className }: Props) {
  const on = active;
  const glowA = on ? 0.42 : 0.12;
  const ribA = on ? 0.9 : 0.25;

  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: "relative", width: "100%", aspectRatio: "1", opacity: on ? 1 : 0.5, ...ease }}
    >
      {!bare && (
        <div data-z="" style={{ ["--z" as string]: -3, animation: "nxPulse 5.5s ease-in-out infinite" }}>
          <div
            style={abs({
              left: "50%",
              top: "50%",
              width: "80%",
              height: "80%",
              transform: "translate(-50%,-50%)",
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(135,101,255,${glowA}), rgba(10,10,15,0) 68%)`,
            })}
          />
        </div>
      )}
      {/* Ribbon fragment */}
      <div data-z="" style={{ ["--z" as string]: 4 }}>
        <div
          style={abs({
            left: "8%",
            top: "58%",
            width: "84%",
            height: "34%",
            borderRadius: "50%",
            border: "2px solid transparent",
            borderBottomColor: `rgba(135,101,255,${ribA})`,
            transform: "rotate(-14deg)",
            filter: `drop-shadow(0 0 5px rgba(135,101,255,${ribA}))`,
          })}
        />
      </div>
      {/* The object floats above, bobbing, on its own depth layer */}
      <div data-z="" style={{ ["--z" as string]: 12 }}>
        <div style={{ position: "absolute", inset: 0, animation: bare ? undefined : "nxBob 6s ease-in-out infinite" }}>
          {kind === "web" && <WebSlabs on={on} />}
          {kind === "ux" && <UxFrame on={on} />}
          {kind === "motion" && <MotionGem on={on} />}
          {kind === "ai" && <AiNodes on={on} />}
        </div>
      </div>
    </div>
  );
}

function WebSlabs({ on }: { on: boolean }) {
  const tops = on ? ["22%", "34%", "46%", "58%"] : ["14%", "36%", "42%", "66%"];
  const offs = on
    ? ["none", "none", "none", "none"]
    : ["translate(-14%,4%)", "translate(10%,-6%)", "translate(-6%,10%)", "translate(12%,2%)"];
  const gridA = on ? 0.55 : 0.12;
  const edge = on ? 0.55 : 0.25;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 600 }}>
      {tops.map((top, i) => (
        <div
          key={i}
          style={abs({
            left: "20%",
            top,
            width: "60%",
            height: "20%",
            borderRadius: 8,
            border: `1px solid rgba(245,243,255,${edge})`,
            background:
              "linear-gradient(135deg, rgba(185,166,255,.38), rgba(135,101,255,.12) 45%, rgba(245,243,255,.03))",
            boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 0 ${on && i === 3 ? "24px" : "0px"} rgba(135,101,255,.45)`,
            transform: `rotateX(58deg) rotateZ(-38deg) ${offs[i]}`,
          })}
        >
          <div
            style={abs({
              inset: "14%",
              borderRadius: 4,
              backgroundImage: `linear-gradient(rgba(185,166,255,${gridA}) 1px, transparent 1px), linear-gradient(90deg, rgba(185,166,255,${gridA}) 1px, transparent 1px)`,
              backgroundSize: "14% 34%",
            })}
          />
        </div>
      ))}
    </div>
  );
}

function UxFrame({ on }: { on: boolean }) {
  const t = (v: string) => (on ? "none" : v);
  const mod: CSSProperties = { borderRadius: 6 };
  return (
    <div
      style={abs({
        left: "16%",
        top: "20%",
        width: "68%",
        height: "58%",
        boxSizing: "border-box",
        borderRadius: 14,
        border: "1.5px solid rgba(245,243,255,.6)",
        background: "linear-gradient(160deg, rgba(245,243,255,.12), rgba(135,101,255,.08))",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), 0 20px 40px rgba(0,0,0,.4)",
        transform: t("rotate(-6deg) scale(.92)"),
      })}
    >
      <div style={abs({ left: "6%", right: "6%", top: "7%", height: "9%", borderRadius: 4, background: "rgba(245,243,255,.35)" })} />
      <div
        style={abs({ ...mod, left: "6%", top: "24%", width: "20%", bottom: "8%", background: "rgba(185,166,255,.22)", transform: t("translate(-30%,10%) rotate(-8deg)") })}
      />
      <div
        style={abs({
          ...mod,
          left: "31%",
          right: "6%",
          top: "24%",
          height: "36%",
          background: "linear-gradient(135deg, rgba(135,101,255,.7), rgba(185,166,255,.3))",
          transform: t("translate(14%,-22%) rotate(6deg)"),
        })}
      />
      <div
        style={abs({ ...mod, left: "31%", width: "29%", top: "66%", bottom: "8%", background: "rgba(245,243,255,.18)", transform: t("translate(-10%,26%)") })}
      />
      <div
        style={abs({ ...mod, left: "65%", right: "6%", top: "66%", bottom: "8%", background: "rgba(245,243,255,.18)", transform: t("translate(24%,18%) rotate(10deg)") })}
      />
    </div>
  );
}

function MotionGem({ on }: { on: boolean }) {
  const polyT = `rotate(${on ? "0deg" : "-20deg"}) scale(${on ? 1 : 0.86})`;
  const flashA = on ? 0.9 : 0;
  return (
    <>
      <div
        style={abs({
          left: "10%",
          top: "40%",
          width: "80%",
          height: "22%",
          borderRadius: "50%",
          border: "3px solid transparent",
          borderTopColor: "rgba(245,243,255,.75)",
          borderBottomColor: "rgba(185,166,255,.5)",
          transform: `rotate(${on ? "-12deg" : "16deg"})`,
          filter: "drop-shadow(0 0 4px rgba(135,101,255,.6))",
        })}
      />
      <div
        style={abs({
          left: "29%",
          top: "22%",
          width: "42%",
          height: "54%",
          clipPath: "polygon(50% 0, 100% 36%, 84% 100%, 16% 100%, 0 36%)",
          background:
            "linear-gradient(140deg, #FFFFFF 0%, #B9B3D4 16%, #2A2840 40%, #E6E0FF 58%, #4B3F8F 78%, #B9A6FF 100%)",
          backgroundSize: "220% 220%",
          animation: "nxFacet 7s ease-in-out infinite alternate",
          transform: polyT,
        })}
      />
      <div
        style={abs({
          left: "29%",
          top: "22%",
          width: "42%",
          height: "54%",
          clipPath: "polygon(50% 0, 84% 100%, 16% 100%)",
          background: "linear-gradient(200deg, rgba(255,255,255,.6), rgba(10,10,15,.35) 55%, rgba(135,101,255,.55))",
          transform: polyT,
        })}
      />
      <div
        style={abs({
          left: "44%",
          top: "30%",
          width: "6%",
          height: "6%",
          borderRadius: "50%",
          background: "#fff",
          boxShadow: `0 0 14px 4px rgba(255,255,255,${flashA})`,
          opacity: flashA,
          animation: on ? "nxPulse 2.4s ease-in-out infinite" : undefined,
        })}
      />
    </>
  );
}

function AiNodes({ on }: { on: boolean }) {
  const line = on ? "#8765FF" : "rgba(185,166,255,.28)";
  const nodes: [number, number, number][] = [
    [26, 28, 2.6],
    [46, 16, 2],
    [76, 24, 2.8],
    [86, 50, 2],
    [74, 78, 2.6],
    [48, 86, 2],
    [22, 74, 2.6],
    [14, 48, 2],
  ];
  return (
    <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <g stroke={line} strokeWidth={0.7} fill="none" style={{ filter: `drop-shadow(0 0 1.5px ${line})` }}>
        <path d="M50 50 L26 28 M50 50 L46 16 M50 50 L76 24 M50 50 L86 50 M50 50 L74 78 M50 50 L48 86 M50 50 L22 74 M50 50 L14 48 M26 28 L46 16 L76 24 L86 50 L74 78 L48 86 L22 74 L14 48 Z" />
      </g>
      <g fill="rgba(245,243,255,.9)">
        {nodes.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <circle cx={50} cy={50} r={9} fill="rgba(135,101,255,.35)" style={{ transformOrigin: "50px 50px", animation: "nxPulse 2.6s ease-in-out infinite" }} />
      <circle cx={50} cy={50} r={6} fill="#B9A6FF" />
      <circle cx={50} cy={50} r={3} fill="#F5F3FF" />
    </svg>
  );
}
