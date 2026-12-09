"use client";

import { useGLTF } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Mesh, Points, PointsMaterial, Sprite, SpriteMaterial } from "three";
import { BASE_PATH } from "@/lib/flags";
import { fresnelMaterial, haloTexture, ribbonGradient, ribbonMaterial, shellMaterial } from "./materials";
import type { SculptureParts } from "./parts";
import { SERVICE_ORDER } from "./parts";
import { Rig } from "./Rig";

/**
 * Feature-flagged model source (NEXT_PUBLIC_SCULPTURE_GLB). Loads sculpture.glb
 * with meshopt via drei's useGLTF, maps the named nodes documented in parts.ts
 * onto SculptureParts and hands them to the same Rig as the placeholder.
 */
export default function GltfSculpture({ url, noDegrade, onFail }: { url: string; noDegrade: boolean; onFail: () => void }) {
  const gltf = useGLTF(`${BASE_PATH}${url}`, false, true);
  const parts = useMemo(() => partsFromGltf(gltf.scene as Group), [gltf]);
  useEffect(() => () => parts.dispose(), [parts]);
  return <Rig parts={parts} noDegrade={noDegrade} onFail={onFail} />;
}

function partsFromGltf(scene: Group): SculptureParts {
  const get = (name: string) => {
    const o = scene.getObjectByName(name);
    if (!o) throw new Error(`sculpture.glb is missing node "${name}"`);
    return o;
  };
  const shellMat = shellMaterial();
  const grad = ribbonGradient();
  const ribMat = ribbonMaterial(grad);
  const shell = [0, 1, 2, 3].map((i) => {
    const m = get(`Shell_${i}`) as Mesh;
    m.material = shellMat;
    // outward direction = centroid of the segment
    m.geometry.computeBoundingBox();
    const c = m.geometry.boundingBox!.getCenter(m.position.clone().set(0, 0, 0));
    m.userData.out = c.setY(0).normalize();
    return m;
  });
  const ribbons = [0, 1, 2].map((i) => {
    const m = get(`Ribbon_${i}`) as Mesh;
    if ((m.material as { map?: unknown }).map) ribMat.map = (m.material as unknown as { map: typeof grad }).map;
    m.material = ribMat;
    // order morph influences as [stretched]
    const dict = m.morphTargetDictionary ?? {};
    if (dict.stretched !== undefined && m.morphTargetInfluences) m.morphTargetInfluences.fill(0);
    return m;
  });
  const core = get("Core") as Mesh;
  core.material = fresnelMaterial({ base: "#FFFFFF", rim: "#8765FF", power: 1.6 });
  const halo = new Sprite(new SpriteMaterial({ map: haloTexture(), blending: AdditiveBlending, depthWrite: false, transparent: true }));
  const objects = Object.fromEntries(SERVICE_ORDER.map((k) => [k, get(`Obj_${k}`)])) as SculptureParts["objects"];
  const n = 300;
  const p = new Float32Array(n * 3).map((_, i) => (Math.random() - 0.5) * [6, 4, 3][i % 3]);
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(p, 3));
  const dust = new Points(g, new PointsMaterial({ color: new Color("#B9A6FF"), size: 0.018, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending }));
  return {
    root: scene,
    shell,
    ribbons,
    core,
    halo,
    objects,
    dust,
    dispose: () => {
      shellMat.dispose();
      ribMat.dispose();
      grad.dispose();
      g.dispose();
    },
  };
}
