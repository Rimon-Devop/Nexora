import {
  BackSide,
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from "three";

/**
 * Studio environment built in code until the Blender-baked 512×256 env map
 * exists (spec §3 Lighting): black room, violet strip top-left, cool white
 * back-right at 30%, faint magenta kicker. Prefiltered with PMREM.
 */
export function buildEnvironment(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  const room = new Mesh(new BoxGeometry(12, 8, 12), new MeshBasicMaterial({ color: new Color("#050508"), side: BackSide }));
  scene.add(room);

  const panel = (w: number, h: number, color: string, intensity: number, pos: [number, number, number]) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(intensity) }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
    return m;
  };
  panel(5, 0.6, "#8765FF", 6, [-3.5, 3, 1.5]); // violet strip, top-left
  panel(3, 3, "#E8ECFF", 1.2, [3.5, 1, -4.5]); // cool white, back-right, 30%
  panel(1.2, 2.5, "#FF4FD8", 0.9, [4.5, -1.5, 2.5]); // faint magenta kicker

  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, 0.04).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial).dispose();
    }
  });
  return env;
}
