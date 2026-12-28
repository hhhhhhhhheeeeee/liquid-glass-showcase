import * as THREE from 'three'; import { Assets } from '../core/assets';
/** Uniforms shared by every world material. One object, so a weather change reaches the whole scene at once. */
export const G = {
  uTime: { value: 0 }, uCamMat: { value: new THREE.Matrix4() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) },
  uFogCol: { value: new THREE.Color(.6, .7, .8) }, uFogSun: { value: new THREE.Color(1, .8, .5) }, uFog: { value: new THREE.Vector4(.002, .01, .03, 300) },   // x aerial density, y ground-mist density, z mist falloff, w mist base height
  uMap: { value: null as THREE.Texture | null }, uMapT: { value: new THREE.Vector4() }, uNoise: { value: null as THREE.Texture | null }, uWind: { value: new THREE.Vector4(1, .3, .6, 0) },
  uWet: { value: 0 }, uRain: { value: 0 }, uSnowLine: { value: .795 }, uCar: { value: new THREE.Vector4(0, -999, 0, 0) }, uRes: { value: new THREE.Vector2(1, 1) }, uTunnel: { value: 0 }, uFrame: { value: 0 },
};
export type Shader = THREE.WebGLProgramParametersWithUniforms;
const C = THREE.ShaderChunk as Record<string, string>;
export const NOISE_GLSL = /* glsl */`
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;
let patched = false;
export function patchChunks() {
  if (patched) return; patched = true;
  C.common += /* glsl */`
float gSky = 1.0, gSpecOcc = 1.0, gSunVis = 1.0, gWrap = 0.0, gTrans = 0.0, gFogK = 1.0, gSunK = 1.0; vec3 gLocal = vec3( 0.0 );`;
  C.fog_pars_vertex = /* glsl */`
#ifdef USE_FOG
  varying vec3 vWPos; uniform mat4 uCamMat;
