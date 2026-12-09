import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Color,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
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
import type { ServiceKind } from "@/content/site";
import {
  fresnelMaterial,
  glassObjectMaterial,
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

  // ---- Ribbons: three swept strips, w 0.12, morph wrapped → stretched (~1.2k tris)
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
    mesh.renderOrder = 1;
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
  Object.values(objects).forEach((o) => root.add(o));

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

/** Ribbon strip along a wobbling tilted loop; morph target "stretched" unwinds it outward. */
function ribbonGeometry(i: number, tilt: [number, number, number]) {
  const N = 180;
  const W = 0.12;
  const wrapped: number[] = [];
  const stretched: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const rot = (v: Vector3) => v.applyAxisAngle(new Vector3(1, 0, 0), tilt[0]).applyAxisAngle(new Vector3(0, 1, 0), tilt[1]).applyAxisAngle(new Vector3(0, 0, 1), tilt[2]);
  const point = (t: number, stretch: boolean) => {
    const R = stretch ? 1.08 : 0.6;
    const p = new Vector3(Math.cos(t) * R, 0.12 * Math.sin(2 * t + i), Math.sin(t) * R);
    if (stretch) {
      p.x *= 1.55;
      p.y += (i - 1) * 0.35 + 0.25 * Math.sin(t * 3 + i);
      p.z *= 0.7;
    }
    return rot(p);
  };
  for (const stretch of [false, true]) {
    const arr = stretch ? stretched : wrapped;
    for (let k = 0; k <= N; k++) {
      const t = (k / N) * Math.PI * 2;
      const p = point(t, stretch);
      const tan = point(t + 0.01, stretch).sub(p).normalize();
      const radial = p.clone().normalize();
      const side = new Vector3().crossVectors(tan, radial).normalize().multiplyScalar(W / 2);
      arr.push(p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z);
      if (!stretch) uv.push(k / N, 0, k / N, 1);
    }
  }
  for (let k = 0; k < N; k++) {
    const a = k * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(wrapped, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.morphAttributes.position = [new Float32BufferAttribute(stretched, 3)];
  g.computeVertexNormals();
  return g;
}

type Track = <T extends { dispose: () => void }>(x: T) => T;

const lineMat = (track: Track, color = "#B9A6FF", opacity = 0.9) =>
  track(new LineBasicMaterial({ color: new Color(color), transparent: true, opacity }));

function webSlabs(track: Track) {
  const g = new Group();
  g.name = "Obj_web";
  const glass = track(glassObjectMaterial());
  const slabGeo = track(new BoxGeometry(0.4, 0.022, 0.28));
  const edges = track(new EdgesGeometry(slabGeo));
  const grid = track(gridLines(0.4, 0.28, 5, 3));
  for (let i = 0; i < 4; i++) {
    const s = new Mesh(slabGeo, glass);
    s.position.y = -0.12 + i * 0.08;
    s.add(new LineSegments(edges, lineMat(track, "#F5F3FF", 0.55)));
    const gl = new LineSegments(grid, lineMat(track, "#B9A6FF", 0.7));
    gl.position.y = 0.012;
    s.add(gl);
    g.add(s);
  }
  g.rotation.set(0.35, -0.65, 0);
  return g;
}

function gridLines(w: number, d: number, nx: number, nz: number) {
  const p: number[] = [];
  for (let i = 1; i < nx; i++) {
    const x = -w / 2 + (w * i) / nx;
    p.push(x, 0, -d / 2, x, 0, d / 2);
  }
  for (let j = 1; j < nz; j++) {
    const z = -d / 2 + (d * j) / nz;
    p.push(-w / 2, 0, z, w / 2, 0, z);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(p, 3));
  return g;
}

function uxFrame(track: Track) {
  const g = new Group();
  g.name = "Obj_ux";
  const frameGeo = track(new BoxGeometry(0.5, 0.34, 0.02));
  const frame = new Mesh(frameGeo, track(glassObjectMaterial("#F5F3FF")));
  frame.add(new LineSegments(track(new EdgesGeometry(frameGeo)), lineMat(track, "#F5F3FF", 0.7)));
  g.add(frame);
  const mod = (w: number, h: number, x: number, y: number, color: string, emissive: number) => {
    const m = new Mesh(
      track(new BoxGeometry(w, h, 0.012)),
      track(new MeshStandardMaterial({ color: new Color(color), emissive: new Color(color), emissiveIntensity: emissive, transparent: true, opacity: 0.85, roughness: 0.3 })),
    );
    m.position.set(x, y, 0.02);
    g.add(m);
  };
  mod(0.44, 0.035, 0, 0.13, "#F5F3FF", 0.4); // nav
  mod(0.09, 0.22, -0.17, -0.04, "#B9A6FF", 0.3); // sidebar
  mod(0.3, 0.11, 0.06, 0.03, "#8765FF", 0.9); // hero module
  mod(0.14, 0.08, -0.02, -0.1, "#F5F3FF", 0.25);
  mod(0.14, 0.08, 0.14, -0.1, "#F5F3FF", 0.25);
  g.rotation.set(-0.1, 0.35, 0.05);
  return g;
}

function motionGem(track: Track) {
  const g = new Group();
  g.name = "Obj_motion";
  const gem = new Mesh(
    track(new OctahedronGeometry(0.16, 0)),
    track(new MeshStandardMaterial({ color: new Color("#E6E0FF"), metalness: 1, roughness: 0.1, flatShading: true, envMapIntensity: 1.6 })),
  );
  gem.scale.set(1, 1.3, 1);
  g.add(gem);
  const ring = new Mesh(
    track(new TorusGeometry(0.25, 0.01, 8, 72)),
    track(new MeshStandardMaterial({ color: new Color("#F5F3FF"), emissive: new Color("#B9A6FF"), emissiveIntensity: 0.6, metalness: 0.2, roughness: 0.2 })),
  );
  ring.rotation.set(Math.PI / 2.3, 0.2, -0.2);
  g.add(ring);
  return g;
}

function aiNodes(track: Track) {
  const g = new Group();
  g.name = "Obj_ai";
  const center = new Mesh(track(new SphereGeometry(0.05, 16, 12)), track(fresnelMaterial({ base: "#F5F3FF", rim: "#8765FF", power: 1.4 })));
  g.add(center);
  const nodeGeo = track(new SphereGeometry(0.022, 12, 8));
  const nodeMat = track(glassObjectMaterial("#F5F3FF"));
  const pts: Vector3[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = new Vector3(Math.cos(a) * 0.22, Math.sin(a) * 0.22, Math.sin(a * 2) * 0.06);
    pts.push(p);
    const n = new Mesh(nodeGeo, nodeMat);
    n.position.copy(p);
    g.add(n);
  }
  const seg: number[] = [];
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    seg.push(0, 0, 0, p.x, p.y, p.z, p.x, p.y, p.z, q.x, q.y, q.z);
  });
  const lg = new BufferGeometry();
  lg.setAttribute("position", new Float32BufferAttribute(seg, 3));
  g.add(new LineSegments(track(lg), lineMat(track, "#8765FF", 0.95)));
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
    color: new Color("#B9A6FF"),
    size: 0.018,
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
