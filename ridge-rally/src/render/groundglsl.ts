import { L } from '../core/assets';
/** Ground material shared by the terrain and the outer rim of the road ribbon, so the two meet without a seam. */
export const GROUND = /* glsl */`
uniform highp sampler2DArray uAlb, uNor; uniform float uWet, uSnowLine;
vec3 A( float l, vec2 uv ) { return texture( uAlb, vec3( uv, l ) ).rgb; }
vec3 Nm( float l, vec2 uv ) { return texture( uNor, vec3( uv, l ) ).rgb; }
struct Gnd { vec3 a; vec3 n; float r; float snow; };
mat2 rot2( float a ) { float c = cos( a ), s = sin( a ); return mat2( c, -s, s, c ); }
Gnd ground( vec3 p, vec3 N, vec4 m, float dist ) {
  Gnd g; vec2 q = p.xz; vec4 n1 = texture2D( uNoise, q * .0061 ), n2 = texture2D( uNoise, q * .047 ), n3 = texture2D( uNoise, q * .31 );
  float au = smoothstep( .13, .20, m.g ) * ( 1.0 - smoothstep( .31, .38, m.g ) ), steep = 1.0 - N.y, far = smoothstep( 25.0, 130.0, dist );
  vec2 ug = q * .34, uf = rot2( .7 ) * q * .29; 
  vec3 ga = A( ${L.grass}.0, ug ), fa = A( ${L.forest}.0, uf ), gn = Nm( ${L.grass}.0, ug ), fn = Nm( ${L.forest}.0, uf );
  float gl = dot( ga, vec3( .35, .5, .15 ) ), fl = dot( fa, vec3( .333 ) );
  vec3 lush = mix( vec3( .175, .27, .075 ), vec3( .30, .37, .10 ), n1.r ), gold = mix( vec3( .40, .34, .12 ), vec3( .52, .38, .13 ), n1.g );
  vec3 grass = mix( lush, gold, au * .8 ) * ( .25 + gl * 2.7 ) * ( .72 + .56 * n2.g );
  float lit = smoothstep( .52, .66, n3.g + n2.r * .25 - .1 ); vec3 litter = mix( vec3( .33, .19, .075 ), vec3( .62, .33, .07 ), n3.b ) * ( .5 + fl );
  vec3 floorc = mix( fa * vec3( .46, .36, .24 ), litter, lit * ( .26 + .5 * au ) ); floorc = mix( floorc, mix( vec3( .10, .175, .040 ), vec3( .17, .235, .055 ), n3.g ) * ( .45 + 2.5 * gl ), smoothstep( .30, .52, n2.b + n1.b * .3 - .12 ) * .88 );
  float under = smoothstep( .30, .75, m.b + ( n2.r - .5 ) * .9 ); under = mix( under, m.b * .5, far );
  g.a = mix( grass, floorc, under ); vec3 nn = mix( gn, fn, under ); vec2 d = nn.rg * 2.0 - 1.0; g.r = mix( .92, nn.b, .6 );
  float rk = smoothstep( .235, .345, steep + ( n2.r - .5 ) * .16 + ( n3.r - .5 ) * .07 );
  if ( rk > .003 ) {
    vec3 w = pow( abs( N ), vec3( 5.0 ) ); w /= w.x + w.y + w.z; float sc = .19; vec3 r1 = vec3( 0.0 ), rn = vec3( 0.0 ); vec2 rd = vec2( 0.0 ); vec3 off = vec3( 0.0 );
    #define TRI(uv,ww,ax) if ( ww > .06 ) { vec2 t = uv * sc; vec3 c = mix( A( ${L.rock}.0, t ), A( ${L.mossrock}.0, t * .8 ), .55 ); vec3 k = mix( Nm( ${L.rock}.0, t ), Nm( ${L.mossrock}.0, t * .8 ), .5 ); r1 += c * ww; rn += k * ww; vec2 e = k.rg * 2.0 - 1.0; off += ax * ww; }
    TRI( p.zy, w.x, vec3( 0.0, e.y, e.x ) ) TRI( q, w.y, vec3( e.x, 0.0, e.y ) ) TRI( p.xy, w.z, vec3( e.x, e.y, 0.0 ) )
    float str = texture2D( uNoise, vec2( p.y * .055 + n1.r * .4, ( p.x + p.z ) * .004 ) ).r; float rl = dot( r1, vec3( .33 ) );
    vec3 rc = mix( vec3( .27, .265, .25 ), vec3( .47, .43, .37 ), str ) * ( .28 + rl * 2.3 ); rc = mix( rc, vec3( .15, .20, .075 ) * ( .4 + rl * 2.0 ), smoothstep( .50, .68, n2.g + ( N.y - .4 ) * .5 ) * .7 * ( 1.0 - far * .4 ) );
    g.a = mix( g.a, rc, rk ); g.r = mix( g.r, .78, rk ); g.n = off * rk * 1.1; d *= 1.0 - rk;
  } else g.n = vec3( 0.0 );
  float sn = smoothstep( uSnowLine - .008, uSnowLine + .030, m.g + ( n1.r - .5 ) * .03 ), cv = smoothstep( .36, .60, sn * 1.15 + ( N.y - .74 ) * 1.1 * sn + ( n2.r - .5 ) * .35 * ( 1.0 - sn ) );
  if ( cv > .003 ) { vec3 s = A( ${L.snow}.0, q * .21 ), sm = Nm( ${L.snow}.0, q * .21 ); float drift = texture2D( uNoise, vec2( q.x * .05 + q.y * .02, q.y * .013 ) ).g; g.a = mix( g.a, mix( vec3( .66, .73, .84 ), vec3( .90, .92, .95 ), saturate( s.r * .7 + drift * .4 ) ), cv ); g.r = mix( g.r, .62, cv ); d = mix( d, ( sm.rg * 2.0 - 1.0 ) * .9, cv ); g.n *= 1.0 - cv * .8; }
  g.snow = cv; float wet = uWet * ( 1.0 - cv ); g.a *= mix( 1.0, .62, wet ); g.r = mix( g.r, g.r * .66, wet ); g.n += vec3( d.x, 0.0, d.y ) * .85; g.n *= 1.0 - far * .55; return g;
}`;
