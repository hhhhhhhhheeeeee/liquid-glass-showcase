"""CARACAL - original wide-body rally coupe. Run: python tools/build_caracal.py <out.glb> [--preview dir]"""
import sys, os, math; sys.path.insert(0, os.path.dirname(__file__))
from meshlib import *
import bpy, bmesh
SPEC = dict(L=2.62, FA=1.30, RA=-1.32, R=.345, TF=.82, TR=.835)

def materials():
    M = {}
    M['paint'] = mat('paint', (.02, .42, .50), .28, .3)
    M['glass'] = mat('glass', (.02, .03, .035), .05, 0, alpha=.45)
    M['black'] = mat('black', (.012, .012, .014), .45)
    M['gloss'] = mat('gloss', (.01, .01, .012), .12)
    M['carbon'] = mat('carbon', (.03, .03, .034), .3, .2)
    M['metal'] = mat('metal', (.6, .6, .62), .3, 1)
    M['dark'] = mat('dark', (.02, .02, .022), .8)
    M['rubber'] = mat('rubber', (.018, .018, .02), .85)
    M['tread'] = mat('tread', (.022, .021, .021), .92)
    M['band'] = mat('band', (.8, .42, .05), .7)
    M['rim'] = mat('rim', (.86, .86, .84), .3, .5)
    M['brake'] = mat('brake', (.32, .31, .3), .4, 1)
    M['caliper'] = mat('caliper', (.85, .33, .02), .35)
    M['tail'] = mat('tail', (1, .05, .02), .2, 0, 4)
    M['brakelight'] = mat('brakelight', (1, .03, .02), .2, 0, 4)
    M['reverse'] = mat('reverse', (.8, .8, .8), .2, 0, .3)
    M['head'] = mat('head', (1, .97, .9), .1, 0, 6)
    M['amber'] = mat('amber', (1, .45, .05), .2, 0, 1.5)
    M['seat'] = mat('seat', (.03, .03, .035), .9)
    M['suit'] = mat('suit', (.75, .75, .72), .8)
    M['helmet'] = mat('helmet', (.9, .42, .05), .2)
    return M

# ---- body cage: per station, 11 points from belly centre to roof centre -> (x, f, z)
def cage():
    #        nose   bump   arF    axF    arR    cowl   door   B      arF    axR    arR    tail   end
    f    = [2.18,  2.06,  1.76,  1.30,  .84,   .62,   .10,   -.42,  -.86,  -1.32, -1.78, -2.06, -2.17]
    col = {}
    def row(j, x, z, ff=None): col[j] = [(x[i], (ff or f)[i], z[i]) for i in range(13)]
    row(1, [.62, .78, .84, .84, .82, .80, .79, .79, .81, .84, .82, .76, .72],
           [.17, .15, .14, .14, .14, .14, .14, .14, .14, .16, .22, .30, .34])
    row(2, [.70, .86, .915,.93, .90, .87, .855,.86, .90, .95, .945,.90, .84],
           [.23, .21, .20, .20, .20, .20, .20, .20, .20, .22, .28, .35, .38])
    row(3, [.73, .90, .945,.96, .915,.88, .86, .87, .925,.985,.98, .935,.875],
           [.36, .35, .36, .38, .36, .35, .35, .36, .39, .42, .44, .47, .48])
    row(4, [.72, .90, .95, .965,.905,.865,.845,.86, .93, 1.0, .995,.95, .89],
           [.50, .52, .58, .63, .60, .57, .57, .59, .64, .69, .68, .66, .65])
    row(5, [.64, .81, .885,.915,.875,.85, .835,.85, .915,.975,.965,.925,.87],
           [.585,.655,.745,.81, .79, .775,.785,.81, .86, .905,.905,.89, .87])
    row(6, [.56, .70, .77, .80, .775,.765,.755,.765,.79, .82, .81, .80, .77],
           [.62, .70, .785,.845,.83, .82, .83, .855,.90, .94, .935,.925,.915],
           [2.19,2.05, 1.74, 1.29, .84, .60, .10, -.42, -.86, -1.32, -1.80, -2.07, -2.16])
    row(7, [.46, .57, .62, .65, .64, .665,.665,.675,.655,.63, .66, .67, .66],
           [.625,.695,.755,.80, .815,.835,.985,1.0, .985,.945,.925,.925,.92],
           [2.21,2.06, 1.74, 1.29, .86, .68, .12, -.42, -.88, -1.36, -1.80, -2.08, -2.17])
    row(8, [.34, .42, .45, .47, .48, .52, .565,.585,.555,.50, .50, .52, .52],
           [.62, .68, .725,.755,.785,.845,1.125,1.145,1.09,.985,.925,.92, .925],
           [2.23,2.08, 1.75, 1.30, .92, .80, .08, -.42, -.90, -1.42, -1.82, -2.09, -2.18])
    row(9, [.18, .22, .23, .24, .25, .28, .33, .35, .33, .28, .27, .28, .28],
           [.615,.67, .71, .735,.775,.85, 1.17,1.19, 1.13,1.005,.925,.92, .925],
           [2.25,2.10, 1.76, 1.31, .97, .90, .17, -.40, -.92, -1.46, -1.84, -2.10, -2.19])
    row(10,[0]*13,
           [.61, .672,.72,.75, .785, .85, 1.18,1.205,1.14,1.01, .925,.92, .925],
           [2.26,2.10, 1.76, 1.31, .99, .94, .20, -.40, -.92, -1.48, -1.84, -2.10, -2.19])
    col[0] = [(0, f[i], col[1][i][2]) for i in range(13)]
    return col

