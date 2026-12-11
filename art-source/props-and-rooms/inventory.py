"""Build the four original collectible models in Blender 4.3."""

import bpy, math, random, sys
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path
import argparse
random.seed(78)
parser = argparse.ArgumentParser(description='Render four original evidence collectibles as transparent PNGs.')
parser.add_argument('--output-dir', type=Path, default=Path.cwd())
args_after_separator = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
options = parser.parse_args(args_after_separator)
options.output_dir.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 96
scene.cycles.use_denoising = False
scene.render.resolution_x = scene.render.resolution_y = 384
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.world = bpy.data.worlds.new('Theatre light')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.27, 0.34, 0.44, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.55
scene.view_settings.view_transform = 'AgX'
scene.view_settings.exposure = -0.48

def mat(name, col, metal=0, rough=0.36, noise=0, trans=0, coat=0.12):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['Coat Weight'].default_value = coat
    if noise:
        t = n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = 27
        t.inputs['Detail'].default_value = 2.5
        bump = n.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = noise
        bump.inputs['Distance'].default_value = 0.018
        m.node_tree.links.new(t.outputs['Fac'], bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m
gold = mat('gilt', (0.82, 0.42, 0.1), 0.69, 0.25)
pale = mat('champagne', (0.94, 0.72, 0.34), 0.5, 0.25)
dark = mat('patinated shadow', (0.038, 0.11, 0.115), 0.52, 0.25)
ink = mat('faded brown ink', (0.24, 0.105, 0.044), 0.11, 0.68)

def attach(o, m):
    o.data.materials.append(m)
    return o

def mesh(name, v, f, m):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return attach(o, m)

def bevel(o, r=0.04, segments=3):
    be = o.modifiers.new('Crafted bevel', 'BEVEL')
    be.width = r
    be.segments = segments
    return o

def shell(o, thick):
    s = o.modifiers.new('Body', 'SOLIDIFY')
    s.thickness = thick
    return o

def uv(name, pos, scale, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=pos)
    o = bpy.context.object
    o.name = name
    o.scale = scale
    attach(o, m)
    for p in o.data.polygons:
        p.use_smooth = True
    return o

def line(name, pts, m, width=0.015, close=False):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = width
    cu.bevel_resolution = 3
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, co in zip(sp.points, pts):
        p.co = (*co, 1)
    sp.use_cyclic_u = close
    o = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(o)
    return attach(o, m)

def ellipse(x, y, z, rx, ry):
    return [(x + rx * cos(i * 2 * pi / 96), y + ry * sin(i * 2 * pi / 96), z) for i in range(96)]

def cylinder(name, pos, r, depth, m, rotation=(0, 0, 0), count=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=count, radius=r, depth=depth, location=pos, rotation=rotation)
    o = bpy.context.object
    o.name = name
    attach(o, m)
    bevel(o, min(depth / 5, 0.035))
    return o

def area(pos, power, size, color):
    bpy.ops.object.light_add(type='AREA', location=pos)
    o = bpy.context.object
    o.data.energy = power
    o.data.shape = 'DISK'
    o.data.size = size
    o.data.color = color
    o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
area((-4, -4, 6), 540, 4, (1, 0.8, 0.54))
area((3, 2, 4), 720, 3, (0.49, 0.9, 1))
area((0.3, -4, 3), 180, 2, (0.83, 0.88, 1))
area((0, 4, 6), 420, 3, (1, 0.56, 0.31))
bpy.ops.object.camera_add(location=(3.15, -6.4, 6.6))
cam = bpy.context.object
scene.camera = cam
cam.data.type = 'ORTHO'

def camera(target, size):
    cam.data.ortho_scale = size
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()

def render(key, target, size):
    camera(target, size)
    scene.render.filepath = str(options.output_dir / ('item-' + key + '.png'))
    bpy.ops.render.render(write_still=True)
    for o in list(bpy.context.scene.objects):
        if o.type not in ('CAMERA', 'LIGHT'):
            bpy.data.objects.remove(o, do_unlink=True)

def script():
    paper = mat('aged vellum', (0.77, 0.53, 0.245), 0.04, 0.65, 0.23)
    edge = mat('deckled edge', (0.37, 0.185, 0.062), 0.13, 0.63, 0.16)
    seal = mat('oxblood sealing wax', (0.46, 0.035, 0.03), 0.19, 0.23, 0.22)
    ribbon = mat('crimson silk', (0.24, 0.022, 0.027), 0.27, 0.45, 0.22)
    v = [(-1.18, -0.85, 0.13), (1.18, -0.85, 0.13), (1.18, 0.85, 0.13), (-1.18, 0.85, 0.13)]
    bevel(shell(mesh('contract', v, [(0, 1, 2, 3)], paper), 0.06), 0.045)
    for yy in [-0.88, 0.9]:
        cylinder('rolled parchment', (0, yy, 0.33), 0.265, 2.54, paper, (0, pi / 2, 0))
        for sign in [-1, 1]:
            xx = sign * 1.275
            spiral = [(xx, yy + (0.21 - 0.0135 * t) * cos(t), 0.33 + (0.21 - 0.0135 * t) * sin(t)) for t in [i / 15 for i in range(180)]]
            line('rolled edge', spiral, edge, 0.018)
    for xx in [-0.97, 0.98]:
        line('printed fillet', [(xx, -0.69, 0.147), (xx, 0.69, 0.147)], ink, 0.009)
    for yy in [-0.55, -0.39, -0.21, -0.08, 0.1, 0.28, 0.45, 0.58]:
        width = random.uniform(0.45, 0.85)
        line('handwritten line', [(x, yy + sin(x * 34 + yy) * 0.016, 0.152) for x in [-0.8 + i * width / 54 for i in range(55)]], ink, 0.009)
    for xx in [0.02, 0.2]:
        mesh('ribbon tail', [(xx, -0.16, 0.17), (xx + 0.23, -0.16, 0.17), (xx + 0.23, -0.74, 0.2), (xx + 0.11, -0.63, 0.2), (xx, -0.78, 0.2)], [(0, 1, 2, 3, 4)], ribbon)
    uv('wax seal', (0.29, -0.16, 0.195), (0.4, 0.38, 0.11), seal)
    line('raised wax edge', ellipse(0.29, -0.16, 0.252, 0.338, 0.313), seal, 0.035, True)
    line('gold embossed star', [(0.29 + (0.21 if i % 2 == 0 else 0.083) * cos(pi / 2 + i * pi / 4), -0.16 + (0.21 if i % 2 == 0 else 0.083) * sin(pi / 2 + i * pi / 4), 0.305) for i in range(8)], pale, 0.015, True)
    render('script', (0, 0, 0.24), 3.66)

def glass():
    jewel = mat('antique sea glass', (0.009, 0.19, 0.16), 0.51, 0.15, 0.07, 0.28, 0.8)
    linecol = mat('starlit fissure', (0.21, 0.6, 0.49), 0.59, 0.21)
    uv('weathered glass', (0, 0, 0.97), (0.86, 0.86, 0.9), jewel)
    cylinder('foot', (0, 0, 0.14), 0.58, 0.23, dark)
    cylinder('gilded collar', (0, 0, 0.22), 0.62, 0.105, gold)
    line('filigree base', ellipse(0, 0, 0.15, 0.57, 0.57), pale, 0.03, True)
    # Fissures sit just above the glass face, turning at irregular mineral angles.

    def on_sphere(az, lat):
        a = math.radians(az)
        b = math.radians(lat)
        return (0.872 * cos(b) * cos(a), 0.872 * cos(b) * sin(a), 0.97 + 0.914 * sin(b))

    def crack(pts, w):
        poly = []
        for a, b in zip(pts, pts[1:]):
            for t in range(8):
                k = t / 8
                poly.append(on_sphere(a[0] * (1 - k) + b[0] * k, a[1] * (1 - k) + b[1] * k))
        poly.append(on_sphere(*pts[-1]))
        line('fissure', poly, linecol, w)
    crack([(-73, 81), (-56, 59), (-67, 48), (-54, 36), (-64, 21), (-54, 7), (-70, -7), (-65, -24)], 0.016)
    crack([(-67, 48), (-86, 38), (-97, 36), (-105, 20)], 0.011)
    crack([(-64, 21), (-49, 28), (-34, 23), (-28, 29)], 0.009)
    for angle in [0, 120, 240]:
        a = math.radians(angle)
        uv('claw', (0.57 * cos(a), 0.57 * sin(a), 0.27), (0.085, 0.085, 0.13), gold)
    render('glass', (0, 0, 0.87), 2.64)

def drop(name, x, y, z, r, m):
    profile = [(0, 0), (0.72, 0.09), (0.97, 0.28), (1, 0.52), (0.91, 0.76), (0.7, 1.01), (0.46, 1.3), (0.22, 1.56), (0.07, 1.79), (0, 1.94)]
    vs = []
    n = 48
    for rad, h in profile:
        for i in range(n):
            a = i * 2 * pi / n
            vs.append((x + r * (rad * cos(a) - 0.1 * (h / 2) ** 2), y + r * rad * sin(a), z + r * h))
    fs = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(profile) - 1) for i in range(n)]
    o = mesh(name, vs, fs, m)
    sub = o.modifiers.new('surface', 'SUBSURF')
    sub.levels = 2
    for p in o.data.polygons:
        p.use_smooth = True

