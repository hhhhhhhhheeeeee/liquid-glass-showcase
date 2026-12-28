import type { CarSpec } from '../vehicle/carModel';
export const CARS: (CarSpec & { morph?: { FA: number; RA: number; roof: number; nose: number; tail: number } })[] = [
  { id: 'caracal', name: '山猫', tag: 'CARACAL', cls: '全能组', desc: '宽体四驱双门。重心低，入弯听话，出弯有劲，什么路面都能跑。', FA: 1.30, RA: -1.32, TF: .82, TR: .835, R: .345, mass: 1230, power: 1, grip: 1, drive: 1, drift: 1, top: 1, susp: 1, brake: 1, price: 0, seat: [.335, 1.0, -.2] },
  { id: 'bharal', name: '岩羊', tag: 'BHARAL', cls: '敏捷组', desc: '短轴距、轻车身、高座舱。发卡弯里转身最快，雪地与泥地是它的主场。', FA: 1.20, RA: -1.20, TF: .82, TR: .835, R: .345, mass: 1090, power: .90, grip: 1.05, drive: 1, drift: 1.25, top: .97, susp: 1.0, brake: 1.0, price: 9000, seat: [.335, 1.05, -.2], morph: { FA: 1.20, RA: -1.20, roof: 1.12, nose: -.02, tail: .10 } },
  { id: 'irbis', name: '雪豹', tag: 'IRBIS', cls: '极速组', desc: '拉长的车头里塞着更大的涡轮。直线上没有对手，弯前记得早点刹车。', FA: 1.42, RA: -1.36, TF: .82, TR: .835, R: .345, mass: 1290, power: 1.20, grip: .99, drive: 1, drift: .85, top: 1.08, susp: 1.08, brake: 1.12, price: 22000, seat: [.335, .97, -.2], morph: { FA: 1.42, RA: -1.36, roof: .94, nose: .06, tail: -.03 } }];
export type Mode = 'free' | 'rally' | 'race' | 'time' | 'drift' | 'check' | 'speed' | 'weather';
export interface Event { id: string; name: string; mode: Mode; desc: string; from: number; to: number; weather: string; goal: [number, number, number]; reward: number; need: number; rivals?: number; ghost?: boolean }
const Z = [20, 940, 1840, 2128, 2936, 4178, 4608, 5625];
export const EVENTS: Event[] = [
  { id: 'rally', name: '山脊拉力赛', mode: 'rally', desc: '从晨雾森林一路跑到高山雪境，穿过全部 21 道赛门。', from: Z[0], to: Z[7], weather: 'dynamic', goal: [215, 185, 165], reward: 1500, need: 0, ghost: true },
  { id: 'dawn', name: '晨雾冲刺', mode: 'time', desc: '森林到山谷的短程计时。雾里看不见弯心，得靠路边的栅栏。', from: Z[0], to: 1826, weather: 'mist', goal: [68, 60, 54], reward: 700, need: 0, ghost: true },
  { id: 'duel', name: '金谷对决', mode: 'race', desc: '五名对手，同场发车，率先冲过钢桥。', from: 860, to: 2540, weather: 'sunset', goal: [3, 2, 1], reward: 1100, need: 1, rivals: 5 },
  { id: 'slide', name: '盘山漂移', mode: 'drift', desc: '在柏油盘山路上攒漂移分，连击不断倍率越高。', from: 2960, to: 4170, weather: 'clear', goal: [2500, 6000, 11000], reward: 1000, need: 2 },
  { id: 'trap', name: '山谷极速', mode: 'speed', desc: '用一脚地板油和一瓶氮气，在测速线前跑出最高车速。', from: 940, to: 1826, weather: 'sunset', goal: [205, 225, 240], reward: 800, need: 3 },
  { id: 'gates', name: '赛门争分', mode: 'check', desc: '时间一直在倒数，每过一道赛门补一点。撑到终点。', from: Z[0], to: 4016, weather: 'dynamic', goal: [1, 8, 18], reward: 1200, need: 4 },
  { id: 'storm', name: '暴雨山林', mode: 'weather', desc: '能见度骤降，路面全是水膜。慢进，稳出。', from: 2100, to: 4170, weather: 'storm', goal: [92, 80, 71], reward: 1300, need: 6, ghost: true },
  { id: 'white', name: '白色回响', mode: 'weather', desc: '出隧道就是风雪。抓地只剩七成，提前反打方向。', from: 4240, to: Z[7], weather: 'snow', goal: [66, 57, 50], reward: 1300, need: 8, ghost: true },
  { id: 'king', name: '山脊之王', mode: 'race', desc: '全程六车混战。最强的对手，最长的路。', from: Z[0], to: Z[7], weather: 'dynamic', goal: [3, 2, 1], reward: 3000, need: 12, rivals: 5 },
  { id: 'night', name: '雨夜降至', mode: 'rally', desc: '全程大雨，21 道赛门，一条命开到底。', from: Z[0], to: Z[7], weather: 'rain', goal: [230, 200, 178], reward: 2200, need: 15, ghost: true }];
