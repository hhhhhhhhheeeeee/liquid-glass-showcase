"""Scenery kit: bridge truss, cabins, fences, guard rails, poles, signs, arches, rocks... usage: build_props.py out.glb [--preview dir]"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from meshlib import *
from build_caracal import bake_ao, export, tri
from mathutils import noise as mn
import bpy, bmesh
reset(); O = {}
W = mat('wood', (.36, .22, .13), .85); WR = mat('woodred', (.33, .085, .05), .8); WD = mat('wooddark', (.17, .11, .075), .85); WG = mat('woodgrey', (.34, .29, .24), .9)
ST = mat('steel', (.085, .10, .115), .5, .4); GV = mat('galv', (.50, .52, .54), .42, .75); BK = mat('pblack', (.02, .02, .022), .5); YL = mat('pyellow', (.85, .50, .02), .45); WH = mat('pwhite', (.78, .78, .75), .5); RD = mat('pred', (.55, .035, .025), .45)
RF = mat('roof', (.085, .09, .10), .55, .2); GL = mat('glow', (1, .72, .36), .4, 0, 4); CY = mat('glowcyan', (.45, .95, 1), .3, 0, 3); BN = mat('banner', (.8, .8, .8), .7); CO = mat('concretep', (.42, .41, .39), .9); RK = mat('rock', (.45, .43, .40), .9); BA = mat('barkp', (.30, .22, .16), .95); CE = mat('ceramic', (.18, .30, .28), .2); RE = mat('reflector', (1, .5, .08), .2, 0, 1.2)
def put(name, parts): O[name] = join(name, parts)
rnd = random.Random(4)
def rough(o, amp, sc=2.):
    for v in o.data.vertices: v.co += Vector((mn.noise(v.co * sc), mn.noise(v.co * sc + Vector((9, 3, 1))), mn.noise(v.co * sc + Vector((2, 7, 5))))) * amp
    return o
def beam(name, a, b, w, h, m, bev=.01, segs=1):
    a, b = Vector(a), Vector(b); d = (b - a).normalized(); up = Vector((0, 0, 1)) if abs(d.z) < .95 else Vector((0, 1, 0)); s = d.cross(up).normalized(); u = s.cross(d); rg = []
    for i in range(segs + 1): c = a + (b - a) * i / segs; rg.append([c + s * x * w / 2 + u * y * h / 2 for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    o = loft(name, rg, m); return bevel(o, bev) if bev else o
# --- fences: unit length along f (0..1) so the engine stretches them between posts
put('fence_post', [rough(bevel(box('p', (0, 0, .42), (.17, .17, 1.5), W, 0), .025, 2), .012, 3), box('n', (.09, 0, .98), (.02, .03, .03), GV, 0)])
def rail(z, m, w=.055, h=.15):
    o = beam('r', P(.10, -.03, z), P(.10, 1.03, z), w, h, m, 0, 5); o = bevel(o, .015, 1)
    for v in o.data.vertices: v.co += Vector((.012 * mn.noise(v.co * 4), 0, .018 * mn.noise(v.co * 3 + Vector((z * 9, 0, 0))))) 
    return o
put('fence_rail', [rail(.93, W), rail(.52, W)])
wb = [(0, 0), (.035, .02), (.075, .05), (.075, .10), (.035, .135), (.01, .155), (.035, .175), (.075, .21), (.075, .26), (.035, .29), (0, .31)]
rg = [[P(x, f, .46 + z) for x, z in wb] + [P(x - .006, f, .46 + z) for x, z in wb[::-1]] for f in (-.01, .5, 1.01)]
put('guard_rail', [loft('g', rg, GV, smooth=40)]); put('guard_post', [box('p', (-.085, 0, .20), (.09, .14, 1.15), GV, .01), box('b', (-.02, 0, .615), (.05, .13, .30), GV, .006), box('rf', (.08, 0, .615), (.012, .06, .10), RE, 0)])
# --- utility pole
def pole(tr):
    p = [tube('p', [P(0, 0, -1), P(0, 0, 3), P(0, 0, 9.6)], [.17, .15, .11], WD, 10)]
    for i in range(4): p.append(lathe_x('h', [(0, 1), (0, 1)], YL, 3)) if 0 else p.append(tube('h', [P(0, 0, .55 + i * .22), P(0, 0, .77 + i * .22)], .176, YL if i % 2 == 0 else BK, 12, False))
    for z, w in ((9.05, 2.4), (8.25, 1.9)):
        p.append(beam('a', P(-w / 2, .13, z), P(w / 2, .13, z), .10, .13, WD, .01))
        for s in (1, -1): p.append(beam('b', P(s * w * .28, .12, z - .02), P(0, .12, z - .62), .03, .05, GV, 0))
        for x in (-w * .46, -w * .2, w * .2, w * .46): p.append(loft('i', [[P(x + r * math.cos(k * .7854), .13 + r * math.sin(k * .7854), z + h) for k in range(8)] for h, r in ((.06, .02), (.10, .045), (.13, .03), (.16, .05), (.19, .025), (.22, .035), (.24, .01))], CE, smooth=60))
    if tr: p += [tube('t', [P(.34, 0, 6.6), P(.34, 0, 7.5)], .24, GV, 14), box('tb', (.17, 0, 7.05), (.2, .12, .5), ST, .01)]
    return p
put('pole', pole(0)); put('poleT', pole(1))
# --- signs & markers
def chev(): 
    ps = [tube('p', [P(0, .03, -.5), P(0, .03, 1.6)], .035, GV, 8), box('b', (0, 0, 1.45), (.78, .025, .92), YL, .008), box('e', (0, .004, 1.45), (.84, .018, .98), BK, .006)]
    ps.append(extrude('c', [(-.20, 1.80), (.02, 1.80), (.24, 1.45), (.02, 1.10), (-.20, 1.10), (.02, 1.45)], -.016, -.022, 'f', BK)); return ps
put('chevron', chev())
put('marker', [bevel(loft('m', [[P(x * w, f, z) for x, f in ((-1, .03), (-.6, -.045), (.6, -.045), (1, .03))] for z, w in ((-.3, .06), (.95, .055), (1.02, .045))], WH), .008, 1), box('b', (0, -.006, .84), (.124, .09, .16), BK, .004), box('r', (0, -.054, .84), (.05, .006, .11), RE, 0), box('r2', (0, .036, .84), (.05, .006, .11), RE, 0)])
def feather():
    n = 14; pole_ = [P(0, 0, 3.9 * i / n) if i < 10 else P(.0 + .62 * math.sin((i - 10) / 4 * 1.5), 0, 3.9 * 10 / n + 1.05 * math.sin((i - 10) / 4 * 1.4)) for i in range(n + 1)]
    cl = []; uv = []
    for i in range(n + 1): u = i / n; z = .55 + 3.25 * u; w = .74 * min(1, .75 + u) * (1 if u < .78 else math.sqrt(max(.02, 1 - ((u - .78) / .225) ** 2))); cl.append([P(.03, 0, z), P(.03 + w * .5, .05 * math.sin(u * 7), z - .02), P(.03 + w, .02 * math.sin(u * 9), z - .06)])
    c = loft('c', cl, BN, close=False, cap=False, smooth=80); m = c.data.uv_layers.new(name='UVMap')
    for l in c.data.loops: v = c.data.vertices[l.vertex_index].co; m.data[l.index].uv = (v.x / .8, (v.z - .5) / 3.35 * .5)
    return [tube('p', pole_, .022, BK, 8), box('bs', (0, 0, .05), (.35, .35, .1), BK, .02), c]
put('feather', feather())
# --- gantry: spans x = -6.4..6.4, banner uv: whole texture upper half
def gantry():
    p = []; w = 6.3; top = 6.0
    for s in (1, -1):
        for x in (-.22, .22):
            for f in (-.22, .22): p.append(beam('l', P(s * w + x, f, -.5), P(s * w + x, f, top), .07, .07, BK, 0))
        for i in range(8):
            z = .1 + i * .72
            for f in (-.22, .22): p.append(beam('d', P(s * w - .22 * (-1) ** i, f, z), P(s * w + .22 * (-1) ** i, f, z + .72), .035, .035, BK, 0))
            for x in (-.22, .22): p.append(beam('d', P(s * w + x, -.22 * (-1) ** i, z), P(s * w + x, .22 * (-1) ** i, z + .72), .035, .035, BK, 0))
        p.append(box('b', (s * w, 0, .12), (1.0, 1.0, .5), CO, .03)); p.append(box('hz', (s * w, -.27, 1.9), (.5, .02, 1.7), YL, 0)); p.append(box('lt', (s * (w - .27), -.24, 3.9), (.05, .06, 2.4), CY, 0))
    for z in (top - .06, top - 1.2):
        for f in (-.22, .22): p.append(beam('h', P(-w, f, z), P(w, f, z), .07, .07, BK, 0))
    p.append(box('hzl', (0, 0, top - 1.27), (12.2, .34, .05), CY, 0))
    for sgn in (1, -1):
        b = obj('bn', [P(-w - .15, -sgn * .27, top - 1.2), P(w + .15, -sgn * .27, top - 1.2), P(w + .15, -sgn * .27, top + .05), P(-w - .15, -sgn * .27, top + .05)], [(0, 1, 2, 3)], BN, None); m = b.data.uv_layers.new(name='UVMap')
        for l in b.data.loops: v = b.data.vertices[l.vertex_index].co; m.data[l.index].uv = ((v.x * sgn + w + .15) / (2 * w + .3), .5 + .5 * (v.z - top + 1.2) / 1.25)
        p.append(b)
    for i, x in enumerate((-4.4, -2.2, 0, 2.2, 4.4)):
        p.append(tube('fp', [P(x, 0, top), P(x, 0, top + 1.25)], .018, BK, 6)); fl = loft('f', [[P(x + .02 + .8 * u, .07 * math.sin(u * 6 + i), top + 1.22 - .12 * u), P(x + .02 + .8 * u, .07 * math.sin(u * 6 + i + .4), top + .78 + .1 * u)] for u in (0, .25, .5, .75, 1)], (YL, BK, WH)[i % 3], close=False, cap=False, smooth=80); p.append(fl)
    return p
put('gantry', gantry())
# --- truss bridge module, 8 m long, road half-width 5.0
def truss():
    p = []; hw = 5.55; H = 7.2; L = 8.; T = .36
    for s in (1, -1):
        x = s * hw; p.append(beam('bc', P(x, 0, -.25), P(x, L, -.25), .42, .55, ST, .015)); p.append(beam('tc', P(x, 0, H), P(x, L, H), .46, .46, ST, .015))
        p.append(beam('v', P(x, 0, -.2), P(x, 0, H), T, .40, ST, .012)); p.append(beam('d1', P(x - .06 * s, 0, .1), P(x - .06 * s, L, H - .2), .24, .34, ST, .01)); p.append(beam('d2', P(x + .10 * s, L, .1), P(x + .10 * s, 0, H - .2), .20, .30, ST, .01))
        for f, z in ((0, .15), (0, H - .25), (L / 2, H / 2 - .02)):
            p.append(box('gs', (x - .22 * s, f, z), (.03, 1.25 if f == 0 else .8, 1.05 if f == 0 else .8), ST, .006))
            for a in (-.42, -.21, 0, .21, .42):
                for b in (-.36, 0, .36):
                    if f == 0 or abs(a) < .3: p.append(box('rv', (x - .243 * s, f + a, z + b), (.02, .045, .045), ST, 0))
        for z, h in ((1.05, .10), (.70, .22)): p.append(beam('rl', P(s * 5.12, 0, z), P(s * 5.12, L, z), .07, h, GV if h > .15 else ST, .01))
        for f in (0, 2, 4, 6): p.append(beam('rp', P(s * 5.2, f, -.1), P(s * 5.2, f, 1.1), .08, .10, ST, 0)); 
        p.append(box('rf', (s * 5.07, 4, .70), (.02, .10, .10), RE, 0)); p.append(box('kb', (s * 5.05, L / 2, .04), (.22, L, .22), CO, .02))
    p.append(beam('tl', P(-hw, 0, H), P(hw, 0, H), .32, .40, ST, .012)); p.append(beam('pt', P(-hw, 0, H - 1.0), P(hw, 0, H - 1.0), .16, .2, ST, 0))
    for i in range(6): 
        x0 = -hw + i * 2 * hw / 6; x1 = x0 + hw / 3; p.append(beam('pz', P(x0, 0, H - (1.0 if i % 2 else 0)), P(x1, 0, H - (0 if i % 2 else 1.0)), .1, .12, ST, 0))
    p.append(beam('x1', P(-hw, 0, H), P(hw, L, H), .16, .2, ST, 0)); p.append(beam('x2', P(hw, 0, H + .05), P(-hw, L, H + .05), .16, .2, ST, 0))
    for f in (0, 4): p.append(beam('fb', P(-hw, f, -.55), P(hw, f, -.55), .3, .7, ST, 0))
    for x in (-3.6, -1.2, 1.2, 3.6): p.append(beam('sg', P(x, 0, -.42), P(x, L, -.42), .22, .42, ST, 0))
    return p
put('truss', truss()); put('truss_end', [beam('v', P(s * 5.55, 0, -.2), P(s * 5.55, 0, 7.2), .4, .44, ST, .015) for s in (1, -1)] + [beam('t', P(-5.55, 0, 7.2), P(5.55, 0, 7.2), .4, .5, ST, .015), beam('t2', P(-5.55, 0, 6.2), P(5.55, 0, 6.2), .2, .24, ST, 0)] + [box('hz', (s * 5.33, 0, 1.3), (.04, .46, 1.9), YL, 0) for s in (1, -1)])
put('pier', [bevel(loft('p', [[P(x * w, f * d, z) for x, f in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for z, w, d in ((-1, 5.2, 1.1), (0, 6.2, 1.3), (.01, 6.2, 1.3))], CO), .05), *[loft('c', [[P(s * 3.6 + r * math.cos(k * .5236), r * math.sin(k * .5236), z) for k in range(12)] for z, r in ((-1, 1.0), (-60, 1.7))], CO) for s in (1, -1)]])
# --- cabins
def window(x, f, z, w, h, face, frame=WH):
    """face: 'f+','f-','x+','x-'"""
    ax, s = face[0], 1 if face[1] == '+' else -1; q = []
    def b(du, dz, su, sz, dep, off, m): 
        c = (x + (off * s if ax == 'x' else du), f + (off * s if ax == 'f' else du), z + dz); return box('w', c, (dep, su, sz) if ax == 'x' else (su, dep, sz), m, 0)
    q.append(b(0, 0, w, h, .04, .0, GL)); t = .07
    for du, dz, su, sz in ((0, h / 2, w + .2, t), (0, -h / 2, w + .26, t), (w / 2, 0, t, h), (-w / 2, 0, t, h), (0, 0, .045, h), (0, h * .12, w, .045)): q.append(b(du, dz, su, sz, .11, .03, frame))
    return q
def cabin(W_, D_, H_, wall, stilts, two):
    p = []; z0 = 2.6 if stilts else .35; n = int(H_ / .26)
    for i in range(n):      # lapped boards, real relief on the silhouette and in raking light
        z = z0 + i * H_ / n; h = H_ / n
        for s in (1, -1): p.append(loft('b', [[P(s * (W_ / 2 + .035), f, z), P(s * (W_ / 2 + .012), f, z + h), P(s * (W_ / 2 - .08), f, z + h), P(s * (W_ / 2 - .08), f, z)] for f in (-D_ / 2, D_ / 2)], wall)); p.append(loft('b', [[P(x, s * (D_ / 2 + .035), z), P(x, s * (D_ / 2 + .012), z + h), P(x, s * (D_ / 2 - .08), z + h), P(x, s * (D_ / 2 - .08), z)] for x in (-W_ / 2, W_ / 2)], wall))
    for sx in (1, -1):
        for sf in (1, -1): p.append(box('cr', (sx * W_ / 2, sf * D_ / 2, z0 + H_ / 2), (.2, .2, H_), WD, .01))
    p.append(box('fl', (0, 0, z0 - .12), (W_ + .3, D_ + .3, .24), WD, .01)); rh = W_ * .36; ov = .65; zt = z0 + H_
    p.append(extrude('gb', [(-W_ / 2, zt), (W_ / 2, zt), (0, zt + rh)], -D_ / 2, D_ / 2, 'f', wall))
    for s in (1, -1):
        e = W_ / 2 + ov; ze = zt - rh * ov / (W_ / 2); p.append(loft('rf', [[P(0, f, zt + rh + .06), P(s * e, f, ze + .06), P(s * e, f, ze + .20), P(0, f, zt + rh + .22)] for f in (-D_ / 2 - ov, D_ / 2 + ov)], RF))
        k = int(D_ / .5)
        for i in range(k + 1): f = -D_ / 2 - ov + i * (D_ + 2 * ov) / k; p.append(beam('sm', P(s * .02, f, zt + rh + .235), P(s * e, f, ze + .215), .04, .05, RF, 0))
        for f in (-D_ / 2 - ov, D_ / 2 + ov): p.append(beam('fa', P(0, f, zt + rh + .08), P(s * e, f, ze + .08), .05, .22, WD, 0))
    p.append(box('ch', (W_ * .24, -D_ * .2, zt + rh * .9), (.7, .7, 1.9), CO, .03)); p.append(box('cc', (W_ * .24, -D_ * .2, zt + rh * .9 + .98), (.86, .86, .1), RF, .01))
    zf = z0 + H_ * (.28 if two else .52)
    for lv in range(2 if two else 1):
        zz = zf + lv * H_ * .48
        for x in (-W_ * .28, W_ * .26): p += window(x, D_ / 2 + .04, zz, 1.05, 1.15, 'f+'); p += window(x, -D_ / 2 - .04, zz, 1.05, 1.15, 'f-')
        for f in (-D_ * .28, D_ * .24):
            for s in ('+', '-'): p += window((1 if s == '+' else -1) * (W_ / 2 + .04), f, zz, 1.1, 1.15, 'x' + s)
    p += window(0, D_ / 2 + .02, zt + rh * .36, .8, .8, 'f+') + window(0, -D_ / 2 - .02, zt + rh * .36, .8, .8, 'f-')
    p += [box('dr', (0, D_ / 2 + .04, z0 + 1.02), (.95, .08, 2.04), WD, .01), box('kn', (.34, D_ / 2 + .10, z0 + 1), (.05, .05, .05), GV, 0)]
    dk = 1.9; p.append(box('dk', (0, D_ / 2 + dk / 2, z0 - .08), (W_ + .3, dk, .12), WG, .01)); fr = D_ / 2 + dk - .08
    for i in range(6): x = -W_ / 2 + i * W_ / 5; p.append(beam('dp', P(x, fr, z0 - .1), P(x, fr, z0 + (H_ * .9 if i in (0, 5) else 1.0)), .1, .1, WD, 0))
    for z in (.45, .72, 1.0): p.append(beam('dr', P(-W_ / 2, fr, z0 + z), P(W_ / 2, fr, z0 + z), .05, .07, WD, 0))
    p.append(loft('pr', [[P(x, D_ / 2, z0 + H_ * .98), P(x, D_ / 2 + dk + .3, z0 + H_ * .84), P(x, D_ / 2 + dk + .3, z0 + H_ * .84 + .1), P(x, D_ / 2, z0 + H_ * .98 + .1)] for x in (-W_ / 2 - .3, W_ / 2 + .3)], RF))
    zb = -4.5
    for sx in (-1, 0, 1):
        for f in (-D_ / 2 + .2, 0, D_ / 2 - .2, fr): p.append(beam('st', P(sx * (W_ / 2 - .1), f, zb), P(sx * (W_ / 2 - .1), f, z0 - .2), .26, .26, WD, 0))
    if stilts:
        for s in (1, -1): p.append(beam('xb', P(s * W_ / 2, -D_ / 2, z0 - .3), P(s * W_ / 2, D_ / 2, .1), .1, .16, WD, 0)); p.append(beam('xb', P(s * W_ / 2, D_ / 2, z0 - .3), P(s * W_ / 2, -D_ / 2, .1), .1, .16, WD, 0))
    else: p.append(box('fd', (0, 0, -1.2), (W_ - .1, D_ - .1, 3.0), CO, .02))
    return p
put('cabinA', cabin(6.4, 7.6, 4.9, WR, True, True)); put('cabinB', cabin(5.4, 6.4, 2.9, WG, False, False))
# --- rocks: ridged-noise displaced, planar cuts for strata
def rock(name, seed, sub, scale, cuts=9, amp=.34):
    r = random.Random(seed); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); pl = [(Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .6))).normalized(), .62 + .26 * r.random()) for _ in range(cuts)]; of = Vector((seed * 3.1, seed * 1.7, seed))
    for v in bm.verts:
        c = v.co.copy()
        for n, d in pl:
            k = c.dot(n) - d
            if k > 0: c -= n * k * .88
        q = c * 1.3 + of; h = mn.fractal(q, 1.0, 2.1, 4) * amp * .5; h -= abs(mn.noise(q * 2.3)) * .16; c += v.co * h; c += v.co * .035 * mn.noise(c * 9 + of); v.co = Vector((c.x * scale[0], c.y * scale[1], c.z * scale[2]))
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.materials.append(RK); shade(o, 50); return o
for i, (sc, am) in enumerate((((1, .8, .62), .34), ((.8, 1.1, .8), .4), ((1.2, .85, 1.0), .36), ((1, .75, 1.7), .42))):
    O[f'rock{i}'] = rock(f'rock{i}', 20 + i, 4, sc, 9, am); O[f'rock{i}_L1'] = rock(f'rock{i}_L1', 20 + i, 2, sc, 9, am)
# --- woodland debris & trackside
put('log', [rough(tube('l', [P(0, -2.2, .22), P(.05, -1, .24), P(-.03, .6, .22), P(.06, 2.1, .20)], [.26, .25, .22, .18], BA, 12), .03, 3), tube('b', [P(0, .5, .3), P(.3, .8, .7), P(.35, 1.1, 1.0)], [.07, .05, .02], BA, 6), tube('b', [P(0, -.8, .3), P(-.4, -.5, .55)], [.06, .03], BA, 6)])
put('stump', [rough(loft('s', [[P(r * (1 + .18 * math.sin(3 * a) * k) * math.cos(a), r * (1 + .18 * math.sin(3 * a) * k) * math.sin(a), z) for a in [j * .3927 for j in range(16)]] for z, r, k in ((-.3, .62, 1.4), (0, .45, 1), (.25, .34, .5), (.55, .32, .3))], BA), .02, 4)])
put('twigs', [tube('t', [P(rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), .03), P(rnd.uniform(-.6, .6), rnd.uniform(-.6, .6), .09), P(rnd.uniform(-.9, .9), rnd.uniform(-.9, .9), .04)], [.022, .016, .006], BA, 4) for _ in range(9)])
put('lamp', [tube('p', [P(0, 0, -.5), P(0, 0, 5.6), P(-.3, 0, 6.2), P(-1.3, 0, 6.4)], [.08, .06, .05, .045], ST, 10), box('h', (-1.5, 0, 6.38), (.7, .24, .10), ST, .02), box('g', (-1.52, 0, 6.32), (.55, .18, .03), GL, 0)])
put('cone', [loft('c', [[P(r * math.cos(k * .5236), r * math.sin(k * .5236), z) for k in range(12)] for z, r in ((.04, .17), (.25, .12))], RE, smooth=60), loft('c', [[P(r * math.cos(k * .5236), r * math.sin(k * .5236), z) for k in range(12)] for z, r in ((.25, .12), (.42, .08))], WH, smooth=60), loft('c', [[P(r * math.cos(k * .5236), r * math.sin(k * .5236), z) for k in range(12)] for z, r in ((.42, .08), (.68, .03))], RE, smooth=60), box('b', (0, 0, .02), (.42, .42, .04), BK, .01)])
put('bale', [rough(bevel(box('b', (0, 0, .38), (1.3, .75, .76), mat('straw', (.62, .45, .20), 1.), 0), .06, 3), .03, 5)] + [box('s', (x, 0, .38), (.03, .77, .78), BK, 0) for x in (-.35, .35)])
put('tlight', [box('b', (0, 0, 0), (.42, 2.2, .14), GV, .02), box('g', (0, 0, -.075), (.30, 2.0, .03), GL, 0)]); put('fan', [loft('f', [[P(r * math.cos(k * .3927), f, r * math.sin(k * .3927)) for k in range(16)] for f, r in ((-1.6, .50), (-1.4, .46), (1.4, .46), (1.6, .50), (1.6, .42), (1.3, .38), (1.3, .02))], GV, smooth=40)] + [beam('h', P(x, f, .4), P(x * 1.4, f, 1.1), .06, .06, ST, 0) for x in (-.3, .3) for f in (-1, 1)])
put('cabinet', [box('b', (0, 0, 0), (.95, .18, 1.35), RD, .02), box('d', (0, -.095, 0), (.8, .02, 1.2), WH, .005), box('d2', (0, -.108, 0), (.72, .02, 1.12), RD, .005)])
def boxuv(o):
    me = o.data; has = bool(me.uv_layers); uv = me.uv_layers[0] if has else me.uv_layers.new(name='UVMap'); e = max(o.dimensions)
    for p in me.polygons:
        if me.materials[p.material_index].name == 'banner': continue
        n = p.normal; a = max(range(3), key=lambda i: abs(n[i])); vs = [me.vertices[me.loops[l].vertex_index].co for l in p.loop_indices]; ext = [max(v[i] for v in vs) - min(v[i] for v in vs) for i in range(3)]
        u, w = [(1, 2), (0, 2), (0, 1)][a]
        if ext[w] > ext[u]: u, w = w, u          # grain runs along the long edge
        for l in p.loop_indices: v = me.vertices[me.loops[l].vertex_index].co; uv.data[l].uv = (v[u] * .5 + .13 * a, v[w] * .5 + .31 * a)
for o in O.values(): boxuv(o)
if '--preview' in sys.argv:
    import preview; x = 0; xs = {}
    for n, o in O.items():
        if n.endswith('_L1') or n == 'pier': o.hide_render = True; continue
        w = o.dimensions.x; x += w / 2; o.location.x = x; x += w / 2 + 1
    d = sys.argv[sys.argv.index('--preview') + 1]; S0 = dict(FA=0, RA=0, TF=0, TR=0, R=0); O.update({k: O['cone'] for k in ('tyre', 'rim0', 'hub')}); preview.run(O, S0, d, [('p1', (8, -16, 5), (15, 0, 3), 24), ('p2', (x - 30, -26, 7), (x - 30, 0, 3), 24)])
else:
    for i, o in enumerate(O.values()): o.location.x = i * 40
    bpy.context.view_layer.update(); bake_ao(O.values(), 16)
    for o in O.values(): o.location.x = 0
    print({k: tri(o) for k, o in O.items()}); export(sys.argv[1], list(O.values()))
