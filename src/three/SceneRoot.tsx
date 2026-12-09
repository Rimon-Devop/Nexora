"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { NeutralToneMapping, PCFShadowMap, SRGBColorSpace } from "three";
import { gsap } from "@/lib/gsap";
import { SCULPTURE_MODEL_URL } from "@/lib/flags";
import { sceneState } from "@/lib/sceneState";
import { buildProceduralSculpture } from "./procedural";
import { Rig } from "./Rig";

const GltfSculpture = lazy(() => import("./GltfSculpture"));

/**
 * SceneRoot (spec §8): one fixed, transparent canvas behind the page. Loaded
 * only on the full tier, in idle time. Renders on demand: 60 fps while the
 * sculpture or objects move, 30 fps while they wait in the rail, paused when
 * nothing is on screen or the tab is hidden.
 */
export default function SceneRoot({ onFail }: { onFail: () => void }) {
  const noDegrade = useMemo(() => new URLSearchParams(location.search).get("webgl") === "force", []);

  // Scroll timelines → sceneState (scrub 0.6, reversible, no pinning)
  useEffect(() => {
    const tweens = [
      gsap.to(sceneState, { hero: 1, ease: "none", scrollTrigger: { start: 0, end: () => innerHeight, scrub: 0.6, invalidateOnRefresh: true } }),
      gsap.to(sceneState, { land: 1, ease: "none", scrollTrigger: { trigger: "#services", start: "top bottom", end: "top 30%", scrub: 0.6 } }),
      gsap.to(sceneState, { cta: 1, ease: "none", scrollTrigger: { trigger: "#contact", start: "top bottom", end: "top 30%", scrub: 0.6 } }),
    ];
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      sceneState.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      sceneState.pointer.y = (e.clientY / innerHeight) * 2 - 1;
      sceneState.pointer.inside = true;
    };
    const onLeave = () => (sceneState.pointer.inside = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      tweens.forEach((t) => {
        t.scrollTrigger?.kill();
        t.kill();
      });
      Object.assign(sceneState, { hero: 0, land: 0, cta: 0 });
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <Canvas
      className="nx-canvas"
      aria-hidden="true"
      frameloop="demand"
      shadows={{ type: PCFShadowMap }}
      dpr={[1, 1.5]}
      camera={{ fov: 30, position: [0, 0.1, 6.4], near: 0.1, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        // Neutral keeps the brand violets true while rolling off highlights like a camera.
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = SRGBColorSpace;
        // Opaque clear in the page colour (--nx-bg). With a transparent clear,
        // three fills the glass's transmission buffer with 50% white and the
        // shell reads as frosted grey instead of clear glass.
        gl.setClearColor(0x0a0a0f, 1);
        camera.lookAt(0, 0, 0);
      }}
      style={{ position: "fixed" }}
    >
      <Driver />
      {SCULPTURE_MODEL_URL ? (
        <Suspense fallback={null}>
          <GltfSculpture url={SCULPTURE_MODEL_URL} noDegrade={noDegrade} onFail={onFail} />
        </Suspense>
      ) : (
        <Procedural noDegrade={noDegrade} onFail={onFail} />
      )}
    </Canvas>
  );
}

function Procedural({ noDegrade, onFail }: { noDegrade: boolean; onFail: () => void }) {
  const [parts] = useState(buildProceduralSculpture);
  useEffect(() => () => parts.dispose(), [parts]);
  return <Rig parts={parts} noDegrade={noDegrade} onFail={onFail} />;
}

/** Requests frames only while something on screen moves. */
function Driver() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    let frame = 0;
    const start = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const { hero, land, cta } = sceneState;
      const assembling = performance.now() - start < 2500;
      const heroVisible = hero < 1;
      const parked = hero >= 1 && land <= 0.001;
      const landing = land > 0.001 && land < 1;
      const landedSettling = land >= 1 && !("landed" in document.documentElement.dataset);
      const active = assembling || heroVisible || parked || landing || landedSettling || cta > 0.001 || land >= 0.985 && land < 1;
      if (!active) return;
      frame++;
      if (parked && !assembling && frame % 2) return; // 30 fps while waiting in the rail
      invalidate();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [invalidate]);
  return null;
}