def rain():
    wood = mat('theatre oak', (0.29, 0.13, 0.052), 0.09, 0.51, 0.4)
    grain = mat('golden grain', (0.5, 0.28, 0.119), 0.12, 0.55)
    water = mat('rainwater', (0.008, 0.28, 0.52), 0.36, 0.095, 0.01, 0.16, 0.9)
    pts = [(-1.02, -0.63), (0.9, -0.67), (1.01, -0.39), (0.93, -0.22), (1.09, 0.14), (0.91, 0.55), (-0.89, 0.65), (-0.98, 0.35), (-0.91, 0.16), (-1.05, -0.1)]
    top = [(x, y, 0.13) for x, y in pts]
    bevel(shell(mesh('oak splinter', top, [tuple(range(len(top)))], wood), 0.2), 0.045)
    for y in [-0.47, -0.38, -0.21, 0.14, 0.31, 0.49]:
        line('grain', [(x + 0.02 * sin(i), y + 0.023 * sin(x * 7 + 1.8 * y), 0.143) for i, x in enumerate([-0.82 + j * 0.043 for j in range(40)])], grain, 0.006)
    for x, y in [(-0.76, 0.39), (0.79, -0.37)]:
        uv('old stage tack', (x, y, 0.147), (0.043, 0.043, 0.025), dark)
    drop('single large rain drop', -0.06, 0, 0.14, 0.59, water)
    uv('second bead', (0.62, -0.2, 0.205), (0.15, 0.13, 0.13), water)
    uv('third bead', (-0.6, 0.3, 0.19), (0.104, 0.09, 0.08), water)
    render('rain', (0, 0, 0.48), 2.82)

