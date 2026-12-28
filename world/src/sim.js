// ============================ 模拟引擎 ============================
// 领土不是按省翻面，而是 6144x3053 的格子：每格记录 [实际控制者, 法理拥有者]，战线逐格推进。
const GW = 6144, GH = 3053, NC = GW * GH, BS = 16, BW = GW / BS, BH = Math.ceil(GH / BS), NS = 24, NW = GW / NS;
const W = {n: 0, tags: [''], idx: {}, R: [], nbr: [], pid: null};     // 静态地理
let G = null;                                                          // 当前对局
const TERR = ['平原', '丘陵', '山地', '丛林', '荒漠', '寒带', '都市'], TDEF = [1, 1.3, 1.85, 1.45, 1.1, 1.25, 1.35];
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, rnd = Math.random, pick = a => a[rnd() * a.length | 0];
const MODS = {atk: '进攻', def: '防御', org: '组织度', spd: '推进速度', ind: '工业产出', prod: '军工产出', rec: '兵源', res: '科研速度', build: '建造速度', airp: '空军战力', navp: '海军战力', pol: '政治点获取'};
const mil = d => 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * d * Math.PI / 180)), MTOP = mil(84), YS = GW / (2 * Math.PI);
const lonX = lo => (lo + 180) / 360 * GW, latY = la => (MTOP - mil(la)) * YS;
const rowCos = new Float32Array(GH); for (let y = 0; y < GH; y++) rowCos[y] = Math.cos(2.5 * (Math.atan(Math.exp(.8 * (MTOP - (y + .5) / YS))) - Math.PI / 4));
const KM = y => 6.52 * Math.max(.18, rowCos[clamp(y | 0, 0, GH - 1)]);   // 每格公里数
const wx = x => x < 0 ? x + GW : x >= GW ? x - GW : x, dxw = d => d > GW / 2 ? d - GW : d < -GW / 2 ? d + GW : d;

let inF, front, fN = 0, land;     // 战线格集合
const dirty = new Uint8Array(Math.ceil(GW / 64) * Math.ceil(GH / 64)); const DW = Math.ceil(GW / 64); let anyDirty = true, allDirty = true;
const nz = new Float32Array(65536); for (let i = 0; i < 65536; i++) nz[i] = rnd();
function lobes(x, y) { // 低频噪声：让战线自然长出突出部
  const f = (s, o) => { const u = x / s, v = y / s, a = u | 0, b = v | 0, p = u - a, q = v - b, h = (i, j) => nz[((i * 73 + j * 179 + o) & 65535)]; return (h(a, b) * (1 - p) + h(a + 1, b) * p) * (1 - q) + (h(a, b + 1) * (1 - p) + h(a + 1, b + 1) * p) * q; };
  return f(9, 0) * .55 + f(23, 999) * .45;
}

function initWorld(map, pid) {
  W.map = map; W.pid = pid; W.tags = ['', ...map.tags, 'SIB']; W.tags.forEach((t, i) => W.idx[t] = i);
  W.n = map.P.length; const n = W.n + 1; W.R = [null];
  { const has = new Uint8Array(n); for (let i = 0; i < NC; i++) has[pid[i]] = 1; map.P.forEach((p, k) => { if (!has[k + 1]) { const x = lonX(p[1]) | 0, y = latY(p[2]) | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i * j === 0) pid[clamp(y + j, 0, GH - 1) * GW + wx(x + i)] = k + 1; } }); } // 袖珍国也要有自己的格子
  const bb = new Int32Array(n * 4); for (let r = 0; r < n; r++) { bb[r * 4] = GW; bb[r * 4 + 1] = GH; }
  const cnt = new Uint32Array(n);
  for (let y = 0, i = 0; y < GH; y++) for (let x = 0; x < GW; x++, i++) { const r = pid[i]; if (r) { cnt[r]++; const o = r * 4; if (x < bb[o]) bb[o] = x; if (x > bb[o + 2]) bb[o + 2] = x; if (y < bb[o + 1]) bb[o + 1] = y; if (y > bb[o + 3]) bb[o + 3] = y; } }
  map.P.forEach((p, k) => {
    const r = k + 1; let cx = Math.round(lonX(p[4])), cy = Math.round(latY(p[5])), best = -1;
    for (let d = 0; d < 60 && best < 0; d++) for (let y = -d; y <= d && best < 0; y++) for (let x = -d; x <= d; x += (Math.abs(y) === d ? 1 : 2 * d || 1)) { const X = wx(cx + x), Y = cy + y; if (Y >= 0 && Y < GH && pid[Y * GW + X] === r) { best = Y * GW + X; break; } }
    if (best < 0) best = clamp(cy, 0, GH - 1) * GW + wx(cx);
    W.R.push({id: r, name: p[0], city: p[3] || p[0], lon: p[1], lat: p[2], ax: lonX(p[1]), ay: latY(p[2]), cell: best, x: best % GW + .5, y: (best / GW | 0) + .5, terr: p[6], coast: p[7], w: p[8], km2: p[9], e: {18: [p[10], p[11], p[12]], 39: [p[13], p[14], p[15]], 25: [p[16], p[17], p[18]]}, a0: p[19], cap: p[20], bb: [bb[r * 4], bb[r * 4 + 1], bb[r * 4 + 2], bb[r * 4 + 3]], cells: cnt[r]});
  });
  W.nbr = Array.from({length: n}, () => []);
  const link = (a, s) => { for (let i = 0; i < a.length; i += 2) { const p = a[i], q = a[i + 1], P = W.R[p], Q = W.R[q], d = Math.hypot(dxw(P.x - Q.x), P.y - Q.y) * KM((P.y + Q.y) / 2) * (s ? 1.6 : 1); W.nbr[p].push([q, d, s]); W.nbr[q].push([p, d, s]); } };
  link(map.adj, 0); link(map.st, 1);
  // 陆块编号
  W.isl = new Int32Array(n); let k = 0; for (let r = 1; r < n; r++) if (!W.isl[r]) { k++; const st = [r]; W.isl[r] = k; while (st.length) for (const [q] of W.nbr[st.pop()]) if (!W.isl[q]) { W.isl[q] = k; st.push(q); } }
  // 海块（粗粒度海上寻路）
  W.sea = new Uint8Array(BW * BH); for (let b = 0; b < BW * BH; b++) { const x0 = b % BW * BS, y0 = (b / BW | 0) * BS; let c = 0, m = 0; for (let y = y0; y < y0 + BS && y < GH; y += 3) for (let x = x0; x < x0 + BS; x += 3) { m++; if (!pid[y * GW + x]) c++; } W.sea[b] = c > m * .28 ? 1 : 0; }
  inF = new Uint8Array(NC); front = new Int32Array(1 << 16); land = pid;
}
const T = t => W.idx[t], tag = i => W.tags[i], C = i => G.C[i];
const isWar = (a, b) => G.war[a << 8 | b] === 1, ally = (a, b) => G.fr[a << 8 | b] === 1, pass = (a, b) => G.fr[a << 8 | b] > 0;
const enemies = t => { const r = []; for (let i = 1; i < W.tags.length; i++) if (G.war[t << 8 | i]) r.push(i); return r; };
const major = c => c.nciv + c.nmil >= 26;

