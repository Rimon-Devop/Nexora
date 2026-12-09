import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  FrontSide,
  MeshPhysicalMaterial,
  RepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
} from "three";

/**
 * Spec §3 Materials, tuned for a studio product render: physically based,
 * lit by the coloured studio environment and the key light. Opaque by default
 * so the parts inside the glass are captured by its transmission pass; the
 * rig switches `transparent` on only while something fades.
 */
export function shellMaterial() {
  return new MeshPhysicalMaterial({
    color: new Color("#ffffff"),
    transmission: 1,
    thickness: 0.7,
    roughness: 0.04,
    ior: 1.5,
    dispersion: 4,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    iridescence: 0.3,
    iridescenceIOR: 1.35,
    iridescenceThicknessMinimum: 180,
    iridescenceThicknessMaximum: 520,
    specularIntensity: 1,
    attenuationColor: new Color("#C9B8FF"),
    attenuationDistance: 2.2,
    envMapIntensity: 1.35,
    // front faces only: back faces add a second reflection layer that reads as frosted
    side: FrontSide,
  });
}

/** Lower tier (spec §3): no transmission, 40% opacity + fresnel rim. */
export function shellMaterialLow() {
  return fresnelMaterial({ base: "#2A2350", rim: "#B9A6FF", power: 2.2, baseAlpha: 0.4, rimAlpha: 0.9 });
}

/** Satin violet band: iridescent clearcoat over a slow emissive gradient flow. */
export function ribbonMaterial(map: CanvasTexture) {
  return new MeshPhysicalMaterial({
    color: new Color("#7B5CFF"),
    emissive: new Color("#5B3BFF"),
    emissiveMap: map,
    emissiveIntensity: 0.55,
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 0.7,
    iridescenceIOR: 1.6,
    iridescenceThicknessMinimum: 220,
    iridescenceThicknessMaximum: 680,
    sheen: 0.6,
    sheenColor: new Color("#CDBEFF"),
    envMapIntensity: 1.6,
  });
}

/** Thick, bevelled glass for the service objects. */
export function glassObjectMaterial(tint = "#D9CEFF") {
  return new MeshPhysicalMaterial({
    color: new Color(tint),
    transmission: 0.7,
    thickness: 0.35,
    roughness: 0.1,
    ior: 1.5,
    dispersion: 2,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.35,
    attenuationColor: new Color("#8765FF"),
    attenuationDistance: 0.9,
    emissive: new Color("#6B4BFF"),
    emissiveIntensity: 0.12,
    envMapIntensity: 2.4,
  });
}

/** Polished chrome that picks up the coloured studio. */
export function chromeMaterial(tint = "#EDEAFF", roughness = 0.08) {
  return new MeshPhysicalMaterial({
    color: new Color(tint),
    metalness: 1,
    roughness,
    clearcoat: 0.6,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2,
  });
}

/** Self-lit parts (screens, links): emissive over a dark glossy base. */
export function glowMaterial(color: string, intensity = 1.6) {
  return new MeshPhysicalMaterial({
    color: new Color("#120F1F"),
    emissive: new Color(color),
    emissiveIntensity: intensity,
    roughness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
  });
}

/** Grid lines baked into an emissive map for the web slabs. */
export function gridTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#B9A6FF";
  g.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const x = (i / 6) * 256;
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(0, x);
    g.lineTo(256, x);
    g.stroke();
  }
  g.lineWidth = 6;
  g.strokeStyle = "#F5F3FF";
  g.strokeRect(3, 3, 250, 250);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Soft round sprite for dust motes and the floor shadow blob. */
export function radialTexture(stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, col]) => grad.addColorStop(o, col));
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Unlit fresnel: core (white → violet), rims and the low-tier shell. */
export function fresnelMaterial({
  base,
  rim,
  power = 2,
  baseAlpha = 1,
  rimAlpha = 1,
  additive = false,
}: {
  base: string;
  rim: string;
  power?: number;
  baseAlpha?: number;
  rimAlpha?: number;
  additive?: boolean;
}) {
  return new ShaderMaterial({
    uniforms: {
      uBase: { value: new Color(base) },
      uRim: { value: new Color(rim) },
      uPower: { value: power },
      uBaseAlpha: { value: baseAlpha },
      uRimAlpha: { value: rimAlpha },
      uIntensity: { value: 1 },
      uOpacity: { value: 1 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uBase; uniform vec3 uRim; uniform float uPower;
      uniform float uBaseAlpha; uniform float uRimAlpha; uniform float uIntensity; uniform float uOpacity;
      varying vec3 vN; varying vec3 vV;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), uPower);
        vec3 c = mix(uBase, uRim, f) * uIntensity;
        gl_FragColor = vec4(c, mix(uBaseAlpha, uRimAlpha, f) * uOpacity);
      }`,
    transparent: baseAlpha < 1 || rimAlpha < 1 || additive,
    depthWrite: !(baseAlpha < 1 || additive),
    ...(additive && { blending: AdditiveBlending }),
    toneMapped: false,
  });
}

/** Light band that flows along the ribbons as an emissive map (offset animates). */
export function ribbonGradient() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 4;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#FFFFFF");
  grad.addColorStop(0.18, "#6B55B8");
  grad.addColorStop(0.5, "#1A1430");
  grad.addColorStop(0.82, "#6B55B8");
  grad.addColorStop(1, "#FFFFFF");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 4);
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Radial halo for the camera-facing core sprite. */
export function haloTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(245,243,255,0.9)");
  grad.addColorStop(0.18, "rgba(185,166,255,0.6)");
  grad.addColorStop(0.45, "rgba(135,101,255,0.22)");
  grad.addColorStop(1, "rgba(135,101,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
