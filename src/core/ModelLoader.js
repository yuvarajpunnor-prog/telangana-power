import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export class ModelLoader {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = new Map();
  }

  /**
   * Attempts to load a GLTF/GLB asset if present; falls back cleanly to a procedural builder.
   */
  async loadOrFallback(url, fallbackBuilder) {
    if (url && this.cache.has(url)) {
      return this.cache.get(url).clone(true);
    }
    if (url) {
      try {
        const gltf = await this.loader.loadAsync(url);
        this.cache.set(url, gltf.scene);
        return gltf.scene.clone(true);
      } catch {
        // Fallback to procedural 3D geometry
      }
    }
    return fallbackBuilder();
  }
}