// ---------------------------- 开局 ----------------------------
function newGame(era, playerTag, opt) {
  const E = ERAS[era], nT = W.tags.length, n = W.n + 1;
  G = {era, day: 0, t0: Date.UTC(E.start[0], E.start[1] - 1, E.start[2]), me: 0, opt: Object.assign({hist: 1, chaos: 1}, opt), cells: new Uint8Array(NC * 2), war: new Uint8Array(65536), fr: new Uint8Array(65536), C: [null], A: [], aid: 1, fac: {}, civ: new Uint8Array(n), mil: new Uint8Array(n), fort: new Uint8Array(n), dev: new Float32Array(n), core: Array.from({length: n}, () => []), rOwn: new Uint8Array(n), rCtl: new Uint8Array(n), fired: {}, log: [], scan: true, stats: []};
  const rows = {}; E.table.trim().split('\n').forEach(l => { const f = l.split('|'); rows[f[0]] = f; });
  for (let i = 1; i < nT; i++) {
    const t = tag(i), f = rows[t], h = (i * 137.5) % 360, num = k => +(f && f[k]) || 0, s = SHORT[t], sh = (s && (s[era] || (typeof s === 'string' && s))) || NAMES[t] || (f && f[1]) || t;
    G.C.push({i, t, name: f ? f[1] : sh, short: sh, col: f ? f[2] : hslHex(h, 34 + i * 7 % 22, 52 + i * 11 % 16), ideo: f ? f[3] : era === 25 ? 'D' : 'N', lead: f ? f[4] : '国务委员会', inf0: num(7), mob0: num(8), arm0: num(9), air: num(10), nav: num(11), civ0: f ? num(5) : -1, mil0: f ? num(6) : -1, fac: (f && f[12]) || '', ov: f && f[13] ? T(f[13]) : 0, capName: E.cap[t] || (f && f[14]) || '', cap: 0, pp: 60, st: 62, ws: 40, $: 300, eq: 300, mp: 20, nuk: 0, m: {}, tech: {}, rs: {}, law: {rec: 1, eco: 1, occ: 1}, done: {}, foc: null, q: [], b: [], guar: [], nap: {}, rel: {}, lost: 0, kills: 0, ai: true, click: 0, dead: true, dv: 0, pw: 0, nciv: 0, nmil: 0, vp: 0, vpl: 0, reg: 0, flags: {}});
  }
  // 归属
  for (let r = 1; r < n; r++) { const R = W.R[r], e = R.e[era]; G.rOwn[r] = e[0] + 1; G.rCtl[r] = e[1] + 1; G.core[r] = [e[2] + 1]; if (e[0] !== e[2] && e[0] === e[1] && !G.C[e[0] + 1].ov && NAMES[R.a0] === G.C[e[0] + 1].short) G.core[r].push(e[0] + 1); C(G.rOwn[r]).dead = false; C(G.rCtl[r]).dead = false; }
  const cl = G.cells, pid = W.pid; for (let i = 0; i < NC; i++) { const r = pid[i]; if (r) { cl[2 * i] = G.rCtl[r]; cl[2 * i + 1] = G.rOwn[r]; } }
  // 首都、工业
  const reg = G.C.map(() => []); for (let r = 1; r < n; r++) reg[G.rOwn[r]].push(r);
  for (const c of G.C) { if (!c || c.dead) continue; const L = reg[c.i], w = r => W.R[r].w * (G.core[r].includes(c.i) ? 1 : c.civ0 < 0 ? 1 : .22) * (G.rCtl[r] === c.i ? 1 : .5);
    c.cap = L.find(r => W.R[r].name === c.capName || W.R[r].city === c.capName) || L.find(r => W.R[r].cap && W.R[r].a0 === c.t) || L.slice().sort((a, b) => W.R[b].w - W.R[a].w)[0] || 0;
    const S = L.reduce((s, r) => s + w(r), 0); if (c.civ0 < 0) { c.civ0 = Math.round(S * E.ind * .55); c.mil0 = Math.round(S * E.ind * .16); c.inf0 = clamp(Math.round(S * .0035), 1, 14); }
    for (const [k, A] of [['civ0', G.civ], ['mil0', G.mil]]) { let left = c[k]; const o = L.map(r => [r, w(r) / S * c[k]]); for (const p of o) { const q = Math.floor(p[1]); A[p[0]] += q; left -= q; p[1] -= q; } o.sort((a, b) => b[1] - a[1]); for (let i = 0; i < left; i++) A[o[i % o.length][0]]++; }
    if (c.cap) G.fort[c.cap] = 1; }
  for (const f of E.factions) G.fac[f[0]] = {name: f[0], lead: T(f[1])};
  for (const c of G.C) if (c && c.fac && !G.fac[c.fac]) c.fac = '';
  for (const c of G.C) if (c && !c.dead && c.ov) { const o = C(c.ov); c.fac = o.fac; }
  // 起始科技
  const base = {18: 1, 39: 1, 25: 1}[era]; for (const c of G.C) if (c) for (const k of TECH) c.tech[k[0]] = c.civ0 > 30 ? base + (k[0] === 'sec' || k[0] === 'nuk' ? -1 : 0) : 0;
  const nk = era === 25 ? {USA: 60, RUS: 60, CHN: 35, FRA: 18, GBR: 14, IND: 10, PAK: 10, ISR: 6, PRK: 3} : {}; for (const t in nk) { C(T(t)).nuk = nk[t]; C(T(t)).tech.nuk = 5; }
  if (era === 39) { for (const r of W.R) if (r && G.rOwn[r.id] === T('FRA') && W.nbr[r.id].some(q => G.rOwn[q[0]] === T('DEU'))) G.fort[r.id] = 4; for (const r of W.R) if (r && G.rOwn[r.id] === T('FIN') && W.nbr[r.id].some(q => G.rOwn[q[0]] === T('RUS'))) G.fort[r.id] = 3; T('GBR') && C(T('GBR')).guar.push(T('POL')); C(T('FRA')).guar.push(T('POL')); C(T('DEU')).nap[T('RUS')] = 640; C(T('RUS')).nap[T('DEU')] = 640; }
  if (era === 18) for (const c of [C(T('DEU')), C(T('FRA')), C(T('GBR'))]) { for (const r of W.R) if (r && G.rCtl[r.id] === c.i && W.nbr[r.id].some(q => G.rCtl[q[0]] !== c.i && [T('DEU'), T('FRA')].includes(G.rCtl[q[0]]))) G.fort[r.id] = 3; }
  if (era === 25) for (const r of W.R) if (r && (r.a0 === 'UKR') && W.nbr[r.id].some(q => G.rCtl[q[0]] !== G.rCtl[r.id])) G.fort[r.id] = 3;
  const bias = {25: {UKR: {ws: 88, def: 55, eq: 1800, mp: 60}, RUS: {ws: 58, eq: 900}, ISR: {ws: 75, eq: 900}, TWN: {ws: 70, def: 25}}, 39: {CHN: {ws: 85, def: 12, eq: 500}, FIN: {ws: 90, def: 30, eq: 500}, GBR: {ws: 70}, DEU: {atk: 12, spd: 15, eq: 900}, FRA: {ws: 32}}, 18: {FRA: {ws: 62, def: 8}, DEU: {atk: 8}, TUR: {def: 12, eq: 500}}}[era]; for (const t in bias) { const c = C(T(t)), b = bias[t]; for (const k in b) if (k in MODS) c.m[k] = b[k]; else c[k] = b[k]; }
  G.booting = true; relink();
  for (const w of E.wars) { const a = T(w[0]), b = T(w[1]); if (C(a).dead || C(b).dead) continue; if (w[2]) { const A = side(a), B = side(b); for (const x of A) for (const y of B) if (x !== y && !ally(x, y)) setWar(x, y, 1); } else for (const x of [a, ...puppets(a)]) for (const y of [b, ...puppets(b)]) setWar(x, y, 1); }
  relink(); tally();
  for (const c of G.C) if (c && !c.dead) deploy(c);
  for (const c of G.C) if (c && !c.dead) econ(c);
  G.booting = false; rescan(); countCells(); for (const c of G.C) if (c && !c.dead && !c.cells) c.dead = true; supply(); allDirty = anyDirty = true; if (playerTag) setPlayer(T(playerTag)); return G;
}
function hslHex(h, s, l) { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
const side = a => { const s = new Set([a]); const f = C(a).fac; for (const c of G.C) if (c && !c.dead && ((f && c.fac === f) || c.ov === a)) s.add(c.i); return [...s]; };
const puppets = a => G.C.filter(c => c && !c.dead && c.ov === a).map(c => c.i);
function setPlayer(i) { if (G.me) C(G.me).ai = true; G.me = i; C(i).ai = false; for (const a of G.A) if (a.o === i) a.auto = enemies(i).length ? 2 : 0; }
function setWar(a, b, on) { if (a === b) return; G.war[a << 8 | b] = G.war[b << 8 | a] = on ? 1 : 0; G.scan = true; if (on) { delete C(a).nap[b]; delete C(b).nap[a]; } }
function relink() { // 盟友/通行矩阵
  const n = W.tags.length, f = G.fr; f.fill(0);
  for (let a = 1; a < n; a++) { const A = C(a); if (A.dead) continue; for (let b = 1; b < n; b++) { const B = C(b); if (B.dead) continue; if (a === b) f[a << 8 | b] = 1; else if (G.war[a << 8 | b]) continue; else if ((A.fac && A.fac === B.fac) || A.ov === b || B.ov === a) f[a << 8 | b] = 1; } }
  const act = []; for (let a = 1; a < n; a++) if (!C(a).dead && enemies(a).length) act.push([a, enemies(a)]);
  for (const [a, ea] of act) for (const [b, eb] of act) if (a !== b && !f[a << 8 | b] && !G.war[a << 8 | b] && ea.some(x => eb.includes(x))) f[a << 8 | b] = 2;
  G.act = act.map(x => x[0]);
}
function countCells() { for (const c of G.C) if (c) c.cells = 0; const cl = G.cells; for (let i = 0; i < NC; i++) { const c = cl[2 * i]; if (c) G.C[c].cells++; } }
function tally() { // 逐省汇总国力
  for (const c of G.C) if (c) { c.nciv = c.nmil = c.reg = c.vp = c.vpl = c.pop = 0; }
  for (let r = 1; r <= W.n; r++) { const R = W.R[r], c = C(G.rCtl[r]), o = C(G.rOwn[r]); if (!c || !o) continue; const v = R.vp || (R.vp = 1 + Math.sqrt(R.w) * .35); const e = (G.core[r].includes(c.i) ? 1 : LAWS.occ[1][c.law.occ][1] + (c.i === o.i ? .25 : 0)) * (1 - G.dev[r]); c.nciv += G.civ[r] * e; c.nmil += G.mil[r] * e; c.pop += R.w * e * 1.6; c.reg++; const k = G.core[r].includes(o.i) ? 1 : .25; o.vp += v * k; if (c.i !== o.i && isWar(c.i, o.i)) o.vpl += v * k; }
  for (const c of G.C) if (c) { c.pop *= {18: .27, 39: .36, 25: .56}[G.era]; if (c.cap && C(c.i) && G.rOwn[c.cap] === c.i) { c.vp += 8; if (isWar(c.i, G.rCtl[c.cap])) c.vpl += 8; } }
}
function deploy(c) { // 初始部署
  const L = []; for (let r = 1; r <= W.n; r++) if (G.rCtl[r] === c.i) L.push(r); if (!L.length) return;
  const wt = L.map(r => { let s = r === c.cap ? 1.2 : 0; for (const [q] of W.nbr[r]) { const o = G.rCtl[q]; if (o === c.i) continue; const O = C(o); s += isWar(c.i, o) ? 7 : pass(c.i, o) ? 0 : (.25 + Math.min(2, (O.inf0 + 3 * O.arm0) / 30)); } if (!G.core[r].includes(c.i)) s *= isEnemyNear(c.i, r) ? 1 : .35; return s; });
  const mk = (k, cnt, sz) => { while (cnt > 0) { const d = {inf: 0, mob: 0, arm: 0}; const m = Math.min(cnt, sz); d[k] = m; cnt -= m; let s = wt.reduce((a, b) => a + b, 0) * rnd(), i = 0; if (s > 0) while ((s -= wt[i]) > 0) i++; else i = L.indexOf(c.cap); if (i < 0) i = 0; wt[i] *= .72; addArmy(c.i, L[i], d); } };
  mk('arm', c.arm0, 2); mk('mob', c.mob0, 2); mk('inf', c.inf0, c.inf0 > 60 ? 4 : 3);
}
const isEnemyNear = (t, r) => W.nbr[r].some(q => isWar(t, G.rCtl[q[0]]));
const ORD = ['第一', '第二', '第三', '第四', '第五', '第六', '第七', '第八', '第九', '第十'];
const num2 = n => n <= 10 ? ORD[n - 1] : '第' + n;
function addArmy(t, r, d) {
  const c = C(t), R = W.R[r]; c.an = (c.an || 0) + 1; const kind = d.arm ? (G.era === 18 ? '突击集群' : '装甲军') : d.mob ? (G.era === 18 ? '骑兵军' : '机动军') : '军';
  const a = {id: G.aid++, o: t, x: R.x + rnd() * 4 - 2, y: R.y + rnd() * 4 - 2, inf: d.inf || 0, mob: d.mob || 0, arm: d.arm || 0, str: 1, org: 1, path: [], att: 0, dx: 0, dy: 0, auto: 0, name: num2(c.an) + kind, dug: 0, sup: 1, eng: 0};
  if (cellAt(a.x, a.y) !== t) { a.x = R.x; a.y = R.y; } G.A.push(a); return a;
}
const cellAt = (x, y) => { const X = wx(x | 0), Y = clamp(y | 0, 0, GH - 1); return G.cells[(Y * GW + X) * 2]; };
const regAt = (x, y) => W.pid[clamp(y | 0, 0, GH - 1) * GW + wx(x | 0)];

// ---------------------------- 战线 ----------------------------
function mark(i) { const x = i % GW, y = i / GW | 0; dirty[(y >> 6) * DW + (x >> 6)] = 1; anyDirty = true; }
function addF(i) { if (!inF[i]) { if (fN >= front.length) { const f = new Int32Array(front.length * 2); f.set(front); front = f; } inF[i] = 1; front[fN++] = i; } }
function rescan() { for (let k = 0; k < fN; k++) inF[front[k]] = 0; fN = 0; G.scan = false; if (!G.act.length) return; const cl = G.cells, w = G.war;
  for (let y = 1, i = GW; y < GH - 1; y++) for (let x = 0; x < GW; x++, i++) { const a = cl[2 * i]; if (!a) continue; const j = x + 1 < GW ? i + 1 : i + 1 - GW, b = cl[2 * j], c = cl[2 * (i + GW)]; if (b && b !== a && w[a << 8 | b]) { addF(i); addF(j); } if (c && c !== a && w[a << 8 | c]) { addF(i); addF(i + GW); } } }
function flip(i, to) {
  const cl = G.cells, from = cl[2 * i]; if (from === to) return; cl[2 * i] = to; mark(i); C(from).cells--; C(to).cells++;
  const x = i % GW, nb = [x ? i - 1 : i + GW - 1, x < GW - 1 ? i + 1 : i - GW + 1, i - GW, i + GW];
  addF(i); for (const j of nb) { const o = cl[2 * j]; if (o && o !== to && G.war[to << 8 | o]) addF(j); }
  const r = W.pid[i]; if (W.R[r].cell === i) cityTaken(r, to, from);
}
function cityTaken(r, to, from) {
  G.rCtl[r] = to; const R = W.R[r]; G.civ[r] = Math.max(0, G.civ[r] - (rnd() < .3 ? 1 : 0)); G.fort[r] = Math.max(0, G.fort[r] - 1);
  if (r === C(from).cap) { C(from).ws -= 6; C(from).st -= 5; news(`${C(to).short}军攻入${C(from).short}首都${cname(r)}`, r, 2, [to, from]); }
  else if (R.vp > 14 || to === G.me || from === G.me) news(`${C(to).short}占领${cname(r)}`, r, R.vp > 14 ? 1 : 0, [to, from]);
}
const cname = r => ERAS[G.era].city[W.R[r].city] || ERAS[G.era].city[W.R[r].name] || W.R[r].city || W.R[r].name;
const rname = r => ERAS[G.era].city[W.R[r].name] || W.R[r].name;

// 兵力压力场：每个参战国一层粗网格，军团把战力泼到周围
const slots = {def: [], atk: [], of: new Int16Array(256)}; let nSl = 0, touched = [];
function fields() {
  for (const [f, b] of touched) f[b] = 0; touched.length = 0; slots.of.fill(-1); nSl = 0; slots.t = [];
  const air = {}; for (const t of G.act) { const c = C(t); let e = 0, m = c.air * (1 + (c.m.airp || 0) / 100 + .15 * c.tech.air); for (const x of enemies(t)) e += C(x).air * (1 + (C(x).m.airp || 0) / 100 + .15 * C(x).tech.air) / Math.max(1, enemies(x).length * .6); for (const x of G.act) if (x !== t && ally(t, x)) m += C(x).air * .35; air[t] = 1 + .28 * (m - e) / (m + e + 1); }
  for (const a of G.A) {
    const t = a.o; if (!G.war.subarray(t << 8, (t << 8) + 256).includes(1) || a.sea) continue;
    let s = slots.of[t]; if (s < 0) { s = slots.of[t] = nSl++; slots.t[s] = t; if (!slots.def[s]) { slots.def[s] = new Float32Array(BW * BH); slots.atk[s] = new Float32Array(BW * BH); } }
    const c = C(t), k = (.2 + .8 * a.org) * a.str * air[t] * (a.sup > 0 ? 1 : .45) * (1 + .04 * c.tech.sec), tv = 1 + .12 * c.tech.arm, ti = 1 + .08 * c.tech.inf, E18 = G.era === 18;
    const pd = (a.inf * 1.05 * ti + a.mob * 1.05 * ti + a.arm * 1.7 * tv) * k * (1 + (c.m.def || 0) / 100) * (1 + a.dug * .25) * (c.ov || c.ws > 15 ? 1 : .85); splat(slots.def[s], a.x, a.y, pd, 1.5);
    a.pd = pd; a.pa = (a.inf * .95 * ti + a.mob * 1.5 * ti + a.arm * (E18 ? 2.6 : 3.5) * tv) * k * (1 + (c.m.atk || 0) / 100) * (1 + .05 * c.tech.art);
    if (a.att) splat(slots.atk[s], a.x + a.dx * 7, a.y + a.dy * 7, a.pa, 1.25);
  }
}
function splat(f, x, y, p, rad) {
  const bx = x / BS - .5, by = y / BS - .5, x0 = Math.floor(bx - rad), x1 = Math.ceil(bx + rad), y0 = Math.max(0, Math.floor(by - rad)), y1 = Math.min(BH - 1, Math.ceil(by + rad));
  for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = ((i - bx) ** 2 + (j - by) ** 2) / (rad * rad); if (d >= 1) continue; const b = j * BW + ((i % BW) + BW) % BW; if (!f[b]) touched.push([f, b]); f[b] += p * (1 - d) * (1 - d); }
}
function samp(f, x, y) { const bx = x / BS - .5, by = y / BS - .5, i = Math.floor(bx), j = Math.floor(by), p = bx - i, q = by - j, j0 = clamp(j, 0, BH - 1) * BW, j1 = clamp(j + 1, 0, BH - 1) * BW, i0 = (i + BW) % BW, i1 = (i + 1) % BW; return (f[j0 + i0] * (1 - p) + f[j0 + i1] * p) * (1 - q) + (f[j1 + i0] * (1 - p) + f[j1 + i1] * p) * q; }
let foeS = [], friS = [];
const FC = []; let FCn = 0; // 缓存层 [类别<<8|国家]：0=敌方防御 1=己方进攻 2=己方防御
function fb(c, b, list, F) { if (c.s[b] === FCn) return c.v[b]; c.s[b] = FCn; let v = 0; for (let k = 0; k < list.length; k++) v += F[list[k]][b]; return c.v[b] = v; }
function fld(kind, t, x, y) {
  const list = kind ? friS[t] : foeS[t]; if (!list || !list.length) return 0; const F = kind === 1 ? slots.atk : slots.def, c = FC[kind << 8 | t] || (FC[kind << 8 | t] = {v: new Float32Array(BW * BH), s: new Int32Array(BW * BH)});
  const bx = x / BS - .5, by = y / BS - .5, i = Math.floor(bx), j = Math.floor(by), p = bx - i, q = by - j, j0 = (j < 0 ? 0 : j) * BW, j1 = (j + 1 > BH - 1 ? BH - 1 : j + 1) * BW, i0 = (i + BW) % BW, i1 = (i + 1) % BW;
  return (fb(c, j0 + i0, list, F) * (1 - p) + fb(c, j0 + i1, list, F) * p) * (1 - q) + (fb(c, j1 + i0, list, F) * (1 - p) + fb(c, j1 + i1, list, F) * p) * q;
}
function sides() { FCn++; foeS = []; friS = []; for (const t of G.act) { foeS[t] = []; friS[t] = []; for (let s = 0; s < nSl; s++) { const o = slots.t[s]; if (isWar(t, o)) foeS[t].push(s); else if (pass(t, o)) friS[t].push(s); } } }
function powAt(list, F, x, y) { let v = 0; for (let k = 0; k < list.length; k++) v += samp(F[list[k]], x, y); return v; }
const PACE = {18: {sp: .62, td: 1.25, ls: 1}, 39: {sp: 1, td: 1, ls: 1}, 25: {sp: .11, td: 2.2, ls: .45}}; // 各时代攻守节奏：堑壕、闪电战、无人机消耗战
function stepFront() {
  const cl = G.cells, w = G.war, pid = W.pid, K = PACE[G.era]; let k = 0; const flips = [];
  while (k < fN) {
    const i = front[k], b = cl[2 * i], x = i % GW, y = i / GW | 0, L = x ? i - 1 : i + GW - 1, Rr = x < GW - 1 ? i + 1 : i - GW + 1; let a = 0;
    if (b && y > 0 && y < GH - 1) { const o = rnd() * 4 | 0; for (let q = 0; q < 4; q++) { const j = [L, Rr, i - GW, i + GW][(q + o) & 3], t = cl[2 * j]; if (t && w[b << 8 | t]) { a = t; break; } } }
    if (!a) { inF[i] = 0; front[k] = front[--fN]; continue; }
    k++;
    const A = fld(1, a, x, y), pres = A > .05 ? 0 : fld(2, a, x, y); if (A < .05 && pres < .12) continue;
    let nb = 0; const up = i - GW, dn = i + GW; for (const j of [L, Rr, up, dn, x ? up - 1 : up, x < GW - 1 ? up + 1 : up, x ? dn - 1 : dn, x < GW - 1 ? dn + 1 : dn]) { const t = cl[2 * j]; if (t && w[b << 8 | t]) nb++; }
    const D = fld(0, a, x, y), r = pid[i], R = W.R[r]; let td = TDEF[R.terr] * (1 + G.fort[r] * .16) * K.td;
    const cd = Math.abs(dxw(x - R.x)) + Math.abs(y - R.y); if (cd < 5) td *= 1.25 + Math.min(1.1, R.w / 900) + G.fort[r] * .15;
    const base = .16 + (cd < 5 ? .5 : 0); let p;
    if (A >= .05) { const q = A / ((D + base) * td); p = clamp((q - .8) * .5, 0, .95) * (.32 + .15 * nb) * (.45 + 1.1 * lobes(x, y)) * (1 + (C(a).m.spd || 0) / 130) * K.sp; }
    else p = D < .08 ? .14 * (.3 + .12 * nb) * K.sp : 0;
    if (nb >= 7) p = Math.max(p, D < 1 ? .8 : .25);
    if (rnd() < p) { const o = cl[2 * i + 1]; flips.push(i, o !== a && o !== b && !C(o).dead && w[o << 8 | b] && pass(a, o) ? o : a); }
  }
  for (let q = 0; q < flips.length; q += 2) flip(flips[q], flips[q + 1]);
  return flips.length / 2;
}