def body_surface(M, lvl=3):
    c = cage(); S = 13; J = 11; bm = bmesh.new(); V = {}
    cr = bm.edges.layers.float.new('crease_edge')
    def v(j, s, side):
        if j in (0, 10): side = 1
        k = (j, s, side)
        if k not in V: x, f, z = c[j][s]; V[k] = bm.verts.new(P(x * side, f, z))
        return V[k]
    for side in (1, -1):
        for s in range(S - 1):
            for j in range(J - 1):
                q = [v(j, s, side), v(j, s + 1, side), v(j + 1, s + 1, side), v(j + 1, s, side)]
                bm.faces.new(q if side == 1 else q[::-1])
        for s, bulge in ((0, .035), (S - 1, -.02)):   # nose / tail caps
            mid = {}
            for j in range(1, J - 1):
                x, f, z = c[j][s]; k = ('c', s, j)
                if k not in V: V[k] = bm.verts.new(P(0, f + bulge, z))
                mid[j] = V[k]
            for j in range(1, J - 2):
                q = [v(j, s, side), v(j + 1, s, side), mid[j + 1], mid[j]]; bm.faces.new(q)
            bm.faces.new([v(0, s, side), v(1, s, side), mid[1]]); bm.faces.new([v(9, s, side), v(10, s, side), mid[9]])
    def crease(a, b, w):
        e = bm.edges.get((a, b)); 
        if e: e[cr] = w
    for side in (1, -1):
        for s in range(S - 1):
            crease(v(5, s, side), v(5, s + 1, side), .45); crease(v(1, s, side), v(1, s + 1, side), .8); crease(v(2, s, side), v(2, s + 1, side), .35)
            if 4 <= s <= 9: crease(v(6, s, side), v(6, s + 1, side), .35)
            if s in (6, 7): crease(v(8, s, side), v(8, s + 1, side), .3)
        for j in range(1, J - 1):
            crease(v(j, 12, side), v(j + 1, 12, side), .65); crease(v(j, 0, side), v(j + 1, 0, side), .2)
        for j in range(6, 10): crease(v(j, 5, side), v(j + 1, 5, side), .3)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('body'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('body', me); bpy.context.scene.collection.objects.link(o); me.materials.append(M['paint'])
    subsurf(o, lvl); return o

def ftail(x): return -2.185 + .115 * (abs(x) / .85) ** 2.4
def fnose(x): return 2.285 - .16 * (abs(x) / .72) ** 2.2

def curved_slab(name, x0, x1, z0, z1, fn, d0, d1, material, n=16, lean=0.):
    """slab following fn(x) in plan, from offset d0 to d1, z-range may be functions of x"""
    Z0 = z0 if callable(z0) else (lambda x: z0); Z1 = z1 if callable(z1) else (lambda x: z1); rings = []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n; a, b = Z0(x), Z1(x); f = fn(x)
        rings.append([P(x, f + d0 - lean * a, a), P(x, f + d1 - lean * a, a), P(x, f + d1 - lean * b, b), P(x, f + d0 - lean * b, b)])
    return loft(name, rings, material)

SIDE_WIN = [(.50, .865), (.12, 1.075), (-.10, 1.105), (-.42, 1.108), (-.60, .885)]
QUART_WIN = [(-.655, .90), (-.50, 1.10), (-.70, 1.075), (-1.10, .955), (-1.05, .925)]
SCREEN = [(0, .90), (.28, .865), (.50, .775), (.60, .665), (.525, .16), (.33, .225), (0, .255)]
REAR_WIN = [(0, -.81), (.40, -.82), (.45, -1.0), (.43, -1.36), (.24, -1.41), (0, -1.42)]
def sym(p): return p + [(-x, y) for x, y in reversed(p) if x > 1e-6]

def build_body(M, lvl=3):
    parts = []; srf = body_surface(M, lvl); body = copy(srf, 'bodycut')
    # cabin cavity
    cav = copy(srf, 'cav'); cav.data.materials.clear(); cav.data.materials.append(M['dark'])
    bm = bmesh.new(); bm.from_mesh(cav.data); bm.normal_update()
    for v in bm.verts: v.co -= v.normal * .035
    bm.to_mesh(cav.data); bm.free()
    boolean(cav, extrude('cb', [(-1.42, .24), (.78, .24), (.92, .9), (.3, 1.3), (-1.42, 1.3)], -.72, .72, 'x', M['dark']), 'INTERSECT')
    boolean(body, cav)
    for fa in (SPEC['FA'], SPEC['RA']):       # wheel wells
        for sd in (1, -1):
            boolean(body, lathe_x('w', [(.48 * sd, .001), (.48 * sd, .415), (1.2 * sd, .415), (1.2 * sd, .001)], M['dark'], 48, (0, fa, SPEC['R'] + .015)))
    for sd in (1, -1):
        for w in (SIDE_WIN, QUART_WIN):
            boolean(body, extrude('c', w, .40 * sd, 1.0 * sd, 'x', M['black']))
        # side intake ahead of the rear wheel
        boolean(body, extrude('c', [(-.50, .40), (-.83, .44), (-.86, .70), (-.80, .735), (-.74, .72)], .80 * sd, 1.1 * sd, 'x', M['black']))
        # front brake outlet behind the front wheel
        boolean(body, extrude('c', [(.80, .30), (.70, .30), (.77, .60), (.84, .60)], .84 * sd, 1.1 * sd, 'x', M['black']))
        # hood vents
        boolean(body, extrude('c', [(.16 * sd, 1.50), (.40 * sd, 1.42), (.42 * sd, 1.31), (.17 * sd, 1.38)], .62, .95, 'z', M['black']))
        boolean(body, extrude('c', [(.17 * sd, 1.33), (.425 * sd, 1.26), (.44 * sd, 1.16), (.18 * sd, 1.22)], .62, .95, 'z', M['black']))
        # head-lamp pocket
        boolean(body, curved_slab('c', .36 * sd, .80 * sd, lambda x: .505 + .10 * (abs(x) - .36), lambda x: .60 + .13 * (abs(x) - .36), fnose, -.42, .3, M['gloss']))
        # louvres over rear arch
        for i in range(3):
            boolean(body, extrude('c', [(.86 * sd, -1.20 - i * .1), (.935 * sd, -1.20 - i * .1), (.93 * sd, -1.25 - i * .1), (.85 * sd, -1.25 - i * .1)], .84, 1.1, 'z', M['black']))
    for i in range(5):          # engine deck louvres
        f = -1.52 - i * .085; w = .40 - i * .012
        boolean(body, extrude('c', [(-w, f), (w, f), (w - .01, f - .045), (-w + .01, f - .045)], .86, 1.1, 'z', M['black']))
    boolean(body, extrude('c', sym(SCREEN), .7, 1.4, 'z', M['black']))
    boolean(body, extrude('c', sym(REAR_WIN), .9, 1.4, 'z', M['black']))
    # front intake, lower mouth
    boolean(body, curved_slab('c', -.62, .62, .24, lambda x: .45 - .05 * abs(x), fnose, -.30, .3, M['black']))
    # tail band
    boolean(body, curved_slab('c', -.83, .83, lambda x: .64 + .03 * abs(x), lambda x: .815 + .02 * abs(x), ftail, .055, -.3, M['gloss']))
    # diffuser cavity
    boolean(body, extrude('c', [(-.70, .1), (.70, .1), (.62, .47), (-.62, .47)], -1.86, -2.6, 'f', M['black']))
    shade(body, 32); parts.append(body)

    G = M['glass']; sx = lambda v: (-v.y, v.z); tz = lambda v: (v.x, -v.y)
    grow = lambda p, k: [((x - sum(q[0] for q in p) / len(p)) * k + sum(q[0] for q in p) / len(p), (y - sum(q[1] for q in p) / len(p)) * k + sum(q[1] for q in p) / len(p)) for x, y in p]
    for sd in (1, -1):
        parts.append(clip_poly(srf, 'gs', grow(SIDE_WIN, 1.04), sx, lambda f: f.calc_center_median().x * sd > .4, G, .007))
        parts.append(clip_poly(srf, 'gq', grow(QUART_WIN, 1.06), sx, lambda f: f.calc_center_median().x * sd > .4, G, .007))
    parts.append(clip_poly(srf, 'gw', grow(sym(SCREEN), 1.03), tz, lambda f: f.normal.z > .2, G, .007))
    parts.append(clip_poly(srf, 'gr', grow(sym(REAR_WIN), 1.03), tz, lambda f: f.normal.z > .2, G, .007))
    bpy.data.objects.remove(srf)
    return parts

def flare(M, fa, sd, x_in, x_out, a0, a1):
    prof = [(x_in, .402), (x_out - .012, .402), (x_out, .410), (x_out + .004, .425), (x_out - .012, .443), (x_out - .05, .464), (x_in, .47)]
    rings = []; n = 40
    for i in range(n + 1):
        t = math.radians(a0 + (a1 - a0) * i / n); e = min(1, min(i, n - i) / 6 + .35)
        rings.append([P(sd * (x_in + (x - x_in) * (e if x > x_in + .03 else 1)), fa + r * math.cos(t), SPEC['R'] + .015 + r * math.sin(t)) for x, r in prof])
    o = loft('flare', rings, M['paint'], smooth=30)
    lip = [[P(sd * (x_out + .005 + dx), fa + r * math.cos(t), SPEC['R'] + .015 + r * math.sin(t)) for dx, r in ((-.05, .396), (.002, .396), (.004, .404), (0, .413), (-.05, .413))]
           for t in [math.radians(a0 + 6 + (a1 - a0 - 12) * i / 40) for i in range(41)]]
    riv = []
    for i in range(9):
        t = math.radians(a0 + 18 + (a1 - a0 - 36) * i / 8); p = P(sd * (x_out - .028), fa +   .450 * math.cos(t), SPEC['R'] + .015 +   .450 * math.sin(t))
        riv.append(lathe_x('rv', [(.0, .0085), (.006 * sd, .008), (.009 * sd, .004), (.009 * sd, .0001)], M['metal'], 8, (p.x, -p.y, p.z)))
    return [o, loft('lip', lip, M['black'])] + riv

def details(M):
    o = []; K = M['black']; C = M['carbon']
    for sd in (1, -1):
        o += flare(M, SPEC['FA'], sd, .86, .975, -4, 176); o += flare(M, SPEC['RA'], sd, .90, 1.012, -2, 180)
        # skirts with winglet
        o.append(loft('skirt', [[P(sd * a, f, .20), P(sd * (b), f, .165), P(sd * b, f, .15), P(sd * .72, f, .15), P(sd * .72, f, .2)] for f, a, b in ((.86, .90, .955), (.5, .885, .945), (-.3, .885, .945), (-.86, .93, .985))], C))
        o.append(extrude('fin', [(-.70, .15), (-.90, .15), (-.88, .27), (-.80, .27)], .975 * sd, .985 * sd, 'x', C))
        # canards
        for z, f, w in ((.40, 2.02, .13), (.52, 1.98, .10)):
            o.append(loft('can', [[P(sd * (.80 + u * w), f + .03 - u * .10 - k * .16, z + k * .055 + t) for k, t in ((0, 0), (0, .006), (1, .006), (1, 0))] for u in (0, .5, 1)], C))
        # mirrors
        o.append(tube('ms', [P(sd * .74, .44, .90), P(sd * .86, .43, .925), P(sd * .93, .42, .945)], [.014, .012, .012], K, 8))
        m = loft('mir', [[P(sd * (.985 + a * w), f, .965 + b * h) for a, b in ((-1, -.7), (-.75, -1), (.75, -1), (1, -.6), (.95, .6), (.7, 1), (-.7, 1), (-1, .7))] for f, w, h in ((.53, .035, .02), (.50, .075, .042), (.44, .09, .052), (.40, .09, .052))], M['paint']); o.append(bevel(m, .008, 2, 50))
        o.append(box('mg', (sd * .985, .397, .965), (.155, .004, .085), M['metal'], 0))
        # head lamp: three claw blades + projector
        for i in range(3):
            x = .45 + i * .105; zc = .565 + .013 * i
            o.append(curved_slab('hl', sd * x, sd * (x + .06), lambda q, zc=zc, x=x: zc - .034 + (abs(q) - x) * .55, lambda q, zc=zc, x=x: zc + .006 + (abs(q) - x) * .55, fnose, -.09 - .06 * i, -.055 - .055 * i, M['head'], 4))
        o.append(curved_slab('hr', sd * .39, sd * .79, .508, .53, fnose, -.33, -.10, M['metal'], 8))
        o.append(lathe_x('pj', [(0, .001), (0, .001)], M['metal'], 4)) if False else None
        # fog / dive light pods in lower corners
        o.append(curved_slab('dl', sd * .66, sd * .74, .33, .345, lambda x: fnose(x) - .02, -.05, .012, M['head'], 3))
        o.append(curved_slab('corner', sd * .64, sd * .80, lambda x: .25, lambda x: .44, lambda x: fnose(x), -.09, -.012, M['gloss'], 5))
        # tail lamp: three claw slashes each side
        for i in range(3):
            x = .37 + i * .145
            nm = 'tail'
            o.append(curved_slab('tl', sd * x, sd * (x + .125), lambda q, x=x: .672 + (abs(q) - x) * .52, lambda q, x=x: .70 + (abs(q) - x) * .52, ftail, .05, -.004, M[nm], 5))
            o.append(curved_slab('tb', sd * (x + .01), sd * (x + .115), lambda q, x=x: .722 + (abs(q) - x) * .42, lambda q, x=x: .738 + (abs(q) - x) * .42, ftail, .05, .004, M['brakelight'], 4))
        o.append(curved_slab('am', sd * .80, sd * .822, .69, .80, ftail, .05, .01, M['amber'], 2))
        o.append(curved_slab('rv', sd * .20, sd * .30, .70, .72, ftail, .055, .03, M['reverse'], 2))
        # quad exhausts
        for x in (.34, .47):
            o.append(lathe_x('t', [(0, 1), (0, 1)], K, 3)) if False else None
            pr = [(0, .034), (.0, .046), (.02, .050), (.20, .050), (.20, .038), (.03, .038)]
            rings = [[P(sd * x + r * math.cos(k * math.pi / 12), -2.235 + d, .335 + r * math.sin(k * math.pi / 12)) for k in range(24)] for d, r in [(.20, .044), (.02, .050), (.004, .050), (0, .046), (.004, .041), (.03, .038), (.16, .036), (.161, .001)]]
            o.append(loft('ex', rings, M['metal'], cap=False, smooth=40))
        # diffuser strakes
        for x in (.10, .24, .58):
            o.append(extrude('ds', [(-1.80, .16), (-2.24, .20), (-2.22, .28), (-1.86, .42)], sd * x - .006, sd * x + .006, 'x', C))
        # mud flaps
        for fa, xw, rz in ((SPEC['FA'], .86, .0), (SPEC['RA'], .88, .0)):
            o.append(extrude('mf', [(fa - .435, .40), (fa - .455, .40), (fa - .50, .075), (fa - .485, .07)], sd * (xw - .15), sd * (xw + .12), 'x', M['rubber']))
        # tow strap, hood pins, wing mounts etc
        o.append(lathe_x('p', [(0, 1), (0, 1)], K, 3)) if False else None
        for f in (1.90, .98):
            zz = .735 if f > 1.5 else .80; o.append(tube('pin', [P(sd * .56, f, zz - .02), P(sd * .56, f, zz + (.028 if f > 1.5 else .03))], [.02, .016], M['metal'], 10))
    # splitter
    sp = [(0, 2.36), (.35, 2.345), (.62, 2.26), (.80, 2.10), (.88, 1.92), (.88, 1.70), (0, 1.70)]
    o.append(extrude('split', sym(sp), .115, .130, 'z', C, .003))
    for sd in (1, -1):
        o.append(tube('st', [P(sd * .30, 2.22, .26), P(sd * .33, 2.315, .13)], .006, M['metal'], 6))
        o.append(extrude('se', [(2.08, .125), (1.76, .125), (1.78, .25), (1.95, .22)], sd * .875, sd * .887, 'x', C))
    # intake mesh & bars
    o.append(curved_slab('gm', -.63, .63, .235, .455, fnose, -.20, -.19, M['dark'], 20))
    for i in range(5): o.append(curved_slab('gb', -.62, .62, .265 + i * .042, .271 + i * .042, fnose, -.10, -.06, K, 20))
    for i in range(-7, 8): o.append(extrude('gv', [(fnose(i * .08) - .10, .24), (fnose(i * .08) - .06, .24), (fnose(i * .08) - .06, .45), (fnose(i * .08) - .10, .45)], i * .08 - .003, i * .08 + .003, 'x', K))
    o.append(box('hook', (.50, 2.20, .30), (.03, .10, .05), M['caliper'], .006))
    # roof scoop
    o.append(bevel(loft('scoop', [[P(x * w, f, z0 + y * h) for x, y in ((-1, 0), (-.8, 1), (.8, 1), (1, 0))] for f, w, h, z0 in ((.10, .13, .065, 1.17), (.02, .15, .085, 1.175), (-.25, .13, .06, 1.19), (-.50, .06, .012, 1.19))], M['paint']), .012, 3, 25))
    o.append(box('sm', (0, .092, 1.222), (.20, .03, .045), K, .004))
    o.append(tube('ant', [P(.22, -.62, 1.16), P(.22, -.66, 1.24), P(.22, -.74, 1.42)], [.006, .003, .0015], K, 6))
    # duck tail lip
    o.append(loft('duck', [[P(x, ftail(x) + .16, .915), P(x, ftail(x) - .015, .955 - .02 * abs(x)), P(x, ftail(x) - .022, .945 - .02 * abs(x)), P(x, ftail(x) + .02, .905 - .02 * abs(x)), P(x, ftail(x) + .16, .905)] for x in [(-.80 + 1.6 * i / 24) for i in range(25)]], C))
    # rear bumper diffuser panel, plate and rain light
    o.append(extrude('dp', [(-.66, .30), (.66, .30), (.61, .46), (-.61, .46)], -2.02, -2.06, 'f', K, .004))
    o.append(box('plate', (0, -2.198, .555), (.40, .02, .115), M['paint'], .004)); o[-1].name = 'plate'
    o.append(box('pf', (0, -2.19, .555), (.43, .018, .14), K, .006))
    o.append(box('rain', (0, -2.13, .36), (.09, .03, .05), M['brakelight'], .005))
    for i in range(5):
        f = -1.515 - i * .085; w = .40 - i * .012
        o.append(loft('lv', [[P(x, f, .925), P(x, f - .008, .945), P(x, f - .05, .925), P(x, f - .046, .918)] for x in (-w, 0, w)], C))
    # flat floor
    o.append(extrude('floor', [(-.70, 1.70), (.70, 1.70), (.72, -1.80), (-.72, -1.80)], .125, .142, 'z', K))
    return [x for x in o if x]

def rear_wing(M, kind):
    C = M['carbon']; o = []
    span, z, chord, f0 = {0: (.96, 1.235, .30, -1.98), 1: (.90, 1.06, .22, -2.06), 2: (.99, 1.31, .34, -1.98)}[kind]
    foil = [(0, 0), (.04, .022), (.2, .036), (.5, .034), (.8, .018), (1, 0), (.8, .004), (.5, -.004), (.2, -.014), (.04, -.012)]
    def wing(ch, sp, f, zz, ang, m, sag=0.):
        r = []
        for i in range(17):
            x = -sp + 2 * sp * i / 16; u = abs(x) / sp; s2 = (1 if u < .55 else 1 - .25 * ((u - .55) / .45) ** 2)
            r.append([P(x, f - (a * math.cos(ang) - b * math.sin(ang)) * ch * s2, zz - sag * (1 - u * u) + (a * math.sin(ang) + b * math.cos(ang)) * ch) for a, b in foil])
        return loft('wing', r, m, smooth=30)
    o.append(wing(chord, span, f0, z, .13, C, .015))
    if kind != 1: o.append(wing(chord * .36, span, f0 - chord * .93, z + .075, .50, M['paint'], .015))
    for sd in (1, -1):
        if kind != 1:
            ep = [(f0 + .05, z - .10), (f0 + .06, z + .06), (f0 - chord * .7, z + .15), (f0 - chord * 1.28, z + .15), (f0 - chord * 1.28, z - .02), (f0 - chord * .6, z - .10)]
            o.append(extrude('ep', ep, sd * span, sd * (span + .012), 'x', M['paint'], .003))
        # swan-neck mounts
        x = sd * .46
        a = [(f0 + .28, .90), (f0 + .30, z - .02), (f0 + .16, z + .085), (f0 - .02, z + .075), (f0 - .05, z + .03), (f0 + .06, z + .045), (f0 + .17, z + .01), (f0 + .16, .90)] if kind != 1 else [(f0 + .16, .90), (f0 + .06, z + .01), (f0 - .1, z + .01), (f0 + .02, .90)]
        o.append(extrude('mt', a, x - .008, x + .008, 'x', C, 0))
    return o

def cabin(M):
    o = []; D = M['dark']; K = M['black']
    o.append(bevel(loft('dash', [[P(x, .72, .62), P(x, .42, .60), P(x, .38, .72), P(x, .46, .80), P(x, .84, .83)] for x in (-.68, -.3, .0, .3, .68)], D), .02, 2, 30))
    o.append(box('bin', (.34, .43, .81), (.32, .16, .05), D, .015))
    o.append(box('scr', (.34, .372, .765), (.20, .012, .075), M['gloss'], .003))
    o.append(box('tun', (0, -.1, .33), (.20, 1.0, .22), D, .03))
    o.append(tube('shift', [P(.10, .12, .42), P(.12, .16, .66)], [.012, .010], M['metal'], 8)); o.append(box('knob', (.12, .16, .68), (.035, .035, .05), M['caliper'], .012))
    for sd in (1, -1):
        x = .34 * sd
        seat = loft('seat', [[P(x + a * w, f, z + b) for a, b in ((-1, .10), (-.72, .10), (-.62, 0), (.62, 0), (.72, .10), (1, .10), (1, -.08), (-1, -.08))] for f, z, w in ((.12, .36, .22), (-.15, .33, .24), (-.35, .34, .25))], M['seat']); o.append(bevel(seat, .015, 2, 30))
        back = loft('back', [[P(x + a * w, f + b, z) for a, b in ((-1, .13), (-.75, .13), (-.62, .02), (.62, .02), (.75, .13), (1, .13), (1, -.05), (-1, -.05))] for f, z, w in ((-.36, .36, .25), (-.46, .62, .25), (-.54, .82, .245), (-.58, .92, .15), (-.60, 1.03, .13))], M['seat']); o.append(bevel(back, .015, 2, 30))
        for q in (-.07, .07): o.append(tube('belt', [P(x + q, -.47, .90), P(x + q, -.36, .82), P(x + q * .6, -.27, .56)], .012, M['caliper'], 6))
        # crew
        o.append(bevel(loft('torso', [[P(x + a * w, f + b * .11, z) for a, b in ((-1, 0), (-.6, 1), (.6, 1), (1, 0), (.7, -1), (-.7, -1))] for f, z, w in ((-.28, .42, .17), (-.33, .62, .19), (-.40, .80, .20), (-.42, .86, .08))], M['suit']), .02, 2, 25))
        h = []; 
        for i in range(9):
            t = math.pi * i / 8; h.append([P(x + .125 * math.sin(t) * math.cos(k * math.pi / 10), -.37 + .15 * math.sin(t) * math.sin(k * math.pi / 10), .965 - .145 * math.cos(t)) for k in range(20)])
        o.append(loft('helm', h, M['helmet'], smooth=60)); o.append(loft('visor', [[P(x + .118 * math.cos(t), -.365 + .152 * math.sin(t), z) for t in [math.radians(28 + 124 * k / 12) for k in range(13)]] + [P(x, -.33, z)] for z in (.945, 1.015)], M['gloss']))
        for q in (1, -1) if sd == 1 else ():
            o.append(tube('arm', [P(x + q * .19, -.38, .80), P(x + q * .23, -.12, .66), P(x + q * .14, .20, .74)], [.05, .042, .032], M['suit'], 8))
        # cage
        o.append(tube('cg', [P(sd * .66, .50, .35), P(sd * .67, .52, .80), P(sd * .54, .08, 1.10), P(sd * .56, -.42, 1.115), P(sd * .50, -.95, 1.03), P(sd * .52, -1.36, .80)], .017, M['suit'], 8))
        o.append(tube('cx', [P(sd * .66, -.55, .35), P(sd * .66, -.55, .85), P(sd * .54, -.55, 1.095), P(0, -.55, 1.135)], .017, M['suit'], 8))
        o.append(tube('cd', [P(sd * .50, -.62, 1.08), P(-sd * .5, -1.22, .87)], .016, M['suit'], 8))
        o.append(tube('dx', [P(sd * .67, .45, .40), P(sd * .67, -.52, .72)], .016, M['suit'], 8))
    return o

def steering(M):
    n = 32; pts = [P(.17 * math.cos(2 * math.pi * k / n), 0, .15 * math.sin(2 * math.pi * k / n) * (1 if math.sin(2 * math.pi * k / n) > -.6 else .85)) for k in range(n + 1)]
    o = [tube('sw', pts, .015, M['seat'], 8, False)]
    o += [box('s1', (0, .012, 0), (.30, .012, .035), M['black'], .004), box('s2', (0, .012, -.07), (.03, .012, .12), M['black'], .004), box('hub', (0, .0, 0), (.09, .03, .075), M['carbon'], .01), box('mark', (0, 0, .15), (.03, .034, .034), M['caliper'], .003)]
    return join('steering', o)

def tyre(M, w=.27, R=.345, ri=.232):
    h = w / 2
    prof = [(-h * .72, ri), (-h * .92, ri + .02), (-h * 1.0, ri + .055), (-h * .97, R - .035), (-h * .86, R - .014), (-h * .55, R - .009), (0, R - .008), (h * .55, R - .009), (h * .86, R - .014), (h * .97, R - .035), (h * 1.0, ri + .055), (h * .92, ri + .02), (h * .72, ri)]
    o = [lathe_x('ty', prof, M['rubber'], 72, smooth=50)]
    vs = []; fs = []; n = 34
    def block(x0, x1, t0, t1, skew, r0, r1a, r1b):
        b = len(vs)
        for r_ in (0, 1):
            for x, ra, t in ((x0, r1a, t0), (x1, r1b, t0 + skew), (x1, r1b, t1 + skew), (x0, r1a, t1)):
                r = ra if r_ else r0; k = .92 if r_ else 1; mx = (x0 + x1) / 2; mt = (t0 + t1 + skew) / 2
                xx = mx + (x - mx) * k; tt = mt + (t - mt) * k; vs.append(Vector((xx, r * math.cos(tt), r * math.sin(tt))))
        for q in ((4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)): fs.append(tuple(b + i for i in q))
    st = 2 * math.pi / n
    for k in range(n):
        t = k * st
        block(-.035, .035, t, t + st * .62, st * .25, R - .012, R + .001, R + .001)
        block(-.092, -.046, t + st * .4, t + st * 1.05, st * .3, R - .014, R - .001, R + .001); block(.046, .092, t + st * .1, t + st * .75, -st * .3 + st * .3, R - .014, R + .001, R - .001)
        block(-h * .97, -.102, t, t + st * .6, 0, R - .03, R - .016, R - .002); block(.102, h * .97, t + st * .5, t + st * 1.1, 0, R - .03, R - .002, R - .016)
    o.append(obj('tr', vs, fs, M['tread'], 30))
    for a in (20, 200):   # side-wall paint marks, outer face at +x
        r = [[Vector((h * 1.004 - .001, q * math.cos(t), q * math.sin(t))) for q in (ri + .046, ri + .062)] for t in [math.radians(a + 70 * i / 16) for i in range(17)]]
        o.append(loft('bd', r, M['band'], close=False, smooth=60))
    return join('tyre', o)

def rim(M, kind, R=.236, w=.27):
    h = w / 2; o = []; m = M['rim']
    o.append(lathe_x('barrel', [(h * .86, R + .004), (h * .90, R - .002), (h * .84, R - .012), (h * .62, R - .022), (h * .1, R - .035), (-h * .86, R - .012), (-h * .92, R + .004)], m, 72, smooth=40))
    n = {0: 5, 1: 10, 2: 6}[kind]; hub = .052
    def spoke(ang, w0, w1, r0, r1, x0, x1, tw=0., th=.022):
        rg = []
        for i in range(7):
            u = i / 6; r = r0 + (r1 - r0) * u; x = x0 + (x1 - x0) * (u ** 1.7); ww = w0 + (w1 - w0) * u; a = ang + tw * u
            c = Vector((0, math.cos(a), math.sin(a))); s = Vector((0, -math.sin(a), math.cos(a)))
            rg.append([c * r + s * (ww * k) + Vector((x + d, 0, 0)) for k, d in ((-1, -th), (-1, -.005), (-.6, 0), (.6, 0), (1, -.005), (1, -th))])
        return loft('sp', rg, m, smooth=25)
    for k in range(n):
        a = 2 * math.pi * k / n
        if kind == 0:
            o.append(spoke(a, .026, .019, hub * .8, .15, h * .42, h * .62))
            for q in (1, -1): o.append(spoke(a + q * .02, .014, .012, .125, R - .010, h * .55, h * .80, q * .24))
        elif kind == 1: o.append(spoke(a, .013, .010, hub * .8, R - .010, h * .40, h * .80, 0))
        else:
            o.append(spoke(a, .036, .058, hub * .8, R - .014, h * .56, h * .82, .10, .012))
    o.append(lathe_x('hubc', [(-.01, .075), (h * .40, .072), (h * .46, .060), (h * .47, .036), (h * .44, .034), (h * .44, .001)], m, 40, smooth=30))
    o.append(lathe_x('nut', [(h * .42, .028), (h * .56, .026), (h * .60, .021), (h * .60, .012), (h * .54, .010), (h * .54, .0005)], M['caliper'], 12, smooth=25))
    for k in range(5):
        a = 2 * math.pi * k / 5 + .3; p = Vector((h * .475, .049 * math.cos(a), .049 * math.sin(a))); o.append(lathe_x('lug', [(0, .006), (.008, .005), (.008, .0003)], M['metal'], 8, (p.x, -p.y, p.z)))
    o.append(lathe_x('disc', [(-.018, .085), (-.018, .176), (.004, .176), (.004, .085)], M['brake'], 48, smooth=30))
    return join(f'rim{kind}', o)

def hub(M):
    """non-rotating: caliper and upright, local to wheel centre, +x outward"""
    rg = [[Vector((x, r * math.cos(t), r * math.sin(t))) for x, r in ((-.045, .118), (.030, .118), (.034, .15), (.030, .186), (-.045, .186))] for t in [math.radians(-28 + 56 * i / 8) for i in range(9)]]
    a = [bevel(loft('cal', rg, M['caliper'], smooth=30), .006), box('up', (-.09, 0, 0), (.06, .09, .26), M['dark'], .01)]
    for z in (-.10, .10): a.append(tube('arm', [Vector((-.10, 0, z)), Vector((-.42, .05, z * .7))], .017, M['black'], 8))
    a.append(tube('sh', [Vector((-.14, .02, -.06)), Vector((-.25, .02, .24))], .026, M['caliper'], 10)); a.append(tube('dr', [Vector((-.08, 0, 0)), Vector((-.55, 0, 0))], .015, M['metal'], 8))
    return join('hub', a)

def atlas_uv(o):
    """livery atlas, metres: width 4.8; rows: left 1.35, right 1.35, top 2.1, nose|tail 1.35  => 6.15 tall"""
    W, H = 4.8, 6.15; me = o.data; uv = me.uv_layers.new(name='UVMap') if not me.uv_layers else me.uv_layers[0]
    for p in me.polygons:
        n = p.normal; ax, ay, az = abs(n.x), abs(n.y), abs(n.z)
        side = 'S' if ax > .62 and ax >= ay * .9 else ('E' if ay > .72 else ('T' if n.z > -.3 else 'S'))
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; x, f, z = v.x, -v.y, v.z
            if side == 'S':
                if p.center.x > 0: u, w = 2.4 - f, z            # car's left side seen from the left: nose to the left
                else: u, w = 2.4 + f, z + 1.35
            elif side == 'T': u, w = 2.4 + f, 2.7 + 1.05 + x
            elif n.y < 0: u, w = 1.2 + x, 4.8 + z               # nose
            else: u, w = 3.6 - x, 4.8 + z                       # tail
            uv.data[li].uv = (u / W, w / H)

def bake_ao(objs, samples=24):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.device = 'CPU'
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = .6
    for o in objs:
        a = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = a
        with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o], selected_editable_objects=[o]):
            bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')

