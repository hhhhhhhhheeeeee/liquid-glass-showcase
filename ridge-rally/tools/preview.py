import bpy, math, sys
from meshlib import *
def run(O, S, out, views=None):
    sc = bpy.context.scene
    for sd in (1, -1):
        for fa, tr in ((S['FA'], S['TF']), (S['RA'], S['TR'])):
            for n in ('tyre', 'rim0', 'hub'):
                c = O[n].copy(); sc.collection.objects.link(c); c.location = P(sd * tr, fa, S['R']); c.rotation_euler = (0, 0, 0 if sd == 1 else math.pi)
    for n in ('tyre', 'rim0', 'rim1', 'rim2', 'hub', 'wing1', 'wing2'):
        if n in O: O[n].hide_render = True
    g = obj('gnd', [P(-30, -30, 0), P(30, -30, 0), P(30, 30, 0), P(-30, 30, 0)], [(0, 1, 2, 3)], mat('gnd', (.18, .18, .19), .35))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree
    sk = nt.nodes.new('ShaderNodeTexSky'); bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); nt.links.new(sk.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .12
    try: sk.sun_elevation = math.radians(28); sk.sun_rotation = math.radians(200)
    except Exception as e: print(e)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 20; sc.cycles.use_denoising = True; sc.render.resolution_x = 800; sc.render.resolution_y = 450; sc.view_settings.view_transform = 'AgX'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
    for name, pos, tgt, lens in views or [('rear', (.0, -7.2, 2.3), (0, 0, .75), 50), ('rq', (3.6, -5.2, 1.7), (0, -.2, .6), 50), ('fq', (3.4, 5.4, 1.5), (0, .2, .55), 50), ('side', (7.5, 0, 1.0), (0, 0, .6), 50)]:
        cam.location = P(*pos); d = P(*tgt) - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lens
        sc.render.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True)