// ---------------------------- 军团 ----------------------------
function passable(t, r) { const c = G.rCtl[r]; return pass(t, c) || isWar(t, c); }
const heap = () => { const K = [], V = []; return {push(k, v) { let i = K.length; K.push(k); V.push(v); while (i) { const p = i - 1 >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }, pop() { const r = [K[0], V[0]], k = K.pop(), v = V.pop(), n = K.length; if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (k <= K[c]) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; } return r; }, get n() { return K.length; }}; };
function landPath(t, r1, r2) { if (W.isl[r1] !== W.isl[r2]) return null; const D = new Map([[r1, 0]]), P = new Map(), H = heap(); H.push(0, r1); const B = W.R[r2]; while (H.n) { const [, r] = H.pop(); if (r === r2) { const o = []; let q = r; while (q !== r1) { o.push(q); q = P.get(q); } return o.reverse(); } const d = D.get(r); for (const [q, l] of W.nbr[r]) { if (!passable(t, q)) continue; const nd = d + l * (isWar(t, G.rCtl[q]) ? 2.5 : 1); if (nd < (D.get(q) ?? 1e9)) { D.set(q, nd); P.set(q, r); const Q = W.R[q]; H.push(nd + Math.hypot(dxw(Q.x - B.x), Q.y - B.y) * 2.2, q); } } } return null; }
function reach(t, r, foeToo) { const s = new Set([r]), st = [r]; while (st.length) for (const [q] of W.nbr[st.pop()]) if (!s.has(q) && (pass(t, G.rCtl[q]) || (foeToo && isWar(t, G.rCtl[q])))) { s.add(q); st.push(q); } return s; }
const seaC = new Map(), seaD = new Float32Array(BW * BH), seaP = new Int32Array(BW * BH), seaS = new Int32Array(BW * BH); let seaN = 0;
function seaPath(x1, y1, x2, y2) {
  const near = (x, y) => { const bx = x / BS | 0, by = y / BS | 0; for (let d = 0; d < 6; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) { const b = clamp(by + j, 0, BH - 1) * BW + ((bx + i) % BW + BW) % BW; if (W.sea[b]) return b; } return -1; };
  const s = near(x1, y1), e = near(x2, y2); if (s < 0 || e < 0) return null; const key = s * 80000 + e; if (seaC.has(key)) return seaC.get(key);
  // 先查海域连通性，避免对封闭水域做无谓搜索
  if (!W.seaI) { W.seaI = new Int32Array(BW * BH); let k = 0; for (let b = 0; b < BW * BH; b++) if (W.sea[b] && !W.seaI[b]) { k++; const st = [b]; W.seaI[b] = k; while (st.length) { const q = st.pop(), x = q % BW, y = q / BW | 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const Y = y + j; if (Y < 0 || Y >= BH) continue; const n = Y * BW + (x + i + BW) % BW; if (W.sea[n] && !W.seaI[n]) { W.seaI[n] = k; st.push(n); } } } } }
  if (W.seaI[s] !== W.seaI[e]) { seaC.set(key, null); return null; }
  seaN++; const H = heap(), ex = e % BW, ey = e / BW | 0; seaD[s] = 0; seaS[s] = seaN; H.push(0, s); let out = null;
  while (H.n) { const b = H.pop()[1]; if (b === e) { out = []; let q = b, n = 0; while (q !== s) { if (n++ % 2 === 0) out.push([(q % BW + .5) * BS, ((q / BW | 0) + .5) * BS]); q = seaP[q]; } out.reverse(); break; } const bx = b % BW, by = b / BW | 0, d = seaD[b];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const yy = by + j; if (yy < 0 || yy >= BH) continue; const q = yy * BW + (bx + i + BW) % BW; if (!W.sea[q]) continue; const nd = d + (i && j ? 1.414 : 1); if (seaS[q] !== seaN || nd < seaD[q] - 1e-4) { seaS[q] = seaN; seaD[q] = nd; seaP[q] = b; let dx = Math.abs(q % BW - ex); dx = Math.min(dx, BW - dx); H.push(nd + Math.hypot(dx, yy - ey) * 1.05, q); } } }
  if (seaC.size > 6000) seaC.clear(); seaC.set(key, out); return out;
}
// 下令前往 (x,y)；返回是否可达
function order(a, x, y, soft) {
  const r1 = regAt(a.x, a.y) || a.reg, r2 = regAt(x, y); if (!r2 || !r1) return false; const tc = cellAt(x, y); if (!pass(a.o, tc) && !isWar(a.o, tc)) return false; a.reg = r1;
  const fin = [x, y, 0], d = Math.hypot(dxw(x - a.x), y - a.y);
  if (r1 === r2 || (d < 45 && W.isl[r1] === W.isl[r2])) { a.path = [fin]; return true; }
  const p = landPath(a.o, r1, r2); if (p) { a.path = p.slice(0, -1).map(r => [W.R[r].x, W.R[r].y, 0]).concat([fin]); return true; }
  if (soft) return false;
  const A = [...reach(a.o, r1)].filter(r => W.R[r].coast), B = W.R[r2].coast ? [r2] : [...reach(a.o, r2, true)].filter(r => W.R[r].coast); if (!A.length || !B.length) return false;
  const hd = (p, q) => Math.hypot(dxw(W.R[p].x - W.R[q].x), W.R[p].y - W.R[q].y); A.sort((p, q) => hd(p, r1) + .5 * hd(p, r2) - hd(q, r1) - .5 * hd(q, r2)); const a1 = A[0]; B.sort((p, q) => hd(p, r2) + .4 * hd(p, a1) - hd(q, r2) - .4 * hd(q, a1)); const b1 = B[0], sp = seaPath(W.R[a1].x, W.R[a1].y, W.R[b1].x, W.R[b1].y); if (!sp) return false;
  const lp = a1 === r1 ? [] : landPath(a.o, r1, a1); if (!lp) return false; const p2 = b1 === r2 ? [] : landPath(a.o, b1, r2) || [];
  a.path = [...lp.map(r => [W.R[r].x, W.R[r].y, 0]), ...sp.map(q => [q[0], q[1], 1]), [W.R[b1].x, W.R[b1].y, 1], ...p2.slice(0, -1).map(r => [W.R[r].x, W.R[r].y, 0]), fin]; return true;
}
function moveArmies() {
  for (let k = G.A.length - 1; k >= 0; k--) {
    const a = G.A[k], c = C(a.o); a.att = 0;
    const here = a.sea ? 0 : cellAt(a.x, a.y);
    if (!a.sea && here && !pass(a.o, here)) { // 战线越过了自己：后撤或被围歼
      let ok = 0; if (isWar(a.o, here)) { for (let d = 2; d <= 18 && !ok; d += 2) for (let q = 0; q < 16; q++) { const X = a.x + Math.cos(q * .3927) * d, Y = a.y + Math.sin(q * .3927) * d; if (Y > 0 && Y < GH && cellAt(X, Y) && pass(a.o, cellAt(X, Y))) { a.x = wx(X); a.y = Y; a.org = Math.max(.05, a.org - .06); a.dug = 0; ok = 1; break; } } if (!ok) { a.str -= .3; a.org = 0; } }
      else { const R = W.R[c.cap]; if (R && pass(a.o, G.rCtl[c.cap])) { a.x = R.x; a.y = R.y; } else a.str -= .1; a.path = []; }
      if (a.str <= .1) { if (a.o === G.me || (isWar(G.me, a.o) && !C(G.me).ai)) news(`${c.short}${a.name}被围歼`, regAt(a.x, a.y), 1, [a.o]); lose(a, 1); G.A.splice(k, 1); continue; }
      if (!ok) continue;
    }
    if (!a.path.length) { a.dug = Math.min(1, a.dug + .04); a.sea = 0; continue; }
    const kmd = (a.arm && !a.inf ? 52 : a.mob && !a.inf ? 60 : a.arm || a.mob ? 40 : 30) * (1 + (c.m.spd || 0) / 100) * (a.org < .15 ? .5 : 1); let left = a.path[0][2] ? 34 : kmd / KM(a.y);
    while (left > 0 && a.path.length) {
      const [tx, ty, sea] = a.path[0], ddx = dxw(tx - a.x), ddy = ty - a.y, d = Math.hypot(ddx, ddy); if (d < .6) { a.path.shift(); if (a.path.length && !a.path[0][2]) a.sea = 0; continue; }
      const s = Math.min(1, left, d), nx = wx(a.x + ddx / d * s), ny = a.y + ddy / d * s, t = cellAt(nx, ny);
      a.dx = ddx / d; a.dy = ddy / d;
      if (t && isWar(a.o, t)) { if (a.sea) { landing(a, nx, ny, t); break; } if (a.org > .22 && !a.rest) a.att = 1; break; }
      a.x = nx; a.y = ny; a.dug = 0; a.sea = sea && !t ? 1 : 0; left -= s;
    }
    if (a.sea) { let e = 0; for (const x of enemies(a.o)) e += navPow(x) / Math.max(1, enemies(x).length * .5); const m = navPow(a.o) + sum(G.act.filter(x => x !== a.o && ally(a.o, x)), navPow) * .4, p = e / (m + e + 1); if (rnd() < p * .5) { a.str -= .12 * p * rnd() * 2; a.org = Math.max(.1, a.org - .03); if (a.str < .12) { if (a.o === G.me) news(`${a.name}的运输船队被击沉`, 0, 2, [a.o]); lose(a, 1); G.A.splice(k, 1); } } }
  }
}
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), navPow = t => { const c = C(t); return c.nav * (1 + (c.m.navp || 0) / 100 + .15 * c.tech.nav); };
function landing(a, x, y, t) {
  const D = powAt(foeS[a.o] || [], slots.def, x, y), P = (a.pa || a.inf + 2 * a.mob + 3 * a.arm) * a.str * .6; a.org -= .04 + .05 * Math.min(2, D / P);
  if (P > D * .9 + .4) { const cl = G.cells, cx = x | 0, cy = y | 0; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j <= 22 + rnd() * 8) { const q = clamp(cy + j, 0, GH - 1) * GW + wx(cx + i), o = cl[2 * q]; if (o && isWar(a.o, o)) flip(q, a.o); } a.x = x; a.y = y; a.sea = 0; if (a.o === G.me || isWar(G.me, a.o) || major(C(a.o))) news(`${C(a.o).short}军在${cname(regAt(x, y) || a.reg)}登陆`, regAt(x, y), 1, [a.o, t]); }
  else if (a.org < .12) { a.path = []; const R = W.R[C(a.o).cap]; if (R) order2port(a); }
}
function order2port(a) { let b = 0, bd = 1e9; for (const R of W.R) if (R && R.coast && pass(a.o, G.rCtl[R.id])) { const d = Math.hypot(dxw(R.x - a.x), R.y - a.y); if (d < bd) { bd = d; b = R; } } if (b) a.path = (seaPath(a.x, a.y, b.x, b.y) || []).map(q => [q[0], q[1], 1]).concat([[b.x, b.y, 1]]); }
function lose(a, f) { const c = C(a.o), men = (a.inf * 1.2 + a.mob + a.arm * .9) * a.str * f; c.lost += men; for (const e of enemies(a.o)) C(e).kills += men / Math.max(1, enemies(a.o).length); }
function fight() { // 接触消耗与恢复
  for (let k = G.A.length - 1; k >= 0; k--) {
    const a = G.A[k], c = C(a.o), foes = foeS[a.o]; let E = 0; if (foes && foes.length && !a.sea) { E = powAt(foes, slots.atk, a.x, a.y) + (a.att ? .55 : .05) * powAt(foes, slots.def, a.x + a.dx * 6, a.y + a.dy * 6); }
    const mx = 1 + (c.m.org || 0) / 250 + .03 * c.tech.ele; a.eng = E > .25 ? 1 : 0;
    if (a.eng) { const F = powAt(friS[a.o], slots.def, a.x, a.y) + (a.att ? a.pa * .3 : 0) + .3, q = clamp(E / F, .15, 3), l = .05 * q / mx * (a.att ? 1.1 : .85), n = a.inf + a.mob + a.arm; a.org -= l; const s = l * .24 * PACE[G.era].ls; a.str -= s; const men = n * 1.2 * s; c.lost += men; const fe = enemies(a.o); for (const x of foes) C(slots.t[x]).kills += men / foes.length; }
    const inR = regAt(a.x, a.y), fr = a.sup > 0; if (!fr) { a.org -= .035; a.str -= .012; }
    if (fr && !a.sea) { a.org = Math.min(mx, a.org + (a.eng ? .013 : .045)); if (a.str < 1) { const n = a.inf + a.mob + a.arm, d = Math.min(.014, 1 - a.str), e = d * (a.inf * 45 + a.mob * 90 + a.arm * 190), m = d * n; if (c.eq > e && c.mp > m) { c.eq -= e; c.mp -= m; a.str += d; } } }
    a.org = clamp(a.org, 0, mx); if (a.org < .22) a.rest = 1; else if (a.org > .6) a.rest = 0;
    if (a.str < .1) { lose(a, 1); if (a.o === G.me) news(`${a.name}已被打残撤编`, inR, 1, [a.o]); G.A.splice(k, 1); }
  }
}
// 补给：从首都/港口/主要城市向友军控制区扩散，断开的口袋会被饿垮
const Q8W = GW / 8, Q8H = Math.ceil(GH / 8), q8o = new Uint8Array(Q8W * Q8H), q8l = new Int32Array(Q8W * Q8H), q8s = new Int32Array(Q8W * Q8H);
function supply() {
  if (!G.act.length) { for (const a of G.A) a.sup = 1; return; } const cl = G.cells;
  for (let y = 0, b = 0; y < Q8H; y++) for (let x = 0; x < Q8W; x++, b++) q8o[b] = cl[(Math.min(GH - 1, y * 8 + 4) * GW + x * 8 + 4) * 2] || cl[(Math.min(GH - 1, y * 8 + 1) * GW + x * 8 + 1) * 2];
  q8l.fill(0); const own = [0], E = [null]; let k = 0;
  for (let b0 = 0; b0 < q8o.length; b0++) { if (!q8o[b0] || q8l[b0]) continue; const t = q8o[b0]; k++; own.push(t); E.push(new Set()); let n = 0; q8s[n++] = b0; q8l[b0] = k; while (n) { const b = q8s[--n], x = b % Q8W; for (const q of [x ? b - 1 : b + Q8W - 1, x < Q8W - 1 ? b + 1 : b - Q8W + 1, b - Q8W, b + Q8W]) { if (q < 0 || q >= q8o.length) continue; if (q8o[q] === t) { if (!q8l[q]) { q8l[q] = k; q8s[n++] = q; } } else if (q8l[q] && q8l[q] !== k) { E[k].add(q8l[q]); E[q8l[q]].add(k); } } } }
  const lab = (x, y) => { for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const b = clamp((y >> 3) + j, 0, Q8H - 1) * Q8W + ((x >> 3) + i + Q8W) % Q8W; if (q8l[b]) return q8l[b]; } return 0; };
  const by = {}; for (const a of G.A) if (!a.sea) (by[a.o] ??= []).push(a);
  for (const t of G.act) { if (!by[t]) continue; const vis = new Uint8Array(k + 1), st = [], add = R => { const l = lab(R.x, R.y); if (l && !vis[l]) { vis[l] = 1; st.push(l); } }, seaOk = navPow(t) > .25 * sum(enemies(t), e => navPow(e) / Math.max(1, enemies(e).length)); let hub = 0, hv = 0;
    for (let r = 1; r <= W.n; r++) { const o = G.rCtl[r]; if (!pass(t, o)) continue; const R = W.R[r]; if (r === C(o).cap || (R.coast && seaOk && R.w > 25)) add(R); if (o === t && R.vp > hv) { hv = R.vp; hub = R; } } if (hub && G.rCtl[C(t).cap] !== t) add(hub);
    while (st.length) for (const q of E[st.pop()]) if (!vis[q] && pass(t, own[q])) { vis[q] = 1; st.push(q); }
    for (const a of by[t]) { let ok = 0; for (let j = -1; j <= 1 && !ok; j++) for (let i = -1; i <= 1; i++) if (vis[q8l[clamp((a.y >> 3) + j, 0, Q8H - 1) * Q8W + ((a.x >> 3) + i + Q8W) % Q8W]]) { ok = 1; break; } const was = a.sup; a.sup = ok; if (!ok && was && t === G.me) news(`${a.name}被包围，补给中断`, regAt(a.x, a.y), 2, [t]); } }
}

