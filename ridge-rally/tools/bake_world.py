"""World bake: track centre-line, terrain, far mountains, ecology and trackside props.
usage: bake_world.py <out dir> [debug dir]"""
import sys, json, math, os, numpy as np
from scipy import ndimage as N
from scipy.spatial import cKDTree
OUT = sys.argv[1]; DBG = sys.argv[2] if len(sys.argv) > 2 else None; rng = np.random.default_rng(2027)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lerp = lambda a, b, t: a + (b - a) * t
# ------------------------------------------------------------------ track:  (length, radius(+left,0 straight), grade %)
SEG = [('forest', [(130, 0, 0), (100, 170, 1.5), (60, 0, 2), (105, -120, 3), (55, 0, 1), (100, 100, 3), (55, 0, -3), (90, -85, -2), (50, 0, 1), (105, 135, 3), (90, 0, 2)]),
       ('valley', [(150, 330, 3), (120, 0, 4), (150, -240, -4), (140, 0, -3), (130, 190, 1), (150, 0, 2.5), (60, 0, 0)]),
       ('bridge', [(248, 0, 0), (40, 0, 1)]),
       ('rain',   [(105, -170, 3), (70, 0, 5), (110, 88, 3), (45, 0, 2), (95, -72, 5), (70, 0, -3), (125, 125, -2), (90, -92, 4), (100, 0, 4)]),
       ('ridge',  [(150, 160, 5), (90, 0, 6.5), (84, -27, 5), (165, 420, 7), (84, 27, 5), (130, -300, 7), (72, -46, 5), (60, 0, 7), (78, 48, 5), (110, -190, 6), (120, 120, 5), (100, 0, 3)]),
       ('tunnel', [(60, 0, 1), (330, 480, 1), (40, 0, 0)]),
       ('snow',   [(130, -150, 3), (90, 0, 4.5), (110, 92, 4), (60, 0, 1), (125, -98, -3), (90, 0, 3), (130, 130, -2.5), (140, -210, 2), (150, 0, 0), (160, 0, 0)])]
DS = 2.0; k = []; g = []; zone = []; ZB = [0]
for zi, (_, sg) in enumerate(SEG):
    for L, r, gr in sg: n = int(round(L / DS)); k += [0 if r == 0 else 1 / r] * n; g += [gr / 100] * n; zone += [zi] * n
    ZB.append(len(k) * DS)
k = N.gaussian_filter1d(np.array(k, float), 7, mode='nearest'); g = N.gaussian_filter1d(np.array(g, float), 13, mode='nearest'); n = len(k); s = np.arange(n) * DS; LEN = (n - 1) * DS
br0, br1 = ZB[2], ZB[2] + 248; tn0, tn1 = ZB[5] + 60, ZB[5] + 390
hd = np.cumsum(k) * DS; hd -= hd[0]; x = np.cumsum(np.sin(hd)) * DS; z = np.cumsum(np.cos(hd)) * DS       # heading 0 = +z, positive curvature = left = +x
y = 300 + np.cumsum(g) * DS
for c, h, w in ((820, 2.1, 15), (1130, 2.5, 17), (1490, 1.7, 14), (2330, 1.5, 13), (2690, 1.8, 14), (3560, .7, 13), (4960, 1.9, 15), (5240, 2.0, 16)): y += h * np.exp(-((s - c) / w) ** 2 / 2)   # crests
bank = N.gaussian_filter1d(np.clip(k * 9.5, -.10, .10), 6); bank *= 1 - ss(br0 - 40, br0 - 5, s) * (1 - ss(br1 + 5, br1 + 40, s))
hw = np.interp(s, [0, ZB[4] - 20, ZB[4] + 60, ZB[6] - 40, ZB[6] + 60, LEN], [5.2, 5.2, 4.8, 4.8, 5.2, 5.2]); hw = lerp(hw, 4.95, ss(br0 - 40, br0, s) * (1 - ss(br1, br1 + 40, s)))
T = np.stack([x, y, z], 1); lx, lz = np.cos(hd), -np.sin(hd)    # left vector
pts = np.stack([x, z], 1); d2 = cKDTree(pts); bad = [(i, j) for i, j in d2.query_pairs(26) if abs(i - j) > 45]; print('length', LEN, 'zones', ZB, 'y', y.min(), y.max(), 'self-proximity pairs', len(bad))
# ------------------------------------------------------------------ terrain
def fbm(X, Z, f, o, seed, ridged=False, gain=.5):
    r = np.random.default_rng(seed); out = 0; a = 1; tot = 0
    for i in range(o):
        P = r.normal(size=(256, 256)).astype(np.float32); c = r.random(2) * 256; th = r.random() * 6.28; u = (X * math.cos(th) + Z * math.sin(th)) * f + c[0]; v = (-X * math.sin(th) + Z * math.cos(th)) * f + c[1]
        q = N.map_coordinates(P, [np.mod(v, 256), np.mod(u, 256)], order=3, mode='grid-wrap'); q = (1 - 2 * np.abs(np.clip(q, -1, 1))) if ridged else q; out = out + a * q; tot += a; a *= gain; f *= 2.03
    return out / tot
