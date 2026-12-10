"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CircleGeometry,
  Color,
  DirectionalLight,
  Euler,
  Fog,
  Group,
  Material,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PointLight,
  Quaternion,
  SpotLight,
  PointsMaterial,
  ShaderMaterial,
  SpriteMaterial,
  Vector3,
  type Object3D,
} from "three";
import type { ServiceKind } from "@/content/site";
import { gsap } from "@/lib/gsap";
import { sceneState, setSceneStatus } from "@/lib/sceneState";
import { buildEnvironment } from "./environment";
import { radialTexture, shellMaterialLow } from "./materials";
import { SERVICE_ORDER, type SculptureParts } from "./parts";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const E = {
  p2in: gsap.parseEase("power2.in"),
  p2io: gsap.parseEase("power2.inOut"),
  p3io: gsap.parseEase("power3.inOut"),
  p3in: gsap.parseEase("power3.in"),
  expo: gsap.parseEase("expo.out"),
  emph: gsap.parseEase("nxEmphasis"),
};
const DIAMOND: Record<ServiceKind, [number, number]> = { web: [-1.1, 0.8], ux: [1.1, 0.8], motion: [-1.1, -0.8], ai: [1.1, -0.8] };
const FOV = 30;
const CAM_Z = 6.4;
const WORLD_H = 2 * CAM_Z * Math.tan(MathUtils.degToRad(FOV / 2));

type ObjState = { obj: Object3D; mats: { m: Material; base: number }[]; spin: number };

/**
 * Fade a material without dropping it from the transmission pass: it stays
 * opaque at full opacity (so the glass refracts it) and only turns
 * transparent while it fades. Each variant compiles once.
 */
function fade(m: Material, o: number) {
  const t = o < 0.999;
  if (m.transparent !== t) {
    m.transparent = t;
    m.needsUpdate = true;
  }
  if ("uniforms" in m && (m as ShaderMaterial).uniforms.uOpacity) (m as ShaderMaterial).uniforms.uOpacity.value = o;
  else m.opacity = o;
}

