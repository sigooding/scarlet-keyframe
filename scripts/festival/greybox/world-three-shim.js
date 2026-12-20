// Import-map shim used ONLY by world.html and world-view.html so all 12 standalone
// grey-box modules (lane, bar, s5, s6, office, vera, kurose, kaneko, hotel, toto, run, hive)
// can be mounted directly into ONE unified Three.js scene with ZERO extra WebGL contexts.
export * from 'three-real';
import * as REAL from 'three-real';

class DummyWebGLRenderer {
  constructor() {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    c.style.display = 'none';
    c.dataset.worldDummy = '1';
    c.toDataURL = () => 'data:image/png;base64,';
    this.domElement = c;
    this.shadowMap = { enabled: false, type: 0 };
    this.localClippingEnabled = false;
    this.clippingPlanes = [];
    this.lastCamera = null;
    this.lastScene = null;
  }
  setPixelRatio() {}
  setSize() {}
  setClearColor() {}
  render(scene, camera) {
    this.lastScene = scene;
    this.lastCamera = camera;
  }
  dispose() {}
}

export class WebGLRenderer {
  constructor(params) {
    const loader = window.__WORLD_LOAD;
    if (loader && loader.active) {
      const dummy = new DummyWebGLRenderer();
      const slot = loader.captured[loader.active] || (loader.captured[loader.active] = { scenes: [], renderer: null });
      slot.renderer = dummy;
      return dummy;
    }
    return new REAL.WebGLRenderer(params);
  }
}

export class Scene extends REAL.Scene {
  constructor() {
    super();
    const loader = window.__WORLD_LOAD;
    if (loader && loader.active) {
      const slot = loader.captured[loader.active] || (loader.captured[loader.active] = { scenes: [], renderer: null });
      slot.scenes.push(this);
    }
  }
}