CELL = 2.5; PAD = 330; x0, z0 = x.min() - PAD, z.min() - 150; W = int((x.max() + PAD - x0) / CELL / 64 + 1) * 64; H = int((z.max() + 300 - z0) / CELL / 64 + 1) * 64; print('grid', W, H, W * CELL, H * CELL)
gx = x0 + np.arange(W + 1) * CELL; gz = z0 + np.arange(H + 1) * CELL; X, Z = np.meshgrid(gx, gz); Q = np.stack([X.ravel(), Z.ravel()], 1)
rx, rz = np.interp((br0 + br1) / 2, s, x), np.interp((br0 + br1) / 2, s, z); rh = np.interp((br0 + br1) / 2, s, hd); ry = np.interp((br0 + br1) / 2, s, y) - 56
def river_d(X, Z): a = (X - rx) * math.cos(rh) - (Z - rz) * math.sin(rh); b = (X - rx) * math.sin(rh) + (Z - rz) * math.cos(rh); return np.abs(b + 26 * np.sin(a / 95) * ss(20, 160, np.abs(a))), a
def musgrave(X, Z, f, o, seed, H=.92, off=1.0, gain=2.0):
    r = np.random.default_rng(seed); w = 1.; out = 0; amp = 1.
    for i in range(o):
        P = N.gaussian_filter(r.normal(size=(256, 256)), .6, mode='wrap'); P /= P.std() * 2.5; c = r.random(2) * 256; th = r.random() * 6.28; u = (X * math.cos(th) + Z * math.sin(th)) * f + c[0]; v = (-X * math.sin(th) + Z * math.cos(th)) * f + c[1]
        q = off - np.abs(N.map_coordinates(P, [np.mod(v, 256), np.mod(u, 256)], order=3, mode='grid-wrap')); q = np.maximum(q, 0) ** 2 * w; w = np.clip(q * gain, 0, 1); out = out + q * amp; amp *= 2.07 ** -H; f *= 2.07
    return out
def massif(X, Z):
    wx = X + 120 * fbm(X, Z, 1 / 900, 2, 5); wz = Z + 120 * fbm(X, Z, 1 / 900, 2, 6); return 120 + 400 * np.clip(musgrave(wx, wz, 1 / 1750, 8, 7), 0, 3) * (1 + .35 * fbm(X, Z, 1 / 4200, 2, 8))
# side profiles: slope near (0-14 m), slope far, for left / right; keyed along s
KEY = np.array([0, 300, 620, 860, 1050, 1400, 1700, br1 + 20, br1 + 200, 2500, 2800, ZB[4], 3080, 3200, 3700, 4000, ZB[5], ZB[5] + 60, ZB[6], ZB[6] + 150, 4900, 5200, 5500, LEN])
Ln = np.array([.42, .62, .36, .50, .44, .30, .10, .05, -.34, -.42, .30, .80, .75, .30, .30, .9, 1.0, 1.0, -.2, -.45, -.50, .2, -.40, .2]); Lf = np.array([.36, .46, .40, .42, .38, .30, .05, -.1, -.38, -.42, .30, .62, .75, .55, .55, .8, .9, .9, -.3, -.55, -.55, .1, -.45, .1])
Rn = np.array([.30, .10, .45, .16, -.30, -.42, -.1, .1, .46, .50, -.20, -.55, -.60, .3, .3, -.60, -.4, .9, .5, .46, .5, .42, .4, .3]); Rf = np.array([.30, .22, .42, .10, -.36, -.34, -.1, .1, .40, .46, -.32, -.62, -.70, .45, .45, -.75, -.6, .9, .5, .5, .55, .46, .4, .3])
prof = {a: np.interp(s, KEY, b) for a, b in (('Ln', Ln), ('Lf', Lf), ('Rn', Rn), ('Rf', Rf))}
lift = 70 * ss(tn0 - 6, tn0 + 45, s) * (1 - ss(tn1 - 45, tn1 + 6, s))     # mountain over the tunnel
print('kd...'); sub = np.arange(0, n, 3); tree = cKDTree(pts[sub]); K = 20; dist, idx = tree.query(Q, k=K, workers=4); dist = np.maximum(dist, .3); w = 1 / dist ** 3.2; w *= np.clip(1 - (dist / (dist[:, -1:] * 1.02)) ** 4, 0, 1); w /= w.sum(1, keepdims=True); hs = np.zeros(len(Q))
for j in range(K):
    i = sub[idx[:, j]]; dx, dz = Q[:, 0] - x[i], Q[:, 1] - z[i]; lat = dx * lx[i] + dz * lz[i]; e = np.maximum(dist[:, j] - hw[i] - 1.8, 0); L = lat > 0; sm = np.clip(.5 + lat / 16, 0, 1); nr = lerp(prof['Rn'][i], prof['Ln'][i], sm); fr = lerp(prof['Rf'][i], prof['Lf'][i], sm)
    hs += w[:, j] * (y[i] + lift[i] + nr * np.minimum(e, 14) + fr * 120 * (1 - np.exp(-np.maximum(e - 14, 0) / 120)) * (1.15))