// ---------------------------- 战区指挥（AI 与玩家自动指挥共用） ----------------------------
let nodes = {};
function buildNodes() { nodes = {}; const cl = G.cells; for (let k = 0; k < fN; k++) { const i = front[k], b = cl[2 * i], x = i % GW, y = i / GW | 0; if (!b) continue; for (const j of [x ? i - 1 : i, x < GW - 1 ? i + 1 : i, i - GW, i + GW]) { const a = cl[2 * j]; if (!a || !isWar(a, b)) continue; const key = (y / NS | 0) * NW + (x / NS | 0), M = nodes[a] || (nodes[a] = {}), n = M[key] || (M[key] = {n: 0, ex: 0, ey: 0, fx: 0, fy: 0, e: b, x0: x, own: a}); n.n++; n.ex += x; n.ey += y; n.fx += j % GW; n.fy += j / GW | 0; break; } }
  for (const a in nodes) { const L = []; for (const k in nodes[a]) { const n = nodes[a][k]; n.ex /= n.n; n.ey /= n.n; n.fx /= n.n; n.fy /= n.n; n.r = regAt(n.x0, n.ey) || regAt(n.ex, n.ey); n.D = powAt(foeS[a] || [], slots.def, n.ex, n.ey); n.E = powAt(foeS[a] || [], slots.atk, n.fx, n.fy); L.push(n); } nodes[a] = L; } }
const seaCtl = t => { const E = enemies(t); let e = 0, m = navPow(t); for (const x of E) e += navPow(x); for (const x of G.act) if (x !== t && ally(t, x) && enemies(x).some(q => E.includes(q))) m += navPow(x); return m / (e + 1); };
function command(t, list, mode) { // mode 1 防守 2 进攻
  if (!list.length) return; let N = (nodes[t] || []).slice(); for (const o in nodes) if (+o !== t && pass(t, +o)) for (const n of nodes[o]) if (isWar(t, n.e)) N.push({...n, al: 1});
  const c = C(t); if (!N.length) { peaceGarrison(c, list); if (mode === 2) seaborne(c, list); return; } const sea = seaCtl(t) > .7;
  if (N.length > 90) N = N.sort((p, q) => q.n * (1 + q.D) - p.n * (1 + p.D)).slice(0, 90);
  const P = sum(list, a => a.pd || 1), objs = {}; const obj = e => objs[e] ??= (() => { const E = C(e); return E.cap && isWar(t, G.rCtl[E.cap]) ? W.R[E.cap] : W.R.filter(R => R && G.rCtl[R.id] === e).sort((a, b) => b.vp - a.vp)[0]; })();
  for (const n of N) { const o = obj(n.e), d = o ? Math.hypot(dxw(o.x - n.ex), o.y - n.ey) : 200; n.w = Math.sqrt(n.n + 2) * (1 + Math.min(4, n.D * .22 + n.E * .4)) * (n.al ? .45 : 1) * (mode === 2 ? 1 + 1.6 * Math.exp(-d / 60) : 1); n.ld = 0; }
  const S = sum(N, n => n.w); for (const n of N) n.w = n.w / S * P;
  const isl = list.map(a => W.isl[regAt(a.x, a.y)] || 0);
  list.forEach((a, k) => { if (a.sea) return; let b = null, bc = 1e18; for (const n of N) { const d = Math.hypot(dxw(n.fx - a.x), n.fy - a.y), pen = W.isl[n.r] !== isl[k] ? (sea ? 170 : 1e6) : 0, cst = d + pen + 55 * n.ld / (n.w + .3); if (cst < bc) { bc = cst; b = n; } } if (!b || bc > 9e5) return; b.ld += a.pd || 1; a.nd = b; a.nf = Math.hypot(dxw(b.fx - a.x), b.fy - a.y); });
  for (const n of N) n.pa = 0; for (const a of list) if (a.nd && a.nf < 30 && !a.rest) a.nd.pa += a.pa || 0;
  for (const a of list) { const n = a.nd; if (!n || a.sea) continue; a.nd = null; const go = mode === 2 && !a.rest && a.org > .45 && (n.pa > (n.D + .2) * TDEF[W.R[n.r]?.terr || 0] * (c.ai ? 1.0 : .85) || n.D < .4);
    if (a.nf > 26) { const d = a.path.length && a.path[a.path.length - 1]; if (d && Math.hypot(dxw(d[0] - n.fx), d[1] - n.fy) < 30 && !a.path.some(p => p[2] && !a.sea && rnd() < .02)) continue; if (a.wait > G.day) continue; const land = W.isl[n.r] === W.isl[regAt(a.x, a.y)]; if (!land && rnd() > .3) continue; if (!order(a, n.fx, n.fy)) { a.path = []; a.wait = G.day + 20; } continue; }
    if (go) { const o = obj(n.e); let ux = dxw(n.ex - n.fx), uy = n.ey - n.fy, u = Math.hypot(ux, uy) || 1; ux /= u; uy /= u; if (o) { let vx = dxw(o.x - n.fx), vy = o.y - n.fy; const v = Math.hypot(vx, vy) || 1; ux = ux * .7 + vx / v; uy = uy * .7 + vy / v; } u = Math.hypot(ux, uy) || 1; a.path = [[wx(n.ex + ux / u * 14), clamp(n.ey + uy / u * 14, 1, GH - 2), 0]]; }
    else { const bx = dxw(n.fx - n.ex), by = n.fy - n.ey, u = Math.hypot(bx, by) || 1, gx = wx(n.fx + bx / u * 3 + (a.id % 5 - 2) * 2), gy = n.fy + by / u * 3 + (a.id % 3 - 1) * 2, tc = cellAt(gx, gy); a.path = Math.hypot(dxw(gx - a.x), gy - a.y) > 5 && tc && pass(t, tc) ? [[gx, gy, 0]] : []; } }
}
function peaceGarrison(c, list) { if (rnd() > .12) return; for (const a of list) if (!a.path.length && !a.sea && !pass(a.o, cellAt(a.x, a.y))) { const R = W.R[c.cap]; if (R) order(a, R.x, R.y); } }
function seaborne(c, list) { // 无陆上接触时尝试登陆
  const E = enemies(c.i).filter(e => C(e).reg > 0); if (!E.length || c.nav < 1 || rnd() > (c.ai ? .1 : .25)) return; const my = navPow(c.i) + sum(G.act.filter(x => x !== c.i && ally(c.i, x)), navPow) * .5, S = list.filter(a => !a.path.length && a.org > .7 && a.str > .7 && !a.eng); if (S.length < 3 || seaCtl(c.i) < .75) return;
  let b = null, bv = 0; const from = S[0]; for (const e of E) { if (navPow(e) > my * 1.3) continue; for (const R of W.R) if (R && R.coast && G.rCtl[R.id] === e) { const d = Math.hypot(dxw(R.x - from.x), R.y - from.y), D = powAt(foeS[c.i] || [], slots.def, R.x, R.y), v = (R.vp + 4) / (60 + d) / (1 + D * 1.4) * (.5 + rnd()); if (v > bv) { bv = v; b = R; } } }
  if (b) { S.sort((p, q) => Math.hypot(dxw(p.x - b.x), p.y - b.y) - Math.hypot(dxw(q.x - b.x), q.y - b.y)); for (const a of S.slice(0, Math.max(3, Math.min(8, S.length * .35 | 0)))) order(a, b.x, b.y); }
}