/** Studio staging that travels with the sculpture: key light, floor, contact shadow. */
function buildStage() {
  const stage = new Group();
  const key = new SpotLight(new Color("#F6F3FF"), 60, 0, 0.55, 0.85, 2);
  key.position.set(-2.2, 4.2, 3.2);
  key.target.position.set(0, -0.3, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 14;
  stage.add(key, key.target);

  const floorMat = new MeshStandardMaterial({
    color: new Color("#16121F"),
    roughness: 0.55,
    metalness: 0.15,
    transparent: true,
    depthWrite: false,
    alphaMap: radialTexture([[0, "#fff"], [0.45, "#999"], [1, "#000"]]),
  });
  const floor = new Mesh(new CircleGeometry(2.5, 64), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.32;
  floor.receiveShadow = true;
  stage.add(floor);

  const blobMat = new MeshBasicMaterial({
    map: radialTexture([[0, "rgba(0,0,0,0.9)"], [0.4, "rgba(0,0,0,0.45)"], [1, "rgba(0,0,0,0)"]]),
    transparent: true,
    depthWrite: false,
  });
  const blob = new Mesh(new PlaneGeometry(2.6, 2.6), blobMat);
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = -1.31;
  stage.add(blob);

  const dispose = () => {
    [floor, blob].forEach((m) => {
      m.geometry.dispose();
      const mat = m.material as MeshStandardMaterial | MeshBasicMaterial;
      (mat as MeshStandardMaterial).alphaMap?.dispose();
      mat.map?.dispose();
      mat.dispose();
    });
    key.dispose();
  };
  return { stage, key, floorMat, blob, blobMat, dispose };
}

/**
 * Drives the sculpture through spec §3 (assembly, idle, pointer), §4
 * (Sequence 1, phases 1–7) and §5 (Sequence 2) from sceneState, which the
 * scroll timelines write. Content above the canvas never waits for it.
 */
export function Rig({
  parts,
  noDegrade,
  onFail,
}: {
  parts: SculptureParts;
  noDegrade: boolean;
  onFail: () => void;
}) {
  const { gl, scene, camera, setDpr } = useThree();
  const studio = useMemo(() => buildStage(), []);
  const cam = useRef({ yaw: 0, pitch: 0, baseQ: new Quaternion(), basePos: new Vector3(0, 0.1, CAM_Z) });
  const orbitQ = useMemo(() => new Quaternion(), []);
  const orbitE = useMemo(() => new Euler(0, 0, 0, "YXZ"), []);
  const body = useMemo(() => new Group(), []);
  const objGroup = useMemo(() => new Group(), []);
  const light = useMemo(() => new PointLight(new Color("#8765FF"), 2.4, 6, 2), []);
  // Scene-wide key (soft, from above left) and an ice-blue rim from behind right,
  // so the service objects stay modelled wherever they travel on the page.
  const rim = useMemo(() => {
    const g = new Group();
    const key = new DirectionalLight(new Color("#F3F0FF"), 2.2);
    key.position.set(-4, 6, 5);
    const back = new DirectionalLight(new Color("#9FD4FF"), 1.6);
    back.position.set(4, 2, -4);
    g.add(key, back);
    return g;
  }, []);

  const t0 = useRef<number | null>(null);
  const skipAssembly = useRef(false);
  const tilt = useRef({ x: 0, y: 0, rx: 0, ry: 0 });
  const handoff = useRef(0);
  const stageMix = useRef([0, 0, 0, 0]);
  const perf = useRef({ sum: 0, n: 0, level: 0, since: 0 });
  const anchor = useRef({ x: 0, y: 0, d: 400 });

  const objs = useMemo<Record<ServiceKind, ObjState>>(() => {
    const out = {} as Record<ServiceKind, ObjState>;
    SERVICE_ORDER.forEach((k, i) => {
      const obj = parts.objects[k];
      const mats: ObjState["mats"] = [];
      obj.traverse((o) => {
        const m = (o as Mesh).material as Material | Material[] | undefined;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => {
          if (!mats.some((x) => x.m === mm)) mats.push({ m: mm, base: mm.opacity });
        });
      });
      out[k] = { obj, mats, spin: (i % 2 ? -1 : 1) * (0.18 + i * 0.03) };
    });
    return out;
  }, [parts]);

  // Assemble the scene graph: body (rotates) + objects (screen-placed).
  useEffect(() => {
    parts.shell.forEach((m) => body.add(m));
    parts.ribbons.forEach((m) => body.add(m));
    body.add(parts.core, parts.halo, light);
    SERVICE_ORDER.forEach((k) => objGroup.add(parts.objects[k]));
    // Ribbons and objects cast real shadows from the key light (either sculpture source).
    [...parts.ribbons, ...SERVICE_ORDER.map((k) => parts.objects[k])].forEach((o) =>
      o.traverse((m) => {
        if ((m as Mesh).isMesh) m.castShadow = true;
      }),
    );
    scene.add(body, objGroup, parts.dust, rim, studio.stage);
    scene.fog = new Fog(new Color("#0A0A0F"), 9, 16);
    const env = buildEnvironment(gl);
    scene.environment = env;
    scene.environmentIntensity = 1;
    cam.current.basePos.copy(camera.position);
    cam.current.baseQ.copy(camera.quaternion);
    skipAssembly.current = window.scrollY > 40 || document.documentElement.classList.contains("nx-seen");
    const measure = () => {
      const slot = document.querySelector<HTMLElement>("[data-hero-slot]");
      if (!slot) return;
      const r = slot.getBoundingClientRect();
      anchor.current = {
        x: r.left + r.width / 2,
        y: r.top + window.scrollY + r.height / 2,
        d: Math.min(r.width * 0.72, 0.46 * window.innerHeight),
      };
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      scene.remove(body, objGroup, parts.dust, rim, studio.stage);
      studio.dispose();
      env.dispose();
      delete document.documentElement.dataset.landed;
    };
  }, [parts, body, objGroup, light, rim, scene, gl, camera, studio]);

  const v = useMemo(() => new Vector3(), []);
  const w = useMemo(() => new Vector3(), []);

  useFrame((state, delta) => {
    const now = performance.now();
    if (t0.current === null) {
      t0.current = now;
      setSceneStatus("live");
    }
    const at = skipAssembly.current ? 1e9 : now - t0.current;
    const time = state.clock.elapsedTime;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const k = WORLD_H / vh; // world units per CSS px on the z=0 plane
    const toWorld = (x: number, y: number, out: Vector3) => out.set((x - vw / 2) * k, -(y - vh / 2) * k, 0);

    const { hero, land, cta } = sceneState;
    const ctaMode = cta > 0.001;

    // ---------- placement
    const heroS = (anchor.current.d / 2) * k;
    let S = heroS;
    if (ctaMode) {
      const slot = document.querySelector<HTMLElement>("[data-cta-slot]");
      const r = slot?.getBoundingClientRect();
      if (r) toWorld(r.left + r.width / 2, r.top + r.height / 2, v);
      S = heroS * 0.7;
    } else {
      toWorld(anchor.current.x, anchor.current.y, v);
    }
    body.position.copy(v);
    body.scale.setScalar(S);
    objGroup.position.copy(v);
    objGroup.scale.setScalar(S);
    parts.dust.position.copy(v);
    parts.dust.scale.setScalar(S);

    // ---------- assembly (spec §3 table, ms from first ready frame)
    const haze = seg(at, 0, 400);
    const coreIgn = E.expo(seg(at, 200, 700));
    const ribAsm = E.emph(seg(at, 400, 1300));
    const dustIn = seg(at, 1200, 1900);

    // ---------- Sequence 1 phases (hero mode)
    const p1 = E.p2in(seg(hero, 0, 0.25));
    const p2 = E.p2io(seg(hero, 0.25, 0.5));
    const p3 = seg(hero, 0.5, 0.75);
    const p4 = E.p3io(seg(hero, 0.75, 1));

    // ---------- Sequence 2 phases (CTA top 100% → 30%: 0–.43 enter, .43–.79 spiral, .79–1 dive)
    const c1 = seg(cta, 0, 0.43);
    const c2 = E.p2io(seg(cta, 0.43, 0.79));
    const c3 = seg(cta, 0.79, 1);

    // ---------- idle + pointer tilt
    const pointerOn = !ctaMode && hero < 0.25 && sceneState.pointer.inside;
    const tx = pointerOn ? -sceneState.pointer.y * MathUtils.degToRad(6) : 0;
    const ty = pointerOn ? sceneState.pointer.x * MathUtils.degToRad(10) : 0;
    const damp = 1 - Math.exp(-4 * delta);
    tilt.current.x += (tx - tilt.current.x) * damp;
    tilt.current.y += (ty - tilt.current.y) * damp;
    const lagDamp = 1 - Math.exp(-4 * Math.max(0, delta - 0.12 * delta)); // ribbons trail slightly
    tilt.current.rx += (tilt.current.x - tilt.current.rx) * lagDamp * 0.7;
    tilt.current.ry += (tilt.current.y - tilt.current.ry) * lagDamp * 0.7;
    body.rotation.set(MathUtils.degToRad(7) + 0.03 * Math.sin(time * 0.37), time * 0.08 + (ctaMode ? 0 : p4 * 0.4), 0.02 * Math.sin(time * 0.29));
    const float = Math.sin((time / 5.5) * Math.PI * 2) * 0.045;
    body.position.y += float * S;

    // ---------- camera: orbits the sculpture with the mouse (and drifts when idle)
    const orbitW = ctaMode ? E.p2io(seg(cta, 0.82, 1)) : 1 - E.p2io(seg(hero, 0, 0.2));
    const px = sceneState.pointer.inside ? sceneState.pointer.x : 0;
    const py = sceneState.pointer.inside ? sceneState.pointer.y : 0;
    const yawT = (MathUtils.degToRad(26) * px + MathUtils.degToRad(5) * Math.sin(time * 0.21)) * orbitW;
    const pitchT = (MathUtils.degToRad(13) * py + MathUtils.degToRad(2.5) * Math.sin(time * 0.17)) * orbitW;
    const cd = 1 - Math.exp(-3 * delta);
    cam.current.yaw += (yawT - cam.current.yaw) * cd;
    cam.current.pitch += (pitchT - cam.current.pitch) * cd;
    orbitQ.setFromEuler(orbitE.set(cam.current.pitch, cam.current.yaw, 0));
    w.copy(cam.current.basePos).sub(v).applyQuaternion(orbitQ);
    camera.position.copy(v).add(w);
    camera.quaternion.copy(orbitQ).multiply(cam.current.baseQ);
    scene.environmentRotation.y = time * 0.06;

    // ---------- studio: key light, floor and contact shadow follow the sculpture
    const stageO = ctaMode ? 0.75 * E.p2io(seg(cta, 0.8, 1)) : clamp01(at / 900) * (1 - E.p2in(seg(hero, 0, 0.3)));
    studio.stage.position.copy(v);
    studio.stage.scale.setScalar(S);
    studio.floorMat.opacity = stageO;
    studio.blobMat.opacity = stageO * (1 - float * 4);
    studio.blob.scale.setScalar(1 + float * 2.5);
    studio.stage.visible = stageO > 0.01;
    studio.key.castShadow = perf.current.level < 2;

    // ---------- shell segments
    let shellOpacity: number;
    let partAngle: number;
    let partOut: number;
    let shellZ = 0;
    if (ctaMode) {
      shellOpacity = c2;
      partAngle = MathUtils.degToRad(38) * (1 - c2 * 0.8) * (1 - c3);
      partOut = 0.6 * (1 - c2 * 0.75) * (1 - E.emph(c3));
    } else {
      // shell clears quickly once the objects emerge so it never sits over the Work copy
      shellOpacity = (1 - 0.92 * Math.min(1, p3 * 1.6)) * (1 - p4);
      partAngle = MathUtils.degToRad(8 * p1 + 30 * p2);
      partOut = 0.15 * p1 + 0.45 * p2;
      shellZ = -1.5 * p3;
    }
    parts.shell.forEach((m, i) => {
      const asm = E.emph(seg(at, 600 + i * 120, 1500 + i * 120));
      const out = (m.userData.out as Vector3) ?? w.set(0, 0, 1);
      const off = partOut + 0.4 * (1 - asm);
      // one shared breath while closed (so the segments never open hairline seams), staggered once parted
      const breathe = 1 + 0.015 * Math.sin((time / 7) * Math.PI * 2 + ((i * Math.PI) / 2) * Math.min(1, partOut * 4));
      m.position.set(out.x * off, out.y * off, out.z * off + shellZ);
      w.set(0, 1, 0).cross(out).normalize();
      m.quaternion.setFromAxisAngle(w, partAngle);
      m.scale.setScalar(breathe);
      const o = shellOpacity * asm;
      fade(m.material as Material, o);
      m.visible = o > 0.01;
    });

    // ---------- ribbons
    const stretch = ctaMode ? 1 - c2 : Math.max(1 - ribAsm, 0.3 * p1 + 0.7 * p2);
    const ribO = ctaMode ? c2 : clamp01((at - 400) / 300) * (1 - 0.9 * p3) * (1 - p4);
    parts.ribbons.forEach((m, i) => {
      if (m.morphTargetInfluences) m.morphTargetInfluences[0] = stretch;
      m.rotation.set(tilt.current.rx - tilt.current.x, tilt.current.ry - tilt.current.y + i * 0.0001, 0);
      const thin = ctaMode ? 1 : 1 - 0.6 * p3;
      m.scale.set(1, thin + (1 - thin) * 0.3, 1);
      fade(m.material as Material, ribO);
      m.visible = ribO > 0.01;
      const map = (m.material as MeshPhysicalMaterial).emissiveMap;
      if (map) map.offset.x = (time * 0.06) % 1;
    });

    // ---------- core, halo, light
    const breath = Math.sin((time / 6) * Math.PI * 2);
    let coreScale: number;
    let lightI: number;
    let haloScale: number;
    let haloO: number;
    if (ctaMode) {
      const flare = c3 < 0.5 ? MathUtils.lerp(2.4, 6, c3 * 2) : MathUtils.lerp(6, 2.4, (c3 - 0.5) * 2);
      lightI = c3 > 0 ? flare : 2.4 * (0.2 + 0.8 * c1);
      coreScale = (0.6 + 0.4 * Math.max(c1, c2)) * (1 + 0.25 * Math.sin(c3 * Math.PI));
      haloScale = 1 + 0.6 * Math.sin(c3 * Math.PI);
      haloO = 0.2 + 0.8 * c1;
    } else {
      lightI = (2.4 + 0.4 * breath + 1.6 * p2) * (1 - p4);
      coreScale = coreIgn * (1 + 0.025 * (breath + 1)) * (1 - 0.85 * p3) * (1 - p4);
      haloScale = 1 + 0.6 * p2;
      // by phase 3 the page copy is under the sculpture: core, halo and ribbons step back
      haloO = Math.max(haze * 0.5, coreIgn) * (1 - 0.8 * p3) * (1 - p4);
    }
    parts.core.scale.setScalar(Math.max(coreScale, 0.0001));
    parts.core.visible = coreScale > 0.01;
    const coreMat = parts.core.material as ShaderMaterial;
    if (coreMat.uniforms?.uIntensity) coreMat.uniforms.uIntensity.value = 0.95 + Math.min(lightI, 6) * 0.06;
    parts.halo.scale.setScalar(1.6 * haloScale);
    (parts.halo.material as SpriteMaterial).opacity = haloO * 0.85;
    light.intensity = lightI;
    light.position.set(tilt.current.y * 0.15 * 3, -tilt.current.x * 0.15 * 3, 0);

    // ---------- dust
    const dm = parts.dust.material as PointsMaterial;
    dm.opacity = perf.current.level >= 2 ? 0 : 0.55 * dustIn * (ctaMode ? c2 : 1 - p4);
    parts.dust.visible = dm.opacity > 0.01;
    parts.dust.rotation.y = time * 0.01;
    parts.dust.position.y = v.y + (((time * 0.02) % 0.4) - 0.2) * S;

    // ---------- service objects
    const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nx-margin")) || 80;
    const railX = vw - Math.max(margin, (vw - Math.min(vw, 1280)) / 2) / 2;
    const landed = !ctaMode && land >= 0.985;
    if (landed !== ("landed" in document.documentElement.dataset)) {
      if (landed) document.documentElement.dataset.landed = "";
      else delete document.documentElement.dataset.landed;
    }
    handoff.current += ((landed ? 1 : 0) - handoff.current) * (1 - Math.exp(-delta / 0.05));

    const local = (x: number, y: number, out: Vector3) => toWorld(x, y, out).sub(v).divideScalar(S);
    const sizeToScale = (px: number) => (px * k) / (0.5 * S);

    SERVICE_ORDER.forEach((kind, i) => {
      const st = objs[kind];
      const o = st.obj;
      let opacity = 1;
      let scale = 0.25;
      const pos = w.set(0, 0, 0);
      o.rotation.y = time * st.spin;
      o.rotation.x = 0.2 * Math.sin(time * 0.4 + i);

      if (ctaMode) {
        // enter from section corners at full size → spiral 90° inward, scale .5 → dive into the core
        const sec = document.getElementById("contact")!.getBoundingClientRect();
        const [dx, dy] = DIAMOND[kind];
        const cx = dx < 0 ? sec.left + sec.width * 0.12 : sec.right - sec.width * 0.12;
        const cy = dy > 0 ? Math.max(sec.top + 80, 40) : Math.min(sec.bottom - 120, vh - 40);
        const corner = local(cx, cy, new Vector3());
        const ang = (Math.PI / 2) * c2;
        const r0 = corner.length();
        const a0 = Math.atan2(corner.y, corner.x);
        const r = MathUtils.lerp(r0, 0.9, c2) * (1 - E.p3in(c3));
        pos.set(Math.cos(a0 - ang) * r, Math.sin(a0 - ang) * r, 0.3);
        scale = MathUtils.lerp(1.6, 0.5, c2) * (1 - E.p3in(c3));
        opacity = seg(cta, i * 0.02, 0.12 + i * 0.02) * (1 - seg(c3, 0.7, 1));
      } else {
        // phase 2: grow at the centre
        scale = 0.25 + 0.15 * p2;
        opacity = p2 > 0 ? 1 : 0;
        // phase 3: emerge to the diamond (expo.out, 6% stagger)
        const e3 = E.expo(seg(hero, 0.5 + i * 0.015, 0.75));
        const [dx, dy] = DIAMOND[kind];
        pos.set(dx * e3, dy * e3, 0.3 * e3);
        scale = MathUtils.lerp(scale, 1, e3);
        // phase 4: turn 25° and fly to the right-margin rail (curved)
        if (p4 > 0) {
          const turn = MathUtils.degToRad(25) * p4;
          const rx = pos.x * Math.cos(turn) - pos.y * Math.sin(turn);
          const ry = pos.x * Math.sin(turn) + pos.y * Math.cos(turn);
          const rail = local(railX, vh * (0.3 + i * 0.12), new Vector3());
          const bulge = Math.sin(p4 * Math.PI) * 0.6;
          pos.set(MathUtils.lerp(rx, rail.x, p4), MathUtils.lerp(ry, rail.y, p4) + bulge, MathUtils.lerp(0.3, 0, p4));
          scale = MathUtils.lerp(scale, sizeToScale(28), p4);
          opacity = MathUtils.lerp(1, 0.35, p4);
        }
        // phase 5: parked in the rail, bob 4 px / 4 s
        if (hero >= 1) pos.y += Math.sin((time / 4) * Math.PI * 2 + i) * ((4 * k) / S);
        // phase 6: land, 8% stagger, then stay live: the active service is shown
        // large on the stage, the others turn slowly in their row icons, and they
        // swap places (with an arc) whenever the active service changes.
        if (land > 0) {
          const l = E.expo(seg(land, i * 0.08, 0.76 + i * 0.08));
          const mixT = i === sceneState.activeService ? 1 : 0;
          stageMix.current[i] += (mixT - stageMix.current[i]) * (1 - Math.exp(-5 * delta));
          const mix = E.p2io(stageMix.current[i]);
          const stage = document.querySelector("[data-svc-stage]")?.getBoundingClientRect();
          const icon = document.querySelector(`[data-svc-icon="${kind}"]`)?.getBoundingClientRect();
          if (stage && icon && stage.width > 0 && icon.width > 0) {
            const a = local(icon.left + icon.width / 2, icon.top + icon.height / 2, new Vector3());
            const b = local(stage.left + stage.width / 2, stage.top + stage.height / 2, new Vector3());
            const tgt = a.lerp(b, mix);
            tgt.z += Math.sin(mix * Math.PI) * 0.8;
            const tScale = sizeToScale(MathUtils.lerp(icon.width * 0.74, stage.width * 0.62, mix));
            const arc = Math.sin(l * Math.PI) * 0.4;
            pos.set(MathUtils.lerp(pos.x, tgt.x, l) - arc, MathUtils.lerp(pos.y, tgt.y, l), MathUtils.lerp(pos.z, tgt.z, l));
            scale = MathUtils.lerp(scale, tScale, l);
            opacity = MathUtils.lerp(opacity, mix > 0.5 || l < 1 ? 1 : 0.85, l);
            // showcase turn: slow spin, tipped toward the viewer, a little pointer parallax on the stage
            const px = sceneState.pointer.inside ? sceneState.pointer.x : 0;
            const py = sceneState.pointer.inside ? sceneState.pointer.y : 0;
            o.rotation.y = MathUtils.lerp(o.rotation.y, time * (0.35 + 0.15 * (1 - mix)) + i + px * 0.6 * mix, l);
            o.rotation.x = MathUtils.lerp(o.rotation.x, 0.28 + 0.08 * Math.sin(time * 0.7 + i) + py * 0.3 * mix, l);
            pos.y += Math.sin(time * 0.9 + i) * 0.04 * mix * l;
          } else {
            opacity *= 1 - land;
          }
        }
      }
      o.position.copy(pos);
      o.scale.setScalar(Math.max(scale, 0.0001));
      st.mats.forEach(({ m, base }) => fade(m, base * opacity));
      o.visible = opacity > 0.01 && scale > 0.001;
    });

    // ---------- degradation (spec §8): >22 ms for 2 s → step down
    if (!noDegrade) {
      const p = perf.current;
      p.sum += delta;
      p.n += 1;
      if (p.sum >= 2) {
        const avg = p.sum / p.n;
        p.sum = 0;
        p.n = 0;
        if (avg > 0.022 && now - p.since > 2000) {
          p.level += 1;
          p.since = now;
          if (p.level === 1) {
            const low = shellMaterialLow();
            parts.shell.forEach((m) => (m.material = low));
            parts.ribbons.forEach((m) => ((m.material as MeshPhysicalMaterial).transmission = 0));
            SERVICE_ORDER.forEach((kk) => objs[kk].mats.forEach(({ m }) => "transmission" in m && ((m as MeshPhysicalMaterial).transmission = 0)));
          } else if (p.level === 3) {
            setDpr(1);
          } else if (p.level >= 4) {
            onFail();
          }
        }
      }
    }
  });

  return null;
}
