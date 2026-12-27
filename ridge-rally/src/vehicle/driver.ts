import { clamp, damp, hash2, lerp, smooth, wrapPi } from '../core/math'; import { Track } from '../world/track'; import { Car, G0 } from './physics';
/** Racing line and target speed, solved once for a given grip level. */
export class Line {
  readonly lat: Float32Array; readonly v: Float32Array; readonly ds = 4;
  constructor(readonly t: Track, grip = 1, vmax = 58) {
    const n = Math.floor(t.m.length / this.ds) + 1, lat = this.lat = new Float32Array(n), v = this.v = new Float32Array(n), P = Array.from({ length: n }, (_, i) => t.at(i * this.ds)), lim = P.map((p, i) => { const s = i * this.ds; return s > t.m.bridge[0] - 20 && s < t.m.bridge[1] + 20 ? 2.0 : s > t.m.tunnel[0] - 20 && s < t.m.tunnel[1] + 20 ? 2.8 : p.hw - 1.9; });
    const X = (i: number) => P[i].x + Math.cos(P[i].h) * lat[i], Z = (i: number) => P[i].z - Math.sin(P[i].h) * lat[i]; for (let it = 0; it < 260; it++) for (const w of [3, 1]) for (let i = w; i < n - w; i++) { const mx = (X(i - w) + X(i + w)) / 2, mz = (Z(i - w) + Z(i + w)) / 2, p = P[i], g = (mx - p.x) * Math.cos(p.h) - (mz - p.z) * Math.sin(p.h); lat[i] = clamp(lat[i] + (g - lat[i]) * .55, -lim[i], lim[i]); }
    for (let i = 0; i < n; i++) { const a = Math.max(3, Math.min(n - 4, i)), x0 = X(a - 3), z0 = Z(a - 3), x1 = X(a), z1 = Z(a), x2 = X(a + 3), z2 = Z(a + 3), A = Math.hypot(x1 - x0, z1 - z0), B = Math.hypot(x2 - x1, z2 - z1), C = Math.hypot(x2 - x0, z2 - z0), cr = Math.abs((x1 - x0) * (z2 - z0) - (x2 - x0) * (z1 - z0)), k = 2 * cr / (A * B * C + 1e-6), m = t.mix(i * this.ds), mu = (m[0] * .98 + m[1] * 1.20 + m[2] * .78) * (m[3] ? .95 : 1) * grip; v[i] = Math.min(vmax, Math.sqrt(mu * G0 * .76 / Math.max(k, 1e-4))); }
    for (let i = n - 2; i >= 0; i--) { const m = t.mix(i * this.ds), mu = (m[0] * .90 + m[1] * 1.1 + m[2] * .70) * grip, sl = (P[i + 1].y - P[i].y) / this.ds; v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * Math.max(1.5, mu * G0 * .62 + sl * G0) * this.ds)); }
  }
  at(s: number): [number, number] { const q = clamp(s / this.ds, 0, this.lat.length - 1.001), i = Math.floor(q), f = q - i; return [lerp(this.lat[i], this.lat[i + 1], f), lerp(this.v[i], this.v[i + 1], f)]; }
}
/** Pure-pursuit driver using the same car physics as the player. */
export class Driver {
  private err = 0; private stuck = 0; private rev = 0; private st = 0; skill: number; offset = 0; private want = 0;
  constructor(readonly car: Car, readonly line: Line, skill: number, readonly seed = 1) { this.skill = skill; }
  update(dt: number, others: Car[] = [], time = 0, rubber = 0) {
    const c = this.car, I = c.in, v = Math.max(0, c.vLong), look = 6 + v * .50, sA = c.s + look, [la, tv] = this.line.at(sA), T = c.t; const wob = hash2(Math.floor(time * .35) + this.seed * 91, this.seed); this.err = damp(this.err, wob > .86 ? (hash2(Math.floor(time * .35), this.seed + 5) - .5) * 2.6 * (1.15 - this.skill) * 3 : 0, 1.2, dt);
    let avoid = 0, slow = 1; for (const o of others) { if (o === c) continue; const ds = o.s - c.s, dl = o.lat - c.lat; if (ds > -3.5 && ds < 4 + v * .7 && Math.abs(dl) < 2.4) { const side = dl > 0 ? -1 : 1; avoid += side * (2.4 - Math.abs(dl)) * smooth(4 + v * .7, 2, ds) * 1.2; if (ds > 1 && ds < 9 && Math.abs(dl) < 1.5 && o.vLong < c.vLong + 1) slow = .86; } } this.want = damp(this.want, avoid, 4, dt);
    const p = T.at(Math.min(T.m.length - .1, sA)), hw = p.hw - 1.25, l = clamp(la + this.offset * .6 + this.err + this.want, -Math.min(hw, sA > T.m.bridge[0] - 40 && sA < T.m.bridge[1] + 10 ? 3.0 : 9), Math.min(hw, sA > T.m.bridge[0] - 40 && sA < T.m.bridge[1] + 10 ? 3.0 : 9)), tx = p.x + Math.cos(p.h) * l, tz = p.z - Math.sin(p.h) * l, ang = wrapPi(Math.atan2(tx - c.pos.x, tz - c.pos.z) - Math.atan2(c.fwd.x, c.fwd.z)), d = Math.hypot(tx - c.pos.x, tz - c.pos.z), need = Math.atan2(2 * 2.62 * Math.sin(ang), d) * (1 + v * v * .0016), lim = lerp(.58, .125, smooth(4, 58, v)); this.st = damp(this.st, clamp(need / lim, -1, 1), 14, dt); I.steer = this.st;
    const now = this.line.at(c.s + 3 + v * .12)[1], goal = Math.min(now, tv + v * .22) * lerp(.80, 1.0, this.skill) * slow * (1 + rubber), e = goal - v; I.gas = clamp(e * .45 + .25); I.brake = e < -1.0 ? clamp((-e - .6) * .22) : 0; if (I.brake > .05) I.gas = 0; I.hand = false; I.nitro = c.nitro > .35 && e > 7 && Math.abs(this.st) < .3 && this.skill > .5;
    if (this.rev > 0) { this.rev -= dt; I.gas = 0; I.brake = 1; I.steer = -Math.sign(ang) * .8; } else if (c.speed < 1.2 && time > 3) { this.stuck += dt; if (this.stuck > 1.6) { this.stuck = 0; this.rev = 1.5; } } else this.stuck = 0;
  }
}
