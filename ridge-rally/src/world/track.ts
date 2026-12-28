import { clamp, lerp, noise2, smooth } from '../core/math';
export interface Meta {
  ds: number; n: number; length: number; zones: number[]; zoneNames: string[]; bridge: [number, number]; tunnel: [number, number]; gates: number[]; finish: number;
  grid: { x0: number; z0: number; cell: number; w: number; h: number; hmin: number; hs: number }; map: { w: number; h: number; cell: number };
  far: { n: number; cell: number; x0: number; z0: number; hs: number }; river: { x: number; z: number; h: number; y: number }; lake: { x: number; z: number; y: number };
  types: string[]; walls: [number, number, number, string][]; props: [string, number, number, number, number, number][]; rails: [string, number, number, number, number, number, number, number][]; cables: number[][];
}
export interface RoadPoint { x: number; y: number; z: number; h: number; k: number; bank: number; hw: number }
export interface Contact { y: number; lat: number; s: number; onRoad: boolean; surface: Surface; hw: number }
export const enum Surface { Mud, Asphalt, Snow, Grass, Deck, Gravel }
export const RIB = 2.6;      // ribbon reaches this far past the road edge

/** Single source of truth for the ground: the renderer builds its meshes from it and the wheels query it. */
export class Track {
  readonly wallL: Float32Array; readonly wallR: Float32Array; private cells = new Map<number, number[]>();
  constructor(readonly m: Meta, readonly t: Float32Array, readonly height: Uint16Array) {
    this.wallL = new Float32Array(m.n).fill(99); this.wallR = new Float32Array(m.n).fill(99);
    for (const [a, b, sd, kind] of m.walls) for (let i = Math.max(0, Math.floor(a / m.ds)); i <= Math.min(m.n - 1, Math.ceil(b / m.ds)); i++) (sd > 0 ? this.wallL : this.wallR)[i] = this.hw(i) + (kind === 'fence' ? 1.5 : .98);
    for (let i = 0; i < m.n; i++) { const s = i * m.ds; if (s > m.bridge[0] - 2 && s < m.bridge[1] + 2) this.wallL[i] = this.wallR[i] = 5.0; if (s > m.tunnel[0] - 2 && s < m.tunnel[1] + 2) this.wallL[i] = this.wallR[i] = 5.55; }
    for (let i = 0; i < m.n; i += 4) { const k = this.key(this.t[i * 7], this.t[i * 7 + 2]); let c = this.cells.get(k); if (!c) this.cells.set(k, c = []); c.push(i); }
  }
  private key(x: number, z: number) { return Math.floor(x / 64) * 4096 + Math.floor(z / 64); }
  hw(i: number) { return this.t[i * 7 + 6]; }
  at(s: number, o: RoadPoint = { x: 0, y: 0, z: 0, h: 0, k: 0, bank: 0, hw: 0 }): RoadPoint {
    const q = clamp(s / this.m.ds, 0, this.m.n - 1.001), i = Math.floor(q), f = q - i, t = this.t, a = i * 7, b = a + 7;
    o.x = lerp(t[a], t[b], f); o.y = lerp(t[a + 1], t[b + 1], f); o.z = lerp(t[a + 2], t[b + 2], f); o.h = lerp(t[a + 3], t[b + 3], f); o.k = lerp(t[a + 4], t[b + 4], f); o.bank = lerp(t[a + 5], t[b + 5], f); o.hw = lerp(t[a + 6], t[b + 6], f); return o;
  }
  private d2(i: number, x: number, z: number) { const dx = x - this.t[i * 7], dz = z - this.t[i * 7 + 2]; return dx * dx + dz * dz; }
  /** arc length + lateral offset (left positive) of the closest road point; hint = previous s for coherence */
  project(x: number, z: number, hint = -1): [number, number] {
    const { n, ds } = this.m; let i = hint >= 0 ? clamp(Math.round(hint / ds), 0, n - 1) : -1, best = 1e18;
    if (i >= 0) { best = this.d2(i, x, z); for (let st = 8; st >= 1; st >>= 1) for (let k = 0; k < 40; k++) { const a = i + st < n ? this.d2(i + st, x, z) : 1e18, b = i - st >= 0 ? this.d2(i - st, x, z) : 1e18; if (a < best && a <= b) { best = a; i += st; } else if (b < best) { best = b; i -= st; } else break; } }
    if (best > 900) {
      const cx = Math.floor(x / 64), cz = Math.floor(z / 64); let g = -1, gb = best;
      for (let r = 0; r < 5 && g < 0; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const c = this.cells.get((cx + a) * 4096 + cz + b); if (c) for (const j of c) { const d = this.d2(j, x, z); if (d < gb) { gb = d; g = j; } } }
      if (g >= 0) { i = g; best = gb; for (let j = Math.max(0, g - 4); j <= Math.min(n - 1, g + 4); j++) { const d = this.d2(j, x, z); if (d < best) { best = d; i = j; } } }
      if (i < 0) i = 0;
    }
    const t = this.t, h = t[i * 7 + 3], dx = x - t[i * 7], dz = z - t[i * 7 + 2], sh = Math.sin(h), ch = Math.cos(h), along = clamp(dx * sh + dz * ch, -ds, ds), s = clamp(i * ds + along, 0, this.m.length), p = this.at(s), h2 = p.h;
    return [s, (x - p.x) * Math.cos(h2) - (z - p.z) * Math.sin(h2)];
  }
  gridY(x: number, z: number) {
    const g = this.m.grid, u = clamp((x - g.x0) / g.cell, 0, g.w - .001), v = clamp((z - g.z0) / g.cell, 0, g.h - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, W = g.w + 1, k = j * W + i, H = this.height;
    return g.hmin + g.hs * ((H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + W] * (1 - a) + H[k + W + 1] * a) * b);
  }
  /** surface weights along the stage: mud / asphalt / snow */
  mix(s: number): [number, number, number, number] {
    const z = this.m.zones, asp = smooth(z[4] - 26, z[4] + 8, s) * (1 - smooth(z[6] - 6, z[6] + 46, s)), snow = smooth(z[6] - 6, z[6] + 70, s), deck = s > this.m.bridge[0] - .5 && s < this.m.bridge[1] + .5 ? 1 : 0; return [1 - asp - snow, asp, snow, deck];
  }
  /** millimetre-to-centimetre relief: ruts, washboard, potholes */
  detail(s: number, lat: number, mud: number, asp: number, snow: number, deck: number) {
    if (deck) return .004 * noise2(s * 2, lat);
    const me = .55 * noise2(s * .021, 3.7), me2 = .4 * noise2(s * .034, 9.1), g = (c: number, w: number) => { const q = (lat - c) / w; return Math.exp(-q * q); };
    const rut = g(.92 + me, .30) + g(-.92 + me, .30) + .7 * (g(2.55 + me2, .28) + g(.95 + me2 - .3, .25)) + .7 * (g(-2.5 + me2 * .8, .3) + g(-.8 + me2 * .8, .24));
    const berm = g(1.75 + me, .35) + g(-1.75 + me, .35) + .8 * g(me, .35), lump = noise2(s * .42, lat * .55 + 20), fine = noise2(s * 1.7, lat * 1.9 + 50), pot = Math.max(0, noise2(s * .23 + 77, lat * .6) - .55);
    const loose = -.040 * rut + .022 * berm + .026 * lump + .011 * fine - .10 * pot; return loose * (mud + snow * .72) + asp * (.007 * lump + .002 * fine);
  }
  roadY(p: RoadPoint, s: number, lat: number, mx = this.mix(s)) { const al = Math.abs(lat), o = al - p.hw; return p.y + lat * Math.tan(p.bank) * clamp(1 - o / 4) - .10 * smooth(0, 2.5, o) - .0016 * lat * lat * (1 - mx[3]) + this.detail(s, lat, mx[0], mx[1], mx[2], mx[3]) * (1 - smooth(-.3, 1.4, o)) + (o > 0 ? (noise2(s * .7, lat * .8) * .05) * smooth(0, .8, o) : 0); }
  private rp: RoadPoint = { x: 0, y: 0, z: 0, h: 0, k: 0, bank: 0, hw: 0 };
  contact(x: number, z: number, hint: number, o: Contact): Contact {
    const [s, lat] = this.project(x, z, hint), p = this.at(s, this.rp), al = Math.abs(lat), off = al - p.hw, mx = this.mix(s); o.s = s; o.lat = lat; o.hw = p.hw; o.onRoad = off < .35;
    const tun = s > this.m.tunnel[0] && s < this.m.tunnel[1] && al < 8;
    if (off < RIB || mx[3] && al < 6 || tun) { o.y = this.roadY(p, s, lat, mx); if (!mx[3] && !tun) o.y = lerp(o.y, this.gridY(x, z), smooth(1.6, RIB, off)); } else o.y = this.gridY(x, z);
    o.surface = mx[3] ? Surface.Deck : off > .5 ? (mx[2] > .5 ? Surface.Snow : Surface.Grass) : mx[2] > .5 ? Surface.Snow : mx[1] > .5 ? Surface.Asphalt : Surface.Mud; return o;
  }
  zoneAt(s: number) { const z = this.m.zones; let i = 0; while (i < 6 && s >= z[i + 1]) i++; return i; }
}
