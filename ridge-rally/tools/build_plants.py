"""Foliage atlas + instanced plant meshes (numpy only). usage: build_plants.py <npm-x dir> <out dir>"""
import sys, os, json, struct, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
SRC, OUT = sys.argv[1], sys.argv[2]; LV = SRC + '/dgreenheck-ez-tree-1.1.0/package/src/lib/assets/leaves/'
R = np.random.default_rng(3); T = 512

# ------------------------------------------------------------------ atlas
def sprig(n):
    im = Image.open(LV + n + '_color.png').convert('RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
SP = {n: sprig(n) for n in ('oak', 'ash', 'aspen', 'pine')}
def shade(im, k, hue=0):
    a = np.asarray(im, np.float32).copy(); a[..., :3] *= k; a[..., 0] *= 1 + hue; a[..., 2] *= 1 - hue; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')
def neutral(im, amt=.8, tgt=.62):
    """pull hue out so the engine can tint foliage per tree / season"""
    a = np.asarray(im, np.float32) / 255; l = a[..., :3].max(-1) * .6 + a[..., :3].mean(-1) * .4; m = l[a[..., 3] > .5].mean(); l = np.clip(l * tgt / m, 0, 1)[..., None]
    a[..., :3] = (a[..., :3] * tgt / max(m, .01)) * (1 - amt) + l * amt; return Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8'), 'RGBA')
def paste(dst, im, x, y, ang, size):
    k = size / max(im.size); t = im.resize((max(2, int(im.width * k)), max(2, int(im.height * k))), Image.LANCZOS).rotate(ang, Image.BICUBIC, expand=True)
    dst.alpha_composite(t, (max(0, int(x - t.width / 2)), max(0, int(y - t.height / 2)))) if 0 <= x - t.width / 2 and x + t.width / 2 < dst.width and 0 <= y - t.height / 2 and y + t.height / 2 < dst.height else None
def clump(src, n, size, rad=.40, squash=1., seed=0):
    r = np.random.default_rng(seed); im = Image.new('RGBA', (T, T)); lay = []
    for i in range(n):
        a = r.random() * 6.283; q = r.random() ** .6 * rad * T * (1 + .22 * math.sin(3 * a + seed) + .12 * math.sin(5 * a)); lay.append((q, a))
    lay.sort(key=lambda t: -t[0])
    for i, (q, a) in enumerate(lay):
        u = i / n; x = T / 2 + q * math.cos(a); y = T / 2 + q * math.sin(a) * squash; k = .50 + .55 * u + .12 * r.random() - .18 * math.sin(a) * q / (rad * T)
        paste(im, shade(src, k, (r.random() - .5) * .16), x, y, -math.degrees(a) - 90 + r.normal() * 38, size * T * (.7 + .5 * r.random()))
    return im
def frond(src, n, seed, taper=1.):
    r = np.random.default_rng(seed); im = Image.new('RGBA', (T, T)); d = ImageDraw.Draw(im); d.line([(T / 2, T - 4), (T / 2 + 4, 30)], fill=(62, 46, 34, 255), width=7)
    items = [(i / (n - 1), sd) for i in range(n) for sd in (-1, 1)]; items.sort(key=lambda t: t[0])
    for u, sd in items:
        y = T * (.93 - .80 * u); ln = T * (.42 * (1 - u) ** .7 * min(1, .45 + u * 3) + .10) * taper; an = 62 - 30 * u + r.normal() * 7; x = T / 2 + sd * ln * .42 * math.sin(math.radians(an)); yy = y - ln * .42 * math.cos(math.radians(an))
        paste(im, shade(src, .62 + .4 * u + .2 * r.random()), x, yy, -sd * an, ln)
    paste(im, shade(src, 1.05), T / 2, T * .11, 0, T * .2); return im
def fern(seed):
    r = np.random.default_rng(seed); S = 2; im = Image.new('RGBA', (T * S, T * S)); d = ImageDraw.Draw(im); W = T * S
    for i in range(46):
        u = i / 45; y = W * (.97 - .93 * u); ln = W * .30 * math.sin(math.pi * .80 * (1 - u) ** .9) ** .8 * (1 if u > .1 else u * 10)
        for sd in (-1, 1):
            m = 15; px = []
            for k in range(m + 1):
                t = k / m; cx = W / 2 + sd * ln * t; cy = y - ln * .30 * t + ln * .10 * t * t; w = W * .0125 * (1 - t) ** .6 * (1 if k % 2 else .45); px.append((cx, cy, w))
            g = .55 + .35 * u + .12 * r.random(); col = (int(170 * g), int(205 * g), int(120 * g), 255); d.polygon([(a, b - w) for a, b, w in px] + [(a, b + w) for a, b, w in px[::-1]], fill=col); d.line([(px[0][0], px[0][1]), (px[-1][0], px[-1][1])], fill=(int(120 * g), int(140 * g), int(80 * g), 255), width=3)
    d.line([(W / 2, W), (W / 2, W * .05)], fill=(150, 150, 90, 255), width=7); return im.resize((T, T), Image.LANCZOS)
def flower(col, core, petals, seed):
    S = 2; W = T * S; im = Image.new('RGBA', (W, W)); r = np.random.default_rng(seed)
    for q in range(5):
        cx, cy = W * (.22 + .56 * (q % 2) + .06 * r.normal()), W * (.20 + .15 * q); rad = W * (.13 + .05 * r.random()); L = Image.new('RGBA', (W, W)); d = ImageDraw.Draw(L)
        d.line([(cx, cy), (W / 2 + r.normal() * 20, W)], fill=(96, 122, 62, 255), width=9)
        for k in range(petals):
            a = 6.283 * k / petals + r.random() * .2; g = .8 + .2 * r.random(); p = [(cx + rad * t * math.cos(a + o * .9 / petals * 2.2), cy + rad * t * .85 * math.sin(a + o * .9 / petals * 2.2)) for t, o in ((.15, 0), (.6, -1), (.95, -.55), (1, 0), (.95, .55), (.6, 1))]; d.polygon(p, fill=tuple(int(c * g) for c in col) + (255,))
        d.ellipse([cx - rad * .24, cy - rad * .2, cx + rad * .24, cy + rad * .2], fill=core + (255,)); im.alpha_composite(L)
    return im.resize((T, T), Image.LANCZOS)
nz = {k: neutral(v, .82 if k != 'pine' else .55) for k, v in SP.items()}
tiles = [clump(nz['oak'], 60, .30, seed=1), clump(nz['oak'], 74, .25, seed=2), clump(nz['ash'], 60, .30, seed=3), clump(nz['aspen'], 64, .27, seed=4),
         frond(nz['pine'], 13, 5), frond(nz['pine'], 11, 6, 1.12), clump(nz['pine'], 46, .32, seed=7), fern(8),
         flower((240, 238, 228), (232, 176, 40), 13, 9), flower((168, 118, 214), (240, 214, 90), 7, 10), clump(nz['ash'], 90, .20, seed=11), flower((244, 190, 52), (190, 110, 30), 9, 12),
         clump(nz['oak'], 34, .30, rad=.36, seed=13), clump(nz['aspen'], 36, .28, rad=.36, seed=14), fern(15), clump(nz['ash'], 38, .3, rad=.36, seed=16)]
at = np.zeros((T * 4, T * 4, 4), np.float32)
for i, t in enumerate(tiles): at[i // 4 * T:(i // 4 + 1) * T, i % 4 * T:(i % 4 + 1) * T] = np.asarray(t, np.float32)
for i in range(16):       # bleed colour into transparent texels, per tile
    y, x = i // 4 * T, i % 4 * T; t = at[y:y + T, x:x + T]; idx = N.distance_transform_edt(t[..., 3] < 90, return_distances=False, return_indices=True); t[..., :3] = t[idx[0], idx[1], :3]; t[[0, -1], :, 3] = 0; t[:, [0, -1], 3] = 0
Image.fromarray(at.astype('uint8'), 'RGBA').save(OUT + '/tex/foliage.webp', quality=88, method=6, exact=True); print('atlas', os.path.getsize(OUT + '/tex/foliage.webp') // 1024, 'KB')
bg = Image.new('RGBA', (2048, 2048), (70, 90, 120, 255)); bg.alpha_composite(Image.fromarray(at.astype('uint8'), 'RGBA')); bg.convert('RGB').resize((1024, 1024)).save(sys.argv[3] + '/atlas.jpg') if len(sys.argv) > 3 else None

# ------------------------------------------------------------------ meshes
class Mesh:
    def __init__(s): s.p = []; s.n = []; s.u = []; s.c = []; s.i = []; s.k = 0
    def add(s, p, n, u, c, i): s.p.append(np.asarray(p, np.float32)); s.n.append(np.asarray(n, np.float32)); s.u.append(np.asarray(u, np.float32)); s.c.append(np.asarray(c, np.float32)); s.i.append(np.asarray(i, np.uint32) + s.k); s.k += len(p)
    def get(s): return tuple(np.concatenate(q) for q in (s.p, s.n, s.u, s.c, s.i))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def uvq(tile, uv): e = .012; return np.array([[(tile % 4 + e + (1 - 2 * e) * a) / 4, (tile // 4 + e + (1 - 2 * e) * b) / 4] for a, b in uv])
def card(m, c, nrm, up, w, h, tile, sn, ao, flex, hue):
    """leaf card centred at c, facing nrm, shading normal sn"""
    r = unit(np.cross(up, nrm)); u = unit(np.cross(nrm, r)); a = R.random() * 6.283; r, u = r * math.cos(a) + u * math.sin(a), u * math.cos(a) - r * math.sin(a)
    P = np.array([c - r * w - u * h, c + r * w - u * h, c + r * w + u * h, c - r * w + u * h]); cc = c + nrm * w * .18
    P = np.vstack([P, cc]); m.add(P, unit(sn + .45 * unit(P - c + sn * w * .6)), uvq(tile, [(0, 1), (1, 1), (1, 0), (0, 0), (.5, .5)]), np.tile([ao, flex, hue, 1], (5, 1)), [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4])
def strip(m, pts, side, wid, tile, sn, ao, flex, hue, vee=0.):
    n = len(pts); P = []; Nn = []; U = []; C = []; I = []
    for k in range(n):
        t = k / (n - 1); w = wid; up = unit(np.cross(pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)], side)); up = up if up[1] > 0 else -up
        for q in (-1, 0, 1): P.append(pts[k] + side * q * w - up * abs(q) * vee * w); Nn.append(unit(sn[k] + side * q * .35)); U.append(((q + 1) / 2, 1 - t)); C.append([ao[k] * (1 if q else .85), flex[k], hue, 1])
        if k: b = (k - 1) * 3; I += [b, b + 1, b + 4, b, b + 4, b + 3, b + 1, b + 2, b + 5, b + 1, b + 5, b + 4]
    m.add(P, Nn, uvq(tile, U), C, I)
def trunk(m, pts, rad, seg, vscale=.5, flex0=0., flex1=.0):
    pts = np.array(pts, float); n = len(pts); P = []; Nn = []; U = []; C = []; I = []; L = 0
    for k in range(n):
        d = unit(pts[min(k + 1, n - 1)] - pts[max(k - 1, 0)]); a = unit(np.cross(d, [0, 0, 1.] if abs(d[2]) < .9 else [1., 0, 0])); b = np.cross(d, a); L += np.linalg.norm(pts[k] - pts[k - 1]) if k else 0
        for j in range(seg + 1):
            t = 6.283185 * j / seg; q = a * math.cos(t) + b * math.sin(t); f = 1 + (.35 * abs(math.sin(2.5 * t)) if k == 0 and rad[0] > .15 else 0); P.append(pts[k] + q * rad[k] * f); Nn.append(q); U.append((j / seg * max(1, round(rad[0] * 6.28 / .8)), L * vscale)); C.append([.55 + .45 * min(1, k / 2), flex0 + (flex1 - flex0) * k / (n - 1), .5, 1])
        if k:
            for j in range(seg): b0 = (k - 1) * (seg + 1) + j; I += [b0, b0 + 1, b0 + seg + 2, b0, b0 + seg + 2, b0 + seg + 1]
    m.add(P, Nn, U, C, I)

def spruce(H, base, Lm, lod, seed, full=1., tiles=(4, 5)):
    global R; R = np.random.default_rng(seed); F, B = Mesh(), Mesh(); lean = R.normal(size=2) * .012 * H; ax = lambda t: np.array([lean[0] * t * t, H * t, lean[1] * t * t])
    trunk(B, [ax(t) for t in ((0, .02, .2, .5, .8, .99) if lod == 0 else (0, .3, .97))], [r * H * .0165 for r in ((1.25, 1, .82, .55, .24, .03) if lod == 0 else (1.05, .8, .05))], 9 if lod == 0 else 5)
    y = base; step = (.030 if lod == 0 else .062) * H; k = 0
    while y < H * .985:
        t = y / H; L = Lm * ((1 - t) ** .80) * (.86 + .28 * R.random()) * min(1, .72 + (t - base / H) * 4) + .16; nb = max(4, int((7 if lod == 0 else 5) * full * (1 - .35 * t) + R.random())); a0 = R.random() * 6.28
        for i in range(nb):
            a = a0 + 6.283 * (i + R.normal() * .16) / nb; d = np.array([math.cos(a), 0, math.sin(a)]); LL = L * (.78 + .36 * R.random()); rise = .38 * t ** 1.5 - .20 * (1 - t); dr = .34 * LL * (1.15 - t)
            c0 = ax(t) + np.array([0, R.normal() * step * .3, 0]); ns = 4 if lod == 0 else 3; pts = [c0 + d * LL * s + np.array([0, rise * LL * s - dr * s * s + .10 * LL * s ** 4, 0]) for s in np.linspace(0, 1, ns)]; side = np.array([-d[2], 0, d[0]])
            sd = [unit(d * (.25 + .7 * s) + np.array([0, .75 - .15 * s, 0])) for s in np.linspace(0, 1, ns)]; ao = [(.24 + .76 * s ** .8) * (.72 + .28 * t) for s in np.linspace(0, 1, ns)]; fx = [(.15 + .85 * s) * (.3 + .7 * t) for s in np.linspace(0, 1, ns)]
            strip(F, np.array(pts), side, LL * (.36 if lod == 0 else .47), tiles[R.integers(len(tiles))], sd, ao, fx, R.random(), .55)
            if lod == 0 and LL > .8:   # hanging secondary foliage gives the drooping curtain look
                q = [p + np.array([0, -.10 * LL, 0]) for p in pts]; strip(F, np.array(q) * 1.0, unit(side * .35 + np.array([0, .94, 0])), LL * .20, tiles[0], sd, [v * .72 for v in ao], fx, R.random(), 0)
        y += step * (1 - .45 * t) * (.8 + .4 * R.random()); k += 1
    return F, B
def broad(H, W, trunkH, nb, cards, size, lod, seed, tl, tall=1., branchy=True):
    global R; R = np.random.default_rng(seed); F, B = Mesh(), Mesh(); tr = H * .021; bend = R.normal(size=2) * .05 * H
    top = np.array([bend[0], H * .72, bend[1]]); P0 = [np.zeros(3), np.array([bend[0] * .02, .25, bend[1] * .02]), np.array([bend[0] * .25, H * .28, bend[1] * .25]), np.array([bend[0] * .6, H * .5, bend[1] * .6]), top]
    trunk(B, P0 if lod == 0 else P0[::2], [tr * 1.5, tr * 1.1, tr * .85, tr * .55, tr * .16] if lod == 0 else [tr * 1.3, tr * .8, tr * .2], 9 if lod == 0 else 5)
    cc = np.array([bend[0] * .6, trunkH + (H - trunkH) * .52, bend[1] * .6]); blobs = []; lean = R.random() * 6.28
    for i in range(nb):
        g = (i + .5) / nb; ph = math.acos(1 - 1.75 * g); th = i * 2.39996 + R.normal() * .3; d = np.array([math.sin(ph) * math.cos(th), math.cos(ph), math.sin(ph) * math.sin(th)])
        rr = np.array([W, (H - trunkH) * .5 * tall, W]); k = R.random(); c = cc + d * rr * (.46 + .50 * k) * (1 + .20 * math.cos(th - lean)); br = (.31 + .27 * R.random()) * W * (1.16 - .30 * max(0, d[1])) * (1.14 - .30 * k); blobs.append((c, br))
        if branchy: s = P0[2] * (1 - .5 * g) + P0[3] * .5 * g; mid = (s + c) / 2 + np.array([0, -.05 * H, 0]); trunk(B, [s, mid, c], [tr * .42, tr * .28, tr * .10], 5 if lod == 0 else 3, flex1=.4)
    blobs.append((cc, W * .52)); per = max(3, cards // len(blobs))
    for c, br in blobs:
        for i in range(per):
            g = (i + .5) / per; ph = math.acos(1 - 1.9 * g); th = i * 2.39996 + R.random() * .5; d = np.array([math.sin(ph) * math.cos(th), math.cos(ph) * .86, math.sin(ph) * math.sin(th)]); inner = R.random() < .18; q = c + d * br * (.55 if inner else .84 + .22 * R.random())
            crown = unit((q - cc) / np.array([W, (H - trunkH) * .5, W])); out = np.linalg.norm((q - cc) / np.array([W * 1.15, (H - trunkH) * .56 * tall, W * 1.15])); hh = (q[1] - trunkH) / (H - trunkH); sn = unit(d * .62 + crown * .5 + np.array([0, .22, 0]))
            ao = np.clip(.18 + .62 * min(1, out) ** 1.6 + .26 * hh + .20 * d[1], .12, 1) * (.6 if inner else 1); s = size * (.75 + .55 * R.random()); fn = unit(d + R.normal(size=3) * .42); card(F, q, fn, np.array([.01, 1, 0.]), s, s, tl[R.integers(len(tl))], sn, ao, .25 + .75 * min(1, out), R.random())
    return F, B
def bush(W, H, n, size, seed, tl):
    global R; R = np.random.default_rng(seed); F = Mesh(); bl = [(np.array([R.normal() * W * .4, H * (.36 + .22 * R.random()), R.normal() * W * .4]), W * (.42 + .25 * R.random())) for _ in range(5)]
    for i in range(n):
        c, br = bl[i % 5]; d = unit(R.normal(size=3)); d[1] = abs(d[1]) * .9 - .12; q = c + d * br * np.array([1, H / W * .9, 1]) * (.7 + .35 * R.random()); q[1] = max(q[1], size * .3); hh = q[1] / H
        card(F, q, unit(d + R.normal(size=3) * .4), np.array([.01, 1, 0.]), size * (.75 + .5 * R.random()), size * (.75 + .5 * R.random()), tl[R.integers(len(tl))], unit(d + np.array([0, .7, 0])), np.clip(.25 + .8 * hh, .2, 1), hh * .8, R.random())
    return F
def fernm(n, L, seed):
    global R; R = np.random.default_rng(seed); F = Mesh()
    for i in range(n):
        a = 6.283 * (i + R.random() * .6) / n; d = np.array([math.cos(a), 0, math.sin(a)]); l = L * (.7 + .5 * R.random()); up = .75 + .35 * R.random(); pts = np.array([d * l * s * .86 + np.array([0, l * (up * s - .78 * s * s), 0]) for s in (0, .33, .66, 1)])
        strip(F, pts, np.array([-d[2], 0, d[0]]), l * .30, 7 if R.random() < .5 else 14, [unit(np.array([0, 1, 0]) + d * .4)] * 4, [.3, .7, .95, 1], [0, .25, .6, 1], R.random(), .25)
    return F
def grass(n, h, spread, seed, seg=2, w=.011, flower=None, nf=0):
    global R; R = np.random.default_rng(seed); F = Mesh()
    for i in range(n):
        a = R.random() * 6.283; q = spread * math.sqrt(R.random()); c = np.array([q * math.cos(a), -.04, q * math.sin(a)]); b = R.random() * 6.283; d = np.array([math.cos(b), 0, math.sin(b)]); s = np.array([-d[2], 0, d[0]]); hh = h * (.55 + .6 * R.random()); ben = hh * (.15 + .5 * R.random()); P = []; Nn = []; C = []; I = []
        for k in range(seg + 1):
            t = k / seg; ww = w * (1 - t ** 1.6) * (1 + .6 * R.random()); p = c + np.array([0, hh * t * (1 - .12 * t), 0]) + d * ben * t * t
            for sd in ((-1, 1) if k < seg else (0,)): P.append(p + s * sd * ww); Nn.append(unit(np.array([0, 1., 0]) + d * .25 + s * sd * .25)); C.append([.25 + .75 * t ** .8, t * t, (i * .37) % 1, 0])
            if k: q0 = (k - 1) * 2; I += [q0, q0 + 1, q0 + 2] + ([q0 + 1, q0 + 3, q0 + 2] if k < seg else [])
        F.add(P, Nn, np.zeros((len(P), 2)), C, I)
    for i in range(nf):
        a = R.random() * 6.283; c = np.array([spread * .7 * math.cos(a * 3), h * .55, spread * .7 * math.sin(a * 3)]); d = np.array([math.cos(a), 0, math.sin(a)]); r = np.array([-d[2], 0, d[0]]); s = h * .55; P = [c - r * s - [0, s, 0], c + r * s - [0, s, 0], c + r * s + [0, s, 0], c - r * s + [0, s, 0]]
        F.add(P, np.tile([0, 1, 0], (4, 1)), uvq(flower, [(0, 1), (1, 1), (1, 0), (0, 0)]), [[.5, 0, 0, 1], [.5, 0, 0, 1], [1, .9, 0, 1], [1, .9, 0, 1]], [0, 1, 2, 0, 2, 3])
    return F

def write_glb(path, meshes):
    js = {'asset': {'version': '2.0', 'generator': 'ridge-rally'}, 'buffers': [{}], 'bufferViews': [], 'accessors': [], 'meshes': [], 'nodes': [], 'scenes': [{'nodes': []}], 'scene': 0, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization']}; blob = bytearray()
    def acc(a, ct, ty, norm=False, tgt=34962, mm=False, stride=None):
        while len(blob) % 4: blob.append(0)
        bv = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': a.nbytes, 'target': tgt}
        if stride: bv['byteStride'] = stride
        js['bufferViews'].append(bv); blob.extend(a.tobytes()); n = len(a); d = {'bufferView': len(js['bufferViews']) - 1, 'componentType': ct, 'count': n, 'type': ty}
        if norm: d['normalized'] = True
        if mm: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
        js['accessors'].append(d); return len(js['accessors']) - 1
    for name, m in meshes.items():
        p, n, u, c, i = m.get(); nn = np.zeros((len(n), 4), np.int8); nn[:, :3] = np.round(unit(n) * 127); it = np.uint16 if len(p) < 65536 else np.uint32
        prim = {'attributes': {'POSITION': acc(p.astype(np.float32), 5126, 'VEC3', mm=True), 'NORMAL': acc(nn, 5120, 'VEC3', True, stride=4), 'TEXCOORD_0': acc(u.astype(np.float32), 5126, 'VEC2'), 'COLOR_0': acc(np.round(np.clip(c, 0, 1) * 255).astype(np.uint8), 5121, 'VEC4', True)}, 'indices': acc(i.astype(it), 5123 if it is np.uint16 else 5125, 'SCALAR', tgt=34963)}
        js['meshes'].append({'name': name, 'primitives': [prim]}); js['nodes'].append({'mesh': len(js['meshes']) - 1, 'name': name}); js['scenes'][0]['nodes'].append(len(js['nodes']) - 1); print(f'{name:14s} {len(i) // 3:6d} tris')
    while len(blob) % 4: blob.append(0)
    js['buffers'][0]['byteLength'] = len(blob); j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); print(path, os.path.getsize(path) // 1024, 'KB')
M = {}
def tree(name, f):
    for l in (0, 1): a, b = f(l); M[f'{name}_L{l}_leaf'] = a; M[f'{name}_L{l}_bark'] = b
tree('spruceA', lambda l: spruce(19, 1.5, 3.5, l, 11)); tree('spruceB', lambda l: spruce(24, 2.6, 3.7, l, 12)); tree('spruceC', lambda l: spruce(12, .7, 2.7, l, 13))
tree('pine', lambda l: broad(18, 3.0, 8.5, 9, 420 if l == 0 else 120, .95 if l == 0 else 1.7, l, 21, (6,), 1.0))
tree('oak', lambda l: broad(13, 5.0, 3.2, 12, 860 if l == 0 else 210, .82 if l == 0 else 1.55, l, 31, (0, 1, 12)))
tree('maple', lambda l: broad(16, 4.8, 4.2, 13, 900 if l == 0 else 210, .84 if l == 0 else 1.6, l, 32, (1, 3, 0), 1.05))
tree('aspen', lambda l: broad(17, 2.9, 5.0, 10, 620 if l == 0 else 150, .70 if l == 0 else 1.35, l, 33, (3, 13), 1.1))
tree('sapling', lambda l: broad(4.6, 1.5, .9, 6, 170 if l == 0 else 50, .42 if l == 0 else .75, l, 34, (2, 15), 1.1))
M['bushA'] = bush(1.25, 1.35, 120, .42, 41, (10, 2)); M['bushB'] = bush(1.7, 1.0, 130, .44, 42, (15, 10, 12)); M['bushA_L1'] = bush(1.25, 1.35, 34, .72, 41, (10, 2)); M['bushB_L1'] = bush(1.7, 1.0, 36, .78, 42, (10, 0))
M['fern'] = fernm(11, .95, 51); M['fern_L1'] = fernm(6, 1.0, 52)
M['grassA'] = grass(26, .42, .40, 61); M['grassB'] = grass(22, .72, .42, 62, 3, .010); M['grassL1'] = grass(9, .55, .55, 63, 1, .034)
M['flowerA'] = grass(10, .40, .30, 64, 2, .009, 8, 3); M['flowerB'] = grass(10, .46, .30, 65, 2, .009, 9, 3); M['flowerC'] = grass(10, .38, .30, 66, 2, .009, 11, 3)
os.makedirs(OUT + '/models', exist_ok=True); write_glb(OUT + '/models/plants.glb', M)
