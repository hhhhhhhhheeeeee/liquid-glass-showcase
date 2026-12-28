import * as THREE from 'three'; import { G, NOISE_GLSL } from './globals';
export const SKYU = { uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uCloud: { value: new THREE.Vector4(.5, .5, 1, 0) }, uCloudLit: { value: new THREE.Color() }, uCloudDark: { value: new THREE.Color() }, uGround: { value: new THREE.Color() }, uTree: { value: new THREE.Vector4(.1, .1, .05, .25) } };   // cloud: cover, softness, sun disc | tree: rgb + height
const FRAG = /* glsl */`
uniform vec3 uZen, uHor, uSunDir, uSunCol, uFogCol, uFogSun, uCloudLit, uCloudDark, uGround; uniform vec4 uCloud, uFog, uTree; uniform float uTime; uniform sampler2D uNoise; varying vec3 vDir;
${NOISE_GLSL}
float fb( vec2 p ) { return texture2D( uNoise, p ).b * .54 + texture2D( uNoise, p * 2.3 + .31 ).r * .27 + texture2D( uNoise, p * 5.7 + .7 ).g * .13 + texture2D( uNoise, p * 13.1 ).r * .06; }
void main() {
  vec3 d = normalize( vDir ); float y = d.y, s = max( dot( d, uSunDir ), 0.0 ); float up = max( y, 0.0 );
  vec3 c = mix( uZen, uHor, exp( - up * 4.2 ) ); c += uFogSun * ( pow( s, 7.0 ) * .30 + pow( s, 60.0 ) * .55 ); 
  if ( y > .015 ) {
    vec2 q = d.xz / ( y + .16 ), w = vec2( uTime * .0011, uTime * .0004 ); q = q * .115 + w; vec2 sd = normalize( uSunDir.xz + 1e-4 ) * .030; q += ( texture2D( uNoise, q * .6 ).rg - .5 ) * .10;
    float n = fb( q ), th = mix( .70, .30, uCloud.x ), den = smoothstep( th, th + uCloud.y, n ), n2 = fb( q + sd ), li = saturate( .52 + ( n - n2 ) * 3.6 ); float thick = smoothstep( th + .05, th + .42, n );
    vec3 cc = mix( uCloudDark, uCloudLit, li * ( 1.0 - .55 * thick ) + .12 ); cc += uFogSun * pow( s, 4.0 ) * ( .30 + .9 * ( 1.0 - thick ) ) * .8; float hz = smoothstep( .0, .22, y ); c = mix( c, mix( uHor, cc, hz ), den * smoothstep( .015, .10, y ) );
  }
  
  #ifdef ENV
    float a = atan( d.z, d.x ), ln = texture2D( uNoise, vec2( a * .55, .3 ) ).r * .55 + texture2D( uNoise, vec2( a * 2.1, .7 ) ).g * .45, th2 = uTree.a * ( .35 + 1.3 * ln ); vec3 tr = mix( uTree.rgb, uFogCol, .22 ) * ( .6 + 1.2 * saturate( y / max( th2, .02 ) ) ); tr += uFogSun * pow( s, 6.0 ) * .25; c = mix( c, tr, smoothstep( .05, -.02, y - th2 ) * step( .001, uTree.a ) );
    c = mix( c, uGround, smoothstep( .0, -.06, y ) );
  #else
    vec3 f = uFogCol + uFogSun * ( pow( s, 5.0 ) * .55 + pow( s, 40.0 ) * .8 ); float k = max( uFog.z * max( y, .0008 ), 1e-5 ), T = exp( - ( uFog.y * exp( - max( cameraPosition.y - uFog.w, -40.0 ) * uFog.z ) * min( 1.0 / k, 6000.0 ) + uFog.x * 900.0 * exp( - up * 9.0 ) ) ); c = mix( f, c, T ); c += uSunCol * ( pow( s, 5200.0 ) * 9.0 + pow( s, 700.0 ) * 1.1 + pow( s, 120.0 ) * .16 ) * uCloud.z * mix( .22, 1.0, T );
  #endif
  gl_FragColor = vec4( min( c, vec3( 60.0 ) ), 1.0 );
}`;
export class Sky {
  readonly mesh: THREE.Mesh; private envScene = new THREE.Scene(); private pm: THREE.PMREMGenerator; private rts: (THREE.WebGLRenderTarget | null)[] = [null, null]; private k = 0; texture: THREE.Texture | null = null;
  constructor(private r: THREE.WebGLRenderer) {
    const u = { ...G, ...SKYU }, V = 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 ); gl_Position = p.xyww; }'; const mk = (env: boolean) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: 'float saturate2(float x){return x;}\n' + FRAG.replace(/saturate\(/g, 'clamp01(').replace('void main', 'float dummy_();\nvoid main').replace('float dummy_();\n', '').replace('varying vec3 vDir;', 'varying vec3 vDir; float clamp01(float x){return clamp(x,0.0,1.0);}'), defines: env ? { ENV: 1 } : {}, side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth });
    const geo = new THREE.SphereGeometry(10, 32, 24); this.mesh = new THREE.Mesh(geo, mk(false)); this.mesh.frustumCulled = false; this.mesh.renderOrder = 50; this.envScene.add(new THREE.Mesh(geo, mk(true))); this.pm = new THREE.PMREMGenerator(r);
  }
  /** refresh image-based lighting; alternates two targets so nothing is sampled while being written */
  bake() { const t = this.pm.fromScene(this.envScene, 0, .1, 50, { size: 128 }); this.rts[this.k]?.dispose(); this.rts[this.k] = t; this.k ^= 1; this.texture = t.texture; return t.texture; }
}