D = dist[:, 0].reshape(X.shape); hs = hs.reshape(X.shape); hs = lerp(hs, N.gaussian_filter(hs, 9), ss(26, 70, D)); hs = lerp(hs, N.gaussian_filter(hs, 26), ss(80, 170, D))
# exact nearest sample (all samples) for road frame
dn, ni = cKDTree(pts).query(Q, workers=4); D = dn.reshape(X.shape); NI = ni.reshape(X.shape)
rough = fbm(X, Z, 1 / 46, 5, 11); big = fbm(X, Z, 1 / 170, 4, 12); mon = massif(X, Z); h = hs + rough * 3.4 * ss(6, 34, D) + big * 15 * ss(20, 130, D); far = ss(130, 430, D); h = lerp(h, np.maximum(mon, h * .35 + mon * .65), far)
# craggy strata where it is steep
gy, gxx = np.gradient(N.gaussian_filter(h, 2), CELL); steep = ss(.62, 1.05, np.hypot(gxx, gy)); st = 5.5; tq = h / st + .5 * fbm(X, Z, 1 / 60, 3, 14); fr = tq - np.floor(tq); h = h + steep * ss(9, 20, D) * ((np.floor(tq) + ss(.25, .75, fr)) - tq) * st * .75 + steep * ss(8, 18, D) * fbm(X, Z, 1 / 13, 3, 15, True) * 1.7
rd, ra = river_d(X, Z); canyon = ry - 3.2 + 3.0 * ss(9, 24, rd) + 60 * ss(20, 112, rd) ** .8 * (1 + .12 * rough) + np.maximum(rd - 112, 0) * .9 + rough * 2.2 * ss(18, 40, rd) + 4.5 * fbm(X, Z, 1 / 15, 3, 16, True) * ss(26, 50, rd) * (1 - ss(95, 118, rd)); onbr = (s[NI] > br0 - 2) & (s[NI] < br1 + 2) & (D < 30); h = np.minimum(h, canyon)
# valley lake to the right of the golden valley
iL = int(1290 / DS); lakex, lakez = x[iL] - lx[iL] * 215, z[iL] - lz[iL] * 215; laky = y[iL] - 62; dl = np.hypot((X - lakex) / 1.0, (Z - lakez) / 1.7) + 24 * fbm(X, Z, 1 / 90, 3, 17); h = lerp(h, np.minimum(h, laky + (dl - 118) * .16), 1 - ss(150, 215, dl)); 
# carve the road bench
bench = ((s[NI] < br0 - 1) | (s[NI] > br1 + 1)) & ((s[NI] < tn0 + 1) | (s[NI] > tn1 - 1)); lat = (X - x[NI]) * lx[NI] + (Z - z[NI]) * lz[NI]; al = np.abs(lat); RY = y[NI] + lat * np.tan(bank[NI]) * np.clip(1 - (al - hw[NI]) / 4, 0, 1); shoulder = RY - .10 * ss(0, 2.5, al - hw[NI]); t = ss(0, 1, (np.where(D < 60, al, 99) - hw[NI] - 2.2) / 7.5); h = np.where(bench & (D < 22), lerp(shoulder, h, t), h)
ribbon = bench & (al < hw[NI] + 2.6) & (D < 16); hr = h.copy(); h_mesh = np.where(ribbon, h - .45 * (1 - ss(.6, 2.6, al - hw[NI])), h)
tun = (s[NI] >= tn0 - 1) & (s[NI] <= tn1 + 1) & (al < 9) & (D < 12); print('height', h.min(), h.max())
hmin = float(np.floor(h_mesh.min()) - 1); hs_ = 1 / 64.; assert (h_mesh.max() - hmin) / hs_ < 65535 or True; HS = max(hs_, (h.max() - hmin + 2) / 65000); np.round((h_mesh - hmin) / HS).astype('<u2').tofile(OUT + '/height.bin')
# ------------------------------------------------------------------ ecology
nrmY = 1 / np.sqrt(1 + sum(q * q for q in np.gradient(h, CELL))); cov = fbm(X, Z, 1 / 55, 4, 21); cov2 = fbm(X, Z, 1 / 21, 3, 22)
def samp(F, px, pz): return N.map_coordinates(F, [(pz - z0) / CELL, (px - x0) / CELL], order=1, mode='nearest')
def scatter(cell, reach, seed):
    r = np.random.default_rng(seed); u, v = np.meshgrid(np.arange(x0, gx[-1], cell), np.arange(z0, gz[-1], cell)); px = u.ravel() + r.random(u.size) * cell; pz = v.ravel() + r.random(u.size) * cell; d, i = cKDTree(pts).query(np.stack([px, pz], 1), workers=4); m = d < reach; return px[m], pz[m], d[m], i[m], r