export const FREE: Event = { id: 'free', name: '自由驾驶', mode: 'free', desc: '不计时，不排名，只管开。', from: 20, to: 5760, weather: 'dynamic', goal: [0, 0, 0], reward: 0, need: 0 };
export const UPG = [{ k: 'engine', name: '发动机', d: '扭矩与极速', base: 700 }, { k: 'tyre', name: '轮胎', d: '各路面抓地', base: 600 }, { k: 'susp', name: '悬挂', d: '车身控制与落地', base: 500 }, { k: 'brake', name: '制动', d: '减速与入弯', base: 450 }, { k: 'nitro', name: '氮气', d: '续航时间', base: 650 }] as const;
export const ACH = [{ id: 'first', name: '第一段路', d: '完成任意一场赛事' }, { id: 'clean', name: '一尘不染', d: '零碰撞完成山脊拉力赛' }, { id: 'v200', name: '破风', d: '车速超过 200 km/h' }, { id: 'v250', name: '音障边缘', d: '车速超过 250 km/h' }, { id: 'combo', name: '停不下来', d: '漂移倍率达到 ×5' }, { id: 'long', name: '长弯诗人', d: '单次漂移超过 3000 分' }, { id: 'air', name: '离地一刻', d: '腾空超过 0.8 秒' }, { id: 'win', name: '领奖台', d: '赢下一场 AI 竞速' }, { id: 'ghost', name: '超越昨天', d: '击败自己的幽灵车' }, { id: 'three', name: '三颗星', d: '任意赛事拿满三星' }, { id: 'all', name: '山脊之名', d: '累计获得 24 颗星' }, { id: 'garage', name: '改装学徒', d: '安装任意一项升级' }];
export const RIVALS = [{ n: '北野', p: 1, st: 1, num: '08' }, { n: '莫兰', p: 2, st: 2, num: '41' }, { n: '阿岚', p: 5, st: 0, num: '66' }, { n: '塞纳特', p: 6, st: 1, num: '15' }, { n: '洛桑', p: 7, st: 2, num: '93' }];
export const fmt = (t: number) => { if (!isFinite(t)) return '--:--.---'; const m = Math.floor(t / 60), s = t - m * 60; return `${String(m).padStart(2, '0')}:${s.toFixed(3).padStart(6, '0')}`; };
/** higher is better for these modes */
export const HIGH: Record<string, boolean> = { drift: true, speed: true, check: true };
export const starsOf = (e: Event, v: number) => e.mode === 'free' ? 0 : HIGH[e.mode] ? e.goal.filter(g => v >= g).length : e.goal.filter(g => v <= g).length;
export const goalText = (e: Event, i: number) => e.mode === 'race' ? `第 ${e.goal[i]} 名` : e.mode === 'drift' ? `${e.goal[i].toLocaleString()} 分` : e.mode === 'speed' ? `${e.goal[i]} km/h` : e.mode === 'check' ? (i ? `剩余 ${e.goal[i]} 秒` : '跑完全程') : fmt(e.goal[i]).slice(0, 5);
export const valText = (e: Event, v: number) => e.mode === 'race' ? `第 ${v} 名` : e.mode === 'drift' ? `${Math.round(v).toLocaleString()} 分` : e.mode === 'speed' ? `${v.toFixed(0)} km/h` : e.mode === 'check' ? `剩余 ${v.toFixed(1)} 秒` : fmt(v);
