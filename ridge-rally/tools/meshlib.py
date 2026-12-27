"""Small modelling helpers on top of bpy, shared by every asset builder.
Convention: x = lateral, f = forward, z = up (metres). Blender y = -f, so glTF gets +Z forward."""
import bpy, bmesh, math
from mathutils import Vector, Matrix

def P(x, f, z): return Vector((x, -f, z))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

_m = {}
def mat(name, color=(.5, .5, .5), rough=.5, metal=0., emit=0., alpha=1.):
    if name in _m and _m[name].name in bpy.data.materials: return _m[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emit
    b.inputs['Alpha'].default_value = alpha
    _m[name] = m; return m

def obj(name, verts, faces, material=None, smooth=35):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.validate(); me.update()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    fixnormals(o)
    if smooth is not None: shade(o, smooth)
    return o

def fixnormals(o):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()

def shade(o, ang=35):
    o.data.shade_smooth()
    o.data.set_sharp_from_angle(angle=math.radians(ang))

def apply(o, m):
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
        bpy.ops.object.modifier_apply(modifier=m.name)

def bevel(o, w=.006, seg=2, ang=35):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(ang)
    apply(o, m); shade(o, 40); return o

def subsurf(o, n):
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = n; m.render_levels = n; apply(o, m); return o

def mirror(o):
    """duplicate across x=0 and join into the same object"""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    geom = bmesh.ops.duplicate(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:])['geom']
    vs = [g for g in geom if isinstance(g, bmesh.types.BMVert)]; fs = [g for g in geom if isinstance(g, bmesh.types.BMFace)]
    for v in vs: v.co.x *= -1
    bmesh.ops.reverse_faces(bm, faces=fs); bm.to_mesh(me); bm.free(); return o

def box(name, c, s, material, b=.006, rot=None):
    x, f, z = c; a, e, h = (k / 2 for k in s)
    vs = [Vector((sx * a, -sy * e, sz * h)) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    if rot: 
        R = Matrix.Rotation(rot[0], 3, 'X') @ Matrix.Rotation(rot[1], 3, 'Y') @ Matrix.Rotation(rot[2], 3, 'Z'); vs = [R @ v for v in vs]
    vs = [v + P(x, f, z) for v in vs]
    o = obj(name, vs, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], material)
    return bevel(o, b) if b else o

def loft(name, rings, material, close=True, cap=True, smooth=35):
    n = len(rings[0]); vs = [v for r in rings for v in r]; fs = []
    for i in range(len(rings) - 1):
        for j in range(n if close else n - 1):
            k = (j + 1) % n; fs.append((i * n + j, i * n + k, (i + 1) * n + k, (i + 1) * n + j))
    if cap and close: fs += [tuple(range(n)), tuple(reversed(range((len(rings) - 1) * n, len(rings) * n)))]
    return obj(name, vs, fs, material, smooth)

def tube(name, pts, r, material, n=10, cap=True):
    pts = [Vector(p) for p in pts]; rings = []; up = Vector((0, 0, 1))
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = t.cross(up if abs(t.z) < .9 else Vector((1, 0, 0))).normalized(); b = t.cross(a)
        rr = r[i] if isinstance(r, (list, tuple)) else r
        rings.append([p + (a * math.cos(k * 2 * math.pi / n) + b * math.sin(k * 2 * math.pi / n)) * rr for k in range(n)])
    return loft(name, rings, material, cap=cap, smooth=50)

def lathe_x(name, prof, material, seg=64, center=(0, 0, 0), smooth=35):
    """prof: list of (x, r) spun about the lateral axis"""
    c = P(*center); rings = []
    for k in range(seg):
        t = 2 * math.pi * k / seg; rings.append([c + Vector((x, r * math.cos(t), r * math.sin(t))) for x, r in prof])
    n = len(prof); vs = [v for r in rings for v in r]; fs = []
    for k in range(seg):
        q = (k + 1) % seg
        for j in range(n - 1): fs.append((k * n + j, k * n + j + 1, q * n + j + 1, q * n + j))
    return obj(name, vs, fs, material, smooth)

def extrude(name, poly, a0, a1, axis, material, b=0):
    """poly is 2D; axis 'x': poly=(f,z)  'f': poly=(x,z)  'z': poly=(x,f)"""
    mk = {'x': lambda p, a: P(a, p[0], p[1]), 'f': lambda p, a: P(p[0], a, p[1]), 'z': lambda p, a: P(p[0], p[1], a)}[axis]
    o = loft(name, [[mk(p, a0) for p in poly], [mk(p, a1) for p in poly]], material)
    return bevel(o, b) if b else o

def boolean(o, cutter, op='DIFFERENCE', remove=True):
    m = o.modifiers.new('B', 'BOOLEAN'); m.object = cutter; m.operation = op; m.solver = 'EXACT'; m.material_mode = 'TRANSFER'
    apply(o, m)
    if remove: bpy.data.objects.remove(cutter)
    return o

def copy(o, name):
    c = o.copy(); c.data = o.data.copy(); c.name = name; bpy.context.scene.collection.objects.link(c); return c

def join(name, objs):
    objs = [o for o in objs if o]
    with bpy.context.temp_override(object=objs[0], active_object=objs[0], selected_objects=objs, selected_editable_objects=objs):
        bpy.ops.object.join()
    objs[0].name = name; objs[0].data.name = name; return objs[0]

def clip_poly(src, name, poly, axes, keep, material, inset=0.):
    """cut a convex 2D polygon out of a surface. axes: function(Vector)->(u,v)"""
    o = copy(src, name); bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
    n = len(poly); area = sum(poly[i][0] * poly[(i + 1) % n][1] - poly[(i + 1) % n][0] * poly[i][1] for i in range(n)); sg = 1 if area > 0 else -1
    U = axes(Vector((1, 0, 0))), axes(Vector((0, 1, 0))), axes(Vector((0, 0, 1)))
    for i in range(n):
        a, b = poly[i], poly[(i + 1) % n]; nu, nv = (b[1] - a[1]) * sg, -(b[0] - a[0]) * sg
        no = Vector([U[k][0] * nu + U[k][1] * nv for k in range(3)])
        co = Vector([U[k][0] * a[0] + U[k][1] * a[1] for k in range(3)])
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no, clear_outer=True)
    bm.normal_update()
    if inset:
        for v in bm.verts: v.co -= v.normal * inset
    bm.to_mesh(o.data); bm.free(); o.data.materials.clear(); o.data.materials.append(material); shade(o, 60); return o