TY = ['spruceA', 'spruceB', 'spruceC', 'pine', 'oak', 'maple', 'aspen', 'sapling', 'bushA', 'bushB', 'fern', 'rock0', 'rock1', 'rock2', 'rock3', 'log', 'stump', 'twigs', 'flowerA', 'flowerB', 'flowerC']; TI = {t: i for i, t in enumerate(TY)}
inst = []    # x y z yaw scale type tint tilt
def emit(px, py, pz, ty, sc, tint, yaw=None, sink=0.): m = len(px); inst.append(np.stack([px, py - sink, pz, rng.random(m) * 6.283 if yaw is None else yaw, sc, ty, tint], 1))
# palette rows: 0 deep green 1 fresh green 2 yellow-green 3 gold 4 orange 5 rust-red 6 blue-spruce 7 olive
zs = lambda i: s[i]
def mixz(i, cols): return np.stack([np.interp(s[i], [0, ZB[1] - 60, ZB[1] + 90, ZB[2] - 60, ZB[2] + 60, ZB[3] - 40, ZB[3] + 120, ZB[4] - 60, ZB[4] + 120, ZB[5], ZB[6], ZB[6] + 220, LEN], c) for c in cols], 1)
SPM = [  # forest..     valley..      bridge        rain         ridge              snow        columns = species prob along s
    [.17, .16, .08, .10, .30, .34, .40, .38, .24, .30, .30, .44, .46], [.13, .14, .05, .08, .20, .24, .28, .24, .20, .24, .24, .32, .32], [.08, .08, .06, .06, .08, .08, .10, .10, .10, .10, .12, .16, .18], [.08, .06, .03, .04, .04, .06, .06, .06, .10, .08, .06, .0, .0],
    [.24, .20, .22, .20, .14, .10, .06, .08, .14, .12, .12, .03, .01], [.18, .24, .36, .34, .14, .10, .05, .08, .14, .10, .10, .03, .01], [.12, .12, .20, .18, .10, .08, .05, .06, .08, .06, .06, .02, .02]]
AUT = [.16, .26, .72, .66, .36, .14, .05, .06, .26, .24, .30, .45, .5]; SNOWT = 0
px, pz, d, i, r = scatter(4.1, 300, 31); al_ = d - hw[i]; sl = samp(nrmY, px, pz); c = samp(cov, px, pz); dens = np.clip(.62 + .9 * c + .25 * (1 - ss(6, 30, al_)), 0.06, .97) * lerp(1, .34, ss(70, 240, d)); valley = ss(ZB[1], ZB[1] + 150, s[i]) * (1 - ss(ZB[2] - 100, ZB[2], s[i])); lat_ = (px - x[i]) * lx[i] + (pz - z[i]) * lz[i]; dens *= 1 - .55 * valley * (lat_ < 0) ; rdg = ss(ZB[4] - 50, ZB[4] + 60, s[i]) * (1 - ss(ZB[5] - 60, ZB[5], s[i])); dens *= 1 - .30 * rdg; dens *= 1 - .35 * ss(ZB[6] + 50, ZB[6] + 250, s[i])
hy = samp(h, px, pz); near_br = (s[i] > br0 - 8) & (s[i] < br1 + 8) & (d < 26); wet = (hy < laky + 1.2) & (np.hypot(px - lakex, (pz - lakez) / 1.7) < 230) | (samp(rd, px, pz) < 26); port = ((np.abs(s[i] - tn0) < 16) | (np.abs(s[i] - tn1) < 16)) & (d < 17)
ok = (r.random(len(px)) < dens) & (al_ > 3.9 + 1.6 * r.random(len(px))) & (sl > .66) & ~near_br & ~wet & ~port; px, pz, d, i, hy, al_ = (q[ok] for q in (px, pz, d, i, hy, al_))
pr = mixz(i, SPM); pr /= pr.sum(1, keepdims=True); cl = .5 + .5 * np.clip(samp(cov2, px, pz) * 1.4 + samp(cov, px, pz) * .5, -1, 1); u = np.clip(.62 * r.random(len(px)) + .38 * cl, 0, .9999); ty = (u[:, None] > np.cumsum(pr, 1)).sum(1).clip(0, 6)
# minimum spacing for crowns
R_ = np.array([3.0, 3.1, 2.2, 2.6, 4.4, 4.3, 2.8])[ty]; tr = cKDTree(np.stack([px, pz], 1)); keep = np.ones(len(px), bool); order = np.argsort(d); nb = tr.query_ball_point(np.stack([px, pz], 1), R_ * .92)
for q in order:
    if keep[q]:
        for m in nb[q]:
            if m != q: keep[m] = keep[m] and m == q or (keep[m] and False)