def paper():
    sets = [((0.018, 0.25, 0.24), (0.046, 0.47, 0.38)), ((0.04, 0.2, 0.25), (0.21, 0.44, 0.41)), ((0.012, 0.19, 0.16), (0.12, 0.38, 0.27)), ((0.12, 0.28, 0.26), (0.31, 0.44, 0.37))]

    def scale(name, origin, angle, colors, sz):
        x, y, z = origin
        c = cos(angle)
        s = sin(angle)

        def tx(point):
            a, b, h = point
            return (x + sz * (a * c - b * s), y + sz * (a * s + b * c), z + sz * h)
        shape = [(0, -0.82, 0.01), (-0.39, -0.47, 0.12), (-0.52, 0.08, 0.1), (-0.46, 0.47, 0.01), (0, 0.65, 0.1), (0.46, 0.47, 0.01), (0.52, 0.08, 0.1), (0.39, -0.47, 0.12), (0, -0.04, 0.27)]
        face1 = mat(name + ' dark', colors[0], 0.31, 0.38, 0.3)
        face2 = mat(name + ' light', colors[1], 0.37, 0.41, 0.32)
        a = mesh(name, list(map(tx, shape)), [(8, (i + 1) % 8, i) for i in range(8)], face1)
        a.data.materials.append(face2)
        for idx, p in enumerate(a.data.polygons):
            p.material_index = int(idx in [0, 1, 2, 3])
        shell(a, 0.035)
        line('gilt tip edge', [tx((a, b, h + 0.015)) for a, b, h in shape[:3]], pale, 0.012)
        line('fold', [tx((0, -0.75, 0.045)), tx((0, -0.04, 0.279)), tx((0, 0.6, 0.12))], pale, 0.009)
        for sign in [-1, 1]:
            line('painted detail', [tx((sign * 0.17, -0.23, 0.207)), tx((sign * 0.36, -0.05, 0.178)), tx((sign * 0.42, 0.16, 0.129))], gold, 0.009)
    scale('back', [0.15, 0.44, 0.03], -0.39, sets[0], 1.0)
    scale('left', [-0.56, 0.17, 0.15], -0.53, sets[1], 0.85)
    scale('right', [0.5, 0.03, 0.21], 0.37, sets[2], 0.94)
    scale('silver', [0.0, -0.53, 0.36], -0.08, sets[3], 0.99)
    render('paper', (0, 0, 0.26), 2.56)
for f in [script, glass, rain, paper]:
    f()
