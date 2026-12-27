import * as THREE from 'three';
/** Three sun cascades. Every light carries the same colour; shading reads light 0 and picks a map by coverage. */
export class Shadows {
  readonly lights: THREE.DirectionalLight[] = []; radii = [15, 58, 230]; private m = new THREE.Matrix4(); private c = new THREE.Vector3(); private z = new THREE.Vector3(0, 0, 0); private up = new THREE.Vector3(0, 1, 0); private frame = 0;
  constructor(scene: THREE.Scene, size: number, n = 3) { for (let i = 0; i < 3; i++) { const l = new THREE.DirectionalLight(0xffffff, 1), s = l.shadow; l.layers.enable(1); l.layers.enable(2); l.castShadow = i < n; s.autoUpdate = false; s.mapSize.set(size, size); s.radius = [1.6, 1.3, 1.0][i]; s.bias = [-.0006, -.0010, -.0016][i]; s.normalBias = 0; const c = s.camera; c.near = 1; c.far = 900; c.userData.cascade = i; c.updateProjectionMatrix(); this.lights.push(l); scene.add(l, l.target); } this.setSize(size); }
  setSize(size: number) { this.lights.forEach((l, i) => { const s = l.shadow, R = this.radii[i], c = s.camera; if (s.mapSize.x !== size) { s.map?.dispose(); s.map = null; s.mapSize.set(size, size); } c.left = -R; c.right = R; c.top = R; c.bottom = -R; c.updateProjectionMatrix(); s.normalBias = [.012, .035, .16][i]; }); this.frame = 0; }
  /** fit to the view and snap to texels so edges do not crawl */
  update(cam: THREE.Camera, fwd: THREE.Vector3, sun: THREE.Vector3, enabled: boolean, force = false) {
    const f = this.frame++; this.lights.forEach((l, i) => {
      if (!enabled) return; if (!force && f > 3 && ((i === 2 && f % 4) || (i === 1 && f % 2))) return; const R = this.radii[i], tx = 2 * R / l.shadow.mapSize.x, k = [.72, .74, .72][i];
      this.c.set(cam.position.x + fwd.x * R * k, cam.position.y - (i ? 2 : 1), cam.position.z + fwd.z * R * k); this.m.lookAt(sun, this.z, this.up); const e = this.m.elements, X = new THREE.Vector3(e[0], e[1], e[2]), Y = new THREE.Vector3(e[4], e[5], e[6]), Z = new THREE.Vector3(e[8], e[9], e[10]); const a = Math.round(this.c.dot(X) / tx) * tx, b = Math.round(this.c.dot(Y) / tx) * tx, d = this.c.dot(Z);
      l.target.position.copy(X).multiplyScalar(a).addScaledVector(Y, b).addScaledVector(Z, d); l.position.copy(l.target.position).addScaledVector(Z, 450); l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = true;
    });
  }
}