px, pz, d, i, hy, ty, al_ = (q[keep] for q in (px, pz, d, i, hy, ty, al_)); aut = np.interp(s[i], [0, ZB[1] - 60, ZB[1] + 90, ZB[2] - 60, ZB[2] + 60, ZB[3] - 40, ZB[3] + 120, ZB[4] - 60, ZB[4] + 120, ZB[5], ZB[6], ZB[6] + 220, LEN], AUT); a = r.random(len(px)) < aut; v = r.random(len(px)); tint = np.where(ty < 4, np.where(v < .35, 6, 0), np.where(a, np.select([v < .42, v < .78], [3, 4], 5), np.select([v < .42, v < .8], [1, 0], 2)))
sc = .78 + .46 * r.random(len(px)); big_ = al_ < 6; sc[big_] *= .9; emit(px, hy, pz, ty, sc, tint, sink=.15); trees = (px, pz, ty, sc, d, i); print('trees', len(px))
def under(cell, reach, seed, f, types, probs, smin, smax, lo, tints, sink=.05, slope=.6):
    px, pz, d, i, r = scatter(cell, reach, seed); al_ = d - hw[i]; hy = samp(h, px, pz); ok = (r.random(len(px)) < f(px, pz, al_, s[i])) & (al_ > lo) & (samp(nrmY, px, pz) > slope) & ~((s[i] > br0 - 4) & (s[i] < br1 + 4) & (d < 24)) & ~((s[i] > tn0 - 10) & (s[i] < tn1 + 10) & (d < 13)) & (samp(rd, px, pz) > 15) & (hy > laky + .5); px, pz, i, hy = px[ok], pz[ok], i[ok], hy[ok]; ty = r.choice([TI[t] for t in types], len(px), p=probs); emit(px, hy, pz, ty, smin + (smax - smin) * r.random(len(px)) ** 1.4, r.choice(tints, len(px)), sink=sink); print(types[0], len(px))
