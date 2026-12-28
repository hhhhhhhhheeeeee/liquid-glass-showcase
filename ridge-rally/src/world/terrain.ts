import * as THREE from 'three'; import { Assets } from '../core/assets'; import { G, inject, SKY_AO, world } from '../render/globals'; import { GROUND } from '../render/groundglsl';
const CELLS = 64;
/** Height-field terrain: one grid per LOD, displaced on the GPU from the baked height map; shading normals come from the full-res map at every distance. */
export class Terrain {
  readonly group = new THREE.Group(); private tiles: { x: number; z: number; box: THREE.Box3; d: number }[] = []; private view: THREE.InstancedMesh[] = []; private cast: THREE.InstancedMesh[] = []; private size = 0; private geos: THREE.BufferGeometry[] = []; readonly far: THREE.Group; viewScale = 1; private fr = new THREE.Frustum(); private mt = new THREE.Matrix4();
  constructor(a: Assets) {
    const g = a.meta.grid, W = g.w + 1, H = g.h + 1, hf = new Float32Array(W * H), nr = new Uint8Array(W * H * 4); for (let i = 0; i < hf.length; i++) hf[i] = g.hmin + g.hs * a.track.height[i];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i, dx = (hf[k + (i < W - 1 ? 1 : 0)] - hf[k - (i ? 1 : 0)]) / (2 * g.cell), dz = (hf[k + (j < H - 1 ? W : 0)] - hf[k - (j ? W : 0)]) / (2 * g.cell), l = 1 / Math.hypot(dx, 1, dz); nr[k * 4] = (-dx * l * .5 + .5) * 255; nr[k * 4 + 1] = (-dz * l * .5 + .5) * 255; nr[k * 4 + 2] = l * 255; nr[k * 4 + 3] = 255; }
    const ht = new THREE.DataTexture(hf, W, H, THREE.RedFormat, THREE.FloatType); ht.needsUpdate = true; const nt = new THREE.DataTexture(nr, W, H, THREE.RGBAFormat); nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true;
    const portal = (s: number, dir: number) => { const p = a.track.at(s); return [new THREE.Vector4(p.x, p.y, p.z, dir), new THREE.Vector2(Math.sin(p.h), Math.cos(p.h))] as const; }, p0 = portal(a.meta.tunnel[0], 1), p1 = portal(a.meta.tunnel[1], -1);
    const U = { uHt: { value: ht }, uNt: { value: nt }, uG: { value: new THREE.Vector4(g.x0, g.z0, g.cell, 0) }, uGs: { value: new THREE.Vector2(W, H) }, uAlb: { value: a.albedo }, uNor: { value: a.normal }, uP0: { value: p0[0] }, uD0: { value: p0[1] }, uP1: { value: p1[0] }, uD1: { value: p1[1] } };
    for (let l = 0; l < 5; l++) this.geos.push(this.grid(CELLS >> l));
    const VP = 'uniform sampler2D uHt; uniform vec4 uG; uniform vec2 uGs;', VB = `vec3 tw = ( modelMatrix * instanceMatrix * vec4( position.x, 0.0, position.z, 1.0 ) ).xyz; vec3 transformed = position; transformed.y = texelFetch( uHt, ivec2( clamp( ( tw.xz - uG.xy ) / uG.z + .5, vec2( 0.0 ), uGs - 1.0 ) ), 0 ).r + min( position.y, 0.0 );`;
    const HOLE = /* glsl */`{ vec3 e = vTW - uP0.xyz; float al = dot( e.xz, uD0 ), la = abs( e.x * uD0.y - e.z * uD0.x ); if ( la < 6.3 && al > -3.5 && al < 9.0 && e.y < 7.2 && e.y > -2.0 ) discard; e = vTW - uP1.xyz; al = dot( e.xz, uD1 ); la = abs( e.x * uD1.y - e.z * uD1.x ); if ( la < 6.3 && al < 3.5 && al > -9.0 && e.y < 7.2 && e.y > -2.0 ) discard; }`;
    const HP = 'varying vec3 vTW; uniform vec4 uP0, uP1; uniform vec2 uD0, uD1;';
    const mat = world(new THREE.MeshStandardMaterial({ roughness: 1 }), 'terrain', s => {
      inject(s, 'v', 'common', VP + 'varying vec3 vTW;'); inject(s, 'v', 'beginnormal_vertex', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );', 'replace'); inject(s, 'v', 'begin_vertex', VB + 'vTW = vec3( tw.x, transformed.y, tw.z );', 'replace');
      inject(s, 'f', 'fog_pars_fragment', GROUND + HP + 'uniform sampler2D uNt; uniform vec4 uG; uniform vec2 uGs;'); inject(s, 'f', 'map_fragment', HOLE + /* glsl */`
        vec4 tn = texture2D( uNt, ( ( vTW.xz - uG.xy ) / uG.z + .5 ) / uGs ); vec3 Nw = normalize( vec3( tn.r * 2.0 - 1.0, tn.b, tn.g * 2.0 - 1.0 ) ); vec4 mp = mapAt( vWPos ); float vd = length( vViewPosition ); Gnd gd = ground( vTW, Nw, mp, vd ); diffuseColor.rgb = gd.a;`, 'replace');
      inject(s, 'f', 'roughnessmap_fragment', 'float roughnessFactor = gd.r;', 'replace'); inject(s, 'f', 'normal_fragment_begin', 'vec3 normal = normalize( ( viewMatrix * vec4( normalize( Nw + gd.n ), 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;', 'replace'); inject(s, 'f', 'lights_fragment_begin', SKY_AO, 'before');
    }, U);
    const dep = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); dep.onBeforeCompile = s => { Object.assign(s.uniforms, U); inject(s, 'v', 'common', VP + 'varying vec3 vTW;'); inject(s, 'v', 'begin_vertex', VB + 'vTW = vec3( tw.x, transformed.y, tw.z );', 'replace'); inject(s, 'f', 'common', HP); inject(s, 'f', 'map_fragment', HOLE); }; dep.customProgramCacheKey = () => 'terrain-depth';
    const nx = g.w / CELLS, nz = g.h / CELLS, size = CELLS * g.cell;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      let lo = 1e9, hi = -1e9; for (let b = 0; b <= CELLS; b += 2) for (let c = 0; c <= CELLS; c += 2) { const v = hf[(j * CELLS + b) * W + i * CELLS + c]; if (v < lo) lo = v; if (v > hi) hi = v; }
      const x = g.x0 + i * size, z = g.z0 + j * size; this.tiles.push({ x, z, d: 0, box: new THREE.Box3(new THREE.Vector3(x, lo - 8, z), new THREE.Vector3(x + size, hi + 4, z + size)) });
    }
    // one instanced draw per LOD for the picture and one for the shadow maps, which also need tiles behind the camera
    this.size = size; const N = this.tiles.length, inst = (l: number) => { const m = new THREE.InstancedMesh(this.geos[l], mat, N); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.customDepthMaterial = dep; m.matrixAutoUpdate = false; this.group.add(m); return m; };
    for (let l = 0; l < 5; l++) { this.view.push(inst(l)); const c = inst(l); c.castShadow = true; c.onBeforeShadow = (_r, _o, _c, sc) => { c.count = c.userData.n[sc.userData.cascade] ?? c.userData.n[2]; }; c.onAfterShadow = () => { c.count = 0; }; c.userData.n = [0, 0, 0]; this.cast.push(c); }
    this.far = this.mountains(a); this.group.add(this.far);
  }
  private grid(n: number) {
    const p: number[] = [], ix: number[] = [], w = n + 1; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(i / n, 0, j / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * w + i; if ((i + j) & 1) ix.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); else ix.push(a, a + w, a + w + 1, a, a + w + 1, a + 1); }
    const sk = (f: (k: number) => number, flip: boolean) => { const b = p.length / 3; for (let k = 0; k <= n; k++) { const v = f(k); p.push(p[v * 3], -7, p[v * 3 + 2]); } for (let k = 0; k < n; k++) { const a = f(k), c = f(k + 1), d = b + k, e = d + 1; flip ? ix.push(a, d, c, c, d, e) : ix.push(a, c, d, c, e, d); } }; sk(k => k, false); sk(k => n * w + k, true); sk(k => k * w, true); sk(k => k * w + n, false);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(.5, 0, .5), 2000); return g;
  }
  private mountains(a: Assets) {
    const f = a.meta.far, W = f.n + 1, p = new Float32Array(W * W * 3); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i; p[k * 3] = f.x0 + i * f.cell; p[k * 3 + 1] = a.far[k] * f.hs; p[k * 3 + 2] = f.z0 + j * f.cell; }
    const ix = new Uint32Array(f.n * f.n * 6), g = a.meta.grid, x1 = g.x0 + g.w * g.cell, z1 = g.z0 + g.h * g.cell; let o = 0; for (let j = 0; j < f.n; j++) for (let i = 0; i < f.n; i++) { const X = f.x0 + i * f.cell, Z = f.z0 + j * f.cell; if (X > g.x0 + 60 && X + f.cell < x1 - 60 && Z > g.z0 + 60 && Z + f.cell < z1 - 60) continue; const q = j * W + i; ix.set([q, q + W, q + 1, q + 1, q + W, q + W + 1], o); o += 6; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); geo.setIndex(new THREE.BufferAttribute(ix.subarray(0, o), 1)); geo.computeVertexNormals();
    const mat = world(new THREE.MeshStandardMaterial({ roughness: .95 }), 'farmtn', s => {
      inject(s, 'f', 'fog_pars_fragment', GROUND); inject(s, 'v', 'fog_pars_vertex', 'varying vec3 vNw;'); inject(s, 'v', 'fog_vertex', 'vNw = objectNormal;'); inject(s, 'f', 'fog_pars_fragment', 'varying vec3 vNw;');
      inject(s, 'f', 'map_fragment', /* glsl */`
        vec3 Nw = normalize( vNw ); vec4 n1 = texture2D( uNoise, vWPos.xz * .0009 ), n2 = texture2D( uNoise, vWPos.xz * .0067 ), n3 = texture2D( uNoise, vWPos.xz * .031 ); float st = 1.0 - Nw.y, hh = vWPos.y + ( n1.r - .5 ) * 260.0 + ( n2.r - .5 ) * 90.0;
        vec3 fo = mix( vec3( .035, .062, .036 ), vec3( .075, .105, .045 ), n3.r ) * ( .6 + .8 * n2.g ); float au = smoothstep( .55, .7, n1.g ); fo = mix( fo, vec3( .20, .13, .04 ), au * .5 ); vec3 rk = mix( vec3( .17, .165, .16 ), vec3( .34, .32, .30 ), n3.g ) * ( .55 + .9 * texture2D( uNoise, vec2( vWPos.y * .012, ( vWPos.x + vWPos.z ) * .0016 ) ).r );
        float r = max( smoothstep( .20, .34, st + ( n3.r - .5 ) * .16 ), smoothstep( 720.0, 900.0, hh ) ); vec3 c = mix( fo, rk, r ); float sn = smoothstep( 800.0, 960.0, hh + ( Nw.y - .75 ) * 420.0 ) * smoothstep( .52, .30, st + ( n3.b - .5 ) * .2 ); c = mix( c, vec3( .80, .85, .92 ), sn ); diffuseColor.rgb = c;`, 'replace');
      inject(s, 'f', 'normal_fragment_begin', 'vec4 nm = texture2D( uNoise, vWPos.xz * .011 ); normal = normalize( normal + ( viewMatrix * vec4( ( nm.r - .5 ) * .9, 0.0, ( nm.g - .5 ) * .9, 0.0 ) ).xyz );');
    }, { uAlb: { value: a.albedo }, uNor: { value: a.normal } });
    // cut into sectors that share one vertex buffer, so ranges behind the camera cost nothing
    const out = new THREE.Group(), K = 8, bins: number[][] = Array.from({ length: K * K }, () => []); for (let k = 0; k < o; k += 6) { const q = ix[k], b = Math.min(K - 1, Math.floor((q % W) / f.n * K)) + K * Math.min(K - 1, Math.floor(Math.floor(q / W) / f.n * K)); for (let e = 0; e < 6; e++) bins[b].push(ix[k + e]); }
    for (const b of bins) { if (!b.length) continue; const h = new THREE.BufferGeometry(), box = new THREE.Box3(), v = new THREE.Vector3(); for (const q of b) box.expandByPoint(v.fromArray(p, q * 3)); h.setAttribute('position', geo.attributes.position); h.setAttribute('normal', geo.attributes.normal); h.setIndex(new THREE.BufferAttribute(new Uint32Array(b), 1)); h.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(h, mat); m.receiveShadow = false; m.matrixAutoUpdate = false; out.add(m); }
    return out;
  }
  update(cam: THREE.Camera, shadowReach: number) {
    this.fr.setFromProjectionMatrix(this.mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const p = cam.position;
    for (const t of this.tiles) t.d = t.box.distanceToPoint(p); this.tiles.sort((a, b) => a.d - b.d); for (const m of this.view) m.count = 0; for (const m of this.cast) m.userData.n = [0, 0, 0]; const S = this.size, put = (m: THREE.InstancedMesh, i: number, t: { x: number; z: number }) => { const e = m.instanceMatrix.array, o = i * 16; e.fill(0, o, o + 16); e[o] = e[o + 10] = S; e[o + 5] = e[o + 15] = 1; e[o + 12] = t.x; e[o + 14] = t.z; };
    for (const t of this.tiles) { const k = t.d / this.viewScale, l = k < 90 ? 0 : k < 240 ? 1 : k < 520 ? 2 : k < 1000 ? 3 : 4; if (this.fr.intersectsBox(t.box)) put(this.view[l], this.view[l].count++, t); if (t.d < shadowReach) { const c = this.cast[l], n = c.userData.n; put(c, n[2], t); n[2]++; if (t.d < 130) n[1]++; if (t.d < 40) n[0]++; } }
    for (const m of [...this.view, ...this.cast]) { m.instanceMatrix.clearUpdateRanges(); const n = m.userData.n?.[2] ?? m.count; if (n) { m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; } }
  }
}