// ---------------------------- 每日推进 ----------------------------
function tick(split) { // split=true 时其余两次战线推进由主循环均匀补上，边界看起来连续流动
  G.day++; const d = G.day; if (G.scan) { relink(); rescan(); } let fl = 0;
  if (G.act.length) { fields(); sides(); if (d % 3 === 1) buildNodes(); for (let s = 0; s < (split ? 1 : 3); s++) fl += stepFront(); }
  moveArmies(); if (G.act.length) fight(); G.flips = fl;
  if (d % 6 === 0) supply(); tally();
  for (const c of G.C) { if (!c || c.dead) continue; econ(c); if (c.ai && (c.i + d) % 6 === 0) { const L = G.A.filter(a => a.o === c.i); if (L.length && enemies(c.i).length) command(c.i, L, c.pw > .55 * foePow(c.i) || foePow(c.i) < 4 || c.warmode ? 2 : 1); } if (c.ai && (c.i * 7 + d) % 30 === 0) aiMonth(c); }
  if (G.me && !C(G.me).dead && d % 3 === 0) { const L = G.A.filter(a => a.o === G.me); command2(L); }
  if (d % 4 === 0) checkCap(); events(); if (d % 30 === 0) { stat(); } return fl;
}
function command2(L) { const e = enemies(G.me).length; for (const m of [1, 2]) { const S = L.filter(a => a.auto === m); if (S.length && e) command(G.me, S, m); } }
const foePow = t => sum(enemies(t), e => C(e).pw / Math.max(1, enemies(e).length ** .6));
function stat() { G.stats.push([G.day, G.C.filter(c => c && !c.dead).sort((a, b) => b.nciv + b.nmil * 1.5 - a.nciv - a.nmil * 1.5).slice(0, 12).map(c => [c.i, Math.round(c.nciv + c.nmil * 1.5)])]); if (G.stats.length > 240) G.stats.shift(); }
function econ(c) {
  const e = LAWS.eco[1][c.law.eco], ind = (1 + (c.m.ind || 0) / 100 + .08 * c.tech.ind) * (.6 + c.st / 155); let n = 0, pw = 0; c.dv = 0; c.kinds = [0, 0, 0];
  const L = c.arm_ = []; for (const a of G.A) if (a.o === c.i) { n += a.inf + a.mob * 1.5 + a.arm * 2.5; c.kinds[0] += a.inf; c.kinds[1] += a.mob; c.kinds[2] += a.arm; pw += (a.inf + a.mob * 1.5 + a.arm * 3.2) * a.str; }
  c.dv = c.kinds[0] + c.kinds[1] + c.kinds[2]; c.pw = pw * (1 + ((c.m.atk || 0) + (c.m.def || 0)) / 200 + .06 * c.tech.inf);
  c.in$ = c.nciv * .62 * e[1] * ind - n * .06 - c.nav * .08 - c.air * .06; c.inEq = c.nmil * .85 * e[2] * ind * (1 + (c.m.prod || 0) / 100); c.$ = Math.max(-300, c.$ + c.in$); c.eq = Math.min(c.eq + c.inEq, 9000 + c.nmil * 60);
  const cap = c.pop * LAWS.rec[1][c.law.rec][1] * (1 + (c.m.rec || 0) / 100); c.mpcap = cap; c.mp = Math.min(Math.max(c.mp, cap), c.mp + cap / 260); c.inPP = (1 + c.st / 100) * (1 + (c.m.pol || 0) / 100) * (c.ov ? .7 : 1); c.pp = Math.min(999, c.pp + c.inPP);
  const war = enemies(c.i).length; const tgt = clamp(58 + LAWS.rec[1][c.law.rec][2] + (c.vpl ? -14 * c.vpl / c.vp : 0) - (c.$ < -100 ? 15 : 0), 5, 90); c.st = clamp(c.st + (tgt - c.st) * .003, 0, 100); c.ws = clamp(c.ws + ((war ? 48 - c.lost / (c.pop + 5) * 6 : 30) - c.ws) * .002, 0, 100);
  if (c.foc) { c.foc.left--; if (c.foc.left <= 0) { const f = c.foc.id; c.foc = null; c.done[f] = 1; const F = focusTree(c)[f]; if (F) { apply(c.i, F.eff, F.name); if (c.i === G.me) hook('focus', F); else if (/war:|fac:|name:|ideo:/.test(F.eff) && major(c)) news(`${c.short}完成国策「${F.name}」`, c.cap, 0, [c.i]); } } }
  for (const k in c.rs) { c.rs[k] -= 1 + (c.m.res || 0) / 100 + .06 * c.tech.ele; if (c.rs[k] <= 0) { delete c.rs[k]; c.tech[k]++; if (c.i === G.me) hook('tech', k); } }
  for (let i = c.b.length - 1; i >= 0; i--) { const b = c.b[i]; b.left -= 1 + (c.m.build || 0) / 100; if (G.rCtl[b.r] !== c.i) c.b.splice(i, 1); else if (b.left <= 0) { G[b.k][b.r] = Math.min(b.k === 'fort' ? 8 : 60, G[b.k][b.r] + 1); c.b.splice(i, 1); if (c.i === G.me) hook('built', b); } }
  for (let i = c.q.length - 1; i >= 0; i--) { const q = c.q[i]; if (--q.left <= 0) { c.q.splice(i, 1); if (q.k === 'air' || q.k === 'nav') c[q.k] += q.n; else if (q.k === 'nuk') c.nuk += q.n; else { const r = G.rCtl[c.cap] === c.i ? c.cap : W.R.findIndex(R => R && G.rCtl[R.id] === c.i); if (r > 0) { const a = addArmy(c.i, r, {[q.k]: q.n}); a.org = .7; if (!c.ai) a.auto = c.flags.auto ?? (war ? 2 : 0); if (c.i === G.me) hook('army', a); } } } }
  if (c.air > 3 && war && rnd() < .02) c.air -= rnd() < .5 ? 1 : 0;
}
const COST = {inf: {$: 45, eq: 45, mp: 1.2, d: 45, n: '步兵'}, mob: {$: 80, eq: 90, mp: 1, d: 60, n: '机动'}, arm: {$: 150, eq: 190, mp: .9, d: 80, n: '装甲'}, air: {$: 110, eq: 110, mp: .2, d: 60, n: '航空联队'}, nav: {$: 260, eq: 200, mp: .3, d: 150, n: '舰队'}, nuk: {$: 600, eq: 500, mp: 0, d: 120, n: '核弹头'}, civ: {$: 420, d: 110, n: '民用工厂'}, mil: {$: 380, d: 100, n: '军工厂'}, fort: {$: 160, d: 60, n: '要塞'}};
function recruit(c, k, n = 1) { const o = COST[k]; if (k === 'nuk' && c.tech.nuk < 5) return false; if (c.$ < o.$ * n || c.eq < o.eq * n || c.mp < o.mp * n) return false; c.$ -= o.$ * n; c.eq -= o.eq * n; c.mp -= o.mp * n; c.q.push({k, n, left: o.d}); return true; }
function build(c, r, k) { const o = COST[k]; if (c.$ < o.$ || G.rCtl[r] !== c.i || c.b.length >= 3 + c.nciv / 7) return false; c.$ -= o.$; c.b.push({r, k, left: o.d}); return true; }
function research(c, k) { const n = 2 + (c.nciv > 30 ? 1 : 0) + (c.nciv > 90 ? 1 : 0); if (c.rs[k] || c.tech[k] >= 6 || Object.keys(c.rs).length >= n) return false; c.rs[k] = 70 + 45 * c.tech[k]; return true; }

