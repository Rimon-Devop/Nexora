import {
  BackSide,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * Studio environment built in code until the Blender-baked env map exists
 * (spec §3 Lighting). A dark graded cyclorama lit by large coloured
 * softboxes: a broad cool-white key overhead, a violet strip on the left, an
 * ice-blue rim behind right, a magenta kicker low right and a warm floor
 * bounce. Glass and chrome read their shape from these reflections, which is
 * what makes the render look photographed rather than drawn. Prefiltered with
 * PMREM once; the rig rotates it slowly so highlights travel across surfaces.
 */
export function buildEnvironment(renderer: WebGLRenderer): Texture {
  const scene = new Scene();

  // Graded cyclorama: near-black with a faint violet horizon glow.
  const cyc = new Mesh(
    new SphereGeometry(20, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      vertexShader: /* glsl */ `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `varying vec3 vP;
        void main(){
          float h = vP.y;
          vec3 top = vec3(0.020, 0.018, 0.035);
          vec3 hor = vec3(0.090, 0.060, 0.190);
          vec3 bot = vec3(0.012, 0.010, 0.020);
          vec3 c = h > 0.0 ? mix(hor, top, smoothstep(0.0, 0.7, h)) : mix(hor, bot, smoothstep(0.0, 0.4, -h));
          gl_FragColor = vec4(c, 1.0);
        }`,
    }),
  );
  scene.add(cyc);

  const box = (w: number, h: number, color: string, intensity: number, pos: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity), side: DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  box(7, 3.2, "#F2F0FF", 4.2, [0.5, 6, 2.5]); // broad cool-white key overhead
  box(1.1, 7, "#8765FF", 7, [-6, 0.5, 2]); // tall violet strip, left
  box(2.6, 5, "#7FC8FF", 3.2, [5.5, 1.5, -4]); // ice-blue rim, back right
  box(1.6, 2.2, "#FF4FD8", 2.4, [5.5, -1.6, 3]); // magenta kicker, low right
  box(6, 1.2, "#3B2A7A", 1.6, [0, -5, 1]); // violet floor bounce
  box(1.4, 1.4, "#FFFFFF", 9, [-2.6, 3.4, 5.5]); // small hard spec light, front left

  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, 0.02).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return env;
}
