"use client";

import { useEffect, useState, type ComponentType } from "react";
import { WEBGL_ENABLED } from "@/lib/flags";
import { setSceneStatus } from "@/lib/sceneState";
import { getTier, hasWebGL2 } from "@/lib/tier";

type Root = ComponentType<{ onFail: () => void }>;

/**
 * Loads the WebGL scene only on the full tier, with WebGL2, after the page has
 * loaded, in idle time (2 s timeout). Anything else keeps the DOM stills.
 * html[data-scene]: pending → live (first frame drawn) | off (not eligible / failed).
 */
export function SceneLoader() {
  const [Scene, setScene] = useState<Root | null>(null);

  useEffect(() => {
    if (!WEBGL_ENABLED || getTier() !== "full" || !hasWebGL2()) {
      setSceneStatus("off");
      return;
    }
    setSceneStatus("pending");
    let cancelled = false;
    let idle: ReturnType<typeof setTimeout> | number = 0;
    const load = () => {
      const run = () =>
        import("./SceneRoot")
          .then((m) => !cancelled && setScene(() => m.default))
          .catch(() => setSceneStatus("off"));
      idle = typeof requestIdleCallback === "function" ? requestIdleCallback(run, { timeout: 2000 }) : setTimeout(run, 200);
    };
    if (document.readyState === "complete") load();
    else window.addEventListener("load", load, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", load);
      if (typeof cancelIdleCallback === "function" && typeof idle === "number") cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);

  if (!Scene) return null;
  return (
    <Scene
      onFail={() => {
        setSceneStatus("off");
        setScene(null);
      }}
    />
  );
}