snow = lambda s_: ss(ZB[6] - 20, ZB[6] + 160, s_)
under(2.1, 34, 41, lambda a, b, e, q: np.clip(.36 + .8 * samp(cov2, a, b), .03, .85) * (1 - ss(12, 28, e) * .8) * (1 - .62 * snow(q)), ['bushA', 'bushB', 'sapling'], [.44, .44, .12], .55, 1.35, 2.1, [1, 1, 2, 0, 7])
under(1.35, 20, 42, lambda a, b, e, q: np.clip(.16 + .8 * samp(cov2, a + 40, b), 0, .7) * (1 - ss(6, 16, e)) * (1 - .97 * snow(q)) * lerp(1, .25, ss(ZB[1], ZB[1] + 100, q) * (1 - ss(ZB[2], ZB[3], q))), ['fern'], [1], .55, 1.25, 1.7, [1, 0, 2])
under(3.4, 46, 43, lambda a, b, e, q: np.clip(.10 + .55 * samp(cov2, a, b + 70), .02, .5) + .22 * ss(ZB[4], ZB[4] + 60, q) * (1 - ss(ZB[5], ZB[6], q)), ['rock0', 'rock1', 'rock2', 'rock3'], [.35, .3, .25, .1], .22, 1.9, 2.6, [0], .12, .35)
under(1.6, 9.5, 44, lambda a, b, e, q: .12 + 0 * e, ['rock0', 'rock1', 'rock2'], [.4, .3, .3], .06, .22, .5, [0], .02)
under(9, 30, 45, lambda a, b, e, q: .42 * (1 - snow(q)), ['log', 'stump', 'twigs'], [.3, .25, .45], .7, 1.2, 3.4, [0], .06)
under(1.5, 17, 46, lambda a, b, e, q: np.clip(.8 * samp(cov2, a + 90, b + 30) - .05, 0, .5) * (1 - snow(q)), ['flowerA', 'flowerB', 'flowerC'], [.42, .26, .32], .7, 1.2, 1.4, [0])
I = np.concatenate(inst); I = I[np.argsort(I[:, 5], kind='stable')]; q = np.zeros(len(I), dtype=[('x', '<f4'), ('y', '<f4'), ('z', '<f4'), ('yaw', 'u1'), ('sc', 'u1'), ('ty', 'u1'), ('ti', 'u1')])
q['x'], q['y'], q['z'] = I[:, 0], I[:, 1], I[:, 2]; q['yaw'] = (I[:, 3] / 6.2832 * 255).astype(int); q['sc'] = np.clip(I[:, 4] * 100, 1, 255).astype(int); q['ty'] = I[:, 5].astype(int); q['ti'] = I[:, 6].astype(int); q.tofile(OUT + '/plants.bin'); print('instances', len(q), q.nbytes // 1024, 'KB')
# canopy cover -> ambient occlusion / dappled ambience
can = np.zeros_like(h); jx = ((trees[0] - x0) / CELL).astype(int); jz = ((trees[1] - z0) / CELL).astype(int); np.add.at(can, (jz.clip(0, H), jx.clip(0, W)), np.array([.8, .9, .45, .7, 1.7, 1.7, .9])[trees[2]] * trees[3] ** 2); can = N.gaussian_filter(can, 1.9) * 3.4; can = 1 - np.exp(-can * 1.5); valleyness = np.clip((N.gaussian_filter(h, 14) - h) / 14, 0, 1)
M = np.stack([np.clip(D / 64, 0, 1), s[NI] / LEN, can, np.clip(valleyness, 0, 1)], -1)[::2, ::2]; (np.clip(M, 0, 1) * 255).astype('u1').tofile(OUT + '/map.bin'); mw, mh = M.shape[1], M.shape[0]
# ------------------------------------------------------------------ trackside
P = []     # name, x,y,z, yaw, scale
def at(sv, off=0.): return [float(np.interp(sv, s, q)) for q in (x, y, z)] + [float(np.interp(sv, s, hd))]
def ground(px, pz): return float(samp(hr, np.array([px]), np.array([pz]))[0])
def side(sv, lat): X_, Y_, Z_, H_ = at(sv); return X_ + math.cos(H_) * lat, Z_ - math.sin(H_) * lat, Y_, H_
def add(nm, px, py, pz, yaw, sc=1.): P.append([nm, round(px, 2), round(py, 2), round(pz, 2), round(yaw, 4), sc])
gates = np.linspace(262, LEN - 165, 21); FIN = gates[-1]
gates = [float(g_ + (br0 - 14 - g_ if abs(g_ - br0) < 100 and g_ < br0 + 40 else 0)) for g_ in gates]; gates = [g_ if not (tn0 - 12 < g_ < tn1 + 12) else (g_) for g_ in gates]
for j, g_ in enumerate(gates):
    X_, Y_, Z_, H_ = at(g_); tunn = tn0 - 12 < g_ < tn1 + 12; onb = br0 - 3 < g_ < br1 + 3
    if (j % 3 == 0 or j == 20 or abs(g_ - br0) < 20) and not tunn: add('gantry', X_, Y_ - .1, Z_, H_)
    if not tunn and not onb:
        for q in (1, -1): a, b, _, _ = side(g_, q * (np.interp(g_, s, hw) + 2.3)); add('feather', a, ground(a, b) - .05, b, H_ + (0 if q < 0 else math.pi), 1.)
add('gantry', *[at(30)[q] - (.1 if q == 1 else 0) for q in (0, 1, 2)], at(30)[3])
def fence(a, b, sd, kind, step):
    WALL.append([a, b, sd, kind]); lat = lambda q: sd * (float(np.interp(q, s, hw)) + (1.55 if kind == 'fence' else 1.0)); m = int((b - a) / step); prev = None
    for j in range(m + 1):
        q = a + j * step; px, pz, _, H_ = side(q, lat(q)); py = ground(px, pz); add(kind + '_post', px, py, pz, H_ + (0 if sd > 0 else math.pi))
        if prev: F.append([kind + '_rail', *prev, round(px, 2), round(py, 2), round(pz, 2), sd])
        prev = [round(px, 2), round(py, 2), round(pz, 2)]
WALL = []; F = []; W0, W1 = br0 - 16, br1 + 16
for a, b, sd in ((40, 760, 1), (60, 330, -1), (430, 1180, -1), (900, 1420, 1), (1240, W0, -1), (1500, W0, 1), (W1, 2560, 1), (W1 + 30, 2330, -1), (2420, ZB[4] - 30, -1), (2640, ZB[4] - 30, 1), (ZB[6] + 30, LEN - 30, 1), (ZB[6] + 30, LEN - 30, -1)): fence(a, b, sd, 'fence', 3.0)
for a, b, sd in ((ZB[4] - 25, tn0 - 6, 1), (ZB[4] - 25, tn0 - 6, -1), (tn1 + 6, ZB[6] + 26, 1), (tn1 + 6, ZB[6] + 26, -1), (W0 + 2, br0 - 1, 1), (W0 + 2, br0 - 1, -1), (br1 + 1, W1 - 2, 1), (br1 + 1, W1 - 2, -1)): fence(a, b, sd, 'guard', 4.0)
C = []
for a, b, sd, off in ((20, 700, 1, 3.6), (880, br0 - 40, 1, 3.8), (br1 + 60, 2620, -1, 3.8), (ZB[6] + 60, LEN - 20, -1, 3.8)):
    m = int((b - a) / 38); prev = None
    for j in range(m + 1):
        q = a + j * 38; px, pz, _, H_ = side(q, sd * (float(np.interp(q, s, hw)) + off)); py = ground(px, pz); add('poleT' if j % 4 == 2 else 'pole', px, py, pz, H_); 
        if prev: C.append([*prev, round(px, 2), round(py, 2), round(pz, 2), round(H_, 4)])
        prev = [round(px, 2), round(py, 2), round(pz, 2), round(H_, 4)]
for j in range(0, n, 13):       # corner boards face oncoming cars on the outside of the bend
    if abs(k[j]) > 1 / 135 and not (br0 - 10 < s[j] < br1 + 10) and not (tn0 - 14 < s[j] < tn1 + 14): sd = -1 if k[j] > 0 else 1; px, pz, _, H_ = side(s[j], sd * (hw[j] + (2.4 if zone[j] != 4 else 1.9))); add('chevron', px, ground(px, pz), pz, H_ + (0 if sd > 0 else 0) + sd * -.35, 1 if sd < 0 else -1)
for q in np.arange(40, LEN - 20, 27.):
    if br0 - 5 < q < br1 + 5 or tn0 - 8 < q < tn1 + 8: continue
    for sd in (1, -1): px, pz, _, H_ = side(q, sd * (float(np.interp(q, s, hw)) + .75)); add('marker', px, ground(px, pz), pz, H_)
cab = [(1010, 1, 24, 'A'), (1215, -1, 22, 'A'), (1370, -1, 46, 'B'), (1620, 1, 20, 'B'), (br1 + 120, -1, 21, 'A'), (2395, -1, 22, 'A'), (2560, 1, 26, 'B'), (2860, -1, 24, 'B'), (3345, -1, 30, 'A'), (4080, 1, 26, 'B'), (ZB[6] + 190, -1, 23, 'A'), (4985, -1, 22, 'B'), (5290, 1, 24, 'A'), (450, 1, 27, 'B')]; CB = []
for q, sd, off, kd in cab: px, pz, _, H_ = side(q, sd * off); py = float(np.mean([ground(px + a, pz + b) for a in (-3, 0, 3) for b in (-3, 0, 3)])); add('cabin' + kd, px, py - .1, pz, H_ + (math.pi / 2 if sd < 0 else -math.pi / 2) + .25 * math.sin(q)); CB.append((px, pz))
for q in list(np.arange(ZB[4] + 40, tn0 - 20, 62.)) + [br0 - 24, br1 + 24, tn1 + 20]: sd = 1; px, pz, _, H_ = side(q, sd * (float(np.interp(q, s, hw)) + 1.9)); add('lamp', px, ground(px, pz), pz, H_ + math.pi if sd < 0 else H_)
for q in (12, 18, 24, FIN + 14, FIN + 22):
    for sd in (1, -1): px, pz, _, H_ = side(q, sd * (float(np.interp(q, s, hw)) + .9)); add('bale', px, ground(px, pz), pz, H_ + math.pi / 2)
# drop plants that sit inside cabins
keep = np.ones(len(q_ := np.fromfile(OUT + '/plants.bin', dtype=q.dtype if hasattr(q, 'dtype') and q.dtype.names else [('x', '<f4'), ('y', '<f4'), ('z', '<f4'), ('yaw', 'u1'), ('sc', 'u1'), ('ty', 'u1'), ('ti', 'u1')])), bool)
for a, b in CB: keep &= np.hypot(q_['x'] - a, q_['z'] - b) > np.where(q_['ty'] < 8, 7.8, 5.6)
for p in P:
    if p[0].startswith('pole') or p[0] in ('gantry',): keep &= (np.hypot(q_['x'] - p[1], q_['z'] - p[3]) > 2.2) | (q_['ty'] > 9)
q_[keep].tofile(OUT + '/plants.bin')
# ------------------------------------------------------------------ far mountains (droplet-eroded)
FN, FC = 384, 46.; fx0 = (gx[0] + gx[-1]) / 2 - FN * FC / 2; fz0 = (gz[0] + gz[-1]) / 2 - FN * FC / 2; FX, FZ = np.meshgrid(fx0 + np.arange(FN + 1) * FC, fz0 + np.arange(FN + 1) * FC); fm = massif(FX, FZ); cx, cz = (gx[0] + gx[-1]) / 2, (gz[0] + gz[-1]) / 2; rr = np.hypot((FX - cx) / (W * CELL / 2 + 300), (FZ - cz) / (H * CELL / 2 + 300)); fm += 520 * ss(1.1, 2.6, rr) * (0.75 + .5 * fbm(FX, FZ, 1 / 2600, 3, 33)); frd, _ = river_d(FX, FZ); fm = np.minimum(fm, ry + 10 + np.maximum(frd - 90, 0) * .62 + 0 * fm + 900 * ss(2500, 4200, np.abs(_)))
def erode(h, n, r, it=46):
    S_ = h.shape[0]; px = r.random(n) * (S_ - 3) + 1; pz = r.random(n) * (S_ - 3) + 1; dx = np.zeros(n); dz = np.zeros(n); v = np.ones(n); wtr = np.ones(n); sed = np.zeros(n); al = np.ones(n, bool)
    for _i in range(it):
        ix, iz = px.astype(int), pz.astype(int); u, w_ = px - ix, pz - iz; a, b, c_, d_ = h[iz, ix], h[iz, ix + 1], h[iz + 1, ix], h[iz + 1, ix + 1]; ggx = (b - a) * (1 - w_) + (d_ - c_) * w_; ggz = (c_ - a) * (1 - u) + (d_ - b) * u; h0 = a * (1 - u) * (1 - w_) + b * u * (1 - w_) + c_ * (1 - u) * w_ + d_ * u * w_
        dx = dx * .35 - ggx * .65; dz = dz * .35 - ggz * .65; l = np.hypot(dx, dz) + 1e-6; dx /= l; dz /= l; nx_ = np.clip(px + dx, 1, S_ - 2.01); nz_ = np.clip(pz + dz, 1, S_ - 2.01); jx_, jz_ = nx_.astype(int), nz_.astype(int); u2, w2 = nx_ - jx_, nz_ - jz_; h1 = h[jz_, jx_] * (1 - u2) * (1 - w2) + h[jz_, jx_ + 1] * u2 * (1 - w2) + h[jz_ + 1, jx_] * (1 - u2) * w2 + h[jz_ + 1, jx_ + 1] * u2 * w2
        dh = h1 - h0; cap = np.maximum(-dh, .4) * v * wtr * .16; dep = np.where(dh > 0, np.minimum(dh, sed), np.where(sed > cap, (sed - cap) * .25, -np.minimum((cap - sed) * .3, np.maximum(-dh, 0) * .5))); sed -= dep
        for ax_, az_, ww in ((ix, iz, (1 - u) * (1 - w_)), (ix + 1, iz, u * (1 - w_)), (ix, iz + 1, (1 - u) * w_), (ix + 1, iz + 1, u * w_)): np.add.at(h, (az_, ax_), dep * ww)
        v = np.sqrt(np.maximum(v * v - dh * .06, .05)); v = np.minimum(v, 6); wtr *= .97; px, pz = nx_, nz_
    return h
e = fm.copy(); er = np.random.default_rng(9)
for b in range(14): e = erode(e, 9000, er)
fm = e * .85 + N.gaussian_filter(e, 1) * .15
inside = (FX > gx[0] + 60) & (FX < gx[-1] - 60) & (FZ > gz[0] + 60) & (FZ < gz[-1] - 60); fh = samp(h_mesh, FX.ravel(), FZ.ravel()).reshape(FX.shape); edge = np.minimum.reduce([FX - gx[0], gx[-1] - FX, FZ - gz[0], gz[-1] - FZ]); bl = ss(-320, 0, edge); fm = np.where(edge < 0, lerp(fm, fh, bl), fm); fm = np.where(edge > -FC, N.minimum_filter(np.where(edge > 0, fh, 1e9), 3) - 22, fm); fm = np.where(fm > 1e6, fh - 22, fm); np.round(np.clip((fm - 0) / 2500 * 65535, 0, 65535)).astype('<u2').tofile(OUT + '/far.bin')
meta = dict(ds=DS, n=n, length=LEN, zones=ZB, zoneNames=['晨雾森林', '金色山谷', '峡谷钢桥', '阴雨山林', '盘山公路', '穿山隧道', '高山雪境'], bridge=[br0, br1], tunnel=[tn0, tn1], gates=[round(g_, 2) for g_ in gates], finish=FIN, grid=dict(x0=x0, z0=z0, cell=CELL, w=W, h=H, hmin=hmin, hs=HS), map=dict(w=mw, h=mh, cell=CELL * 2), far=dict(n=FN, cell=FC, x0=fx0, z0=fz0, hs=2500 / 65535), river=dict(x=rx, z=rz, h=rh, y=ry), lake=dict(x=lakex, z=lakez, y=laky), types=TY, walls=WALL, props=P, rails=F, cables=C)
np.stack([x, y, z, hd, k, bank, hw], 1).astype('<f4').tofile(OUT + '/track.bin'); json.dump(meta, open(OUT + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'), default=float); print({f: os.path.getsize(f'{OUT}/{f}') // 1024 for f in os.listdir(OUT)}, 'props', len(P), 'rails', len(F))
if DBG:
    from PIL import Image
    gy, gx_ = np.gradient(h, CELL); sh = np.clip(.62 - .5 * gx_ - .4 * gy, 0.05, 1.3); im = np.stack([sh * .55, sh * .62, sh * .45], -1); im[..., 1] += can * .12; im[(D < hw[NI])] = [.9, .7, .2]; im[tun] = [.9, .2, .2]; im[(h < laky + .1) & (np.hypot(X - lakex, (Z - lakez) / 1.7) < 230) | (rd < 11)] = [.2, .5, .9]; Image.fromarray((np.clip(im, 0, 1) * 255).astype('u1')[:, ::-1]).rotate(90, expand=True).resize((1800, int(1800 * W / H))).save(DBG + '/map.jpg')
    gy, gx_ = np.gradient(fm, FC); sh = np.clip(.6 - .6 * gx_ - .4 * gy, 0, 1.2); Image.fromarray((np.clip(sh, 0, 1) * 255).astype('u1')).save(DBG + '/far.jpg')
