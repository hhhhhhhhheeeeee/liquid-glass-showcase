import type { Controls } from '../vehicle/physics'; import { clamp } from './math';
export type Action = 'view' | 'reset' | 'hud' | 'replay' | 'pause' | 'garage' | 'events' | 'ok' | 'back' | 'up' | 'down' | 'left' | 'right';
const MAP: Record<string, Action> = { KeyV: 'view', KeyR: 'reset', KeyC: 'hud', KeyH: 'replay', Escape: 'pause', KeyG: 'garage', Tab: 'events', Enter: 'ok', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
/** Keyboard, gamepad and multi-touch folded into one set of analogue controls. */
export class Input {
  private k = new Set<string>(); readonly touch = { steer: 0, gas: false, brake: false, hand: false, nitro: false }; on: (a: Action) => void = () => { }; private steer = 0; private gas = 0; private brake = 0; private pad: boolean[] = []; device: 'key' | 'pad' | 'touch' = 'key'; sens = 1; lookBack = false; rumble = true;
  constructor() {
    addEventListener('keydown', e => { if ((e.target as HTMLElement)?.tagName === 'INPUT' && e.code !== 'Escape') return; const a = MAP[e.code]; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); this.device = 'key'; this.k.add(e.code); if (a && !e.repeat && !e.ctrlKey && !e.metaKey) this.on(a); }); addEventListener('keyup', e => this.k.delete(e.code)); addEventListener('blur', () => this.clear()); document.addEventListener('visibilitychange', () => document.hidden && this.clear());
  }
  clear() { this.k.clear(); Object.assign(this.touch, { steer: 0, gas: false, brake: false, hand: false, nitro: false }); }
  update(dt: number, o: Controls, speed: number) {
    const h = (...c: string[]) => c.some(x => this.k.has(x)), T = this.touch; let st = (h('KeyA', 'ArrowLeft') ? 1 : 0) - (h('KeyD', 'ArrowRight') ? 1 : 0), g = h('KeyW', 'ArrowUp') || T.gas ? 1 : 0, b = h('KeyS', 'ArrowDown') || T.brake ? 1 : 0, hand = h('Space') || T.hand, nit = h('ShiftLeft', 'ShiftRight') || T.nitro, ana = false; this.lookBack = h('KeyB');
    if (T.steer) { st = T.steer; ana = true; }
    const p = navigator.getGamepads?.().find(x => x && x.connected && x.mapping === 'standard') ?? null; if (p) { const dz = (v: number) => Math.abs(v) < .12 ? 0 : (v - Math.sign(v) * .12) / .88, ax = -dz(p.axes[0]), B = p.buttons; if (ax) { st = Math.sign(ax) * Math.pow(Math.abs(ax), 1.35); ana = true; this.device = 'pad'; } g = Math.max(g, B[7]?.value ?? 0); b = Math.max(b, B[6]?.value ?? 0); if (g + b > 0 && !h('KeyW', 'KeyS', 'ArrowUp', 'ArrowDown') && !T.gas && !T.brake) this.device = 'pad'; hand ||= !!B[0]?.pressed; nit ||= !!(B[2]?.pressed || B[5]?.pressed); this.lookBack ||= !!B[4]?.pressed; const A: [number, Action][] = [[3, 'view'], [9, 'pause'], [8, 'hud'], [1, 'back'], [0, 'ok'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right'], [11, 'reset']]; for (const [i, a] of A) { const d = !!B[i]?.pressed; if (d && !this.pad[i]) this.on(a); this.pad[i] = d; } }
    // keys ramp like a real wheel: quicker home than away, slower at speed
    if (ana) this.steer = st; else { const r = st === 0 ? 7.5 : (st * this.steer < 0 ? 9.5 : 4.6 - clamp(speed / 70) * 1.7) * this.sens; this.steer += clamp(st - this.steer, -r * dt, r * dt); } this.gas += clamp(g - this.gas, -9 * dt, 6 * dt); this.brake += clamp(b - this.brake, -10 * dt, 6 * dt); o.steer = this.steer; o.gas = this.gas; o.brake = this.brake; o.hand = hand; o.nitro = nit;
  }
  buzz(strong: number, weak: number, ms: number) { if (!this.rumble || this.device !== 'pad') return; const p = navigator.getGamepads?.().find(x => x?.connected) as any; p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(strong), weakMagnitude: clamp(weak) }).catch?.(() => { }); }
}