// ---------------------------- 国策效果 ----------------------------
const _trees = {};
function focusTree(c) {
  const key = G.era + c.t; if (_trees[key] && _trees[key].g === G) return _trees[key].t; const own = FOCUS[G.era][c.t]; let src = own || GENERIC.all;
  if (!own) { const nb = {}; for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === c.i) for (const [q] of W.nbr[r]) { const o = G.rOwn[q]; if (o !== c.i && !ally(o, c.i)) nb[o] = (nb[o] || 0) + 1; } let L = Object.keys(nb).map(Number).sort((a, b) => C(a).pw + C(a).nciv - C(b).pw - C(b).nciv); if (L.length < 2) L = L.concat(G.C.filter(x => x && !x.dead && x.i !== c.i && !L.includes(x.i) && W.R[x.cap] && W.R[c.cap]).sort((a, b) => Math.hypot(dxw(W.R[a.cap].x - W.R[c.cap].x), W.R[a.cap].y - W.R[c.cap].y) - Math.hypot(dxw(W.R[b.cap].x - W.R[c.cap].x), W.R[b.cap].y - W.R[c.cap].y)).slice(0, 2).map(x => x.i)); const P = G.C.filter(x => x && !x.dead && x.i !== c.i && !L.slice(0, 2).includes(x.i) && W.R[x.cap] && W.R[c.cap]).sort((a, b) => (b.nciv + 5) / (80 + Math.hypot(dxw(W.R[b.cap].x - W.R[c.cap].x), W.R[b.cap].y - W.R[c.cap].y)) - (a.nciv + 5) / (80 + Math.hypot(dxw(W.R[a.cap].x - W.R[c.cap].x), W.R[a.cap].y - W.R[c.cap].y)))[0];
    src = src.split('\n').map(l => { const f = l.split('|'); if (f.length < 4) return l; f[1] = f[1].replace(/\$(\d)/g, (_, k) => C(L[k - 1]).short).replace('$N', c.short); f[3] = f[3].replace(/:\$(\d)/g, (_, k) => ':' + tag(L[k - 1])).replace('$P', P ? P.t : 'USA').replace('$N', c.short); return f.join('|'); }).join('\n'); }
  const t = {}; let prev = ''; for (const l of (src + '\n' + SHARED[G.era]).trim().split('\n')) { const f = l.trim().split('|'); if (f.length < 4) continue; const ex = [], p = f[2].split(' ').filter(Boolean).filter(x => x[0] === '!' ? (ex.push(...x.split('!').filter(Boolean)), 0) : 1).join('').replace('^', prev); t[f[0]] = {id: f[0], name: f[1], and: p.includes('/') ? [] : p.split(',').filter(Boolean), or: p.includes('/') ? p.split('/') : [], ex, eff: f[3], desc: f[4] || '', days: f[0][0] === '_' ? 28 : 35, com: f[0][0] === '_'}; prev = f[0]; }
  for (const k in t) for (const e of t[k].ex) if (t[e] && !t[e].ex.includes(k)) t[e].ex.push(k); _trees[key] = {g: G, t}; return t;
}
const canFocus = (c, F) => !c.done[F.id] && F.and.every(p => c.done[p]) && (!F.or.length || F.or.some(p => c.done[p])) && !F.ex.some(e => c.done[e]);
const findR = (t, nm) => { const L = W.R.filter(R => R && (R.name === nm || R.city === nm)); return (L.find(R => G.rOwn[R.id] === t) || L[0])?.id; };
function apply(t, eff, why) { for (const k of eff.split(' ')) if (k) try { one(t, k, why); } catch (e) { console.warn('效果出错', k, e); } }
function one(t, k, why) {
  const c = C(t); let m;
  if (m = k.match(/^(pp|st|ws|\$|eq|mp|civ|mil|inf|mob|arm|air|nav|nuk|fort)([+-]\d+)$/)) { const v = +m[2], a = m[1];
    if (a === 'st' || a === 'ws') c[a] = clamp(c[a] + v, 0, 100); else if (a === 'civ' || a === 'mil') { const L = W.R.filter(R => R && G.rCtl[R.id] === t && G.core[R.id].includes(t)).sort((x, y) => y.w - x.w); if (L.length) for (let i = 0; i < Math.abs(v); i++) { const r = L[(rnd() ** 2 * Math.min(L.length, 14)) | 0].id; G[a][r] = clamp(G[a][r] + Math.sign(v), 0, 60); } }
    else if (a === 'fort') { for (let r = 1; r <= W.n; r++) if (G.rCtl[r] === t && W.nbr[r].some(q => G.rCtl[q[0]] !== t && !ally(t, G.rCtl[q[0]]))) G.fort[r] = Math.min(8, G.fort[r] + v); }
    else if (a === 'inf' || a === 'mob' || a === 'arm') { let n = v; const r = G.rCtl[c.cap] === t ? c.cap : W.R.findIndex(R => R && G.rCtl[R.id] === t); if (r > 0) while (n > 0) { const s = Math.min(n, a === 'inf' ? 4 : 2), x = addArmy(t, r, {[a]: s}); if (!c.ai) x.auto = enemies(t).length ? 2 : 0; n -= s; } }
    else c[a] = Math.max(a === '$' ? -300 : 0, c[a] + v); return; }
  if (m = k.match(/^m\.(\w+)([+-]\d+)$/)) { c.m[m[1]] = (c.m[m[1]] || 0) + +m[2]; return; }
  if (m = k.match(/^fr\.(\w+)\.(\w+)([+-]\d+)$/)) { one(T(m[1]), m[2] + m[3]); return; }
  if (k === 'indep') { if (c.ov) { const o = c.ov; c.ov = 0; if (c.fac === C(o).fac) c.fac = ''; relink(); if (C(o).ai && rnd() < (C(o).ideo === 'D' ? .08 : .6)) declare(o, t); news(`${c.short}宣布独立`, c.cap, 1, [t, o]); } return; }
  if (k === 'leave') { leaveFac(t); return; } if (k === 'annexc') { for (let r = 1; r <= W.n; r++) if (G.rCtl[r] === t && G.rOwn[r] !== t && !W.R[r].bigland) { const o = G.rOwn[r]; if (!G.core[r].includes(o)) cede(r, t); } return; }
  const i = k.indexOf(':'); if (i < 0) return; const op = k.slice(0, i), arg = k.slice(i + 1), [tg, nm] = arg.split('.'), x = T(tg), X = x && C(x);
  switch (op) {
    case 'tech': c.tech[arg] = Math.min(6, (c.tech[arg] || 0) + 1); break;
    case 'ideo': c.ideo = arg; c.warmode = arg === 'F'; news(`${c.short}政体更迭：${ERAS[G.era].ideo[arg]}`, c.cap, 1, [t]); break;
    case 'lead': c.lead = arg; break; case 'name': { c.name = arg; if (arg.length <= 9) c.short = arg; news(`${c.name}宣告成立`, c.cap, 1, [t]); hook('map'); break; } case 'col': c.col = arg; hook('map'); break;
    case 'fac': { leaveFac(t); G.fac[arg] = {name: arg, lead: t}; c.fac = arg; for (const p of puppets(t)) C(p).fac = arg; relink(); news(`${c.short}组建「${arg}」`, c.cap, 1, [t]); break; }
    case 'ask': if (X && !X.dead) { if (!c.fac) { G.fac[c.short + '同盟'] = {name: c.short + '同盟', lead: t}; c.fac = c.short + '同盟'; } invite(t, x, 25); } break;
    case 'join': if (X && !X.dead && !isWar(t, x) && !(c.ai && enemies(t).some(q => !isWar(x, q) && C(q).pw > X.pw * .4))) { if (!X.fac) { const n = X.short + '同盟'; G.fac[n] = {name: n, lead: x}; X.fac = n; } joinFac(t, X.fac); } break;
    case 'war': if (X && !X.dead && x !== t && !isWar(t, x)) { if (nm) break; declare(t, x); } break;
    case 'peace': { if (tg === 'X') { const L = G.act.filter(a => a !== t); if (L.length) { const a = pick(L), b = pick(enemies(a)); if (a && b && a !== G.me && b !== G.me && rnd() < .5) { peace(a, b, 'line'); } } } else if (X && !X.dead && isWar(t, x)) { if (x === G.me) hook('offer', {from: t, kind: 'line'}); else if (rnd() < .75) peace(t, x, 'line'); } break; }
    case 'nap': if (X && !X.dead) { c.nap[x] = X.nap[t] = G.day + 730; addRel(t, x, 25); } break;
    case 'guar': if (X && !c.guar.includes(x)) c.guar.push(x); break;
    case 'aid': if (X && !X.dead) { X.eq += 250; X.$ += 120; addRel(t, x, 30); } break;
    case 'core': { if (nm) { const r = findR(x, nm); if (r) addCore(r, t); } else for (let r = 1; r <= W.n; r++) if (G.core[r].includes(x) || G.rOwn[r] === x && C(x).reg <= 12) addCore(r, t); break; }
    case 'annex': if (X && !X.dead && x !== t) { if (X.ov === t || demandOK(t, x)) { absorb(x, t); news(`${c.short}和平吞并${X.short}`, c.cap, 2, [t, x]); } else declare(t, x); } break;
    case 'pup': if (X && !X.dead && x !== t) { if (demandOK(t, x)) makePuppet(x, t); else declare(t, x); } break;
    case 'ult': if (X && !X.dead) { if (demandOK(t, x)) { for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === x && G.core[r].includes(t)) cede(r, t); news(`${X.short}接受了${c.short}的最后通牒`, X.cap, 1, [t, x]); } else declare(t, x); } break;
    case 'free': if (x) liberate(x, t); break;
    case 'reb': if (X && !X.dead) rebel(x); break;
    case 'reb2': spawnRebel(x, t); break;
  }
}
function describe(eff) {
  const nm = {pp: '政治点', st: '稳定度', ws: '战争支持', $: '资金', eq: '装备', mp: '人力', civ: '民用工厂', mil: '军工厂', inf: ERAS[G.era].unit.inf, mob: ERAS[G.era].unit.mob, arm: ERAS[G.era].unit.arm, air: '航空联队', nav: '舰队', nuk: '核弹头', fort: '边境要塞'}, S = a => { const [t, n] = a.split('.'), x = T(t); return x ? C(x).short + (n ? '·' + (ERAS[G.era].city[n] || n) : '') : a; };
  return eff.split(' ').filter(Boolean).map(k => { let m; if (m = k.match(/^m\.(\w+)([+-]\d+)$/)) return `${MODS[m[1]]} ${m[2]}%`; if (m = k.match(/^fr\.(\w+)\.(\w+)([+-]\d+)$/)) return `${S(m[1])}${nm[m[2]]} ${m[3]}`; if (m = k.match(/^(.+?)([+-]\d+)$/) && nm[k.match(/^(.+?)([+-]\d+)$/)[1]] ? k.match(/^(.+?)([+-]\d+)$/) : 0) return `${nm[m[1]]} ${m[2]}`; if (k === 'indep') return '脱离宗主国独立'; if (k === 'leave') return '退出当前阵营'; if (k === 'annexc') return '占领的殖民地正式归属本国';
    const i = k.indexOf(':'), o = k.slice(0, i), a = k.slice(i + 1); return ({tech: () => `${TECH.find(t => t[0] === a)[1]}科技 +1`, ideo: () => `政体变为${ERAS[G.era].ideo[a]}`, lead: () => `${a}上台`, name: () => `改国号为${a}`, col: () => '', fac: () => `组建阵营「${a}」`, ask: () => `邀请${S(a)}结盟`, join: () => `加入${S(a)}一方`, war: () => `对${S(a)}宣战`, peace: () => a === 'X' ? '斡旋一场战争' : `向${S(a)}提议停战`, nap: () => `与${S(a)}互不侵犯`, guar: () => `保障${S(a)}独立`, aid: () => `援助${S(a)}`, core: () => `获得${S(a)}核心`, annex: () => `要求吞并${S(a)}`, pup: () => `要求${S(a)}臣服`, ult: () => `向${S(a)}发最后通牒`, free: () => `扶植${S(a)}独立`, reb: () => `煽动${S(a)}内乱`, reb2: () => `${S(a)}起事`}[o] || (() => k))(); }).filter(Boolean);
}
const addCore = (r, t) => { if (!G.core[r].includes(t)) G.core[r].push(t); };
function addRel(a, b, v) { C(a).rel[b] = clamp((C(a).rel[b] || 0) + v, -100, 100); C(b).rel[a] = clamp((C(b).rel[a] || 0) + v, -100, 100); }
function relation(a, b) { const A = C(a), B = C(b); if (isWar(a, b)) return -100; let v = (A.rel[b] || 0) + (A.ideo === B.ideo ? 18 : (A.ideo === 'F' || B.ideo === 'F' || A.ideo === 'C' || B.ideo === 'C') ? -22 : -4) + (A.fac && A.fac === B.fac ? 45 : 0) + (A.ov === b || B.ov === a ? 50 : 0) + (A.nap[b] > G.day ? 15 : 0); const ea = enemies(a), eb = enemies(b); v += ea.filter(x => eb.includes(x)).length * 8; return clamp(v, -100, 100); }
const demandOK = (t, x) => { const c = C(t), X = C(x); if (x === G.me) return false; const k = c.pw / (X.pw + .5); return k > 3.5 && rnd() < clamp((k - 2) / 9, 0, .85); };
function invite(t, x, bonus = 0) { const c = C(t), X = C(x); if (X.dead || isWar(t, x) || X.ov || (X.fac && X.fac === c.fac)) return false; if (x === G.me) { hook('invite', {from: t}); return false; } if (X.cap && G.core[X.cap].some(q => q !== x && (q === t || C(q).fac === c.fac && c.fac)) || c.cap && G.core[c.cap].includes(x)) return false; const v = relation(t, x) + bonus + (c.pw > X.pw * 2 ? 10 : 0) - (X.fac ? 45 : 0) - Math.min(35, enemies(t).filter(e => !isWar(x, e)).length * 9); if (v > 38 && !(c.ai && enemies(x).some(q => !isWar(t, q) && C(q).pw > c.pw * .4))) { joinFac(x, c.fac); return true; } return false; }
function joinFac(t, f) { const c = C(t); if (c.fac === f) return; leaveFac(t, 1); c.fac = f; for (const p of puppets(t)) C(p).fac = f; relink(); const L = G.fac[f]; news(`${c.short}加入「${f}」`, c.cap, 1, [t, L.lead]); if (L && C(L.lead)) for (const e of enemies(L.lead)) if (!isWar(t, e) && !ally(t, e) && C(e).ov !== t) { setWar(t, e, 1); for (const p of puppets(t)) if (!ally(p, e)) setWar(p, e, 1); } relink(); }
function leaveFac(t, quiet) { const c = C(t), f = c.fac; if (!f) return; c.fac = ''; for (const p of puppets(t)) C(p).fac = ''; const M = G.C.filter(x => x && !x.dead && x.fac === f); if (!M.length) delete G.fac[f]; else if (G.fac[f] && G.fac[f].lead === t) G.fac[f].lead = M.sort((a, b) => b.pw - a.pw)[0].i; if (!quiet) news(`${c.short}退出「${f}」`, c.cap, 0, [t]); relink(); }