#endif`;
  C.fog_vertex = /* glsl */`
#ifdef USE_FOG
  vWPos = ( uCamMat * vec4( mvPosition.xyz, 1.0 ) ).xyz;
#endif`;
  C.fog_pars_fragment = /* glsl */`
#ifdef USE_FOG
  varying vec3 vWPos; uniform mat4 uCamMat; uniform vec3 uSunDir, uSunCol, uFogCol, uFogSun; uniform vec4 uFog; uniform sampler2D uMap, uNoise; uniform vec4 uMapT; uniform float uTime, uTunnel, uFrame;
  ${NOISE_GLSL}
  vec4 mapAt( vec3 p ) { return texture2D( uMap, ( p.xz - uMapT.xy ) * uMapT.zw ); }
  float skyVisAt( vec3 p ) { vec4 m = mapAt( p ); return mix( 1.0, .52, m.b ) * mix( 1.0, .80, m.a ); }
  vec3 fogMix( vec3 col, vec3 wp ) {
    vec3 cam = uCamMat[ 3 ].xyz, d = wp - cam; float L = length( d ); d /= max( L, 1e-4 );
    float k = uFog.z * d.y, h0 = exp( - max( cam.y - uFog.w, -40.0 ) * uFog.z ), hi = abs( k ) > 1e-5 ? ( 1.0 - exp( - k * L ) ) / k : L;
    float drift = .75 + .5 * texture2D( uNoise, wp.xz * .0021 + vec2( uTime * .0016, uTime * .0007 ) ).r;
    float t = exp( - ( uFog.x * L + uFog.y * h0 * min( hi, 6000.0 ) * drift ) * gFogK * ( 1.0 - .94 * uTunnel ) );
    float s = max( dot( d, uSunDir ), 0.0 ); vec3 f = uFogCol + uFogSun * ( pow( s, 5.0 ) * .55 + pow( s, 40.0 ) * .8 );
    return mix( f, col, t );
  }
#endif`;
  C.fog_fragment = /* glsl */`
#ifdef USE_FOG
  gl_FragColor.rgb = fogMix( gl_FragColor.rgb, vWPos );
#endif`;
  // --- one sun, three cascades selected by coverage
  let b = C.lights_fragment_begin; const a = b.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), e = b.indexOf('#pragma unroll_loop_end', a), z = b.indexOf('#endif', e) + 6; if (a < 0 || e < 0) throw new Error('three chunk layout changed');
  b = b.slice(0, a) + /* glsl */`
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  DirectionalLight directionalLight = directionalLights[ 0 ]; getDirectionalLightInfo( directionalLight, directLight );
  #ifdef USE_FOG
    float mapSun = 1.0 - .8 * mapAt( vWPos ).b;
  #else
    float mapSun = 1.0;
  #endif
  #if defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 )
    if ( receiveShadow ) {
      #define SHC(i) ( vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w )
      #define SHD(i) getShadow( directionalShadowMap[ i ], directionalLightShadows[ i ].shadowMapSize, 1.0, directionalLightShadows[ i ].shadowBias, directionalLightShadows[ i ].shadowRadius, vDirectionalShadowCoord[ i ] )
      vec3 c0 = abs( SHC( 0 ) - .5 ), c1 = abs( SHC( 1 ) - .5 ); float e0 = max( c0.x, c0.y ), e1 = max( c1.x, c1.y ), dth = 0.0;
      #ifdef USE_FOG
        dth = ( ign( gl_FragCoord.xy + 5.588 * mod( uFrame, 32.0 ) ) - .5 ) * .06;
      #endif
      if ( e0 + dth < .46 && c0.z < .5 ) gSunVis = SHD( 0 );
      else if ( e1 + dth < .46 && c1.z < .5 ) gSunVis = SHD( 1 );
      #if NUM_DIR_LIGHT_SHADOWS > 2
      else { vec3 c2 = abs( SHC( 2 ) - .5 ); float e2 = max( c2.x, c2.y ); gSunVis = c2.z < .5 && e2 < .5 ? mix( SHD( 2 ), mapSun, smoothstep( .36, .48, e2 ) ) : mapSun; }
      #else
      else gSunVis = mapSun;
      #endif
    }
  #endif
  directLight.color *= gSunVis * gSunK;
  RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` + b.slice(z);
  C.lights_fragment_begin = b.replace(/vec3 irradiance = getAmbientLightIrradiance\([^;]*;/, m => m.replace('vec3 irradiance', 'vec3 irradiance')); 
  C.lights_fragment_maps = 'irradiance = irradiance * gSky + gLocal;\n' + C.lights_fragment_maps.replace(/irradiance \+= getIBLIrradiance\([^;]*;/, '').replace('radiance += iblRadiance;', 'radiance += iblRadiance * gSpecOcc;').replace(/clearcoatRadiance \+= ([^;]*);/, 'clearcoatRadiance += $1 * gSpecOcc;');
  // --- foliage: wrapped diffuse plus light bleeding through leaves
  C.lights_lambert_pars_fragment = C.lights_lambert_pars_fragment.replace(/float dotNL = [^;]*;/, `float dl = dot( geometryNormal, directLight.direction ); float dotNL = saturate( ( dl + gWrap ) / ( 1.0 + gWrap ) ); float thru = gTrans * ( .28 * saturate( - dl * .6 + .4 ) + .95 * pow( saturate( dot( - geometryViewDir, directLight.direction ) ), 5.0 ) );`).replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = ( dotNL + thru ) * directLight.color;');
}
type Patch = (s: Shader) => void;
/** Attach the shared uniforms and optional GLSL edits to a built-in material. `key` must be unique per edit set. */
export function world<T extends THREE.Material>(m: T, key = 'base', patch?: Patch, extra: Record<string, THREE.IUniform> = {}): T {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, G, extra); patch?.(s); }; m.customProgramCacheKey = () => key; return m;
}
export const inject = (s: Shader, stage: 'v' | 'f', anchor: string, code: string, where: 'after' | 'before' | 'replace' = 'after') => {
  const k = stage === 'v' ? 'vertexShader' : 'fragmentShader', a = `#include <${anchor}>`; if (!s[k].includes(a)) throw new Error(`missing chunk ${anchor}`);
  s[k] = s[k].replace(a, () => where === 'after' ? a + '\n' + code : where === 'before' ? code + '\n' + a : code);
};
/** ambient visibility for solid world objects */
export const SKY_AO = /* glsl */`
#ifdef USE_FOG
  gSky = skyVisAt( vWPos ); gSpecOcc = gSky;
#endif`;
export function bindAssets(a: Assets) {
  const m = a.meta.map, t = new THREE.DataTexture(a.map, m.w, m.h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; G.uMap.value = t; G.uMapT.value.set(a.meta.grid.x0 - m.cell / 2, a.meta.grid.z0 - m.cell / 2, 1 / (m.w * m.cell), 1 / (m.h * m.cell)); G.uNoise.value = a.noise;
}
