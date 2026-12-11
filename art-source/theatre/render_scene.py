"""Render the stage, prop room, title or ending.

Use Blender 4.3: blender -b -P render_scene.py -- title --output-dir renders"""
import argparse
import math
import random
import sys
import bpy
from mathutils import Vector
from math import sin, cos, pi, radians
from pathlib import Path
random.seed(507)

def command_line(arguments):
    parser = argparse.ArgumentParser(description='Render a miniature theatre scene in Blender 4.3.')
    parser.add_argument('scene', choices=('title', 'stage', 'props', 'ending'))
    parser.add_argument('--output-dir', type=Path, default=Path('renders'), help='Directory for full-size PNGs (default: ./renders)')
    return parser.parse_args(arguments)
args = command_line(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
kind = args.scene
folder = args.output_dir.resolve()
folder.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene
s.render.engine = 'CYCLES'
s.cycles.samples = 16
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.12
s.cycles.use_denoising = False
s.cycles.max_bounces = 4
s.cycles.diffuse_bounces = 2
s.cycles.glossy_bounces = 2
s.render.resolution_x = 1440
s.render.resolution_y = 810
s.render.resolution_percentage = 100
s.render.image_settings.file_format = 'PNG'
s.world = bpy.data.worlds.new('Night')
s.world.use_nodes = True
s.world.node_tree.nodes['Background'].inputs[0].default_value = (0.14, 0.21, 0.25, 1)
s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.33
s.view_settings.view_transform = 'AgX'

def mat(name, c, met=0, rough=0.45, noise=0, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    b = n['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Metallic'].default_value = met
    b.inputs['Roughness'].default_value = rough
    if noise:
        no = n.new('ShaderNodeTexNoise')
        no.inputs['Scale'].default_value = 12
        no.inputs['Detail'].default_value = 3
        ramp = n.new('ShaderNodeValToRGB')
        for j, mult in enumerate([0.57, 1.32]):
            ramp.color_ramp.elements[j].position = [0.16, 0.85][j]
            ramp.color_ramp.elements[j].color = (*[min(1, v * mult) for v in c], 1)
        m.node_tree.links.new(no.outputs['Fac'], ramp.inputs['Fac'])
        m.node_tree.links.new(ramp.outputs[0], b.inputs['Base Color'])
        bump = n.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.15
        bump.inputs['Distance'].default_value = noise
        m.node_tree.links.new(no.outputs['Fac'], bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs[0], b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value = (*c, 1)
        b.inputs['Emission Strength'].default_value = emit
    return m
gold = mat('Hammered old gold', (0.66, 0.31, 0.066), 0.69, 0.32, 0.023)
bright = mat('Gilt glints', (0.94, 0.6, 0.21), 0.64, 0.28)
teal = mat('Enamel forest green', (0.018, 0.18, 0.153), 0.35, 0.3, 0.012)
mint = mat('Verdegris enamel', (0.037, 0.34, 0.26), 0.36, 0.27, 0.009)
aqua = mat('Sea green pearl', (0.1, 0.56, 0.38), 0.4, 0.26, 0.005)
pale = mat('Golden celadon', (0.57, 0.66, 0.36), 0.34, 0.31)
dark = mat('Patinated bronze', (0.035, 0.073, 0.065), 0.6, 0.36, 0.03)
walnut = mat('Carved dark wood', (0.15, 0.057, 0.029), 0.22, 0.39, 0.03)
oak = mat('Honeyed wood', (0.27, 0.117, 0.053), 0.2, 0.39, 0.025)
woods = [mat('Floorboard %s' % i, (0.17 + i * 0.018, 0.073 + i * 0.008, 0.037 + i * 0.005), 0.16, 0.44, 0.022) for i in range(6)]
red = mat('Mulberry velvet', (0.255, 0.02, 0.039), 0.08, 0.62, 0.017)
rouge = mat('Crimson cloth', (0.44, 0.052, 0.059), 0.09, 0.56, 0.013)
navy = mat('Backstage midnight', (0.025, 0.091, 0.107), 0.12, 0.58, 0.04)
deep = mat('Dark jade painted board', (0.015, 0.055, 0.066), 0.12, 0.48, 0.035)
black = mat('Blackened brass', (0.025, 0.033, 0.033), 0.6, 0.32)
cream = mat('Paper moon', (0.82, 0.66, 0.36), 0.14, 0.38, 0.008)
linen = mat('Fawn linen', (0.5, 0.35, 0.207), 0.06, 0.65, 0.02)
ember = mat('Burning amber', (0.98, 0.49, 0.13), 0.05, 0.27, 0, 3)
star = mat('Starlight', (0.82, 0.56, 0.24), 0.35, 0.31, 0, 0.42)
eye = mat('Glossy dark eyes', (0.003, 0.014, 0.016), 0.3, 0.135)

def object(name, mesh, m):
    o = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(o)
    if len(mesh.materials) == 0:
        mesh.materials.append(m)
    return o

def mesh(name, v, f, m, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return object(name, me, m)

def bevel(o, width=0.04, seg=2):
    mod = o.modifiers.new('Hand-turned edges', 'BEVEL')
    mod.width = width
    mod.segments = seg
    norm = o.modifiers.new('Corner normals', 'WEIGHTED_NORMAL')
    return o
geos = {}

def prim(t, m, creator, name):
    key = (t, m)
    if key not in geos:
        creator()
        o = bpy.context.object
        o.data.materials.append(m)
        geos[key] = o.data
    else:
        o = object(name, geos[key], m)
    o.name = name
    return o

def box(n, p, dim, m, bev=0.035, rot=(0, 0, 0)):
    o = prim('cube', m, lambda: bpy.ops.mesh.primitive_cube_add(size=1), n)
    o.location = p
    o.scale = dim
    o.rotation_euler = rot
    if bev:
        bevel(o, bev)
    return o

def orb(n, p, dim, m, rot=(0, 0, 0)):
    o = prim('sphere', m, lambda: bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16), n)
    o.location = p
    o.scale = dim
    o.rotation_euler = rot
    for po in o.data.polygons:
        po.use_smooth = True
    return o

def cyl(n, p, r, d, m, rot=(0, 0, 0), verts=48, scale=(1, 1, 1)):
    o = prim('cyl' + str(verts), m, lambda: bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=1, depth=1), n)
    o.location = p
    o.scale = (r * scale[0], r * scale[1], d * scale[2])
    o.rotation_euler = rot
    bevel(o, 0.025)
    return o

def rod(n, a, b, r, m, r2=None):
    a = Vector(a)
    b = Vector(b)
    dif = b - a
    if r2 is None:
        o = cyl(n, (a + b) / 2, r, dif.length, m, verts=16)
    else:
        key = 'con' + str(round(r2 / r, 3))
        o = prim(key, m, lambda: bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=1, radius2=r2 / r, depth=1), n)
        o.location = (a + b) / 2
        o.scale = (r, r, dif.length)
    o.rotation_euler = dif.to_track_quat('Z', 'Y').to_euler()
    return o

def line(n, points, m, r=0.02, closed=False):
    cu = bpy.data.curves.new(n, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 2
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for pt, co in zip(sp.points, points):
        pt.co = (*co, 1)
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new(n, cu)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    return o

def ring(n, x, y, z, rx, ry, m, r=0.02):
    return line(n, [(x + rx * cos(t * pi / 48), y + ry * sin(t * pi / 48), z) for t in range(96)], m, r, True)

def shape(n, points, y, thick, m, bev=0.028):
    v = [(x, y + dy, z) for dy in [-thick / 2, thick / 2] for x, z in points]
    k = len(points)
    f = [tuple(reversed(range(k))), tuple(range(k, k * 2))] + [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
    return bevel(mesh(n, v, f, m), bev)

def spark(x, y, z, r, m=star):
    pts = [(x + sin(pi * i / 4) * r * (0.19 if i % 2 else 0.8), z + cos(pi * i / 4) * r * (0.19 if i % 2 else 1.14)) for i in range(8)]
    return shape('Gilt cut-paper star', pts, y, 0.035, m, 0.011)

def area(p, t, power, color, size, sizey=None):
    bpy.ops.object.light_add(type='AREA', location=p)
    o = bpy.context.object
    o.data.energy = power
    o.data.color = color
    if sizey:
        o.data.shape = 'RECTANGLE'
        o.data.size = size
        o.data.size_y = sizey
    else:
        o.data.shape = 'DISK'
        o.data.size = size
    o.rotation_euler = (Vector(t) - o.location).to_track_quat('-Z', 'Y').to_euler()

def point(p, power, c, size):
    bpy.ops.object.light_add(type='POINT', location=p)
    o = bpy.context.object
    o.data.energy = power
    o.data.color = c
    o.data.shadow_soft_size = size

def curtain(sign):
    """Heavy velvet body gathered at a broad tassel, with bias-cut folds sewn into the field."""
    v = []
    f = []
    nu = 55
    nv = 34
    for j in range(nv):
        t = j / (nv - 1)
        w = 1.05 + 2.4 * abs(t - 0.42) ** 1.4 * 2.9
        for i in range(nu):
            u = i / (nu - 1)
            x = sign * (7.85 - w * u + 0.06 * sin(t * 3 + u * 5))
            y = -1.23 + 0.35 * u + 0.24 * (0.65 + abs(t - 0.4)) * sin(u * 12 * pi + 0.35 * t)
            z = -0.25 + t * 7.9 + 0.13 * cos(u * 11 * pi) * (1 - t) ** 4
            v.append((x, y, z))
    for j in range(nv - 1):
        for i in range(nu - 1):
            a = j * nu + i
            f.append((a, a + 1, a + nu + 1, a + nu))
    o = mesh('Gathered velvet curtain', v, f, red, True)
    for pair in [(1, bright, 0.024), (2, gold, 0.02)]:
        i = nu - pair[0]
        line('Gilt braid along curtain', [v[j * nu + i] for j in range(nv)], pair[1], pair[2])
    pts = [(sign * (7.86 - d * 0.053), -1.6 - 0.1 * sin(d * pi / 21), 3.05 + 0.28 * sin(d * pi / 21) + d * 0.012) for d in range(22)]
    for k in [0, 0.09]:
        line('Braided gold tie', [(x, y, z + k) for x, y, z in pts], bright, 0.035)
    x = sign * 6.78
    line('Tassel cord', [(x, -1.67, 3.32), (x - sign * 0.22, -1.67, 2.76), (x - sign * 0.13, -1.63, 2.53)], gold, 0.035)
    orb('Tassel finial', (x - sign * 0.13, -1.63, 2.52), (0.12, 0.1, 0.13), bright)
    rod('Fringed tassel', (x - sign * 0.13, -1.63, 2.05), (x - sign * 0.13, -1.63, 2.46), 0.135, gold, 0.065)

def base():
    """Raised boards, an inlaid apron, carved proscenium and side walls."""
    box('Stage base', (0, 0.4, -0.34), (18.4, 9.4, 0.6), walnut, 0.025)
    for j in range(16):
        y = -4.05 + j * 0.54
        cuts = [-9, -4 - j % 3, 1 - j % 4, 5 + j % 3, 9]
        for a, b in zip(cuts, cuts[1:]):
            box('Polished planks', ((a + b) / 2, y, -0.035), (b - a - 0.016, 0.523, 0.12), random.choice(woods), 0.02)
    for y, z, dep in [(-4.3, -0.12, 0.08), (-4.33, -0.28, 0.07), (-4.34, -0.53, 0.12)]:
        box('Apron gilt molding', (0, y, z), (18.4, 0.09, dep), gold, 0.06)
    box('Painted theatre backcloth', (0, 5, 4.5), (22, 0.3, 10), navy, 0.015)
    for i in range(5):
        x = -8 + i * 4.0
        box('Backcloth field', (x, 4.77, 3.6), (3.78, 0.15, 6.9), deep, 0.016)
        for sx in [-1, 1]:
            box('Panel beading', (x + sx * 1.74, 4.62, 3.56), (0.055, 0.09, 6.4), dark, 0.04)
        for z in [0.36, 6.76]:
            box('Panel beading', (x, 4.62, z), (3.54, 0.09, 0.055), dark, 0.04)
    for sign in [-1, 1]:
        for y in [-0.65, 3.7]:
            x = 7.27 * sign
            box('Pilaster', (x, y, 3.5), (0.68, 0.8, 7), walnut)
            for z in [0.3, 0.64, 6.35, 6.64]:
                box('Entablature', (x, y, z), (0.98, 0.98, 0.22), gold)
            for d in [-0.2, 0, 0.2]:
                box('Fluted brass', (x + d, y - 0.43, 3.46), (0.055, 0.11, 5.56), gold, 0.12)
        curtain(sign)
    # Top fabric is suspended in shallow smiles.
    for i in range(4):
        x = -7.5 + i * 5
        for j in range(4):
            pts = [(x + 5 * k / 32, -1.1 + 0.08 * sin(pi * k / 32), 7.17 + 0.115 * j - 0.6 * sin(pi * k / 32)) for k in range(33)]
            line('Velvet pelmet gathers', pts, rouge if j == 0 else red, 0.12)
            if j == 0:
                line('Pelmet welt', [(a, b - 0.08, c - 0.1) for a, b, c in pts], gold, 0.031)
    for sign in [-1, 1]:
        x = sign * 6.5
        for z in [1.25, 2.65, 4.05, 5.45]:
            cyl('Footlight mounting', (x, 3.65, z), 0.21, 0.09, gold, (pi / 2, 0, 0))
            orb('Theatre bulb', (x, 3.54, z), (0.13, 0.14, 0.15), ember)

def clouds():
    for x, z, wide in [(-4.7, 3.5, 1.8), (5.0, 3.6, 1.05), (-1.25, 5.28, 1.1)]:
        pts = [(-1, 0.0), (-1.02, 0.12), (-0.85, 0.2), (-0.68, 0.22), (-0.66, 0.35), (-0.51, 0.51), (-0.31, 0.5), (-0.17, 0.4), (-0.04, 0.55), (0.16, 0.75), (0.39, 0.79), (0.58, 0.68), (0.67, 0.53), (0.65, 0.4), (0.85, 0.36), (0.96, 0.22), (1, 0.1), (0.87, 0)]
        shape('Hand-painted hanging cloud', [(x + a * wide, z + b * wide * 0.63) for a, b in pts], 3.53, 0.09, navy)
        line('Cloud gilt edge', [(x + a * wide, 3.46, z + b * wide * 0.63) for a, b in pts], gold, 0.018)
        rod('Rigging', (x, 3.53, z + 0.35), (x, 3.53, 8), 0.011, dark)
    for i in range(34):
        x = random.uniform(-6.8, 6.8)
        z = random.uniform(1.0, 6.66)
        spark(x, 4.5, z, random.uniform(0.035, 0.14))
    # layered astronomical hoops and decorative celestial sun.
    x = 2.6
    z = 3.73
    for r in [1.9, 2.01, 2.21]:
        line('Astrolabe brass rings', [(x + r * cos(t * pi / 60), 4.19, z + r * sin(t * pi / 60)) for t in range(120)], gold, 0.023, True)
    for i in range(48):
        a = i * pi / 24
        rr = 2.1 if i % 4 else 2.02
        line('Astrolabe graduations', [(x + rr * cos(a), 4.18, z + rr * sin(a)), (x + 2.21 * cos(a), 4.18, z + 2.21 * sin(a))], bright, 0.013)
    for i in range(7):
        a = i * pi / 3.5
        spark(x + 2.25 * cos(a), 4.18, z + 2.25 * sin(a), 0.11)

def egg(x, y, z, h=1.85):
    """Individual layers of overlapping enamel scales laid point-down in a tapered ovoid."""
    mats = [mint, aqua, teal, mint, pale]

    def surf(u, a, offset):
        tt = u * pi
        rr = (0.78 + 0.13 * cos(tt)) * sin(tt)
        return (x + (h * 0.5 * rr + offset) * cos(a), y + (h * 0.5 * rr + offset) * sin(a), z + h * (1 - cos(tt)) * 0.5)
    v = []
    f = []
    for j in range(41):
        for i in range(72):
            v.append(surf(j / 40, i * pi / 36, -0.014))
    for j in range(40):
        for i in range(72):
            a = j * 72 + i
            b = j * 72 + (i + 1) % 72
            f.append((a, b, b + 72, a + 72))
    mesh('Deep emerald egg enamel', v, f, teal, True)
    for j in range(1, 11):
        u = j / 12
        cnt = max(6, round(24 * sin(u * pi)))
        for i in range(cnt):
            ang = (i + j % 2 * 0.5) * 2 * pi / cnt
            aw = pi / cnt * 1.08
            # Polygon tips face down and tight bevels create real metallic separation.
            ds = [(-1, 0.052), (-0.79, 0.086), (0, 0.093), (0.79, 0.086), (1, 0.052), (0.84, 0.01), (0.48, -0.034), (0, -0.072), (-0.48, -0.034), (-0.84, 0.01)]
            vs = [surf(u + dv, ang + dx * aw, 0.023) for dx, dv in ds]
            vs.append(surf(u + 0.019, ang, 0.039))
            m = mats[(i * 17 + j * 53) % len(mats)] if i % 7 == 0 else mats[(i * 11 + j * 7) % 4]
            mesh('Hammered dragon scale', vs, [(k, (k + 1) % 10, 10) for k in range(10)], m)
            line('Fine cloisonné', vs[4:9], gold if (i + j) % 3 == 0 else dark, 0.007)
    for i in range(7):
        a = i * 2 * pi / 7
        line('Egg crown petals', [surf(0.8 + k * 0.014, a + 0.11 * sin(k * pi / 14), 0.035) for k in range(14)], bright, 0.02)
    orb('Crown jewel', (x, y, z + h + 0.03), (0.098, 0.098, 0.125), bright)

def dais(x, y, occupied=True):
    for r, z, d, m in [(1.74, 0.15, 0.27, walnut), (1.7, 0.31, 0.052, gold), (1.58, 0.43, 0.23, dark), (1.6, 0.55, 0.05, bright), (1.41, 0.65, 0.16, teal), (1.46, 0.76, 0.085, gold), (1.37, 0.91, 0.27, walnut), (1.4, 1.055, 0.08, gold), (1.24, 1.14, 0.15, red)]:
        cyl('Turned display plinth', (x, y, z), r, d, m, verts=96)
    for i in range(30):
        a = i * pi / 15
        rod('Gilt reeding', (x + 1.37 * cos(a), y + 1.37 * sin(a), 0.8), (x + 1.37 * cos(a), y + 1.37 * sin(a), 1.0), 0.029, bright)
    for i in range(7):
        a = i * pi * 2 / 7
        px = x + 0.79 * cos(a)
        py = y + 0.79 * sin(a)
        orb('Nest acanthus leaf', (px, py, 1.28), (0.4, 0.15, 0.26), gold, (0, 0.62, a))
    if occupied:
        egg(x, y, 1.26, 2.17)

def dragon(x, y, z, scale=1):
    """Stage puppet. Ceramic head, hand-stitched wings, articulate tail and gilded horns."""

    def p(v):
        return (x + scale * v[0], y + scale * v[1], z + scale * v[2])

    def dim(a):
        return tuple((q * scale for q in a))

    def o(n, v, d, m, rot=(0, 0, 0)):
        return orb(n, p(v), dim(d), m, rot)

    def horn(a, b, r, tip=0):
        return rod('Carved gold horn', p(a), p(b), r * scale, bright, tip)
    o('Puppet belly', (0, 0.12, 0.93), (0.63, 0.54, 0.81), teal, (0.14, -0.15, 0))
    o('Belly scute', (0, -0.22, 1.0), (0.46, 0.29, 0.62), pale)
    for i in range(5):
        v = 0.7 + i * 0.15
        line('Gorgerin belly ribs', [p((q * 0.076, -0.5 + 0.013 * q * q, v - 0.07 * cos(q * pi / 10))) for q in range(-5, 6)], gold, 0.012 * scale)
    o('Neck', (0, 0.025, 1.61), (0.39, 0.38, 0.66), mint)
    o('Cranium', (-0.09, -0.08, 2.11), (0.72, 0.56, 0.62), mint, (0, -0.12, -0.05))
    o('Snout', (-0.35, -0.58, 1.96), (0.55, 0.38, 0.28), mint)
    o('Lower snout', (-0.34, -0.56, 1.83), (0.51, 0.34, 0.18), pale)
    for k in [-1, 1]:
        u = k * 0.46
        o('Puppet eye socket', (u - 0.09, -0.5, 2.18), (0.235, 0.13, 0.245), gold)
        o('Amber eye', (u - 0.1, -0.59, 2.19), (0.177, 0.083, 0.184), cream)
        o('Dark iris', (u - 0.12, -0.662, 2.19), (0.088, 0.035, 0.127), eye)
        o('Eye light', (u - 0.146, -0.694, 2.235), (0.027, 0.017, 0.028), linen)
        o('Carved eyebrow', (u - 0.08, -0.5, 2.39), (0.25, 0.12, 0.078), teal, (0, -k * 0.2, 0))
        o('Nostril', (k * 0.21 - 0.34, -0.879, 2.01), (0.052, 0.029, 0.033), black)
        o('Hind claw', (k * 0.47, -0.12, 0.27), (0.35, 0.45, 0.23), mint)
        for j in range(3):
            o('Ivory talon', (k * 0.47 + (j - 1) * 0.12, -0.51, 0.23), (0.048, 0.111, 0.042), bright)
        o('Forearm', (k * 0.47, -0.23, 1.02), (0.18, 0.22, 0.37), mint, (0.62, k * 0.34, 0))
        o('Forepaw', (k * 0.5, -0.41, 0.85), (0.2, 0.2, 0.12), teal)
        horn((k * 0.4, 0.12, 2.48), (k * 0.66, 0.28, 2.83), 0.145, 0.078 * scale)
        horn((k * 0.66, 0.28, 2.83), (k * 0.69, 0.24, 3.05), 0.083)
        horn((k * 0.65, -0.03, 2.14), (k * 0.89, 0.26, 2.45), 0.105)
        # Ribbed fan wings in burgundy brocade, silhouette has four scallops.
        w = [(k * 0.32, 0.35, 1.56), (k * 0.73, 0.51, 2.16), (k * 1.26, 0.5, 2.67), (k * 1.39, 0.46, 2.78), (k * 1.45, 0.5, 2.28), (k * 1.68, 0.55, 1.79), (k * 1.43, 0.47, 1.82), (k * 1.25, 0.45, 1.45), (k * 1.03, 0.45, 1.6), (k * 0.85, 0.43, 1.25), (k * 0.65, 0.4, 1.39), (k * 0.42, 0.33, 1.15)]
        verts = list(map(p, w))
        verts.append(p((k * 0.94, 0.34, 1.91)))
        mesh('Velvet-lined wing', verts, [(i, (i + 1) % len(w), len(w)) for i in range(len(w))], rouge)
        line('Gilded wing hem', verts[:-1], gold, 0.023 * scale, True)
        for j in [3, 5, 7, 9, 11]:
            line('Wing rib', [v for v in [verts[0], verts[-1], verts[j]]], bright, 0.026 * scale)
    for j in range(6):
        a = j * 0.5
        t = j / 6
        o('Tail segment', (0.36 + j * 0.18, 0.44 + 0.4 * sin(a), 0.38 + 0.06 * j), (0.32 - 0.028 * j, 0.24 - 0.02 * j, 0.19 - 0.013 * j), teal, (0, -0.1, a))
        horn((0.36 + j * 0.18, 0.44 + 0.4 * sin(a), 0.51 + 0.06 * j), (0.42 + j * 0.18, 0.44 + 0.4 * sin(a), 0.68 + 0.06 * j), 0.075)
    for j in range(4):
        horn((0, 0.2 + j * 0.07, 2.59 - 0.13 * j), (0, 0.32 + j * 0.09, 2.82 - 0.14 * j), 0.085)

def rack():
    """Hand-built practical prop storage: trunks with clasps, shelves of tools and two crowns."""
    for x in [-4.7, -0.65, 4.0]:
        for ox in [-1.4, 1.4]:
            box('Shelf post', (x + ox, 3.1, 2.12), (0.18, 0.28, 4.15), walnut)
            for z in [0.32, 1.7, 3.25, 4.14]:
                box('Shelf bands', (x + ox, 3.1, z), (0.23, 0.34, 0.12), gold)
        for z in [0.3, 1.73, 3.26, 4.15]:
            box('Storage shelf', (x, 3.16, z), (3.04, 1.23, 0.15), oak)
            box('Edge', (x, 2.5, z), (3.02, 0.08, 0.072), gold)
        for i in range(9):
            z = 1.84 + i * 0.012
            px = x - 1.1 + 0.24 * i
            box('Scenery folio', (px, 3.02, z + 0.43), (0.18, 0.69, 0.85 + 0.25 * sin(i)), [teal, red, navy, linen, walnut][i % 5], 0.04, (0, 0.05 * sin(i), 0))
            for bar in [0.16, 0.48, 0.59]:
                box('Folio foil', (px, 2.66, z + bar), (0.14, 0.018, 0.03), bright)
        for kk in [-0.68, 0.68]:
            box('Wooden crate', (x + kk, 3.02, 0.78), (1.17, 0.89, 0.75), walnut)
            for j in [-0.39, 0.39]:
                box('Crate strap', (x + kk + j, 2.55, 0.78), (0.1, 0.07, 0.74), dark)
            box('Label', (x + kk, 2.54, 0.82), (0.36, 0.028, 0.18), linen)
    for x in [-4.4, 0.0, 4.15]:
        for i in range(7):
            a = i * 2 * pi / 7
            rod('Crown point', (x + 0.34 * cos(a), 3 + 0.34 * sin(a), 3.48), (x + 0.49 * cos(a), 3 + 0.49 * sin(a), 3.96), 0.12, gold, 0.018)
            orb('Jewelled rim', (x + 0.49 * cos(a), 3 + 0.49 * sin(a), 3.96), (0.046, 0.046, 0.046), bright)
        for z in [3.48, 3.58]:
            ring('Circlet', x, 3, z, 0.38, 0.38, gold, 0.07)

def trunk(x, y, z, m, size=1):

    def P(a):
        return (x + a[0] * size, y + a[1] * size, z + a[2] * size)

    def B(n, a, d, m):
        return box(n, P(a), tuple((v * size for v in d)), m)
    B('Velvet sea chest', (0, 0, 0.54), (2.35, 1.36, 0.99), m)
    for k in [-1, 1]:
        for b in [-1, 1]:
            B('Corner brace', (k * 1.1, b * 0.68, 0.54), (0.14, 0.09, 0.94), gold)
        for zz in [0.1, 0.82, 1.03]:
            B('Rim', (0, k * 0.7, zz), (2.36, 0.09, 0.06), gold)
        for xx in [-0.74, 0.74]:
            B('Leather strap', (xx, k * 0.7, 0.54), (0.12, 0.05, 0.93), dark)
    for xx in [-0.74, 0.74]:
        B('Lid strap', (xx, 0, 1.06), (0.13, 1.36, 0.06), dark)
    B('Brass lock', (0, -0.74, 0.78), (0.23, 0.08, 0.25), bright)
    for xx in [-0.95, 0.95]:
        B('Chest foot', (xx, 0, 0.018), (0.22, 1.22, 0.13), dark)

def lantern(x, y, z, sc=1):
    for zz, r, d, m in [(0, 0.27, 0.1, gold), (0.12, 0.23, 0.18, dark), (0.68, 0.32, 0.1, gold), (0.76, 0.24, 0.1, dark)]:
        cyl('Lantern hardware', (x, y, z + zz * sc), r * sc, d * sc, m, verts=8)
    orb('Lantern flame', (x, y, z + 0.4 * sc), (0.1 * sc, 0.115 * sc, 0.24 * sc), ember)
    for i in range(6):
        a = i * pi / 3
        rod('Lantern bars', (x + 0.21 * sc * cos(a), y + 0.21 * sc * sin(a), z + 0.16 * sc), (x + 0.28 * sc * cos(a), y + 0.28 * sc * sin(a), z + 0.68 * sc), 0.014 * sc, gold)
    point((x, y - 0.13, z + 0.44 * sc), 18 * sc, (1, 0.49, 0.16), 0.18)

def spot(p, target, pow):
    bpy.ops.object.light_add(type='SPOT', location=p)
    o = bpy.context.object
    o.data.energy = pow
    o.data.spot_size = radians(58)
    o.data.spot_blend = 0.57
    o.data.shadow_soft_size = 0.32
    o.data.color = (1, 0.73, 0.44)
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
base()
if kind in ['title', 'stage', 'ending']:
    clouds()
    dx, dy = (2.25, -0.4) if kind != 'stage' else (0.88, 0.15)
    dais(dx, dy, kind != 'stage')
    if kind == 'title':
        dragon(4.82, 0.87, 0.0, 1.2)
    if kind == 'ending':
        dragon(4.39, 1.06, 0.0, 1.18)
        for i in range(75):
            x = random.uniform(-6.0, 6.1)
            y = random.uniform(0.2, 2.7)
            z = random.uniform(0.45, 6.0)
            box('Upturned confetti', (x, y, z), (0.07, 0.05, 0.113), random.choice([gold, rouge, aqua]), 0.017, (random.random() * 2, random.random() * 2, random.random() * 2))
    for a, b, sc in [(-4.6, 1.2, 1.2), (-3.3, 2, 0.64), (5.89, -0.89, 0.8)]:
        lantern(a, b, 0, sc)
    trunk(-4.15, 2.8, 0, teal, 0.72)
    # Wooden mountain flats at the back of the fairy-tale stage.
    for x, y, z, r in [(-3, 3.0, 1.76, 1.46), (-5.2, 3.3, 2.46, 1.93), (4.95, 3.0, 1.74, 1.15), (6.2, 3.23, 2.83, 1.65)]:
        pts = [(x - r, 0), (x - r * 0.51, 0.75 * z), (x - r * 0.32, 0.64 * z), (x, z), (x + r * 0.42, 0.48 * z), (x + r * 0.56, 0.58 * z), (x + r, 0.01)]
        shape('Painted scenery flat', pts, y, 0.16, teal)
        line('Scenic gilt ridge', [(px, y - 0.096, pz) for px, pz in pts], gold, 0.018)
    if kind == 'stage':
        dragon(-3.69, 1.51, 0.0, 0.78)
        for x, y, rot in [(1.8, -1.62, 0.2), (2.31, -1.76, 0.8), (2.64, -1.92, 0.24)]:
            o = orb('Lost scale', (x, y, 0.075), (0.14, 0.085, 0.052), aqua, rot=(0, 0, rot))
else:
    rack()
    trunk(1.8, -0.14, 0, teal, 1.33)
    trunk(-1.02, 1.08, 0, rouge, 0.78)
    trunk(4.8, 1.1, 0, walnut, 0.98)
    dragon(2.23, -0.01, 1.45, 0.78)
    lantern(0.78, -0.42, 1.47, 0.81)
    lantern(-3.34, 1.08, 0.05, 1.24)
    for x in [-5, -4.58, -3.93]:
        d = random.uniform(-0.55, 0.55)
        rod('Rolled canvas', (x, 1.7, 0.12), (x + d, 2.1, 3.75), 0.125, linen)
for x in [-5.15, -2.55, 0, 2.55, 5.15]:
    cyl('Front footlight', (x, -3.65, 0.11), 0.23, 0.13, dark)
    orb('Front footlight bulb', (x, -3.66, 0.19), (0.125, 0.125, 0.1), ember)
area((2.4, -3.6, 7.6), (2, 0, 1.7), 850, (1, 0.78, 0.52), 5)
area((5.8, 2.9, 6.1), (2, -0.2, 1.6), 990, (0.35, 0.78, 1), 3.2)
area((-5, -0.9, 5.1), (-1, 1, 1.8), 500, (1, 0.43, 0.24), 3.2)
area((0, -6.7, 3.8), (1, 1, 1.7), 420, (0.65, 0.83, 1), 5.5)
spot((3.5, -1.1, 7.4), (2.25, -0.4, 1), 1450)
if kind == 'ending':
    area((0.3, 1.5, 6.1), (1, 0, 1.4), 670, (1, 0.62, 0.26), 3.4)
bpy.ops.object.camera_add(location=(1.4, -18.8, 7.7))
cam = bpy.context.object
s.camera = cam
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 15.25 if kind != 'props' else 14.45
target = (0, 0.15, 2.38)
cam.rotation_euler = (Vector(target) - cam.location).to_track_quat('-Z', 'Y').to_euler()
s.render.filepath = str(folder / (kind + '.png'))
bpy.ops.render.render(write_still=True)