// ---------------------------- 宣战与和平 ----------------------------
// 无条件宣战：任何时候、对任何国家，不需要理由、点数或条约许可
function declare(a, b) {
  if (a === b || isWar(a, b) || C(a).dead || C(b).dead) return; const A = C(a), B = C(b);
  if (A.fac && A.fac === B.fac) leaveFac(a, 1); if (A.ov === b) A.ov = 0; if (B.ov === a) B.ov = 0; relink();
  const broke = (A.nap[b] || 0) > G.day; delete A.nap[b]; delete B.nap[a]; if (broke) A.st -= 4; addRel(a, b, -80);
  const SA = [a, ...puppets(a)], SB = new Set([b, ...puppets(b)]); if (B.ov) SB.add(B.ov);
  const root = B.ov || b, f = C(root).fac; for (const c of G.C) if (c && !c.dead && c.i !== a && !SA.includes(c.i)) if ((f && c.fac === f) || c.guar.includes(b)) { if (c.i === G.me && !SB.has(c.i)) hook('call', {ally: b, foe: a}); else { SB.add(c.i); for (const p of puppets(c.i)) SB.add(p); } }
  for (const x of SA) for (const y of SB) if (x !== y) setWar(x, y, 1);
  if (A.fac || A.ov) for (const c of G.C) if (c && !c.dead && !SA.includes(c.i) && !SB.has(c.i) && ((A.fac && c.fac === A.fac) || c.i === A.ov)) { if (c.i === G.me) hook('call', {ally: a, foe: b}); else if (c.ov || c.i === A.ov || rnd() < .72) for (const y of [b, ...puppets(b)]) if (!ally(c.i, y)) setWar(c.i, y, 1); }
  B.ws = Math.min(100, B.ws + 12); relink(); news(`${A.short}向${B.short}宣战`, B.cap, 2, [a, b]); hook('war', {a, b});
  for (const x of G.A) if (x.o === G.me && x.auto === 0 && (a === G.me || b === G.me) && C(G.me).flags.auto !== 0) x.auto = 2;
}
function callToArms(t, foe) { setWar(t, foe, 1); for (const p of puppets(t)) if (p !== foe) setWar(p, foe, 1); for (const p of puppets(foe)) if (p !== t && !ally(t, p)) setWar(t, p, 1); relink(); }
// kind: line=按实际战线划界  white=恢复原状
function peace(a, b, kind) {
  const grp = x => { const f = C(x).fac; const L = f && G.fac[f] && G.fac[f].lead === x ? side(x) : [x, ...puppets(x)]; return x === G.me || C(x).ov === G.me ? L : L.filter(q => q !== G.me && C(q).ov !== G.me); }, PA = grp(a), PB = grp(b), cl = G.cells, inA = new Uint8Array(256), inB = new Uint8Array(256); PA.forEach(x => inA[x] = 1); PB.forEach(x => inB[x] = 1);
  for (let i = 0; i < NC; i++) { const c = cl[2 * i], o = cl[2 * i + 1]; if (c !== o && ((inA[c] && inB[o]) || (inB[c] && inA[o]))) { if (kind === 'line') cl[2 * i + 1] = c; else cl[2 * i] = o; } }
  for (const x of PA) for (const y of PB) { if (isWar(x, y)) { setWar(x, y, 0); C(x).nap[y] = C(y).nap[x] = G.day + 200; } } syncR(); news(`${C(a).short}与${C(b).short}停战${kind === 'line' ? '，以实际战线为界' : '，恢复战前边界'}`, C(a).cap, 2, [a, b]); after(); if (G.me && a !== G.me && b !== G.me) for (const [q, l] of [[a, b], [b, a]]) if (isWar(G.me, q) && ally(G.me, l)) hook('offer', {from: q, kind: 'line'});
}
function syncR() { for (let r = 1; r <= W.n; r++) { const i = W.R[r].cell * 2; G.rCtl[r] = G.cells[i]; G.rOwn[r] = G.cells[i + 1]; } allDirty = anyDirty = true; }
function after() { relink(); countCells();
  // 只剩乡野、一座城都没有的残国：余地并入所在省城的主人
  const hasCity = new Uint8Array(256); for (let r = 1; r <= W.n; r++) hasCity[G.rOwn[r]] = 1; const rest = new Uint8Array(256); let any = 0; for (const c of G.C) if (c && !c.dead && c.cells && !hasCity[c.i]) rest[c.i] = any = 1;
  if (any) { const cl = G.cells; for (let i = 0; i < NC; i++) if (rest[cl[2 * i + 1]] || rest[cl[2 * i]]) { const o = G.rOwn[W.pid[i]]; if (rest[cl[2 * i + 1]]) cl[2 * i + 1] = o; if (rest[cl[2 * i]]) cl[2 * i] = cl[2 * i + 1]; } syncR(); countCells(); }
  tally(); for (const c of G.C) if (c && !c.dead && !c.cells) kill(c.i); fixCaps(); G.scan = true; hook('map'); }
function fixCaps() { for (const c of G.C) if (c && !c.dead && (!c.cap || (G.rOwn[c.cap] !== c.i))) { let b = 0, v = -1; for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === c.i) { const q = W.R[r].w * (G.rCtl[r] === c.i ? 1 : .01) * (G.core[r].includes(c.i) ? 2 : 1); if (q > v) { v = q; b = r; } } if (b) c.cap = b; } }
function kill(t) { const c = C(t); if (c.dead) return; if (c.fac) leaveFac(t, 1); c.dead = true; for (let i = 1; i < W.tags.length; i++) { G.war[t << 8 | i] = G.war[i << 8 | t] = 0; } for (const p of puppets(t)) C(p).ov = 0; G.A = G.A.filter(a => a.o !== t); c.foc = null; c.q = []; c.b = []; c.ov = 0; G.scan = true; if (t === G.me) hook('defeat'); }
function cede(r, t) { const R = W.R[r], cl = G.cells, old = G.rOwn[r]; for (let y = R.bb[1]; y <= R.bb[3]; y++) for (let x = R.bb[0]; x <= R.bb[2]; x++) { const i = y * GW + x; if (W.pid[i] === r && cl[2 * i + 1] === old) { if (cl[2 * i] === old) cl[2 * i] = t; cl[2 * i + 1] = t; } } G.rOwn[r] = t; G.rCtl[r] = cl[R.cell * 2]; C(t).dead = false; allDirty = anyDirty = true; G.scan = true; }
function absorb(l, w) { // 吞并：各占领者保留已控制部分，其余归 w
  const cl = G.cells; for (let i = 0; i < NC; i++) { const c = cl[2 * i], o = cl[2 * i + 1]; if (o === l) { const n = c !== l && c && isWar(c, l) ? c : w; cl[2 * i + 1] = n; if (c === l) cl[2 * i] = n; } else if (c === l) cl[2 * i] = o; } syncR(); kill(l); after(); }
function makePuppet(l, w, keep) { const cl = G.cells, c = C(l), O = C(w);
  if (keep) { for (let i = 0; i < NC; i++) if (cl[2 * i + 1] === l && cl[2 * i] !== l) cl[2 * i + 1] = cl[2 * i]; syncR(); tally(); fixCaps(); if (c.dead || !c.cells || !G.rOwn.includes(l)) return absorb(l, w); } const cw = new Uint8Array(W.n + 1); for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === l && G.rCtl[r] !== l) { const o = G.rCtl[r]; if (G.core[r].includes(o) && !G.core[r].includes(l) || (G.core[r].includes(o) && o === w)) cw[r] = o; }
  for (let i = 0; i < NC; i++) { if (cl[2 * i + 1] === l) { const q = cw[W.pid[i]]; if (q) cl[2 * i] = cl[2 * i + 1] = q; else cl[2 * i] = l; } else if (cl[2 * i] === l) cl[2 * i] = cl[2 * i + 1]; }
  for (let i = 1; i < W.tags.length; i++) if (isWar(l, i)) setWar(l, i, 0); if (c.fac) leaveFac(l, 1); c.ov = O.ov || w; c.fac = O.fac; c.ideo = O.ideo; syncR(); relink(); for (const e of enemies(w)) if (e !== l && !ally(l, e)) setWar(l, e, 1); news(`${c.short}成为${O.short}的附庸`, c.cap, 2, [l, w]); after(); }
function liberate(x, by) { const X = C(x); if (!X.dead && !X.ov) return; let n = 0; for (let r = 1; r <= W.n; r++) if (G.core[r].includes(x) && (G.rCtl[r] === by || ally(by, G.rCtl[r])) && G.rOwn[r] !== x && !(G.core[r].includes(G.rOwn[r]) && G.core[r].length > 1 && G.rOwn[r] === by && W.R[r].id === C(by).cap)) { const o = G.rCtl[r]; cedeForce(r, x); n++; } if (X.dead && !n) return; X.dead = false; X.ov = 0; X.eq += 200; X.mp += 5; fixCaps(); for (let k = 0; k < 2; k++) if (X.cap) addArmy(x, X.cap, {inf: 3}); if (n) news(`${X.short}宣告独立`, X.cap, 2, [x, by]); after(); }
function cedeForce(r, t) { const R = W.R[r], cl = G.cells; for (let y = R.bb[1]; y <= R.bb[3]; y++) for (let x = R.bb[0]; x <= R.bb[2]; x++) { const i = y * GW + x; if (W.pid[i] === r) cl[2 * i] = cl[2 * i + 1] = t; } G.rOwn[r] = G.rCtl[r] = t; C(t).dead = false; allDirty = anyDirty = true; G.scan = true; }
function rebel(x) { const X = C(x); X.st = Math.max(0, X.st - 15); X.ws -= 8; const L = W.R.filter(R => R && G.rCtl[R.id] === x && G.core[R.id].some(q => q !== x && C(q).dead)); if (L.length && rnd() < .7) { const t = G.core[pick(L).id].find(q => q !== x && C(q).dead); spawnRebel(t, x); } }
function spawnRebel(t, from) { const X = C(t); if (!X.dead && X.cells) return; X.dead = false; if (t === T('SIB')) { for (const R of W.R) if (R && R.lon > 66 && R.lon < 118 && R.lat < 64 && R.a0 === 'RUS' && G.rCtl[R.id] === from) { cedeForce(R.id, t); G.core[R.id] = [t, T('RUS')]; } } else for (const R of W.R) if (R && G.core[R.id].includes(t) && G.rCtl[R.id] === from && R.id !== C(from).cap) cedeForce(R.id, t);
  countCells(); if (!X.cells) { X.dead = true; return; } X.ov = 0; X.eq = 400; X.mp = 15; X.ws = 80; fixCaps(); const L = W.R.filter(R => R && G.rCtl[R.id] === t); for (let k = 0; k < Math.min(7, 2 + L.length / 3); k++) addArmy(t, pick(L).id, {inf: 3}); relink(); declare(t, from); if (t === T('SIB') && !C(T('WHT')).dead) { X.fac = C(T('WHT')).fac = '白军联盟'; G.fac['白军联盟'] = {name: '白军联盟', lead: T('WHT')}; relink(); } after(); }
function checkCap() { for (const c of G.C) { if (!c || c.dead) continue; const foes = enemies(c.i); if (!foes.length) continue; const s = c.vp ? c.vpl / c.vp : 1, lim = .58 + (c.ws - 40) / 260 + (c.st - 50) / 400 + (c.exile ? .1 : 0); c.sur = clamp(s / lim, 0, 1); if (s < lim) continue; capitulate(c); return; } }
function capitulate(c) {
  const foes = enemies(c.i), sc = {}; for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === c.i && G.rCtl[r] !== c.i) { const o = G.rCtl[r], k = C(o).ov || o; sc[k] = (sc[k] || 0) + W.R[r].vp; } const w = +Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0] || foes[0];
  const home = new Set(); { const st = [c.cap]; home.add(c.cap); while (st.length) for (const [q] of W.nbr[st.pop()]) if (!home.has(q) && G.rOwn[q] === c.i && G.core[q].includes(c.i)) { home.add(q); st.push(q); } }
  const far = W.R.filter(R => R && G.rOwn[R.id] === c.i && G.rCtl[R.id] === c.i && !home.has(R.id)), pal = c.fac && G.C.some(x => x && !x.dead && x.i !== c.i && x.fac === c.fac && !x.ov && isWar(x.i, w));
  if (!c.exile && !c.ov && pal && far.filter(R => W.isl[R.id] !== W.isl[c.cap]).length >= 6) { // 本土沦陷，流亡海外继续作战
    const cl = G.cells; for (let i = 0; i < NC; i++) if (cl[2 * i + 1] === c.i && home.has(W.pid[i])) { const o = cl[2 * i]; const n = o !== c.i && isWar(o, c.i) ? o : w; cl[2 * i] = cl[2 * i + 1] = n; } G.A = G.A.filter(a => a.o !== c.i || far.some(R => R.id === regAt(a.x, a.y))); c.exile = 1; c.name = '自由' + c.short; c.short = '自由' + c.short; c.cap = 0; syncR(); after(); news(`${c.short}政府流亡海外，继续抵抗`, c.cap, 2, [c.i, w]); return; }
  news(`${c.short}投降`, c.cap, 2, [c.i, w]);
  if (w === G.me || (C(G.me) && C(w).ov === G.me)) { hook('conference', {loser: c.i, winner: G.me}); return; }
  const O = C(w); if (c.i === G.me) { absorb(c.i, w); return; }
  let kill_ = rnd() < (O.ideo === 'F' ? .55 : O.ideo === 'D' ? .12 : .35) + (c.reg < 8 ? .2 : 0) + (sum(W.R.filter(R => R && G.rOwn[R.id] === c.i && G.core[R.id].includes(w)), () => 1) > c.reg * .5 ? 1 : 0);
  const left = G.cells ? c.cells / Math.max(1, homeCells(c.i)) : 0; if (kill_ || c.ov) absorb(c.i, w); else makePuppet(c.i, w, left > .22);
}
function homeCells(t) { let n = 0; for (let r = 1; r <= W.n; r++) if (G.rOwn[r] === t) n += W.R[r].cells; return n; }
function nuke(t, r) { const c = C(t), R = W.R[r]; if (c.nuk < 1) return false; c.nuk--; const o = G.rCtl[r]; G.dev[r] = Math.min(.9, G.dev[r] + .6); G.civ[r] = G.civ[r] * .4 | 0; G.mil[r] = G.mil[r] * .4 | 0; G.fort[r] = 0; for (const a of G.A) if (Math.hypot(dxw(a.x - R.x), a.y - R.y) < 13) { a.str *= .25; a.org = 0; } const O = C(o); O.st -= 10; O.ws -= 8; O.lost += R.w * .02; news(`${c.short}向${cname(r)}投下核弹`, r, 2, [t, o]); hook('nuke', {r}); for (const x of G.C) if (x && !x.dead && x.i !== t) addRel(x.i, t, -12);
  if (O.ai && O.nuk > 0 && isWar(o, t)) { const L = W.R.filter(q => q && G.rCtl[q.id] === t).sort((a, b) => b.w - a.w); setTimeout(() => { if (G && !O.dead && O.nuk > 0 && L.length) nuke(o, L[(rnd() ** 2 * Math.min(8, L.length)) | 0].id); }, 1600); } return true; }