def tri(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)

def build(lvl=3):
    reset(); _ = materials(); M = _
    body = join('body', build_body(M, lvl) + details(M)); cab = join('cabin', cabin(M)); atlas_uv(body)
    out = [body, cab]
    for k in range(3): w = join(f'wing{k}', rear_wing(M, k)); atlas_uv(w); out.append(w)
    st = steering(M); st.location = P(.34, .27, .77); st.rotation_euler = (math.radians(20), 0, 0); out.append(st)
    ty = tyre(M); out.append(ty)
    for k in range(3): out.append(rim(M, k))
    out.append(hub(M)); return M, {o.name: o for o in out}

def export(path, objs):
    bpy.ops.object.select_all(action='DESELECT') if bpy.context.view_layer else None
    for o in objs: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_materials='EXPORT', export_apply=False, export_tangents=False)

def _unused(): pass

if __name__ == '__main__':
    out = sys.argv[1]; pv = sys.argv[sys.argv.index('--preview') + 1] if '--preview' in sys.argv else None
    M, O = build(); print({k: tri(o) for k, o in O.items()})
    if pv:
        import preview; preview.run(O, SPEC, pv)
    else:
        far = {n: 0 for n in O if n not in ('body', 'cabin', 'wing0')}      # park loose parts away so they don't occlude the body
        for i, n in enumerate(far): O[n].location.x += 20 + 6 * i
        bpy.context.view_layer.update(); bake_ao([O['body'], O['cabin'], O['wing0'], O['wing1'], O['wing2'], O['steering'], O['rim0'], O['rim1'], O['rim2'], O['hub'], O['tyre']])
        for i, n in enumerate(far): O[n].location.x -= 20 + 6 * i
        bpy.ops.wm.save_as_mainfile(filepath=out.replace('.glb', '.blend')) if '--blend' in sys.argv else None
        export(out, list(O.values()))
