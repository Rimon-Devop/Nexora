import type { Group, Mesh, Object3D, Points, Sprite } from "three";
import type { ServiceKind } from "@/content/site";

/**
 * The contract between a sculpture source and the rig that animates it.
 * Both the procedural placeholder and the future sculpture.glb produce this.
 *
 * GLB naming (Blender export, radius 1.0, origin at the centre):
 *   Shell_0 … Shell_3   four shell segments, pivots at the centre
 *   Ribbon_0 … Ribbon_2 swept ribbons with morph targets "wrapped" and "stretched"
 *   Core                inner core sphere, r 0.28
 *   Obj_web, Obj_ux, Obj_motion, Obj_ai   service objects at full size (~0.5 across)
 * The halo sprite and the dust are always generated in code.
 */
export type SculptureParts = {
  root: Group;
  shell: Mesh[];
  ribbons: Mesh[];
  core: Mesh;
  halo: Sprite;
  objects: Record<ServiceKind, Object3D>;
  dust: Points;
  dispose: () => void;
};

export const SERVICE_ORDER: ServiceKind[] = ["web", "ux", "motion", "ai"];
