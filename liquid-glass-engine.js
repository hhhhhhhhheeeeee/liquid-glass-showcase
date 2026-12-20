"use strict";var LiquidGlass=(()=>{var Nt=Object.defineProperty;var aa=Object.getOwnPropertyDescriptor;var ra=Object.getOwnPropertyNames;var na=Object.prototype.hasOwnProperty;var sa=(f,o)=>{for(var S in o)Nt(f,S,{get:o[S],enumerable:!0})},ia=(f,o,S,U)=>{if(o&&typeof o=="object"||typeof o=="function")for(let H of ra(o))!na.call(f,H)&&H!==S&&Nt(f,H,{get:()=>o[H],enumerable:!(U=aa(o,H))||U.enumerable});return f};var la=f=>ia(Nt({},"__esModule",{value:!0}),f);var Fa={};sa(Fa,{BUD:()=>ha,COHESION:()=>se,DESIGN_HEIGHT:()=>To,GLOW:()=>Ae,GLOW_BRIEF:()=>So,GLOW_SMALL:()=>mt,GOOEY:()=>xa,HANDED_ON:()=>ct,LIGHT:()=>W,MENU:()=>va,MIRROR:()=>y,MORPH:()=>wa,MORPH_GLOW:()=>Pt,MORPH_GLOW_SMALL:()=>ua,PULL:()=>R,QUICK:()=>ca,SPRINGS:()=>da,TEMPO_CSS:()=>ga,clamp:()=>M,cohesionSoftness:()=>Eo,getGlassEngine:()=>La,glassTempo:()=>fa,lerp:()=>Ne,mixRgb:()=>ya,onGlassTempo:()=>ba,rgbCss:()=>Ma,rubberBand:()=>Dt,setGlassTempo:()=>ma,smooth:()=>qe,stepSpring:()=>Ce,surfaceColorOf:()=>Ea,tempoOf:()=>pa});function Ce(f,o,{omega:S,zeta:U},H){let C=f.x-o;if(U>.9995){let Q=f.v+S*C,xe=Math.exp(-S*H);f.x=o+(C+Q*H)*xe,f.v=(f.v-S*Q*H)*xe}else{let Q=S*Math.sqrt(1-U*U),xe=(f.v+U*S*C)/Q,J=Math.exp(-U*S*H),Pe=Math.cos(Q*H),ve=Math.sin(Q*H),$e=(C*Pe+xe*ve)*J;f.x=o+$e,f.v=J*Q*(xe*Pe-C*ve)-U*S*$e}let Ee=Math.max(1,Math.abs(o)),ge=Math.abs(f.x-o)<5e-4*Ee&&Math.abs(f.v)<.005*Ee;return ge&&(f.x=o,f.v=0),!ge}var Ae={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},y={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1,fade:600},mt={...Ae,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},So={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},Pt={...Ae,stack:3.5,hold:.5},ua={...mt,stack:Pt.stack,hold:Pt.hold},W={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},da={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},R={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},se={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function Eo(f){return se.on?Math.min(Math.max(se.reach*f,se.reachMin),Math.max(se.reachMin,se.reachMax)):0}var ha={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},ct=new WeakSet,ca={stretch:{open:2.12,close:1.12},morph:{open:3.4,close:2.08},menu:{open:.4,close:.27}},Ut="default",Gt=new Set,fa=()=>Ut;function ma(f){Ut=f,typeof document<"u"&&(f==="quick"?document.documentElement.dataset.glassTempo="quick":delete document.documentElement.dataset.glassTempo),Gt.forEach(o=>o())}function ba(f){return Gt.add(f),()=>{Gt.delete(f)}}var pa=f=>f??Ut,ga=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function Dt(f,o,S=.55){return o>0?Math.sign(f)*o*(1-1/(Math.abs(f)*S/o+1)):0}var xa={weight:6,openSpeed:11,openDamping:1,closeSpeed:26,detachAt:.1,snapSpeed:5.6,neckSoftness:50,neckPull:11,kick:6,recoilSpeed:4,recoilDamping:1,triggerJolt:0,panelJolt:0,triggerSag:6,itemsAt:.85,itemsGap:.06,itemsFade:.22,smallNeckSoftness:14,smallEdgeFade:1,smallEdgeReach:.5,smallNeck:.6,smallNeckWide:1.2},wa={openSpeed:30,openDamping:1,crossSpeed:16,crossDamping:.58,pinch:0,calmSpeed:12,closePace:1.7,labelOut:.02,contentFade:.75,labelBlur:0,contentBlur:5.5,zoom:1,gooey:0,softness:40,seed:1,cornersFrom:.3,weight:8,kick:8,swingSpeed:17.5,swingDamping:.6,throw:80,openDelay:.1,drop:60,dropDelay:.2,dropSpeed:9,dropDamping:1,closeDelay:0,closeSoft:1,closeSpeed:14,closeFade:.12,closeGlowReach:1,closeKick:1,frostFrom:0,frostTo:.05},va={open:.94,openBounce:.18,close:.56,closeBounce:.1,reach:.43,reachBounce:.47,size:.33,sizeBounce:0,reachAcross:.54,reachAcrossBounce:.28,sizeAcross:.58,sizeAcrossBounce:.2,round:.5,roundFrom:.55,roundUntil:.85,labelFrom:.01,labelTo:.12,labelBlur:3,contentFrom:.3,contentTo:.7,closeFade:.12,contentBlur:8,contentZoom:.22,contentZoomFrom:.45,frostFrom:0,frostTo:.3},Ne=(f,o,S)=>f+(o-f)*S,M=(f,o=0,S=1)=>Math.max(o,Math.min(S,f)),qe=(f,o,S)=>{let U=M((S-f)/(o-f));return U*U*(3-2*U)},ya=(f,o,S)=>[Ne(f[0],o[0],S),Ne(f[1],o[1],S),Ne(f[2],o[2],S)],Ma=f=>`rgb(${Math.round(f[0]*255)} ${Math.round(f[1]*255)} ${Math.round(f[2]*255)})`,Sa=f=>!!f&&f!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(f)&&!/\/\s*0\)$/.test(f);function Ea(f){for(let o=f;o;o=o.parentElement){let S=getComputedStyle(o).backgroundColor;if(Sa(S))return S}return getComputedStyle(document.documentElement).colorScheme.includes("dark")?"black":"white"}var To=120,Mo=["uDrops[0]","uDrops[1]","uDrops[2]","uDrops[3]"],Ta=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,ka=`#version 300 es
precision highp float;
uniform sampler2D uWas, uNext;
uniform vec4 uMix;
out vec4 o;
void main() {
  vec2 st = gl_FragCoord.xy / vec2(textureSize(uNext, 0)) + uMix.xy;
  o = mix(textureLod(uWas, st, 0.0), texelFetch(uNext, ivec2(gl_FragCoord.xy), 0), uMix.z);
}
`,Ra=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir, uRoom;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, \xD7 this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (\xD7 its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + \u03A3 r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  // (uRoom: what the canvas keeps at its sides and top for the glass alone. The shadow ends before it.)
  float border = min(min(px.x - uRoom.x, px.y - uRoom.y), min(uSize.x - px.x - uRoom.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  // One glass over the other, the upper one's shadow falls across the line between the two, onto
  // the lower one's side, and the shared place (ny) there says "above my middle: no shadow": the
  // shadow would stop at the line. So stacked glasses each cast their own shadow whole, on both
  // sides of the line, as two that have not melted do (see share below). stacked: 0 for glasses
  // side by side, where nothing of this is done, to 1 for one right over the other.
  float stacked = 0.0;
  if (uNearCount > 0.0) {
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      vec4 n = uNear[i];
      float gapX = abs(n.x - uBodyX) - uHalf.x - n.z;
      float gapY = abs(n.y) - uHalf.y - n.w;
      stacked = max(stacked, smoothstep(0.0, 1.0, (gapY - gapX) / max(min(uHalf.y, n.w), 1e-3)));
    }
    if (stacked > 0.0) {
      bool alone = uBlobShape.y > 0.0 && uBlobLine.z > 0.5;
      vec2 nearAt = local - vec2(0.0, uShadowOffset);
      vec2 farAt = local - vec2(0.0, uShadowOffset * 1.6);
      float ownNear = 1.0 - smoothstep(-6.0, uShadowSoft, alone ? bodyShape(nearAt) : selfShape(nearAt));
      float ownFar = 1.0 - smoothstep(-10.0, uShadowSoft * 1.5, alone ? bodyShape(farAt) : selfShape(farAt));
      float ownFade = smoothstep(-0.1, 0.9, local.y / uHalf.y) * 0.92 + 0.08;
      float ownOutside = mix(smoothstep(-4.0, 14.0, mine), 1.0, uShadowFlush);
      float own = clamp((ownNear + ownFar) * uShadow * ownFade * ownOutside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
      sh = mix(sh, own, stacked);
    }
  }
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    // (Stacked, each casts its own shadow on both sides: see stacked above.)
    outsideCol *= stacked > 0.0 ? mix(share, 1.0, stacked) : share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function Ba(){let f=document.createElement("canvas"),o=f.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!o)return null;let S=(e,t)=>{let r=o.createShader(e);return r?(o.shaderSource(r,t),o.compileShader(r),r):null},U=S(o.VERTEX_SHADER,Ta),H=S(o.FRAGMENT_SHADER,Ra),C=o.createProgram();if(!U||!H||!C)return null;if(o.attachShader(C,U),o.attachShader(C,H),o.linkProgram(C),!o.getProgramParameter(C,o.LINK_STATUS)){for(let e of[U,H])o.getShaderParameter(e,o.COMPILE_STATUS)||console.warn("[liquid-glass] shader failed to compile",o.getShaderInfoLog(e));return null}o.useProgram(C),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW);let Ee=o.getAttribLocation(C,"a");o.enableVertexAttribArray(Ee),o.vertexAttribPointer(Ee,2,o.FLOAT,!1,0,0);let ge=()=>{let e=document.createElement("canvas");return{canvas:e,ctx:e.getContext("2d")}},Q=e=>{o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,e?o.LINEAR_MIPMAP_LINEAR:o.LINEAR)},xe=e=>{let t=o.createTexture();return o.bindTexture(o.TEXTURE_2D,t),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(4)),Q(e),e&&o.generateMipmap(o.TEXTURE_2D),t},J=ge(),Pe=(e,t,r,n)=>e.tex&&e.w===t&&e.h===r?(o.bindTexture(o.TEXTURE_2D,e.tex),!1):(e.tex&&o.deleteTexture(e.tex),e.tex=o.createTexture(),o.bindTexture(o.TEXTURE_2D,e.tex),Q(n),o.texStorage2D(o.TEXTURE_2D,n?Math.floor(Math.log2(Math.max(t,r)))+1:1,o.RGBA8,t,r),e.w=t,e.h=r,!0),ve=(e,t,r,n)=>{let l=t.width,s=t.height;if(Pe(e,l,s,r)&&(n=null),n&&J.ctx){let a=Math.min(l,Math.max(J.canvas.width,n.w)),h=Math.min(s,Math.max(J.canvas.height,n.h));(J.canvas.width!==a||J.canvas.height!==h)&&(J.canvas.width=a,J.canvas.height=h),n={x:Math.min(n.x,l-a),y:Math.min(n.y,s-h),w:a,h};let c=J.ctx;c.globalCompositeOperation="copy",c.imageSmoothingEnabled=!1,c.drawImage(t,n.x,n.y,n.w,n.h,0,0,n.w,n.h),o.texSubImage2D(o.TEXTURE_2D,0,n.x,s-n.y-n.h,o.RGBA,o.UNSIGNED_BYTE,J.canvas)}else n=null,o.texSubImage2D(o.TEXTURE_2D,0,0,0,o.RGBA,o.UNSIGNED_BYTE,t);return r&&o.generateMipmap(o.TEXTURE_2D),n??null},$e=ge(),Ot=ge();if(!$e.ctx||!Ot.ctx)return null;let ko=12,Te=new Map,Ro=0,zt=(e,t)=>{let r=ge();return r.canvas.width=e,r.canvas.height=t,r},Bo=(e,t,r,n)=>{let l=`${e}x${t}|${r}x${n}`,s=Te.get(l);if(!s){if(Te.size>=ko){let a="",h=1/0;for(let[b,g]of Te)g.used<h&&([a,h]=[b,g.used]);let c=Te.get(a);for(let b of c?[c.back,c.front]:[])b&&(b.canvas.width=b.canvas.height=0);Te.delete(a)}Te.set(l,s={back:zt(e,t),front:null,used:0})}return r&&!s.front&&(s.front=zt(r,n)),s.used=++Ro,s},Lo={most:2},Fo=(e,t)=>{let r=e.refraction;if(!r||e.blob?.material||M(r.blurMix??1)<1)return 0;let n=Math.max(0,r.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return n>0?M(Math.floor(Math.log2(n*.8)-.5),0,Lo.most):0},je=new Map,he=ge();if(!he.ctx)return null;let bt=[],ie=new Map,ee=.5,Ke=new Set,Xt=.25,Co=2,ye=document.createElement("canvas"),Ge=ye.getContext("2d",{willReadFrequently:!0}),Ao=e=>{if(!Ge)return null;let t=Math.max(1,Math.round(e.width*Xt)),r=Math.max(1,Math.round(e.height*Xt));return(ye.width<t||ye.height<r)&&(ye.width=Math.max(ye.width,t),ye.height=Math.max(ye.height,r)),Ge.globalCompositeOperation="copy",Ge.imageSmoothingQuality="high",Ge.drawImage(e,0,0,e.width,e.height,0,0,t,r),Ge.getImageData(0,0,t,r).data},No=(e,t)=>{if(e.length!==t.length)return!0;for(let r=0;r<e.length;r++)if(Math.abs(e[r]-t[r])>Co)return!0;return!1},De,pt=()=>{if(De!==void 0)return De;De=null;let e=S(o.FRAGMENT_SHADER,ka),t=o.createProgram(),r=o.createFramebuffer();return!e||!t||!r||(o.attachShader(t,U),o.attachShader(t,e),o.bindAttribLocation(t,Ee,"a"),o.linkProgram(t),!o.getProgramParameter(t,o.LINK_STATUS))?null:(o.useProgram(t),o.uniform1i(o.getUniformLocation(t,"uWas"),4),o.uniform1i(o.getUniformLocation(t,"uNext"),5),o.useProgram(C),De={program:t,at:o.getUniformLocation(t,"uMix"),fbo:r,sure:!1})},Je=e=>{[e.pic,e.next]=[e.next,e.pic],e.since=0},Po=(e,t,r,n)=>{let l=pt();if(!l)return Je(e);if(o.activeTexture(o.TEXTURE4),o.bindTexture(o.TEXTURE_2D,e.was.tex),o.activeTexture(o.TEXTURE5),o.bindTexture(o.TEXTURE_2D,e.next.tex),o.activeTexture(o.TEXTURE2),Pe(e.pic,e.w,e.h,!0),o.bindFramebuffer(o.FRAMEBUFFER,l.fbo),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e.pic.tex,0),!l.sure&&(l.sure=!0,o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE))return o.bindFramebuffer(o.FRAMEBUFFER,null),De=null,Je(e);o.viewport(0,0,e.w,e.h),o.useProgram(l.program),o.uniform4f(l.at,e.dx,e.dy,t,0),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),o.useProgram(C),o.viewport(0,0,r,n),o.generateMipmap(o.TEXTURE_2D)},gt=400,Go=2e3,Ze=!1,_t=!1,Ue={back:xe(!0),front:xe(!1)};o.activeTexture(o.TEXTURE3),o.bindTexture(o.TEXTURE_2D,Ue.front),o.activeTexture(o.TEXTURE0);let Do=120,xt={reach:48,after:600};o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,!0),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),o.uniform1i(o.getUniformLocation(C,"uBack"),0),o.uniform1i(o.getUniformLocation(C,"uFront"),1),o.uniform1i(o.getUniformLocation(C,"uAround"),2);let Qe={area:15e4,sigma:5,texel:2.5,most:3};o.uniform1i(o.getUniformLocation(C,"uFrostPic"),3);let wt=o.getUniformLocation(C,"uFrostPass"),vt=0,A={tex:null,fbo:null,w:0,h:0,broken:!1},Uo=(e,t)=>{if(A.broken)return!1;if(A.tex&&A.w>=e&&A.h>=t)return!0;let r=Math.max(A.w,e),n=Math.max(A.h,t);return A.tex&&o.deleteTexture(A.tex),A.tex=o.createTexture(),o.activeTexture(o.TEXTURE3),o.bindTexture(o.TEXTURE_2D,A.tex),Q(!1),o.texStorage2D(o.TEXTURE_2D,1,o.RGBA8,r,n),A.fbo??=o.createFramebuffer(),o.bindFramebuffer(o.FRAMEBUFFER,A.fbo),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,A.tex,0),A.broken=o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE,o.bindFramebuffer(o.FRAMEBUFFER,null),A.w=r,A.h=n,!A.broken},yt=new Map,Oo=e=>(yt.has(e)||yt.set(e,o.getUniformLocation(C,e)),yt.get(e)??null),ce=[],ke=[],Oe=[],d=(e,t,r,n,l)=>{ke.push(e),Oe.push(r===void 0?1:n===void 0?2:l===void 0?3:4),ce.push(t,r??0,n??0,l??0)},It=new Map,zo=()=>{for(let e=0;e<ke.length;e++){let t=e*4,r=ce[t],n=ce[t+1],l=ce[t+2],s=ce[t+3],a=It.get(ke[e]);if(a&&a[0]===r&&a[1]===n&&a[2]===l&&a[3]===s)continue;a?[a[0],a[1],a[2],a[3]]=[r,n,l,s]:It.set(ke[e],a=[r,n,l,s]);let h=Oo(ke[e]);Oe[e]===1?o.uniform1f(h,r):Oe[e]===2?o.uniform2f(h,r,n):Oe[e]===3?o.uniform3f(h,r,n,l):o.uniform4f(h,r,n,l,s)}},Wt=new WeakMap,le=new Set,Ht=window.matchMedia("(prefers-reduced-motion: reduce)"),et=!1,Mt=document.createElement("canvas");Mt.width=Mt.height=1;let ze=Mt.getContext("2d",{willReadFrequently:!0}),Xo=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,tt=new Map,_o=e=>{if(!ze)return[1,1,1,1];let t=Xo.test(e)&&!/currentcolor/i.test(e),r=t?tt.get(e):void 0;if(r)return[r[0],r[1],r[2],r[3]];let n=document.createElement("span");n.style.color=e,document.body.appendChild(n);let l=getComputedStyle(n).color;n.remove(),ze.clearRect(0,0,1,1),ze.fillStyle=l,ze.fillRect(0,0,1,1);let[s,a,h,c]=ze.getImageData(0,0,1,1).data;return t&&(tt.size>400&&tt.clear(),tt.set(e,[s/255,a/255,h/255,c/255])),[s/255,a/255,h/255,c/255]},B={x:0,y:0,active:!1,moved:!1,mix:0},N={x:0,y:0,over:null,id:-1},te=new Map,St=!1,j=e=>e.canvas.parentElement,Vt=e=>!!e.blob&&Math.abs(N.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(N.y-(e.sy+e.blob.y))<=e.blob.hy,Yt=(e,t)=>{if((Math.abs(N.x-t.sx)>t.hx||Math.abs(N.y-t.sy)>t.hy)&&!Vt(t))return!1;if(t.free)return!0;let r=j(e);return!!r&&N.over instanceof Node&&r.contains(N.over)&&!r.matches(':disabled, [data-disabled], [aria-disabled="true"]')},Io=e=>{let t=j(e);for(let[r,n]of te){let l=j(r);if(r!==e&&!n.free&&r.visible&&t&&l&&l!==t&&t.contains(l)&&Yt(r,n))return!1}return!0},Wo=(e,t,r)=>{let n=te.get(e);if(!n)return!1;let l=n.press||n.key,s=W.on&&l?W.press:0;if(r){let a=n.glow.x!==s;return n.glow.x=s,n.glow.v=0,a}return Ce(n.glow,s,l?{omega:2*Math.PI/Math.max(W.rise,.01),zeta:M(1-W.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(W.fade,.01),zeta:1},t)},qt=":is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])",fe=new Map,ot=(e,t=!1)=>{if(t)return{...ot(e),...So};if(e<=0)return Ae;if(e>=1)return mt;let r={...Ae};for(let n of Object.keys(r))r[n]=Ne(Ae[n],mt[n],e);return r},Xe=(e,t,r,n,l,s=!1,a=!1)=>{let h=j(e);if(!h)return null;let c=fe.get(e);c||fe.set(e,c={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let b=h.getBoundingClientRect();c.glow.x<.08&&(c.spread.x=c.spread.v=0),c.x=t===void 0?0:M(t-(b.left+b.width/2),-b.width/2,b.width/2),c.y=r===void 0?0:M(r-(b.top+b.height/2),-b.height/2,b.height/2),c.choice=!!n,c.halo=s,c.brief=a,c.height=(n??l??h).offsetHeight,c.small=n?0:1-qe(2,2.4,(l??h).offsetWidth/Math.max(c.height,1));let g=ot(c.small,c.brief);return c.level=Math.min(Math.max(c.glow.x,0)+(n?g.select:1),g.stack),c.hold=g.hold,L(),c},Ho=(e,t,r)=>{let n=fe.get(e);if(!n)return!1;if(r){let b=n.glow.x!==0;return n.glow.x=n.glow.v=n.spread.x=n.spread.v=n.hold=0,b}let l=n.by!==-1||n.key||n.hold>0,s=n.hold>0;n.hold=Math.max(0,n.hold-t);let a=ot(n.small,n.brief),h=Ce(n.glow,l?n.level:0,{omega:l?a.riseSpeed:a.fadeSpeed,zeta:1},t),c=Ce(n.spread,l||n.glow.x>.004?1:0,{omega:a.spreadSpeed,zeta:1},t);return s||h||c&&n.glow.x>.004},$t=e=>{let t=fe.get(e);if(!t||t.glow.x<=.004)return;let r=ot(t.small,t.brief),n=Math.max(.5,e.grow??1),l=M(t.spread.x),s=t.choice?r.selectReach+r.selectSpread*l:r.reach+r.spread*l;return{x:t.x/n,y:t.y/n,r:t.height*s,amount:Math.max(0,t.glow.x)*r.amount,blob:1,halo:t.halo?{around:"body",amount:r.halo}:void 0}},ue=new Map,jt=e=>{let t=ue.get(e);return t||ue.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:"",scaled:""}),t},Kt=(e,t)=>{let r=e.getBoundingClientRect();return{x:r.left+r.width/2-t.x.x,y:r.top+r.height/2-t.y.x}},Jt=(e,t)=>{t.by=null,e.held=!1},Vo=(e,t,r)=>{let n=ue.get(e);if(!n&&e.grow===void 0)return!1;let l=j(e);if(!l)return!1;let s=n??jt(e);s.by&&(e.pull!==!0||!R.on)&&Jt(e,s);let a=1,h=1,c=!1;if(r)s.x.x=s.x.v=s.y.x=s.y.v=s.driftX=s.driftY=0;else if(s.by||s.x.x!==0||s.y.x!==0||s.x.v!==0||s.y.v!==0||s.driftX!==0||s.driftY!==0){let G=Math.max(l.offsetWidth,1),E=Math.max(l.offsetHeight,1),O=Math.max(G,E),z=O<=R.smallUntil,X=0,F=0,v=s.by;if(v){let D=Kt(l,s),Be=z?v.nowX-v.x-(D.x-v.cx):v.nowX-M(v.nowX,D.x-G/2,D.x+G/2),Le=z?v.nowY-v.y-(D.y-v.cy):v.nowY-M(v.nowY,D.y-E/2,D.y+E/2),Ve=z?R.smallReach+R.smallReachPerPx*O:Math.min(R.reachMax,R.reach+R.reachPerPx*O);X=Dt(Be,Ve,R.resistance),F=Dt(Le,Ve,R.resistance),t>0&&(s.driftX+=((D.x-v.lastX)/t-s.driftX)*Math.min(1,t*R.driftIn),s.driftY+=((D.y-v.lastY)/t-s.driftY)*Math.min(1,t*R.driftIn)),v.lastX=D.x,v.lastY=D.y}else s.driftX=Math.abs(s.driftX)<1?0:s.driftX*Math.exp(-t*R.driftOut),s.driftY=Math.abs(s.driftY)<1?0:s.driftY*Math.exp(-t*R.driftOut);let ae=v?{omega:2*Math.PI/(R.follow+R.followPerPx*v.size),zeta:1}:{omega:2*Math.PI/R.release,zeta:1-R.releaseBounce},Me=Ce(s.x,X,ae,t),We=Ce(s.y,F,ae,t),dt=z?R.smallStretchMax:R.stretchMax,Y=(D,Be,Le)=>Math.min(dt,R.stretch*Math.abs(D.x)/Be+R.stretchPerSpeed*Math.abs(D.v)+R.stretchPerDrift*Math.abs(Le)),me=Y(s.x,G,s.driftX),He=Y(s.y,E,s.driftY);a=(1+me)/Math.sqrt(1+He),h=(1+He)/Math.sqrt(1+me),c=!!v||Me||We||s.driftX!==0||s.driftY!==0}let b=Math.abs(s.x.x)>.01||Math.abs(s.y.x)>.01,g=`${s.x.x.toFixed(3)}px`,x=`${s.y.x.toFixed(3)}px`,i=b?s.own?`calc(${s.own[0]} + ${g}) calc(${s.own[1]??"0px"} + ${x})`:`${g} ${x}`:"",p=e.grow??1,w=Math.abs(a-1)<1e-4&&Math.abs(h-1)<1e-4,m=w?p===1?"":p.toFixed(4):`${(p*a).toFixed(5)} ${(p*h).toFixed(5)}`;(i!==s.moved||m!==s.scaled)&&(c=!0),i!==s.moved&&(l.style.translate=s.moved=i),m!==s.scaled&&(l.style.scale=s.scaled=m);let T=e.pulled??(e.pulled={x:0,y:0,sx:1,sy:1});return T.x=b?s.x.x:0,T.y=b?s.y.x:0,T.sx=w?1:a,T.sy=w?1:h,c},Zt=e=>{let t=B.x-e.screenX,r=B.y-e.screenY,n=Math.hypot(t,r),l=e.cursorLight?B.mix:0;return{aim:l>0&&n>.5?Math.round(Math.atan2(r,t)*(360/Math.PI))*Math.PI/360:-Math.PI/2,mix:l}},Qt=(e,t)=>{let r=W.on&&t.pointerLight!==!1?M(e.glow.x):0;if(r<=0)return null;let n=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],l=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),s=M(W.size*2*l,W.sizeMin,Math.max(W.sizeMin,W.sizeMax));return[e.x,e.y,s,r*M(Ne(W.strengthDark,W.strength,qe(.25,.6,n)))]},at=4,eo=Array.from({length:at},(e,t)=>["uNear","uNearShape","uNearTint","uNearLine","uNearLook","uNearShade","uNearMirror","uNearGlow","uNearLight"].map(r=>`${r}[${t}]`)),Yo=Array.from({length:at},(e,t)=>`uNearPair[${t}]`),Re=eo[0].length*4+2,Et=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*M((1-e.refraction.frost)/.4):0,qo=e=>{let t=e.reflection?M(e.reflection.height*y.reach,y.reachMin,Math.max(y.reachMin,y.reachMax)):0;return{deep:Math.max(.01,y.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:Et(e)>0&&e.reflection?t:0,soft:Math.max(0,y.soft)*t}},oe=new Map,Tt=new Set,rt=!1,$o=(e,t)=>{let r=j(e);if(!r||!t||t.width<2||t.height<2)return null;let n=t.scale&&t.scale>0?t.scale:1,l=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),s=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:r,g:n,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*n,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*n,hy:Math.max(t.hy,.5*t.unit)*n,r:l*n,fr:Math.min(Math.max(l,s),Math.max(0,Math.min(t.hx,t.hy)-.5))*n,rest:To*t.unit*n,du:t.unit*n}},to=e=>Number.parseInt(getComputedStyle(e).zIndex)||0,jo=(e,t,r,n,l)=>{let s=1/e.du,a=t.m,h=a.refraction,c=a.border?Math.max(0,a.borderWidth??1):0,b=a.border??a.color;l.push((t.x-e.sx)*s,(t.y-e.sy)*s,t.hx*s,t.hy*s),l.push(t.r*s,t.fr*s,Math.max(r*s,.001),Math.max(a.bevel,2)*t.du*s),l.push(a.color[0],a.color[1],a.color[2],h?M(h.frost):0),l.push(b[0],b[1],b[2],c>0?M(a.borderAlpha??1):0),l.push((h?.refract??0)*t.du*s,h?1:0,c*t.g*s,Zt(a).aim),l.push(a.shadow*a.strength,a.shadowSoftness*t.du*s,a.shadowOffset*t.du*s,t.du*s);let g=qo(a),x=Et(e.m);l.push(g.deep*t.g*s,g.reach*t.g*s,g.soft*t.g*s,x>0?Et(a)/x:0);let i=a.glow??$t(t.v);i?l.push((t.sx+i.x*t.g-e.sx)*s,(t.sy+i.y*t.g-e.sy)*s,i.r*t.g*s,Math.max(0,i.amount)):l.push(0,0,1,0);let p=te.get(t.v),w=p?Qt(p,a):null;w?l.push((t.sx+w[0]*t.g-e.sx)*s,(t.sy+w[1]*t.g-e.sy)*s,w[2]*t.g*s,w[3]):l.push(0,0,1,0);let[m,T]=[to(e.host),to(t.host)];l.push((m!==T?T>m:e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING)?1:0,n)},Ko=e=>{let t=[],r=new Set;for(let a of le){if(a.button!==!0||!a.visible)continue;r.add(a);let h=e.get(a);h===void 0&&e.set(a,h=a.lens(!1));let c=$o(a,h);c&&t.push(c)}Tt=r;let n=new Set,l=new Set,s=new Set;for(let a of t){let h=[];for(let i of t){if(i===a||a.host.contains(i.host)||i.host.contains(a.host))continue;let p=Eo(Math.min(a.rest,i.rest));if(p<=0)continue;let w=Math.max(Math.abs(i.x-a.x)-a.hx-i.hx,Math.abs(i.y-a.y)-a.hy-i.hy),m=p*(1-qe(.5,1,w/p));m>.05&&h.push({b:i,gap:w,k:m,join:(1-qe(p/4,p/2,w))*M(se.light)})}h.sort((i,p)=>i.gap-p.gap);let c=[],b=[];for(let{b:i,k:p,join:w}of h.slice(0,at))jo(a,i,p,w,c),b.push(i.host);let g=oe.get(a.v);((g?.length??0)!==c.length||c.some((i,p)=>i!==g[p]))&&n.add(a.v),c.length?(oe.set(a.v,c),s.add(a.v)):oe.delete(a.v);let x=a.v.near??[];(x.length!==b.length||b.some(i=>!x.includes(i)))&&(a.v.near=b.length?b:void 0,l.add(a.v))}for(let a of[...oe.keys()])s.has(a)||(oe.delete(a),n.add(a));return{changed:n,regrouped:l}},kt={grain:32,most:.85},Jo=(e,t,r,n,l,s)=>{let a=t.refraction;if(!a?.part||s||(a.blur??0)>0||(a.radial??0)>0||a.bezel&&a.bezel.depth>0||a.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&se.on&&oe.get(e)?.length)return null;let h=t.unit,c=a.magnify>=0?1:1/(1+a.magnify),b=Math.max(t.hx,h/2)+2,g=Math.max(t.hy,h/2)+2,x=Math.abs(a.refract)*(1+.35*Math.abs(a.dispersion))*h,i=Math.max(a.blurCenter,a.blurEdge)+Math.log2(Math.max(h*r/2.27,.001)),p=2**(Math.ceil(Math.max(i,0))+2)+4,w=(O,z,X)=>{let F=Math.max(0,Math.floor(M(O*r,0,X)-p)),v=Math.min(X,Math.ceil(M(z*r,0,X)+p)),ae=Math.min(X,Math.ceil((v-F)/kt.grain)*kt.grain);return[Math.max(0,Math.min(F,X-ae)),ae]},[m,T]=w(t.cx+Math.min(0,c*(t.bodyX-b))-x,t.cx+Math.max(0,c*(t.bodyX+b))+x,n),[G,E]=w(t.cy-c*g-x,t.cy+c*g+x,l);return T*E<kt.most*n*l?{x:m,y:G,w:T,h:E}:null},Zo=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,_e={pad:3,most:.85},Qo=(e,t,r,n,l,s)=>{if(l||s||e.blob||e.droplet&&e.droplet.r>0||e.droplets?.length)return null;let a=e.unit,h=Math.max(e.hx/a,.5),c=Math.max(e.hy/a,.5),b=h,g=c,x=c;if(e.shadow*e.strength>0){let O=e.shadowSoftness,z=e.shadowOffset;if(!(O>0)||!Number.isFinite(z))return null;b=h+1.5*O,g=c+Math.max(0,O-z,1.5*O-1.6*z),x=c+Math.max(0,O+z,1.5*O+1.6*z)}let i=a*t,p=(e.cx+e.bodyX)/a,w=e.cy/a,m=Math.max(0,Math.floor((p-b)*i)-_e.pad),T=Math.min(r,Math.ceil((p+b)*i)+_e.pad),G=Math.max(0,Math.floor((w-g)*i)-_e.pad),E=Math.min(n,Math.ceil((w+x)*i)+_e.pad);return T>m&&E>G&&(T-m)*(E-G)<_e.most*r*n?{x:m,y:G,w:T-m,h:E-G}:null},Rt=(e,t,r,n,l=!1,s=!1)=>{let a=n!==void 0?n:e.lens(t),h=Wt.get(e);if(h||Wt.set(e,h={sent:[],box:""}),!a||a.width<2||a.height<2){e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height),h.sent.length=0;return}let c=`${a.left}|${a.top}|${a.width}|${a.height}`;if(c!==h.box){h.box=c;let u=e.canvas.style;u.left=`${a.left}px`,u.top=`${a.top}px`,u.width=`${a.width}px`,u.height=`${a.height}px`}let b=Math.min(window.devicePixelRatio||1,2),g=Math.max(2,Math.round(a.width*b)),x=Math.max(2,Math.round(a.height*b));(e.canvas.width!==g||e.canvas.height!==x)&&(e.canvas.width=g,e.canvas.height=x,h.sent.length=0);let i=a.unit,p=a.refraction,w=!0,m,T,G=!!p&&p.paint.length>1,E=Fo(a,b),O=p?.part?Jo(e,a,b,g,x,E):null;if(p){m=je.get(e),m||je.set(e,m={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null,near:-1/0});let u=performance.now(),V=m.w===g&&m.h===x&&m.skip===E,I=Zo(m.held,O);B.active&&Math.abs(B.x-a.screenX)<=a.width/2+xt.reach&&Math.abs(B.y-a.screenY)<=a.height/2+xt.reach&&(m.near=u);let $=s&&u-m.near>xt.after;if(w=!r&&V&&I&&(l||$||u-m.at<Do),!w){let re=E?Math.max(2,Math.ceil(g/2**E)):g,ne=E?Math.max(2,Math.ceil(x/2**E)):x,P=Bo(re,ne,G?g:0,G?x:0);P.back.ctx.setTransform(1,0,0,1,0,0),P.back.ctx.clearRect(0,0,re,ne),E?P.back.ctx.setTransform(re/a.width,0,0,ne/a.height,0,0):P.back.ctx.setTransform(b,0,0,b,0,0),G&&P.front&&(P.front.ctx.setTransform(1,0,0,1,0,0),P.front.ctx.clearRect(0,0,g,x),P.front.ctx.setTransform(b,0,0,b,0,0)),w=p.paint(P.back.ctx,(P.front??Ot).ctx)===!1&&V&&I,w||(T=P,m.w=g,m.h=x,m.skip=E,m.at=u)}}ce.length=ke.length=Oe.length=0;let z=p?M((1-p.frost)/.4):0,X=a.strength*Math.max(0,a.tune?.mirror??1)*z,F=X>.001?a.reflection:void 0;if(t&&a.reflection&&!F){let u=ie.get(e);u&&(u.due=!0)}let v,ae=!1,Me,We=-1;if(F){let u=ie.get(e);u||(y.fade>0&&pt(),ie.set(e,u={pic:{tex:null,w:0,h:0},was:{tex:null,w:0,h:0},next:{tex:null,w:0,h:0},since:0,over:0,even:!1,dx:0,dy:0,glance:null,w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1})),Me=u;let V=u,I=M(F.height*y.reach,y.reachMin,Math.max(y.reachMin,y.reachMax)),$=Math.max(2,Math.ceil((a.width+2*I)*ee)),re=Math.max(2,Math.ceil((a.height+2*I)*ee)),ne=performance.now();if((t||F.live&&r||u.w!==$||u.h!==re||u.reach!==I)&&(u.due=!0),!(u.due&&u.w&&e.around==="moving"&&!F.live)){if(u.due&&u.w&&Ze&&!F.live&&ne-u.at<Go)u.busy=!0;else if(u.due&&u.w&&ne-u.at<gt)u.timer||(u.timer=window.setTimeout(()=>{V.timer=0,ie.get(e)===V&&(e.repaint=!0,L())},gt-(ne-u.at)));else if(u.due){u.due=!1,(he.canvas.width!==$||he.canvas.height!==re)&&(he.canvas.width=$,he.canvas.height=re);let P=he.ctx;P.setTransform(1,0,0,1,0,0),P.clearRect(0,0,$,re),P.setTransform(ee,0,0,ee,I*ee,I*ee),F.paint(P,I),v=u,u.since&&ne-u.since>=u.over&&Je(u);let vo=Math.max(0,F.live?Math.min(y.fade,gt):y.fade),yo=u.pic.tex!==null&&u.w===$&&u.h===re&&u.reach===I,At=vo>0?Ao(he.canvas):null;yo&&At&&u.glance&&No(At,u.glance)&&pt()?(ae=!0,u.since=ne,u.over=vo,u.even=!!F.live,u.dx=(a.left-u.left)*ee/$,u.dy=-(a.top-u.top)*ee/re):yo||(u.since=0),u.glance=At,u.w=$,u.h=re,u.at=ne,u.left=a.left,u.top=a.top,u.reach=I,bt.push(u),w=!1}}if(u.since){w=!1;let P=(ne-u.since)/u.over;We=P>=1?1:u.even?P:.5-.5*Math.cos(Math.PI*P),P<1&&Ke.add(e)}d("uAroundBox",(u.left-a.left-u.reach)/i,(u.top-a.top-u.reach)/i,u.w/ee/i,u.h/ee/i),d("uAroundScale",ee*i),d("uReach",I/i)}else d("uAroundBox",0,0,1,1),d("uAroundScale",1),d("uReach",0);d("uTextured",p?1:0),d("uRefract",p?.refract??0),d("uMag",p?.magnify??0),d("uDisp",p?.dispersion??0),d("uBlurCenter",p?.blurCenter??0),d("uBlurEdge",p?.blurEdge??0),d("uBlurShift",Math.log2(Math.max(i*b/2.27,.001))),d("uFrost",p?.frost??0),d("uBackSkip",E),d("uFrostBlur",Math.max(0,p?.blur??0)/i),d("uFrostMix",M(p?.blurMix??1));let dt=Math.max(0,p?.radial??0);d("uRadial",dt*window.innerWidth/i,dt*window.innerHeight/i);let Y=p?.bezel&&p.bezel.depth>0?p.bezel:void 0;d("uBezel",Y?Y.depth/i:0,Y?Y.bend/i:0,Y?M(Y.zoom??1,.25,8):1,Y?Math.max(0,Y.split??0):0),d("uBezelShine",Y?M(Y.shine??0):0),d("uCssPx",1/i),d("uSize",g,x),d("uRoom",Math.max(0,a.room?.x??0)*b,Math.max(0,a.room?.top??0)*b),d("uUnit",i*b),d("uDevicePx",1/(i*b)),d("uCenter",a.cx/i,a.cy/i),d("uHalf",Math.max(a.hx/i,.5),Math.max(a.hy/i,.5));let me=Math.max(0,Math.min(a.radius,a.hx-.5,a.hy-.5)/i);d("uRadius",me);let He=p?Y?Y.depth/i:a.band??0:0;d("uBand",He);let D=u=>Math.min(Math.max(u,He),Math.max(0,(Math.min(a.hx,a.hy)-.5)/i));d("uFieldRadius",D(me));let[Be,Le,Ve,fo]=a.corners?a.corners.map(u=>Math.max(0,Math.min(u,a.hx-.5,a.hy-.5)/i)):[me,me,me,me];d("uCorners",Be,Le,Ve,fo),d("uFieldCorners",D(Be),D(Le),D(Ve),D(fo)),d("uBodyX",a.bodyX/i),d("uDrop",(a.droplet?.x??0)/i,(a.droplet?.r??0)/i,(a.droplet?.k??0)/i);let Fe=a.droplets,mo=Fe?Math.min(Mo.length,Fe.length):0;d("uDropCount",mo);for(let u=0;u<mo;u++)d(Mo[u],Fe[u].x/i,Fe[u].y/i,Fe[u].r/i,Fe[u].k/i);let _=a.blob;d("uBlob",(_?.x??0)/i,(_?.y??0)/i,(_?.hx??0)/i,(_?.hy??0)/i),d("uBlobShape",(_?.r??0)/i,(_?.k??0)/i),d("uBlobNeck",(_?.neck?.x??0)/i,(_?.neck?.w??0)/i),d("uBlobFade",_?.fade?.amount??0,_?.fade?.reach??.5);let de=_?.material;d("uBlobMat",M(de?.frost??0),Math.max(0,de?.blur??0)/i,Math.max(.05,de?.bendCurve??1.6),.35*Math.max(.05,de?.bendDepth??1)),d("uBlobLine",Math.max(0,de?.borderWidth??0)/i,M(de?.borderAlpha??0),de?1:0,M(de?.borderShade??1));let Lt=de?.color??a.color;d("uBlobLook",Lt[0],Lt[1],Lt[2],Math.max(0,de?.saturation??a.tune?.saturation??1)),d("uBevel",Math.max(a.bevel,2));let Z=a.tune??{};d("uRim",.55*a.strength*(Z.rim??1)),d("uCaustic",.08*a.strength*(Z.caustic??1)),d("uInner",.1*a.strength*(Z.inner??1)),d("uTopRefl",.3*a.strength*(Z.reflection??1)),d("uTopBase",.02*a.strength*(Z.reflection??1)),d("uRimWidth",Math.max(.05,Z.rimWidth??1)),d("uFresnel",.02*(Z.fresnel??1));let bo=a.reflection?M(a.reflection.height*y.reach,y.reachMin,Math.max(y.reachMin,y.reachMax)):0,ta=Math.max(.01,y.depth)*Math.max(1,Math.min(a.hx,a.hy,bo||1/0))/i;d("uMirror",M(y.line)*X,y.band*X,ta,M(y.dim)),d("uSoft",Math.max(0,y.soft)*bo/i);let Ft=Math.max(y.near+y.mid+y.far,.001);d("uSeen",y.near/Ft,y.mid/Ft,y.far/Ft,Math.max(0,y.gain)),d("uBounce",Math.max(0,y.bounce),M(y.tint)*z),d("uFall",Math.max(.05,y.fall)),d("uUnder",Math.max(0,y.under),Math.max(y.under+.001,y.underFull)),d("uBendCurve",Math.max(.05,Z.bendCurve??1.6)),d("uEdgeBand",.35*Math.max(.05,Z.bendDepth??1)),d("uSaturation",Math.max(0,Z.saturation??1)),d("uFrostEdge",Math.max(.05,Z.frostEdge??1)),d("uShadow",a.shadow*a.strength),d("uShadowSoft",a.shadowSoftness),d("uShadowOffset",a.shadowOffset),d("uShadowFlush",a.shadowFlush?1:0),d("uSurface",...a.surface),d("uColor",...a.color),d("uEdgeClear",a.edgeClear),d("uBorder",...a.border??a.color);let Ct=a.outline&&a.outline.alpha>0?Math.max(0,a.outline.width):0;d("uBorderWidth",a.border?(Math.max(0,a.borderWidth??1)+Ct)/i:0),d("uOutline",...a.outline?.color??a.color,Ct?M(a.outline.alpha):0),d("uOutlineWidth",Ct/i),d("uBorderAlpha",M(a.borderAlpha??1));let{aim:po,mix:oa}=Zt(a);d("uLightDir",Math.cos(po),Math.sin(po)),d("uLightMix",oa);let be=a.glow??$t(e);d("uGlow",(be?.x??0)/i,(be?.y??0)/i,(be?.r??0)/i,Math.max(0,be?.amount??0)),d("uGlowHalo",be?.halo?be.halo.around==="blob"&&_?2:1:0,M(be?.halo?.amount??0)),d("uGlowBlob",M(be?.blob??1));let k=te.get(e),Se=a.lightOf&&a.lightOf!==e?te.get(a.lightOf):void 0;if(Se)k={...Se,x:Se.x+Se.sx-Se.bodyX-a.screenX,y:Se.y+Se.sy-a.screenY};else if(W.on&&a.pointerLight!==!1){if(!k){let V=j(e);k={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!V&&getComputedStyle(V).pointerEvents==="none",sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},te.set(e,k)}k.sx=a.screenX+a.bodyX,k.sy=a.screenY,k.hx=a.hx,k.hy=a.hy,k.bodyX=a.bodyX,k.blob=_?{x:_.x,y:_.y,hx:_.hx,hy:_.hy}:null;let u=k.press||N.id!==-1&&Yt(e,k)&&Io(e);u!==k.press&&(St=!0,u&&(k.x=N.x-a.screenX,k.y=N.y-a.screenY,k.onBlob=Vt(k)&&(Math.abs(N.x-k.sx)>k.hx||Math.abs(N.y-k.sy)>k.hy))),k.press=u}let Ye=k?Qt(k,a):null;Ye?d("uLight",Ye[0]/i,Ye[1]/i,Ye[2]/i,Ye[3]):d("uLight",0,0,1,0);let we=e.button===!0&&se.on?oe.get(e):void 0,ht=we?Math.min(at,we.length/Re):0;d("uNearCount",ht),ht&&d("uNearFade",Math.max(.01,se.lightFade));for(let u=0;u<ht;u++){let V=eo[u];for(let I=0;I<V.length;I++){let $=u*Re+I*4;d(V[I],we[$],we[$+1],we[$+2],we[$+3])}d(Yo[u],we[u*Re+Re-2],we[u*Re+Re-1])}if(w&&h.sent.length===ce.length&&ce.every((u,V)=>u===h.sent[V]))return;h.sent=ce.slice(),(f.width<g||f.height<x)&&(f.width=Math.max(f.width,g),f.height=Math.max(f.height,x)),o.viewport(0,0,g,x),o.activeTexture(o.TEXTURE0),m&&T?m.held=ve(m.back,T.back.canvas,!0,O):o.bindTexture(o.TEXTURE_2D,m?.back.tex??Ue.back),o.activeTexture(o.TEXTURE1),m&&T?.front&&G?ve(m.front,T.front.canvas,!1):o.bindTexture(o.TEXTURE_2D,G&&m?.front.tex||Ue.front),v&&ae?([v.pic,v.was]=[v.was,v.pic],o.activeTexture(o.TEXTURE5),ve(v.next,he.canvas,!0)):v&&(o.activeTexture(v.since?o.TEXTURE5:o.TEXTURE2),ve(v.since?v.next:v.pic,he.canvas,!0)),Me?.since&&(We>=1?Je(Me):Po(Me,We,g,x)),o.activeTexture(o.TEXTURE2),o.bindTexture(o.TEXTURE_2D,Me?.pic.tex||Ue.back),zo();let go=p&&!_?.material?Math.max(0,p.blur??0)*Math.min(1,Math.max(.05,Z.frostEdge??1))*b:0,pe=go>=Qe.sigma&&4*a.hx*a.hy*b*b>=Qe.area?Math.min(Qe.most,Math.floor(go/Qe.texel)):0,xo=pe>=2?Math.ceil(g/pe)+1:0,wo=pe>=2?Math.ceil(x/pe)+1:0;if(pe>=2&&Uo(xo,wo)){let u=1/(pe*A.w),V=1/(pe*A.h);o.activeTexture(o.TEXTURE3),o.bindTexture(o.TEXTURE_2D,Ue.front),o.bindFramebuffer(o.FRAMEBUFFER,A.fbo),o.invalidateFramebuffer(o.FRAMEBUFFER,[o.COLOR_ATTACHMENT0]),o.viewport(0,0,xo,wo),o.uniform4f(wt,1,pe,u,V),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),o.viewport(0,0,g,x),o.bindTexture(o.TEXTURE_2D,A.tex),o.uniform4f(wt,2,pe,u,V),vt=2}else vt&&(o.uniform4f(wt,0,1,0,0),vt=0);let q=Qo(a,b,g,x,ht,!!be?.halo);q&&(o.enable(o.SCISSOR_TEST),o.scissor(q.x,x-q.y-q.h,q.w,q.h)),o.drawArrays(o.TRIANGLES,0,3),e.ctx.clearRect(0,0,g,x),q?(o.disable(o.SCISSOR_TEST),e.ctx.drawImage(f,q.x,f.height-x+q.y,q.w,q.h,q.x,q.y,q.w,q.h)):e.ctx.drawImage(f,0,f.height-x,g,x,0,0,g,x),e.drawn?.()},Ie=new Set,oo=e=>{let t=!1;for(let r of[...Ie])r(e)?t=!0:Ie.delete(r);return t},nt=!1,st=0,ao=e=>{let t=st?Math.min((e-st)/1e3,.03333333333333333):.016666666666666666;st=e,nt=oo(t),nt?requestAnimationFrame(ao):st=0},ro=()=>{nt||!Ie.size||(nt=!0,requestAnimationFrame(ao))},it=0,lt=0,ea=e=>{if(it=0,et)return;let t=lt?Math.min((e-lt)/1e3,1/30):1/60;lt=e;let r=Ht.matches,n=B.active&&!r?1:0,l=B.mix;B.mix+=(n-B.mix)*Math.min(1,t*6),Math.abs(B.mix-n)<.002&&(B.mix=n);let s=B.moved||B.mix!==l;B.moved=!1;let a=B.mix!==n;Ze=_t||a,oo(t)&&(a=Ze=!0);let h=se.on;if(!h&&oe.size){for(let i of oe.keys())i.near=void 0,i.dirty=!0;oe.clear()}let c=[],b=!1,g=!1,x=rt;rt=!1;for(let i of le){let p=i.step(t,r),w=Vo(i,t,r),m=p||w,T=Wo(i,t,r),G=Ho(i,t,r),E=T||G;(m||E)&&(a=Ze=!0);let O=h&&i.button===!0;O&&i.visible!==Tt.has(i)&&(x=!0);let z=Ke.delete(i);if(!i.visible)continue;let X=i.repaint===!0;if(i.around==="changed"){let F=ie.get(i);F&&b?g=!0:(i.around=void 0,F&&(b=z=F.due=!0))}if(m||E||i.dirty||X||s||z){let F=!(m||E||i.dirty||X||s),v=i.dirty;i.dirty=!1,i.repaint=!1;let ae=!(m||E||v||X);O?c.push({v:i,refresh:v,repaint:m||v||X,kept:F,lightOnly:ae}):Rt(i,v,m||v||X,void 0,F,ae)}}if(h&&(c.length||x)){let i=new Map;for(let m of c)i.set(m.v,m.v.lens(m.refresh));let{changed:p,regrouped:w}=Ko(i);for(let m of c)Rt(m.v,m.refresh,m.repaint||w.has(m.v),i.get(m.v),m.kept,m.lightOnly&&!p.has(m.v)&&!w.has(m.v));for(let m of p)m.visible&&!c.some(T=>T.v===m)&&Rt(m,!1,w.has(m),i.get(m))}if(St&&(a=!0),St=!1,a)for(let i of bt)i.busy=!0;if(bt.length=0,_t=a,a)L();else{it||(lt=0);let i=!1;for(let[p,w]of ie)w.busy&&(w.busy=!1,w.due=!0,w.at=0,p.repaint=!0,i=!0);i&&L()}(Ke.size||g)&&L()},L=()=>{!it&&!et&&(it=requestAnimationFrame(ea))},ut=()=>{for(let e of le)e.dirty=!0;L()},no=120,K={at:0,timer:0,boxes:new Set,beside:new Set},so=()=>{let e=no-(performance.now()-K.at);if(e>1){K.timer=window.setTimeout(so,e);return}K.timer=0,K.boxes.clear();let t=!1;for(let r of K.beside)le.has(r)&&(r.around="changed",t=!0);K.beside.clear(),t&&L()};window.addEventListener("scroll",e=>{let t=e.target instanceof Element?e.target:null;if(!(!t||!ie.size)){if(!K.boxes.has(t)){K.boxes.add(t);let r;for(let[n,l]of ie){if(!n.visible||!l.w||K.beside.has(n)||t.contains(n.canvas))continue;r??=t.getBoundingClientRect();let s=n.canvas.getBoundingClientRect();r.right>s.left-l.reach&&r.left<s.right+l.reach&&r.bottom>s.top-l.reach&&r.top<s.bottom+l.reach&&(K.beside.add(n),n.around="moving")}}K.at=e.timeStamp,K.timer||(K.timer=window.setTimeout(so,no))}},{passive:!0,capture:!0}),window.addEventListener("pointermove",e=>{e.pointerType==="mouse"&&(B.x=e.clientX,B.y=e.clientY,B.active=!0,B.moved=!0,L())},{passive:!0}),document.documentElement.addEventListener("pointerleave",()=>{B.active=!1,B.moved=!0,L()}),window.addEventListener("pointerdown",e=>{if(!R.on||e.button!==0||Ht.matches||!(e.target instanceof Node)||ct.has(e))return;let t=null,r=null;for(let s of le){let a=j(s);if(!(s.pull!==!0||!a||!a.contains(e.target)||a.matches(':disabled, [data-disabled], [aria-disabled="true"]'))){if(ue.get(s)?.by)return;(!r||r.contains(a))&&(t=s,r=a)}}if(!t||!r)return;let n=jt(t);if(!n.moved){let s=getComputedStyle(r).translate;n.own=!s||s==="none"?null:s.split(" ")}let l=Kt(r,n);n.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:l.x,cy:l.y,lastX:l.x,lastY:l.y,size:Math.max(r.offsetWidth,r.offsetHeight)},n.driftX=n.driftY=0,t.held=!0,L()},{passive:!0,capture:!0}),window.addEventListener("pointermove",e=>{for(let t of ue.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,L())},{passive:!0,capture:!0});let io=e=>{for(let[t,r]of ue)r.by?.id===e.pointerId&&(Jt(t,r),L())};window.addEventListener("pointerup",io,{passive:!0,capture:!0}),window.addEventListener("pointercancel",io,{passive:!0,capture:!0});let Bt=()=>{B.moved=!0,L()};window.addEventListener("pointermove",e=>{!W.on||e.pointerId!==N.id||(N.x=e.clientX,N.y=e.clientY,N.over=e.target,Bt())},{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{!W.on||e.button!==0||ct.has(e)||(N.x=e.clientX,N.y=e.clientY,N.over=e.target,N.id=e.pointerId,Bt())},{passive:!0,capture:!0});let lo=e=>{if(e.pointerId===N.id){N.id=-1;for(let t of te.values())t.press=!1;Bt()}};window.addEventListener("pointerup",lo,{passive:!0,capture:!0}),window.addEventListener("pointercancel",lo,{passive:!0,capture:!0}),window.addEventListener("pointerdown",e=>{if(e.button!==0||ct.has(e)||!(e.target instanceof Node))return;let t=e.target instanceof Element?e.target.closest(qt):null,r=t&&!t.matches('[data-disabled], [aria-disabled="true"]')?t:null,n=null,l=null;for(let a of le){let h=j(a);!h||h.matches(':disabled, [data-disabled], [aria-disabled="true"]')||(a.button===!0?!(a.pressArea??h).contains(e.target):!r||a.choices===!1||!a.visible||!h.contains(r))||(!l||l.contains(h))&&(n=a,l=h)}let s=n&&Xe(n,e.clientX,e.clientY,n.button===!0?void 0:r??void 0);s&&(s.by=e.pointerId)},{passive:!0,capture:!0});let uo=e=>{for(let t of fe.values())t.by===e.pointerId&&(t.by=-1,L())};window.addEventListener("pointerup",uo,{passive:!0,capture:!0}),window.addEventListener("pointercancel",uo,{passive:!0,capture:!0});let ho=e=>{if(e.key!==" "&&e.key!=="Enter")return;let t=e.type==="keydown";if(t&&e.repeat)return;if(!t){for(let h of fe.values())h.key=!1;return L()}let r=document.activeElement;if(!r)return;let n=r.closest(qt),l=n&&!n.matches('[data-disabled], [aria-disabled="true"]')?n:null,s=null,a=null;for(let h of le){let c=j(h);if(!(!c||c.matches(':disabled, [data-disabled], [aria-disabled="true"]')))if(h.button===!0){if(!r.contains(h.canvas))continue;let b=Xe(h);b&&(b.key=!0)}else l&&h.choices!==!1&&h.visible&&c.contains(l)&&(!a||a.contains(c))&&(s=h,a=c)}if(s&&l){let h=l.getBoundingClientRect(),c=Xe(s,h.left+h.width/2,h.top+h.height/2,l);c&&(c.key=!0)}L()};window.addEventListener("keydown",ho,!0),window.addEventListener("keyup",ho,!0),window.addEventListener("focusout",()=>{for(let e of fe.values())e.key=!1;L()},!0);let co=e=>{if(e.key!==" "&&e.key!=="Enter")return;let t=e.type==="keydown";if(t&&(!W.on||e.repeat))return;let r=document.activeElement;for(let[n,l]of te){let s=t&&!l.free&&!!r&&r.contains(n.canvas);s&&!l.key&&!l.press&&(l.x=l.bodyX,l.y=0),l.key=s}L()};return window.addEventListener("keydown",co,!0),window.addEventListener("keyup",co,!0),window.addEventListener("focusout",()=>{for(let e of te.values())e.key=!1;L()},!0),new MutationObserver(ut).observe(document.documentElement,{attributes:!0,attributeFilter:["class","data-theme","style"]}),new MutationObserver(ut).observe(document.body,{attributes:!0,attributeFilter:["data-theme"],subtree:!0}),window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",ut),window.addEventListener("resize",ut,{passive:!0}),f.addEventListener("webglcontextlost",()=>{et=!0;for(let e of le)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(let[e,t]of ue){let r=j(e);e.held=!1,r&&t.moved&&(r.style.translate=""),r&&t.scaled&&(r.style.scale="")}ue.clear(),ro(),ft=void 0}),{add:e=>{le.add(e),rt=!0,L()},remove:e=>{le.delete(e),te.delete(e),fe.delete(e),e.button===!0&&(rt=!0,L()),oe.delete(e),Tt.delete(e),e.near=void 0;let t=ue.get(e);if(t){ue.delete(e),e.held=!1;let l=j(e);l&&t.moved&&(l.style.translate=""),l&&t.scaled&&(l.style.scale="")}let r=ie.get(e);r&&(ie.delete(e),Ke.delete(e),clearTimeout(r.timer),o.deleteTexture(r.pic.tex),o.deleteTexture(r.was.tex),o.deleteTexture(r.next.tex));let n=je.get(e);n&&(je.delete(e),o.deleteTexture(n.back.tex),o.deleteTexture(n.front.tex))},wake:L,light:(e,t)=>{e.button===!0||t?.press?Xe(e,void 0,void 0,void 0,t?.on,t?.press===!0&&e.button!==!0,t?.brief):Xe(e,void 0,void 0,t?.on??j(e)??void 0,void 0,!1,t?.brief)},lit:e=>(fe.get(e)?.glow.x??0)>.004||(te.get(e)?.glow.x??0)>.004,drive:e=>(Ie.add(e),et?ro():L(),()=>{Ie.delete(e)}),resolveColor:_o}}var ft;function La(){return typeof window>"u"?null:(ft===void 0&&(ft=Ba()),ft)}return la(Fa);})();
