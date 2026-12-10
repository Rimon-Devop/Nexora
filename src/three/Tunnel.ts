import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  Fog,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";

const FRAMES = 26;
const GAP = 1.7;
const SPAN = FRAMES * GAP;
const PILLARS = 2 * FRAMES;
const PAGE = new Color("#0A0A0F"); // --nx-bg (linear once parsed by Color)

/**
 * Section 4 backdrop: a corridor of octagonal light frames with glass light
 * pillars along the walls and their reflections in a dark floor, receding into
 * fog. Lives in its own scene and camera and is drawn only inside the
 * Approach section's rectangle (scissored), behind the main scene. The camera
 * travels forward with scroll progress and drifts on its own, with a little
 * mouse parallax, so the corridor is always in motion.
 */
export function createTunnel() {
  const scene = new Scene();
  scene.fog = new Fog(new Color("#0A0A0F"), 3, SPAN * 0.78);
  const camera = new PerspectiveCamera(58, 1, 0.1, 80);

  const m = new Matrix4();
  const q = new Quaternion();
  const p = new Vector3();
  const sc = new Vector3();
  const zAxis = new Vector3(0, 0, 1);
  const octagon = new Quaternion().setFromAxisAngle(zAxis, Math.PI / 8);

  // Octagonal frames: a crisp core line plus a wide additive glow
  const ringGeo = new TorusGeometry(1, 0.012, 6, 8);
  const glowGeo = new TorusGeometry(1, 0.08, 6, 8);
  const ringMat = new MeshBasicMaterial({ color: new Color("#B9A6FF"), toneMapped: false });
  const glowMat = new MeshBasicMaterial({ color: new Color("#6B4BFF"), transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const rings = new InstancedMesh(ringGeo, ringMat, FRAMES);
  const glows = new InstancedMesh(glowGeo, glowMat, FRAMES);
  scene.add(rings, glows);

  // Glass light pillars on both walls, and their floor reflections
  const pillarGeo = new BoxGeometry(0.09, 1, 0.09);
  const pillarMat = new MeshBasicMaterial({ color: new Color("#FFFFFF"), transparent: true, opacity: 0.9, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
  const reflMat = pillarMat.clone();
  reflMat.opacity = 0.22;
  const pillars = new InstancedMesh(pillarGeo, pillarMat, PILLARS);
  const reflections = new InstancedMesh(pillarGeo, reflMat, PILLARS);
  const pillarColor = [new Color("#8765FF"), new Color("#5B7CFF"), new Color("#C04BFF")];
  const heights: number[] = [];
  for (let i = 0; i < PILLARS; i++) {
    const c = pillarColor[i % 3].clone().multiplyScalar(0.9 + ((i * 37) % 10) / 25);
    pillars.setColorAt(i, c);
    reflections.setColorAt(i, c);
    heights.push(0.9 + ((i * 53) % 11) / 8);
  }
  scene.add(pillars, reflections);

  // Dark glossy floor with a violet light pool toward the vanishing point
  const floor = new Mesh(
    new PlaneGeometry(9, SPAN * 1.2),
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; uniform float uTime;
        void main(){
          float lane = 1.0 - smoothstep(0.0, 0.45, abs(vUv.x - 0.5));
          float far = smoothstep(0.15, 0.95, vUv.y);
          float lines = smoothstep(0.96, 1.0, fract(vUv.y * 46.0 + uTime * 0.6)) * 0.18 * lane;
          vec3 c = vec3(0.22, 0.12, 0.55) * lane * far * 0.55 + vec3(0.5, 0.35, 1.0) * lines;
          gl_FragColor = vec4(c, (lane * 0.7) * (0.35 + far * 0.65));
        }`,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -1.5, -SPAN * 0.5);
  scene.add(floor);

  // Fade the scissored rectangle into the page: top and bottom edges, soft vignette
  const fade = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { uBg: { value: PAGE } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; uniform vec3 uBg;
        void main(){
          float edge = smoothstep(0.0, 0.22, vUv.y) * smoothstep(0.0, 0.22, 1.0 - vUv.y);
          float side = smoothstep(0.0, 0.12, vUv.x) * smoothstep(0.0, 0.12, 1.0 - vUv.x);
          gl_FragColor = vec4(uBg, 1.0 - edge * side * 0.86);
        }`,
    }),
  );
  fade.frustumCulled = false;
  fade.renderOrder = 10;
  scene.add(fade);

  const look = new Vector3();
  const ringColor = new Color();
  const ringBase = new Color("#B9A6FF");
  let sway = { x: 0, y: 0 };

  function update(time: number, progress: number, pointer: { x: number; y: number; inside: boolean }, aspect: number) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const travel = time * 0.7 + progress * 14;
    const tx = pointer.inside ? pointer.x * 0.35 : Math.sin(time * 0.23) * 0.15;
    const ty = pointer.inside ? -pointer.y * 0.18 : Math.sin(time * 0.31) * 0.08;
    sway = { x: sway.x + (tx - sway.x) * 0.05, y: sway.y + (ty - sway.y) * 0.05 };
    camera.position.set(sway.x, 0.1 + sway.y, 0);
    look.set(sway.x * 0.3, 0, -10);
    camera.lookAt(look);
    camera.rotateZ(Math.sin(time * 0.17) * 0.02);

    for (let i = 0; i < FRAMES; i++) {
      // recycle frames: each sits at its slot, shifted by travel, wrapped over the span
      const z = -(((i * GAP - travel) % SPAN) + SPAN) % SPAN - 0.6;
      // glow peaks mid-distance: frames close to the camera fade so the copy over them stays legible
      const d = -z;
      const glow = Math.min(1, Math.max(0, (d - 1.2) / 4)) * (1 - Math.min(1, d / SPAN) * 0.6);
      p.set(0, 0.25, z);
      sc.set(2.6, 1.75, 1);
      m.compose(p, octagon, sc);
      rings.setMatrixAt(i, m);
      glows.setMatrixAt(i, m);
      // brighter as they pass the camera
      rings.setColorAt(i, ringColor.copy(ringBase).multiplyScalar(0.12 + glow * 1.05));

      for (const side of [-1, 1]) {
        const k = i * 2 + (side > 0 ? 1 : 0);
        const h = heights[k];
        p.set(side * 2.3, -1.5 + h / 2, z - GAP * 0.5);
        sc.set(1, h, 1);
        m.compose(p, q, sc);
        pillars.setMatrixAt(k, m);
        const pc = ringColor.copy(pillarColor[k % 3]).multiplyScalar(glow * 0.95);
        pillars.setColorAt(k, pc);
        reflections.setColorAt(k, pc);
        p.y = -1.5 - h / 2;
        m.compose(p, q, sc);
        reflections.setMatrixAt(k, m);
      }
    }
    rings.instanceMatrix.needsUpdate = true;
    glows.instanceMatrix.needsUpdate = true;
    if (rings.instanceColor) rings.instanceColor.needsUpdate = true;
    pillars.instanceMatrix.needsUpdate = true;
    if (pillars.instanceColor) pillars.instanceColor.needsUpdate = true;
    if (reflections.instanceColor) reflections.instanceColor.needsUpdate = true;
    reflections.instanceMatrix.needsUpdate = true;
    (floor.material as ShaderMaterial).uniforms.uTime.value = travel;
  }

  // Offscreen target the size of the canvas: transparent except the section's
  // on-screen rectangle. The main scene shows it on a background quad, so the
  // regular render path (and the glass's transmission pass) is untouched.
  const target = new WebGLRenderTarget(1, 1);
  const size = new Vector2();
  const prevClear = new Color();
  type Rect = { x: number; y: number; w: number; h: number };
  /**
   * Draw with the view anchored to `view` (the whole section, so the corridor
   * scrolls with the page) but only inside `clip` (its on-screen part).
   * Rects are CSS pixels, top-left origin.
   */
  function render(gl: WebGLRenderer, view: Rect, clip: Rect, cssH: number) {
    gl.getDrawingBufferSize(size);
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    const pr = size.y / cssH;
    const prevAlpha = gl.getClearAlpha();
    gl.getClearColor(prevClear);
    target.scissorTest = false;
    target.viewport.set(0, 0, size.x, size.y);
    gl.setRenderTarget(target);
    gl.setClearColor(PAGE, 0);
    gl.clear();
    target.viewport.set(view.x * pr, (cssH - view.y - view.h) * pr, view.w * pr, view.h * pr);
    target.scissor.set(clip.x * pr, (cssH - clip.y - clip.h) * pr, clip.w * pr, clip.h * pr);
    target.scissorTest = true;
    gl.setRenderTarget(target);
    gl.setClearColor(PAGE, 1);
    gl.clear();
    gl.render(scene, camera);
    target.scissorTest = false;
    gl.setRenderTarget(null);
    gl.setClearColor(prevClear, prevAlpha);
  }

  /** Opaque full-screen background quad for the main scene: page colour, tunnel where drawn. */
  const backdrop = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms: { uMap: { value: target.texture }, uBg: { value: PAGE } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; uniform sampler2D uMap; uniform vec3 uBg;
        void main(){
          vec4 t = texture2D(uMap, vUv);
          gl_FragColor = vec4(mix(uBg, t.rgb, t.a), 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -1000;
  backdrop.visible = false;

  function dispose() {
    [ringGeo, glowGeo, pillarGeo, floor.geometry, fade.geometry, backdrop.geometry].forEach((g) => g.dispose());
    [ringMat, glowMat, pillarMat, reflMat, floor.material, fade.material, backdrop.material].forEach((x) => (x as ShaderMaterial).dispose());
    target.dispose();
    [rings, glows, pillars, reflections].forEach((x) => x.dispose());
  }

  return { update, render, backdrop, dispose };
}
