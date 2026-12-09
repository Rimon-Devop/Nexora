import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Mesh,
  Quaternion,
  Points,
  PointsMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
  Vector3,
  type Material,
  type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { ServiceKind } from "@/content/site";
import {
  chromeMaterial,
  fresnelMaterial,
  glassObjectMaterial,
  glowMaterial,
  gridTexture,
  radialTexture,
  haloTexture,
  ribbonGradient,
  ribbonMaterial,
  shellMaterial,
} from "./materials";
import type { SculptureParts } from "./parts";

/**
 * Procedural stand-in for sculpture.glb, built to the spec §3 parts table so the
 * rig can drive it exactly as it will drive the model.
 */
export function buildProceduralSculpture(): SculptureParts {
  const root = new Group();
  root.name = "Sculpture";
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

  // ---- Glass shell: lobed sphere, two eye openings, four segments (~9k tris)
  const eyes = [new Vector3(-0.36, 0.16, 0.92).normalize(), new Vector3(0.36, 0.16, 0.92).normalize()];
  const eyeAngle = 0.3;
  const eyeCos = Math.cos(eyeAngle);
  const shellMat = track(shellMaterial());
  const shell: Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const g = new SphereGeometry(1, 24, 48, (i * Math.PI) / 2, Math.PI / 2);
    const pos = g.attributes.position as BufferAttribute;
    const v = new Vector3();
    // three lobes around Y, gentle folds, slightly squashed poles
    const lobe = (d: Vector3) => {
      const az = Math.atan2(d.z, d.x);
      const s = Math.sqrt(Math.max(0, 1 - d.y * d.y));
      return 1 + 0.075 * Math.cos(3 * az) * s * s + 0.035 * Math.sin(5 * az + d.y * 3) * s - 0.06 * d.y * d.y;
    };
    // cut the two eye openings: drop faces inside, then snap the rim vertices onto
    // the opening's circle so the edge reads as a clean cut, not a staircase
    const idx = g.index!.array as ArrayLike<number>;
    const kept: number[] = [];
    const rim = new Set<number>();
    const removedV = new Set<number>();
    const keptV = new Set<number>();
    const a = new Vector3();
    const b = new Vector3();
    const c = new Vector3();
    for (let t = 0; t < idx.length; t += 3) {
      a.fromBufferAttribute(pos, idx[t]);
      b.fromBufferAttribute(pos, idx[t + 1]);
      c.fromBufferAttribute(pos, idx[t + 2]);
      const m = a.add(b).add(c).normalize();
      const tri = [idx[t], idx[t + 1], idx[t + 2]];
      if (eyes.some((e) => m.dot(e) > eyeCos)) tri.forEach((k) => removedV.add(k));
      else {
        kept.push(...tri);
        tri.forEach((k) => keptV.add(k));
      }
    }
    removedV.forEach((k) => keptV.has(k) && rim.add(k));
    const axis = new Vector3();
    for (let k = 0; k < pos.count; k++) {
      const d = v.fromBufferAttribute(pos, k).normalize();
      if (rim.has(k)) {
        const e = eyes.reduce((best, x) => (d.dot(x) > d.dot(best) ? x : best));
        axis.crossVectors(e, d);
        if (axis.lengthSq() > 1e-8) d.copy(e).applyAxisAngle(axis.normalize(), eyeAngle);
      }
      d.multiplyScalar(lobe(d));
      pos.setXYZ(k, d.x, d.y, d.z);
    }
    g.setIndex(kept);
    g.computeVertexNormals();
    const mesh = new Mesh(track(g), shellMat);
    mesh.name = `Shell_${i}`;
    // segment's outward direction (for parting), stored for the rig
    const mid = ((i + 0.5) * Math.PI) / 2;
    mesh.userData.out = new Vector3(Math.sin(mid), 0, Math.cos(mid));
    mesh.renderOrder = 2;
    shell.push(mesh);
    root.add(mesh);
  }

  smoothSeams(shell);

  // ---- Ribbons: three swept bands, w 0.12, morph wrapped → stretched (~1.2k tris)
  const grad = track(ribbonGradient());
  const ribMat = track(ribbonMaterial(grad));
  const ribbons: Mesh[] = [];
  const tilts: [number, number, number][] = [
    [0.35, 0, 0.25],
    [-0.5, 0.9, -0.2],
    [1.1, -0.6, 0.6],
  ];
  tilts.forEach((tilt, i) => {
    const g = ribbonGeometry(i, tilt);
    const mesh = new Mesh(track(g), ribMat);
    mesh.name = `Ribbon_${i}`;
    mesh.morphTargetInfluences = [0];
    mesh.castShadow = true;
    ribbons.push(mesh);
    root.add(mesh);
  });

  // ---- Core: r 0.28 fresnel white → violet, plus additive halo 1.6 wide
  const core = new Mesh(
    track(new SphereGeometry(0.28, 24, 16)),
    track(fresnelMaterial({ base: "#E4DDFF", rim: "#8765FF", power: 1.2 })),
  );
  core.name = "Core";
  root.add(core);
  const halo = new Sprite(
    track(new SpriteMaterial({ map: track(haloTexture()), blending: AdditiveBlending, depthWrite: false, transparent: true })),
  );
  halo.scale.setScalar(1.6);
  halo.renderOrder = 3;
  root.add(halo);

  // ---- Service objects (~0.5 across at scale 1)
  const objects = {
    web: webSlabs(track),
    ux: uxFrame(track),
    motion: motionGem(track),
    ai: aiNodes(track),
  } satisfies Record<ServiceKind, Object3D>;
  Object.values(objects).forEach((o) => {
    o.traverse((m) => {
      if ((m as Mesh).isMesh) m.castShadow = true;
    });
    root.add(o);
  });

  // ---- Dust: 300 points in a 6×4×3 volume
  const dust = buildDust(track);

  return {
    root,
    shell,
    ribbons,
    core,
    halo,
    objects,
    dust,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

/** Average normals of coincident vertices so the four shell segments read as one surface. */
function smoothSeams(meshes: Mesh[]) {
  const key = (x: number, y: number, z: number) => `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
  const sum = new Map<string, Vector3>();
  const each = (fn: (k: string, n: BufferAttribute, i: number) => void) =>
    meshes.forEach((m) => {
      const pos = m.geometry.attributes.position as BufferAttribute;
      const n = m.geometry.attributes.normal as BufferAttribute;
      for (let i = 0; i < pos.count; i++) fn(key(pos.getX(i), pos.getY(i), pos.getZ(i)), n, i);
    });
  each((k, n, i) => {
    const v = sum.get(k) ?? sum.set(k, new Vector3()).get(k)!;
    v.x += n.getX(i);
    v.y += n.getY(i);
    v.z += n.getZ(i);
  });
  each((k, n, i) => {
    const v = sum.get(k)!.clone().normalize();
    n.setXYZ(i, v.x, v.y, v.z);
  });
}

/**
 * Ribbon: a swept band with a rounded (superellipse) cross-section, 0.13 wide
 * and 0.024 thick, along a wobbling tilted loop. Morph target "stretched"
 * unwinds it outward; morph normals keep the shading right while it moves.
 */
function ribbonGeometry(i: number, tilt: [number, number, number]) {
  const N = 200;
  const M = 10;
  const W = 0.13;
  const T = 0.024;
  const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), tilt[0]);
  q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), tilt[1]));
  q.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), tilt[2]));
  const point = (t: number, stretch: boolean) => {
    const R = stretch ? 1.08 : 0.6;
    const p = new Vector3(Math.cos(t) * R, 0.12 * Math.sin(2 * t + i), Math.sin(t) * R);
    if (stretch) {
      p.x *= 1.55;
      p.y += (i - 1) * 0.35 + 0.25 * Math.sin(t * 3 + i);
      p.z *= 0.7;
    }
    return p.applyQuaternion(q);
  };
  // cross-section profile (superellipse n = 4 → soft-edged slab)
  const prof: [number, number][] = [];
  for (let j = 0; j < M; j++) {
    const a = (j / M) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    prof.push([Math.sign(c) * Math.abs(c) ** 0.5 * (W / 2), Math.sign(s) * Math.abs(s) ** 0.5 * (T / 2)]);
  }
  const build = (stretch: boolean) => {
    const out: number[] = [];
    const side = new Vector3();
    const nrm = new Vector3();
    for (let k = 0; k <= N; k++) {
      const t = (k / N) * Math.PI * 2;
      const p = point(t, stretch);
      const tan = point(t + 0.01, stretch).sub(p).normalize();
      side.crossVectors(tan, p.clone().normalize()).normalize();
      nrm.crossVectors(side, tan).normalize();
      for (const [px, py] of prof) {
        out.push(p.x + side.x * px + nrm.x * py, p.y + side.y * px + nrm.y * py, p.z + side.z * px + nrm.z * py);
      }
    }
    return out;
  };
  const uv: number[] = [];
  for (let k = 0; k <= N; k++) for (let j = 0; j < M; j++) uv.push(k / N, j / M);
  const index: number[] = [];
  for (let k = 0; k < N; k++) {
    for (let j = 0; j < M; j++) {
      const a = k * M + j;
      const b = k * M + ((j + 1) % M);
      const c = a + M;
      const d = b + M;
      index.push(a, c, b, b, c, d);
    }
  }
  const make = (pos: number[]) => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  };
  const g = make(build(false));
  const st = make(build(true));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.morphAttributes.position = [st.attributes.position];
  g.morphAttributes.normal = [st.attributes.normal];
  return g;
}

type Track = <T extends { dispose: () => void }>(x: T) => T;

/** Web: four bevelled glass slabs, each with a glowing grid inlay. */
function webSlabs(track: Track) {
  const g = new Group();
  g.name = "Obj_web";
  const glass = track(glassObjectMaterial());
  const slabGeo = track(new RoundedBoxGeometry(0.42, 0.034, 0.3, 3, 0.012));
  const inlayGeo = track(new RoundedBoxGeometry(0.36, 0.006, 0.24, 2, 0.002));
  const grid = track(gridTexture());
  const inlay = track(glowMaterial("#9F86FF", 1.4));
  inlay.emissiveMap = grid;
  for (let i = 0; i < 4; i++) {
    const s = new Mesh(slabGeo, glass);
    s.position.y = -0.135 + i * 0.09;
    const ln = new Mesh(inlayGeo, inlay);
    ln.position.y = 0.012;
    s.add(ln);
    g.add(s);
  }
  g.rotation.set(0.35, -0.65, 0);
  return g;
}

/** UI/UX: a glass device panel with lit interface modules set into it. */
function uxFrame(track: Track) {
  const g = new Group();
  g.name = "Obj_ux";
  const frame = new Mesh(track(new RoundedBoxGeometry(0.52, 0.36, 0.035, 3, 0.03)), track(glassObjectMaterial("#EEE9FF")));
  g.add(frame);
  const bezel = new Mesh(track(new RoundedBoxGeometry(0.54, 0.38, 0.02, 3, 0.03)), track(chromeMaterial("#CFC6F5", 0.18)));
  bezel.position.z = -0.012;
  g.add(bezel);
  const mod = (w: number, h: number, x: number, y: number, color: string, emissive: number) => {
    const m = new Mesh(track(new RoundedBoxGeometry(w, h, 0.012, 2, 0.006)), track(glowMaterial(color, emissive)));
    m.position.set(x, y, 0.022);
    g.add(m);
  };
  mod(0.44, 0.035, 0, 0.13, "#F5F3FF", 0.9); // nav
  mod(0.09, 0.22, -0.17, -0.04, "#B9A6FF", 0.7); // sidebar
  mod(0.3, 0.11, 0.06, 0.03, "#8765FF", 2.2); // hero module
  mod(0.14, 0.08, -0.02, -0.1, "#D9D2FF", 0.6);
  mod(0.14, 0.08, 0.14, -0.1, "#D9D2FF", 0.6);
  g.rotation.set(-0.1, 0.35, 0.05);
  return g;
}

/** 3D & motion: a faceted crystal with dispersion inside a polished orbit ring. */
function motionGem(track: Track) {
  const g = new Group();
  g.name = "Obj_motion";
  const gemMat = track(glassObjectMaterial("#F1ECFF"));
  gemMat.dispersion = 6;
  gemMat.thickness = 0.5;
  gemMat.flatShading = true;
  const gem = new Mesh(track(new IcosahedronGeometry(0.16, 0)), gemMat);
  gem.scale.set(1, 1.35, 1);
  g.add(gem);
  const ring = new Mesh(track(new TorusGeometry(0.26, 0.016, 20, 96)), track(chromeMaterial("#E9E3FF", 0.06)));
  ring.rotation.set(Math.PI / 2.3, 0.2, -0.2);
  g.add(ring);
  return g;
}

/** AI: chrome nodes wired by glowing links around a lit core. */
function aiNodes(track: Track) {
  const g = new Group();
  g.name = "Obj_ai";
  const center = new Mesh(track(new SphereGeometry(0.06, 32, 20)), track(glowMaterial("#C9B8FF", 2.4)));
  g.add(center);
  const nodeGeo = track(new SphereGeometry(0.028, 24, 16));
  const nodeMat = track(chromeMaterial("#F2EEFF", 0.05));
  const linkGeo = track(new CylinderGeometry(0.0055, 0.0055, 1, 8, 1));
  const linkMat = track(glowMaterial("#8765FF", 1.8));
  const pts: Vector3[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new Vector3(Math.cos(a) * 0.22, Math.sin(a) * 0.22, Math.sin(a * 2) * 0.06);
    pts.push(p);
    const n = new Mesh(nodeGeo, nodeMat);
    n.position.copy(p);
    g.add(n);
  }
  const up = new Vector3(0, 1, 0);
  const link = (a: Vector3, b: Vector3) => {
    const d = b.clone().sub(a);
    const m = new Mesh(linkGeo, linkMat);
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(1, d.length(), 1);
    m.quaternion.setFromUnitVectors(up, d.normalize());
    g.add(m);
  };
  const o = new Vector3();
  pts.forEach((p, i) => {
    link(o, p);
    link(p, pts[(i + 1) % pts.length]);
  });
  return g;
}

function buildDust(track: Track) {
  const n = 300;
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (Math.random() - 0.5) * 6;
    p[i * 3 + 1] = (Math.random() - 0.5) * 4;
    p[i * 3 + 2] = (Math.random() - 0.5) * 3;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(p, 3));
  const m: Material = new PointsMaterial({
    color: new Color("#C9B8FF"),
    map: track(radialTexture([[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,0.45)"], [1, "rgba(255,255,255,0)"]])),
    size: 0.045,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const dust = new Points(track(g), track(m));
  dust.name = "Dust";
  return dust;
}
