/**
 * Feature flags.
 * SCULPTURE_MODEL_URL: set NEXT_PUBLIC_SCULPTURE_GLB to the model's path
 * (relative to the site root, e.g. "/models/sculpture.glb") once the Blender
 * export exists. Until then the scene builds the procedural placeholder.
 */
export const SCULPTURE_MODEL_URL: string | null = process.env.NEXT_PUBLIC_SCULPTURE_GLB || null;

/** Enables the WebGL scene on the full tier. Off → stills everywhere. */
export const WEBGL_ENABLED = process.env.NEXT_PUBLIC_WEBGL !== "off";

/** Base path for runtime-fetched assets (GitHub Pages project site). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
