import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  FrontSide,
  MeshPhysicalMaterial,
  RepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
} from "three";

/** Spec §3 Materials. */
export function shellMaterial() {
  return new MeshPhysicalMaterial({
    color: new Color("#ffffff"),
    transmission: 1,
    thickness: 0.6,
    roughness: 0.05,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    iridescence: 0.3,
    iridescenceIOR: 1.3,
    attenuationColor: new Color("#8765FF"),
    attenuationDistance: 1.5,
    envMapIntensity: 1.2,
    side: FrontSide,
    transparent: true,
  });
}

/** Lower tier (spec §3): no transmission, 40% opacity + fresnel rim. */
export function shellMaterialLow() {
  return fresnelMaterial({ base: "#2A2350", rim: "#B9A6FF", power: 2.2, baseAlpha: 0.4, rimAlpha: 0.9 });
}

export function ribbonMaterial(map: CanvasTexture) {
  return new MeshPhysicalMaterial({
    color: new Color("#8765FF"),
    map,
    transmission: 0.4,
    thickness: 0.05,
    roughness: 0.15,
    metalness: 0,
    emissive: new Color("#6B4BFF"),
    emissiveIntensity: 0.6,
    side: DoubleSide,
    transparent: true,
  });
}

export function glassObjectMaterial(tint = "#B9A6FF") {
  return new MeshPhysicalMaterial({
    color: new Color(tint),
    transmission: 0.85,
    thickness: 0.2,
    roughness: 0.1,
    ior: 1.45,
    clearcoat: 1,
    attenuationColor: new Color("#8765FF"),
    attenuationDistance: 0.8,
    emissive: new Color("#8765FF"),
    emissiveIntensity: 0.08,
    transparent: true,
  });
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

/** Lavender → violet gradient for the ribbons (offset animates 0.02/s). */
export function ribbonGradient() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 4;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "#B9A6FF");
  grad.addColorStop(0.5, "#8765FF");
  grad.addColorStop(1, "#B9A6FF");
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