function bomb(t, r) { const c = C(t); if (c.air < 2 || c.eq < 80) return false; c.eq -= 80; const o = C(G.rCtl[r]), q = c.air / (c.air + o.air + 1); if (rnd() < q + .15) { if (rnd() < .5 && G.mil[r]) G.mil[r]--; else if (G.civ[r]) G.civ[r]--; else if (G.fort[r]) G.fort[r]--; o.st -= .6; o.ws += rnd() < .5 ? .4 : -.4; hook('boom', {r}); if (rnd() > q) c.air--; return 1; } c.air--; return 2; }

// ---------------------------- AI ----------------------------
const sidePw = t => { const f = C(t).fac, o = C(t).ov; let v = C(t).pw; for (const c of G.C) if (c && !c.dead && c.i !== t && ((f && c.fac === f) || c.i === o)) v += c.pw * .7; return v; };
function aiMonth(c) {
  const foes = enemies(c.i), war = foes.length > 0, fp = foePow(c.i);
  if (!c.foc) { const t = focusTree(c), L = Object.values(t).filter(F => canFocus(c, F)); if (L.length) { const h = G.opt.hist; const sc = F => { let s = rnd() * 6 + (F.com ? 3 : 6); const k = Object.keys(t).indexOf(F.id); if (h) s += Math.max(0, 5 - k * .12); if (/ideo:|leave|name:/.test(F.eff)) s -= G.opt.chaos > 1 ? 1 : 9; if (/indep/.test(F.eff) && G.opt.chaos < 2) s -= C(c.ov)?.sur > .4 ? 0 : 25; if (/reb:/.test(F.eff) && !war) s -= 8; if (/peace:/.test(F.eff)) s += war && c.sur > .3 ? 6 : -4; const m = F.eff.match(/(?:war|annex|ult|pup):(\w+)/); if (m) { const X = C(T(m[1])); if (X && !X.dead) { const k = (c.pw + (c.fac ? sum(side(c.i), q => C(q).pw) - c.pw : 0) * .5) / (sidePw(X.i) + 1); s += k < 1 ? -14 : k < 1.6 ? -3 : 2; if (war && fp > c.pw * .6) s -= 10; if (G.opt.chaos === 0) s -= 20; if (G.day < 60) s -= 5; if (G.era === 25 && G.opt.chaos < 2) s -= X.nuk > 3 ? 30 : 7; if (c.nap[X.i] > G.day) s -= 12; } } if (war && /mil|inf\+|arm|m\.(atk|def)/.test(F.eff)) s += 3; return s; }; let b = null, bs = -8; for (const F of L) { const s = sc(F); if (s > bs) { bs = s; b = F; } } if (b) c.foc = {id: b.id, left: b.days}; } }
  if (Object.keys(c.rs).length < 2) research(c, pick(['inf', 'art', 'arm', 'air', 'ind', 'ind', 'ele', 'nav', 'sec', ...(c.nciv > 60 ? ['nuk'] : [])]));
  if (war) { if (c.pp > 100 && c.law.rec < 3 && (c.mp < 15 || c.sur > .2)) { c.pp -= 100; c.law.rec++; } if (c.pp > 100 && c.law.eco < 2) { c.pp -= 100; c.law.eco++; } if (c.sur > .45 && c.law.rec < 4 && c.pp > 80) { c.pp -= 80; c.law.rec++; } }
  const want = 4 + c.nciv * .55 + c.nmil * .9 + (war ? 10 + fp * .5 : 0); let g = 0; while (c.dv + sum(c.q, q => q.n) < want && g++ < 6) { const k = rnd() < .16 && c.nmil > 8 ? 'arm' : rnd() < .2 && c.nmil > 4 ? 'mob' : 'inf'; if (!recruit(c, k, k === 'inf' ? 3 : 1) && !recruit(c, 'inf', 1)) break; }
  if (c.nmil > 6 && rnd() < .4) recruit(c, 'air'); if (c.nav > 2 && rnd() < .2) recruit(c, 'nav'); if (c.tech.nuk >= 5 && c.$ > 1500 && rnd() < .3) recruit(c, 'nuk');
  if (c.$ > 520) { const L = W.R.filter(R => R && G.rCtl[R.id] === c.i && G.core[R.id].includes(c.i)); if (L.length) for (let i = 0; i < 1 + c.$ / 450 && c.$ > 480; i++) build(c, L[(rnd() ** 2 * L.length) | 0].id, war && rnd() < .3 ? 'fort' : rnd() < (war ? .7 : .4) ? 'mil' : 'civ'); }
  if (G.era === 25 && war && c.nuk > 0 && c.sur > .55 && rnd() < .12) { const e = pick(foes), L = W.R.filter(R => R && G.rCtl[R.id] === e && G.core[R.id].includes(e)).sort((a, b) => b.w - a.w); if (L.length) nuke(c.i, L[(rnd() * Math.min(5, L.length)) | 0].id); }
  if (G.era !== 25 && war && c.nuk > 0 && rnd() < .4) { const e = foes.sort((a, b) => C(b).pw - C(a).pw)[0], L = W.R.filter(R => R && G.rCtl[R.id] === e && G.core[R.id].includes(e)).sort((a, b) => b.w - a.w); if (L.length) nuke(c.i, L[0].id); }
  if (war && rnd() < .3) { const e = pick(foes), L = W.R.filter(R => R && G.rCtl[R.id] === e && G.mil[R.id]); if (L.length && c.air > 5) bomb(c.i, pick(L).id); }
  // 久拖不决则停战
  for (const e of foes) { const E = C(e); c.wt = c.wt || {}; c.wt[e] = (c.wt[e] || 0) + 1; if (c.i < e || !E.ai) { if (c.wt[e] > 30 && rnd() < (c.wt[e] > 60 ? .1 : .03) && !c.ov && !E.ov && !(c.fac && E.fac && G.fac[c.fac]?.lead !== c.i)) { if (e === G.me) hook('offer', {from: c.i, kind: 'line'}); else { peace(c.i, e, 'line'); c.wt[e] = 0; } break; } } }
  // 主动扩张
  const ag = [0, .012, .06][G.opt.chaos] * (c.ideo === 'F' ? 3 : c.ideo === 'D' ? .25 : 1) * (G.era === 25 ? .5 : 1); if (!war && !c.ov && G.day > 90 && c.pw > 9 && rnd() < ag) { const nb = new Set(); for (let r = 1; r <= W.n; r++) if (G.rCtl[r] === c.i) for (const [q] of W.nbr[r]) { const o = G.rCtl[q]; if (o !== c.i && !ally(o, c.i) && !(c.nap[o] > G.day)) nb.add(o); } const L = [...nb].filter(o => { const O = C(o), s = O.fac ? sum(side(o), x => C(x).pw) : O.pw + (O.ov ? C(O.ov).pw : 0); if (O.nuk > 3 && G.opt.chaos < 2) return false; return c.pw > s * 1.5; }).sort((a, b) => relation(c.i, a) - relation(c.i, b)); if (L.length) declare(c.i, L[0]); }
  if (c.fac && G.fac[c.fac]?.lead === c.i && rnd() < .12) { const L = G.C.filter(x => x && !x.dead && !x.fac && !x.ov && relation(c.i, x.i) > 20); if (L.length) invite(c.i, pick(L).i); }
}

// ---------------------------- 事件 ----------------------------
const dateOf = d => new Date(G.t0 + d * 864e5), ymd = () => dateOf(G.day).toISOString().slice(0, 10);
function events() { const s = ymd(); for (const e of EVENTS[G.era]) { const k = e[0] + e[1]; if (G.fired[k] || s < e[0]) continue; G.fired[k] = 1; if (!G.opt.hist && e[2] !== '*' && T(e[2]) !== G.me) continue; if (dateOf(G.day) - new Date(e[0]) > 864e5 * 400) continue; const all = e[2] === '*' ? G.C.filter(c => c && !c.dead && c.nciv > 8).map(c => c.i) : [T(e[2])]; for (const t of all) { const c = C(t); if (!c || c.dead) continue; if (t === G.me) hook('event', {t, title: e[1], text: e[3], opt: e[4]}); else { const m = [...e[4][0].matchAll(/war:(\w+)/g)].map(x => T(x[1])), bad = m.length && m.every(x => C(x).dead || ally(t, x) || (C(x).fac && !isWar(t, x) && !enemies(t).some(q => C(q).fac === C(x).fac) && sidePw(x) > c.pw * 1.3 && G.fac[C(x).fac].lead !== x)) || (e[4][0].includes('war:') && c.sur > .35); if (!bad) apply(t, e[4][0].split('|')[1], e[1]); if (e[2] !== '*') news(e[1], c.cap, 1, [t]); } } }
  if (G.me && !C(G.me).dead && G.day % 47 === 23 && rnd() < .75) { const e = pick(RANDOM_EVENTS); hook('event', {t: G.me, title: e[0], text: e[1], opt: e[2]}); } }
function news(s, r, lv, who = []) { if (!G || G.booting) return; const me = who.includes(G.me); G.log.unshift({d: G.day, s, r, lv, me}); if (G.log.length > 400) G.log.pop(); hook('news', {s, r, lv, me}); }
const hooks = {}; function hook(k, v) { if (hooks[k]) hooks[k](v); }

// ---------------------------- 存档 ----------------------------
function pack() { const cl = G.cells, o = []; let p = -1, n = 0; for (let i = 0; i < NC; i++) { const v = cl[2 * i] << 8 | cl[2 * i + 1]; if (v === p && n < 65535) n++; else { if (n) o.push(p, n); p = v; n = 1; } } o.push(p, n); const s = {...G, cells: null, war: [...G.war].reduce((a, v, i) => (v && a.push(i), a), []), fr: null, civ: [...G.civ], mil: [...G.mil], fort: [...G.fort], dev: [...G.dev].map(x => +x.toFixed(2)), rOwn: null, rCtl: null}; return {rle: new Uint16Array(o), json: JSON.stringify(s, (k, v) => k === 'nd' || k === 'arm_' ? undefined : v)}; }
function unpack(s) { const g = JSON.parse(s.json), n = W.n + 1; G = g; g.cells = new Uint8Array(NC * 2); let i = 0; for (let k = 0; k < s.rle.length; k += 2) { const v = s.rle[k], a = v >> 8, b = v & 255; for (let q = s.rle[k + 1]; q--; i++) { g.cells[2 * i] = a; g.cells[2 * i + 1] = b; } } const w = new Uint8Array(65536); g.war.forEach(x => w[x] = 1); g.war = w; g.fr = new Uint8Array(65536); for (const k of ['civ', 'mil', 'fort']) g[k] = Uint8Array.from(g[k]); g.dev = Float32Array.from(g.dev); g.rOwn = new Uint8Array(n); g.rCtl = new Uint8Array(n); syncR(); relink(); rescan(); countCells(); tally(); return G; }

// ---------------------------- 点击玩法 ----------------------------
const clickGain = c => { const k = 1 + c.click * .5; return {$: (1.2 + c.nciv * .05) * k, eq: (.8 + c.nmil * .06) * k, mp: (.006 + c.pop * .000012) * k}; };
const clickCost = c => Math.round(120 * 1.65 ** c.click);
function produce(c) { const g = clickGain(c); c.$ += g.$; c.eq += g.eq; c.mp += g.mp; return g; }
// 炮火支援：点击敌方前沿，直接啃下一小块格子
function barrage(t, x, y) {
  const c = C(t), cx0 = Math.floor(x), cy0 = Math.floor(y), cost = 5 + c.click; if (c.eq < cost) return -1; const cl = G.cells, r = 2.4 + .22 * c.click + .15 * c.tech.art, Q = Math.ceil(r); let n = 0, hit = 0;
  for (let pass_ = 0; pass_ < 3; pass_++) { const L = []; for (let j = -Q; j <= Q; j++) for (let i = -Q; i <= Q; i++) { if (i * i + j * j > r * r) continue; const X = wx(cx0 + i), Y = clamp(cy0 + j, 1, GH - 2), k = Y * GW + X, o = cl[2 * k]; if (!o || !isWar(t, o)) continue; hit = 1; let nb = 0; for (const q of [X ? k - 1 : k + GW - 1, X < GW - 1 ? k + 1 : k - GW + 1, k - GW, k + GW]) if (cl[2 * q] && pass(t, cl[2 * q])) nb++; if (!nb) continue; const D = powAt(foeS[t] || [], slots.def, X, Y), R = W.R[W.pid[k]]; if (rnd() < (.3 + .16 * nb) / (1 + D * .07) / TDEF[R.terr] / (1 + G.fort[R.id] * .12)) L.push(k); } for (const k of L) { const o = cl[2 * k + 1], b = cl[2 * k]; flip(k, o !== t && o !== b && !C(o).dead && isWar(o, b) && pass(t, o) ? o : t); n++; } }
  if (!hit) return -2; c.eq -= cost; for (const a of G.A) if (isWar(t, a.o) && Math.abs(dxw(a.x - x)) < 9 && Math.abs(a.y - y) < 9) { a.org = Math.max(0, a.org - .02 - .004 * c.click); a.str -= .002; } return n;
}
