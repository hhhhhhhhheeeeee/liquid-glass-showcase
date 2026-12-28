import * as THREE from 'three'; import { Assets, L } from '../core/assets'; import { RIB, Track } from './track'; import { G, inject, world } from '../render/globals'; import { GROUND } from '../render/groundglsl'; import { clamp, smooth } from '../core/math';
/** screen-space reflections against the opaque scene copy: rgb = colour, a = linear depth */
export const SSR = /* glsl */`
uniform sampler2D uScene; uniform mat4 uProj; uniform vec4 uSceneInfo;   // xy texel, z steps (0 = off), w max lod
vec4 traceSSR( vec3 P, vec3 R, float rough ) {
  if ( uSceneInfo.z < .5 ) return vec4( 0.0 ); float j = ign( gl_FragCoord.xy + 5.588 * mod( uFrame, 32.0 ) ), st = .22, t = st * ( .3 + j ); vec3 col = vec3( 0.0 ); float hit = 0.0; vec2 uv = vec2( 0.0 ); int N = int( uSceneInfo.z );
  for ( int i = 0; i < 40; i ++ ) {
    if ( i >= N ) break; vec3 p = P + R * t; if ( p.z > -.2 ) break; vec4 c = uProj * vec4( p, 1.0 ); uv = c.xy / c.w * .5 + .5; if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 ) break;
    float d = textureLod( uScene, uv, 0.0 ).a, dz = - p.z - d;
    if ( dz > 0.0 && dz < st * 1.7 + .35 + t * .05 ) { float lo = t - st, hi = t; for ( int k = 0; k < 4; k ++ ) { float m = ( lo + hi ) * .5; vec3 q = P + R * m; vec4 e = uProj * vec4( q, 1.0 ); vec2 v = e.xy / e.w * .5 + .5; if ( - q.z > textureLod( uScene, v, 0.0 ).a ) { hi = m; uv = v; } else lo = m; } hit = 1.0; break; }
    st *= 1.23; t += st;
  }
  if ( hit < .5 ) return vec4( 0.0 ); vec2 e = smoothstep( vec2( 0.0 ), vec2( .07 ), uv ) * smoothstep( vec2( 0.0 ), vec2( .07 ), 1.0 - uv ); col = textureLod( uScene, uv, clamp( rough * 7.0, 0.0, uSceneInfo.w ) ).rgb; return vec4( min( col, vec3( 24.0 ) ), e.x * e.y );
}`;
export const SCENE = { uScene: { value: null as THREE.Texture | null }, uProj: { value: new THREE.Matrix4() }, uSceneInfo: { value: new THREE.Vector4(0, 0, 24, 4) } };
/** warm sodium light between tunnel portals; f = position along the lamp row */
export const TUNNEL_LIGHT = /* glsl */`float lampRow( float s ) { float q = abs( fract( s / 9.0 ) - .5 ) * 9.0; return .55 + 1.1 * exp( - q * q * .16 ); } const vec3 TUNC = vec3( 2.5, 1.72, .86 );`;
export const CARL = { uCarP: { value: new THREE.Vector3(0, -99, 0) }, uCarF: { value: new THREE.Vector3(0, 0, 1) }, uCarLit: { value: new THREE.Vector4(0, 0, 0, 0) } };      // x brake glow, y head lamps, z contact shadow
export class Road {
  readonly group = new THREE.Group(); readonly mat: THREE.Material; private ix = new Map<string, THREE.BufferAttribute>();
  constructor(a: Assets) {
    const t = a.track, m = a.meta; this.mat = this.material(a); const STEP = 1, ROWS = 80, cols: number[] = []; const CN = 34; for (let c = 0; c <= CN; c++) cols.push(-1 + 2 * c / CN);
    for (let s0 = 0; s0 < m.length - 1; s0 += ROWS * STEP) this.group.add(this.chunk(t, s0, Math.min(ROWS, Math.floor((m.length - s0) / STEP)), STEP, cols));
  }
  private chunk(t: Track, s0: number, rows: number, step: number, cols: number[]) {
    const W = cols.length, n = (rows + 1) * W, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), rd = new Float32Array(n * 4), mx = new Uint8Array(n * 4), [t0, t1] = t.m.tunnel;
    for (let r = 0; r <= rows; r++) {
      const s = s0 + r * step, p = t.at(s), cx = Math.cos(p.h), sx = -Math.sin(p.h), M = t.mix(s), deck = M[3] > .5, half = deck ? 5.05 : p.hw + RIB, tn = smooth(t0 - 2, t0 + 22, s) * (1 - smooth(t1 - 22, t1 + 2, s));
      const H = (q: number, l: number) => { const P = q === s ? p : t.at(q), al = Math.abs(l) - P.hw; let y = t.roadY(P, q, l, t.mix(q)); if (!deck && !(q > t0 && q < t1)) { const x = P.x + Math.cos(P.h) * l, z = P.z - Math.sin(P.h) * l; y = y + (t.gridY(x, z) - y) * smooth(1.6, RIB, al); } return y; };
      for (let c = 0; c < W; c++) { const lat = cols[c] * half, k = r * W + c, y = H(s, lat), e = .16, gx = (H(s, lat + e) - H(s, lat - e)) / (2 * e), gs = (H(Math.min(s + .5, t.m.length), lat) - H(Math.max(0, s - .5), lat)) / 1; pos[k * 3] = p.x + cx * lat; pos[k * 3 + 1] = y - (Math.abs(cols[c]) === 1 && !deck ? .05 : 0); pos[k * 3 + 2] = p.z + sx * lat; const fx = Math.sin(p.h), fz = Math.cos(p.h), nx = -gx * cx - gs * fx, nz = -gx * sx - gs * fz, l = 1 / Math.hypot(nx, 1, nz); nor[k * 3] = nx * l; nor[k * 3 + 1] = l; nor[k * 3 + 2] = nz * l; rd[k * 4] = lat; rd[k * 4 + 1] = s; rd[k * 4 + 2] = p.hw; rd[k * 4 + 3] = tn; for (let q = 0; q < 4; q++) mx[k * 4 + q] = clamp(M[q]) * 255; }
    }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aRd', new THREE.BufferAttribute(rd, 4)); g.setAttribute('aMx', new THREE.BufferAttribute(mx, 4, true)); g.setIndex(this.rows(rows, W, 1)); g.computeBoundingSphere(); const mesh = new THREE.Mesh(g, this.mat); mesh.receiveShadow = true; mesh.layers.set(1); mesh.matrixAutoUpdate = false; mesh.userData = { rows, W, k: 1 }; return mesh;
  }
  /** far chunks skip cross rows; first and last row always stay, so neighbours still meet exactly */
  private rows(rows: number, W: number, k: number) {
    const key = rows + '/' + k, old = this.ix.get(key); if (old) return old; const o: number[] = []; for (let r = 0; r < rows; r += k) { const q = Math.min(rows, r + k); for (let c = 0; c < W - 1; c++) { const a = r * W + c, b = q * W + c; o.push(a, b, a + 1, a + 1, b, b + 1); } }
    const b = new THREE.BufferAttribute(new Uint16Array(o), 1); this.ix.set(key, b); return b;
  }
  update(cam: THREE.Camera, view: number) { for (const c of this.group.children as THREE.Mesh[]) { const g = c.geometry, B = g.boundingSphere!, d = (B.center.distanceTo(cam.position) - B.radius) / view, k = d < 45 ? 1 : d < 130 ? 2 : d < 320 ? 4 : 8; if (k !== c.userData.k) { c.userData.k = k; g.setIndex(this.rows(c.userData.rows, c.userData.W, k)); } } }
  private material(a: Assets) {
    return world(new THREE.MeshStandardMaterial({ roughness: 1 }), 'road', s => {
      inject(s, 'v', 'common', 'attribute vec4 aRd, aMx; varying vec4 vRd, vMx; varying vec3 vNw;'); inject(s, 'v', 'begin_vertex', 'vRd = aRd; vMx = aMx; vNw = normal;');
      inject(s, 'f', 'fog_pars_fragment', GROUND + SSR + TUNNEL_LIGHT + /* glsl */`varying vec4 vRd, vMx; varying vec3 vNw; uniform sampler2D uRuts; uniform float uRain; uniform vec3 uCarP, uCarF; uniform vec4 uCarLit;
        vec3 ripple( vec2 p, float t ) { vec3 r = vec3( 0.0 ); for ( int k = 0; k < 2; k ++ ) { vec2 q = p * ( 3.1 + float( k ) * 1.7 ) + float( k ) * 7.3, c = floor( q ), f = fract( q ) - .5; float h = hash12( c ), ti = fract( t * ( 1.1 + h * .5 ) + h * 9.0 ); vec2 o = vec2( hash12( c + 3.7 ), hash12( c + 9.1 ) ) * .5 - .25; float d = length( f - o ), w = sin( ( d - ti * .42 ) * 46.0 ) * smoothstep( .10, .0, abs( d - ti * .42 ) ) * ( 1.0 - ti ); r.xy += normalize( f - o + 1e-4 ) * w; } return r; }`);
      inject(s, 'f', 'map_fragment', /* glsl */`
        float lat = vRd.x, sv = vRd.y, al = abs( lat ), off = al - vRd.z, tun = vRd.w; vec3 Nw = normalize( vNw ); float vd = length( vViewPosition );
        vec2 q = vWPos.xz; vec4 n0 = texture2D( uNoise, q * .0083 ), n1 = texture2D( uNoise, q * .037 ), n2 = texture2D( uNoise, q * .23 ); float mud = vMx.x, asp = vMx.y, sno = vMx.z, deck = vMx.w;
        vec2 rt = vec2( 0.0 ); vec3 alb = vec3( 0.0 ); float rgh = 0.0, hgt = 0.0; vec2 dn = vec2( 0.0 ); vec2 uvR = vec2( lat, sv );
        vec3 T = normalize( cross( vec3( 0.0, 0.0, 1.0 ), Nw ) ); { vec3 dp1 = dFdx( vWPos ), dp2 = dFdy( vWPos ); vec2 d1 = dFdx( uvR ), d2 = dFdy( uvR ); vec3 p2 = cross( dp2, Nw ), p1 = cross( Nw, dp1 ); T = normalize( p2 * d1.x + p1 * d2.x ); } vec3 B = normalize( cross( T, Nw ) );
        // wheel lanes, matching the geometry
        float lane = exp( - pow( ( al - .95 ) / .55, 2.0 ) ) + .8 * exp( - pow( ( al - 2.5 ) / .6, 2.0 ) ); lane *= .65 + .6 * n0.g;
        if ( mud + sno > .01 ) {
          vec2 u1 = uvR * vec2( .43, .43 ), u2 = rot2( .9 ) * q * .31; vec3 m1 = A( ${L.mud}.0, u1 ), g1 = A( ${L.gravel}.0, u2 ), mn = Nm( ${L.mud}.0, u1 ), gn = Nm( ${L.gravel}.0, u2 );
          vec3 r1 = texture2D( uRuts, vec2( lat * .22, sv * .115 ) ).rgb, r2 = texture2D( uRuts, vec2( lat * .41 + .37, sv * .21 ) ).rgb; float gr = smoothstep( .44, .62, n1.r + ( al / vRd.z ) * .22 - lane * .16 - .02 ); hgt = ( r1.b - .5 ) * .9 + ( r2.b - .5 ) * .45 - lane * .16 + ( n1.g - .5 ) * .5;
          alb = mix( m1 * vec3( 1.05, .95, .87 ), g1 * vec3( .90, .82, .73 ), gr ); alb *= .74 + .5 * n0.r; alb = mix( alb, alb * vec3( 1.10, 1.04, .94 ) + .012, smoothstep( .1, .5, hgt ) );
          rgh = mix( mn.b, gn.b, gr ); dn = ( mix( mn, gn, gr ).rg * 2.0 - 1.0 ) * .75 + ( ( r1.rg * 2.0 - 1.0 ) * 1.25 + ( r2.rg * 2.0 - 1.0 ) * .7 ) * ( 1.0 - .4 * smoothstep( 30.0, 120.0, vd ) );
        }
        if ( sno > .01 ) {
          vec3 sc = A( ${L.snow}.0, q * .33 ), snn = Nm( ${L.snow}.0, q * .33 ); float trk = smoothstep( .30, .95, lane + ( n1.r - .5 ) * .9 - hgt * .5 ); vec3 pack = mix( vec3( .50, .57, .68 ), vec3( .80, .84, .90 ), saturate( sc.g * .5 + n2.r * .55 + hgt * .7 ) ), slush = mix( vec3( .115, .13, .155 ), vec3( .24, .265, .31 ), n2.g );
          float ic = smoothstep( .56, .68, n0.b + n1.g * .28 - .06 ); vec3 w = mix( pack, slush, trk * .86 ); w = mix( w, vec3( .20, .275, .36 ), ic * .55 ); float k = sno; alb = mix( alb, w, k ); rgh = mix( rgh, mix( mix( .62, .42, trk ), .12, ic ), k ); dn = mix( dn, ( snn.rg * 2.0 - 1.0 ) * .8 + dn * .55, k );
        }
        float line = 0.0;
        if ( asp > .01 ) {
          vec2 u1 = q * .52; vec3 c = A( ${L.asphalt}.0, u1 ), nn = Nm( ${L.asphalt}.0, u1 ); float pat = smoothstep( .60, .63, texture2D( uNoise, floor( uvR * vec2( .42, .11 ) ) * .137 ).r ); c *= mix( vec3( 1.0 ), vec3( .72, .74, .78 ), pat ) * ( .80 + .42 * n0.r ) * ( 1.0 - .20 * lane );
          float ck = abs( texture2D( uNoise, uvR * vec2( .13, .11 ) + n2.rg * .05 ).g - .5 ), cr = ( 1.0 - smoothstep( .0, .010, ck ) ) * smoothstep( .52, .62, n0.g ); c *= 1.0 - .72 * cr;
          float wear = smoothstep( .30, .55, n2.r * .6 + n1.b * .5 ), aa = fwidth( lat ) + .006, dy = smoothstep( .062 + aa, .062 - aa, abs( al - .15 ) ), ew = smoothstep( .065 + aa, .065 - aa, abs( al - vRd.z + .42 ) ); c = mix( c, vec3( .78, .47, .055 ), dy * wear * .92 ); c = mix( c, vec3( .72, .73, .72 ), ew * wear * .9 ); line = max( dy, ew ) * wear;
          float gu = smoothstep( vRd.z - .5, vRd.z + .2, al + ( n2.g - .5 ) * .5 ); vec3 g1 = A( ${L.gravel}.0, q * .4 ) * .62; c = mix( c, g1, gu * .8 ); alb = mix( alb, c, asp ); rgh = mix( rgh, mix( nn.b * .95, .55, line ), asp ); dn = mix( dn, ( nn.rg * 2.0 - 1.0 ) * .55 + vec2( cr * .4 ), asp ); hgt = mix( hgt, ( n1.r - .5 ) * 1.2 - lane * .10 + .18, asp );
        }
        if ( deck > .5 ) {
          float bd = floor( sv / .26 ), f = fract( sv / .26 ), run = smoothstep( .62, .58, abs( al - .92 ) ), jo = fract( sv / 8.0 ) * 8.0; float h = hash12( vec2( bd, floor( lat * .4 + hash12( vec2( bd, 1.0 ) ) ) ) ); vec3 wd = A( ${L.planks}.0, vec2( lat * .4 + h * 3.0, h * .13 + f * .14 ) ); alb = wd * mix( vec3( .20, .185, .175 ), vec3( .34, .30, .27 ), h ); rgh = .62; float gap = smoothstep( .0, .05, f ) * smoothstep( 1.0, .95, f ); alb *= .25 + .75 * gap; dn = vec2( 0.0, ( 1.0 - gap ) * ( f > .5 ? 1.0 : -1.0 ) * .8 );
          vec3 ck = A( ${L.concrete}.0, uvR * .4 ) * .30; vec2 dp = fract( uvR * vec2( 9.0, 4.5 ) ) - .5; float tr = smoothstep( .28, .20, abs( dp.x + dp.y * .8 ) ) * smoothstep( .42, .3, abs( dp.y ) ); alb = mix( alb, ck * ( .75 + .5 * tr ), run ); dn = mix( dn, dp * tr * .7, run ); rgh = mix( rgh, .42, run ); float js = smoothstep( .10, .04, abs( jo - .05 ) ); alb = mix( alb, vec3( .20, .21, .22 ), js ); rgh = mix( rgh, .35, js ); hgt = ( n1.r - .5 ) * 1.6 + ( gap - 1.0 ) * .5;
        }
        // water film -> puddles
        float wetZ = uWet * ( 1.0 - sno * .55 ) * ( 1.0 - tun * .45 ), big = texture2D( uNoise, vec2( lat * .055 + 3.1, sv * .016 ) ).b; float lvl = mix( -.62, .22, wetZ ) + ( big - .5 ) * 1.3 * step( .001, wetZ ) - asp * .42 - deck * .38 - smoothstep( -.6, .3, off ) * .9;
        float film = smoothstep( -.62, .22, lvl - hgt + .20 ), pud = smoothstep( -.06, .30, lvl - hgt - .08 ); film = max( film, wetZ * .62 ) * step( .01, wetZ ); pud *= smoothstep( .15, .4, wetZ );
        alb *= mix( 1.0, mix( .66, .68, max( asp, sno ) ), film ); alb = mix( alb, alb * vec3( .50, .46, .42 ), pud * .85 * ( 1.0 - sno * .6 ) ); rgh = mix( rgh, mix( .33, .20, asp ), film * .95 ); rgh = mix( rgh, .05, pud * pud ); dn *= mix( 1.0, .72, film * ( 1.0 - .4 * mud ) ) * ( 1.0 - pud * .985 ); dn += ripple( uvR, uTime ).xy * uRain * ( .06 + .30 * pud ) * smoothstep( 34.0, 6.0, vd );
        // melt into the verge
        float ed = smoothstep( -.55, .95, off + ( n2.r - .5 ) * 1.5 + ( n1.g - .5 ) * 1.5 ) * ( 1.0 - deck ) * ( 1.0 - step( .5, tun ) ); Gnd gd; gd.n = vec3( 0.0 );
        if ( ed > .003 ) { gd = ground( vWPos, Nw, mapAt( vWPos ), vd ); float gm = smoothstep( .0, .5, ed ) * smoothstep( 1.0, .55, ed ); alb = mix( alb, gd.a, ed ); alb = mix( alb, A( ${L.gravel}.0, q * .45 ) * .55 * mix( 1.0, .7, uWet ), gm * .5 * ( 1.0 - sno ) ); rgh = mix( rgh, gd.r, ed ); dn *= 1.0 - ed; pud *= 1.0 - ed; film *= 1.0 - ed; }
        dn *= 1.0 - .45 * smoothstep( 40.0, 160.0, vd ); vec3 Np = normalize( Nw * mix( 1.0, 1.0, pud ) + T * dn.x + B * dn.y + gd.n * ed ); Np = normalize( mix( Np, vec3( 0.0, 1.0, 0.0 ), pud * .25 ) ); 
        vec3 rel = vWPos - uCarP; float ax = dot( rel.xz, uCarF.xz ), sd = rel.x * uCarF.z - rel.z * uCarF.x; float cs = smoothstep( 1.35, .55, abs( sd ) ) * smoothstep( 2.75, 1.7, abs( ax ) ) * smoothstep( .9, .2, abs( rel.y ) ); alb *= 1.0 - .8 * cs * uCarLit.z; diffuseColor.rgb = alb;`, 'replace');
      inject(s, 'f', 'roughnessmap_fragment', 'float roughnessFactor = clamp( rgh, .03, 1.0 );', 'replace'); inject(s, 'f', 'normal_fragment_begin', 'vec3 normal = normalize( ( viewMatrix * vec4( Np, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;', 'replace');
      inject(s, 'f', 'lights_fragment_begin', 'gFogK = 1.0 - .85 * tun; gSunK = 1.0 - tun; gSky = skyVisAt( vWPos ) * ( 1.0 - tun ) * ( 1.0 - .75 * cs * uCarLit.z ); gSpecOcc = mix( gSky, 1.0, film * .5 * ( 1.0 - tun ) ); gLocal = tun * TUNC * lampRow( sv ) * 1.25;', 'before');
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', /* glsl */`
        { vec3 V = normalize( vViewPosition ), Rv = reflect( -V, normal ); Rv = normalize( mix( Rv, normal, roughnessFactor * roughnessFactor * .5 ) ); float gate = smoothstep( .55, .30, roughnessFactor ); vec4 r = vec4( 0.0 ); if ( gate > .01 && vd < 170.0 ) r = traceSSR( - vViewPosition + normal * .03, Rv, roughnessFactor ); radiance = mix( radiance + tun * TUNC * .10 * lampRow( sv + 4.0 ), r.rgb, r.a * gate ); }
        #include <lights_fragment_end>
        { float back = -ax - 2.1; float gl = pow( smoothstep( 6.5, 0.0, back ), 1.5 ) * smoothstep( -.4, .3, back ) * exp( - sd * sd * .55 ); reflectedLight.directDiffuse += vec3( 1.0, .05, .02 ) * uCarLit.x * gl * ( .05 + alb * .55 ) * ( .25 + 1.25 * film * ( .55 + .9 * smoothstep( .35, .75, hgt ) ) ); float fr = ax - 2.0, cone = smoothstep( 0.0, 3.0, fr ) * exp( - fr * .045 ) * exp( - pow( abs( sd ) / ( 1.6 + fr * .24 ), 2.0 ) ); reflectedLight.directDiffuse += vec3( 1.0, .93, .80 ) * uCarLit.y * cone * alb * 1.6; }`);
    }, { uAlb: { value: a.albedo }, uNor: { value: a.normal }, uRuts: { value: a.ruts }, ...SCENE, ...CARL });
  }
}
/** river and lake: same reflection code on a rippled plane */
export function buildWater(a: Assets) {
  const g = new THREE.Group(), mat = world(new THREE.MeshStandardMaterial({ roughness: .05, color: 0x0b1a1c }), 'water', s => {
    inject(s, 'f', 'fog_pars_fragment', SSR + 'uniform vec4 uFlow;'); inject(s, 'f', 'normal_fragment_begin', /* glsl */`
      float vd = length( vViewPosition ); vec2 w = vWPos.xz, fl = uFlow.xy * uTime; vec2 e = ( texture2D( uNoise, w * .021 + fl * .021 ).rg + texture2D( uNoise, w * .083 - fl.yx * .03 ).rg + texture2D( uNoise, w.yx * .27 + fl * .16 ).gr * .6 ) / 2.6 - .5; float foam = smoothstep( .60, .72, texture2D( uNoise, w * .05 + fl * .05 ).r * .7 + texture2D( uNoise, w * .19 + fl * .2 ).g * .45 ) * uFlow.z; vec3 normal = normalize( ( viewMatrix * vec4( e.x * uFlow.w, 1.0, e.y * uFlow.w, 0.0 ) ).xyz ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0; diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .62, .70, .72 ), foam ); roughnessFactor = mix( .06, .7, foam );`, 'replace'); inject(s, 'f', 'lights_fragment_begin', 'gSpecOcc = .9;', 'before');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', 'if ( vd < 400.0 ) { vec4 r = traceSSR( - vViewPosition, reflect( - normalize( vViewPosition ), normal ), .12 ); radiance = mix( radiance, r.rgb, r.a ); }\n#include <lights_fragment_end>');
  }, { ...SCENE, uFlow: { value: new THREE.Vector4() } });
  const plane = (x: number, y: number, z: number, w: number, h: number, rot: number, flow: THREE.Vector4) => { const m = (g.children.length ? world(mat.clone(), 'water', undefined) : mat) as THREE.Material; if (m !== mat) { const o = mat.onBeforeCompile; m.onBeforeCompile = (s, r) => { o.call(mat, s, r); s.uniforms.uFlow = { value: flow }; }; } else { const o = mat.onBeforeCompile; m.onBeforeCompile = (s, r) => { o.call(mat, s, r); s.uniforms.uFlow = { value: flow }; }; } const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), m); p.position.set(x, y, z); p.rotation.y = rot; p.layers.set(1); p.receiveShadow = true; g.add(p); };
  const r = a.meta.river, l = a.meta.lake; plane(r.x, r.y - .6, r.z, 3400, 130, r.h, new THREE.Vector4(Math.cos(r.h) * 1.5, -Math.sin(r.h) * 1.5, .8, .5)); plane(l.x, l.y, l.z, 520, 760, 0, new THREE.Vector4(.3, .2, 0, .16)); return g;
}
