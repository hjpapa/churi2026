"""Build a full miniature theatre costume room or archive in Blender 4.3."""

import bpy, math, random, sys
from math import sin, cos, pi
from mathutils import Vector
from pathlib import Path
import argparse
random.seed(422)
parser = argparse.ArgumentParser(description='Render a miniature school theatre room.')
parser.add_argument('room', choices=('costume', 'archive'))
parser.add_argument('--output-dir', type=Path, default=Path.cwd())
args_after_separator = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
options = parser.parse_args(args_after_separator)
options.output_dir.mkdir(parents=True, exist_ok=True)
room_name = options.room
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 4
scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.world = bpy.data.worlds.new('Dusk')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.07, 0.13, 0.19, 1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.5
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = 0.2

def lin(n):
    n = int(n, 16) / 255
    return n / 12.92 if n < 0.04045 else ((n + 0.055) / 1.055) ** 2.4

def mat(name, hex, metal=0, rough=0.47, noise=0, emit=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    b = n['Principled BSDF']
    col = tuple((lin(hex[i:i + 2]) for i in (0, 2, 4)))
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = (*col, 1)
        b.inputs['Emission Strength'].default_value = emit
    if noise:
        tex = n.new('ShaderNodeTexNoise')
        tex.inputs['Scale'].default_value = noise
        tex.inputs['Detail'].default_value = 2
        bump = n.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.2
        bump.inputs['Distance'].default_value = 0.022
        m.node_tree.links.new(tex.outputs['Fac'], bump.inputs['Height'])
        m.node_tree.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m
dwood = mat('lacquered walnut', '422B23', 0.1, 0.42, 22)
oak = mat('honey oak', '85603C', 0.09, 0.44, 18)
edge = mat('edge patina', 'AF8650', 0.15, 0.43)
ebony = mat('ebony', '292724', 0.13, 0.36)
si = mat('bronze', '735439', 0.56, 0.33)
gold = mat('antique gold', 'BE934D', 0.66, 0.31)
bright = mat('gold edge', 'D7B570', 0.56, 0.24)
teal = mat('verdigris', '23696A', 0.1, 0.61, 24)
teal2 = mat('jade drape', '377E72', 0.11, 0.58, 40)
jade = mat('silk green', '56948A', 0.16, 0.41, 28)
wall = mat('wall', '284A48', 0.04, 0.76, 18)
burg = mat('wine velvet', '782F43', 0.08, 0.61, 25)
wine = mat('red velvet', '9D4251', 0.12, 0.52, 23)
ivory = mat('antique cream', 'CDB789', 0.12, 0.66, 22)
darkpaper = mat('book leaves', 'A59674', 0.02, 0.77, 41)
cerulean = mat('night window', '1D697B', 0.12, 0.41, 0, 0.55)
star = mat('starlight', 'B8D5CF', 0, 0.42, 0, 1.3)
moon = mat('moon', 'E2D1A1', 0, 0.42, 0, 1.8)
bulb = mat('lamp', 'FFD99A', 0.04, 0.34, 0, 4)
fcolors = [mat('floor' + str(i), h, 0.08, 0.44, 36) for i, h in enumerate(['523A2C', '65492F', '674B37', '59412C', '705239', '594334'])]
bookcols = [mat('leather' + str(i), h, 0.15, 0.54, 22) for i, h in enumerate(['62383B', '305E54', '775936', '6F453D', '424D61', '3A565A', '5E513F', '936D4B', '876743'])]
cloths = [teal, burg, jade, wine, ivory, teal2]

def finish(o, m, name=''):
    o.data.materials.append(m)
    if name:
        o.name = name
    return o

def cube(name, x, y, z, dx, dy, dz, m, b=0.02):
    corners = [(sx * dx / 2, sy * dy / 2, sz * dz / 2) for sz in (-1, 1) for sy in (-1, 1) for sx in (-1, 1)]
    o = mesh(name, corners, [(2, 3, 1, 0), (4, 5, 7, 6), (0, 1, 5, 4), (3, 2, 6, 7), (1, 3, 7, 5), (2, 0, 4, 6)], m)
    o.location = (x, y, z)
    if b:
        q = o.modifiers.new('edge', 'BEVEL')
        q.width = min(b, min(dx, dy, dz) * 0.35)
        q.segments = 2
    return o

def sphere(name, x, y, z, rx, ry, rz, m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, location=(x, y, z))
    o = bpy.context.object
    o.scale = (rx, ry, rz)
    for p in o.data.polygons:
        p.use_smooth = True
    return finish(o, m, name)

def cyl(name, x, y, z, r, d, m, verts=28, r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=d, location=(x, y, z))
    return finish(bpy.context.object, m, name)

def rod(name, a, b, r, m):
    a, b = (Vector(a), Vector(b))
    o = cyl(name, *(a + b) * 0.5, r, (b - a).length, m, 16)
    o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
    return o

def curve(name, pts, m, w=0.015, c=False):
    cv = bpy.data.curves.new(name, 'CURVE')
    cv.dimensions = '3D'
    cv.bevel_depth = w
    cv.bevel_resolution = 2
    s = cv.splines.new('POLY')
    s.points.add(len(pts) - 1)
    for a, p in zip(s.points, pts):
        a.co = (*p, 1)
    s.use_cyclic_u = c
    o = bpy.data.objects.new(name, cv)
    bpy.context.collection.objects.link(o)
    return finish(o, m)

def mesh(name, v, f, m):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    return finish(o, m)

def point(name, x, y, z, w, color, size):
    l = bpy.data.lights.new(name, 'POINT')
    l.energy = w
    l.color = color
    l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l)
    bpy.context.collection.objects.link(o)
    o.location = (x, y, z)

def area(name, coord, target, w, size, col):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = w
    l.shape = 'DISK'
    l.size = size
    l.color = col
    o = bpy.data.objects.new(name, l)
    bpy.context.collection.objects.link(o)
    o.location = coord
    o.rotation_euler = (Vector(target) - Vector(coord)).to_track_quat('-Z', 'Y').to_euler()

def frame(x, y, z, w, h, t, m):
    cube('upright', x - w / 2, y, z, t, 0.12, h + t, m)
    cube('upright', x + w / 2, y, z, t, 0.12, h + t, m)
    cube('cross', x, y, z - h / 2, w + t, 0.12, t, m)
    cube('cross', x, y, z + h / 2, w + t, 0.12, t, m)

def tor(name, x, y, z, r, t, m, face=False):
    bpy.ops.mesh.primitive_torus_add(major_segments=48, minor_segments=9, location=(x, y, z), major_radius=r, minor_radius=t)
    o = finish(bpy.context.object, m, name)
    if face:
        o.rotation_euler.x = pi / 2
    return o

def lightbulb(x, y, z, size=0.075):
    sphere('practical bulb', x, y, z, size, size * 0.82, size, bulb)

def curtains(x, y, z0, h, w, m):
    vs = []
    fs = []
    n = 25
    for j in range(9):
        t = j / 8
        for i in range(n):
            v = i / (n - 1)
            vs.append((x + (v - 0.5) * w * (0.65 + 0.35 * (1 - t)), y + 0.11 * cos(v * pi * 10) + 0.036 * sin(v * 17 + t * 3), z0 + t * h + 0.06 * (1 - t) * cos(v * pi * 10)))
    for j in range(8):
        for i in range(n - 1):
            q = j * n + i
            fs.append((q, q + 1, q + 1 + n, q + n))
    o = mesh('hanging curtain', vs, fs, m)
    for f in o.data.polygons:
        f.use_smooth = True
    sub = o.modifiers.new('sewn folds', 'SOLIDIFY')
    sub.thickness = 0.014
    curve('gilt hem', [(x + (i / 24 - 0.5) * w, y + 0.11 * cos(i / 24 * pi * 10), z0 + 0.11 + 0.06 * cos(i / 24 * pi * 10)) for i in range(25)], gold, 0.012)

def window(x, w=2.15):
    y = 3.19
    z = 2.82
    h = 2.86
    cube('night sky', x, y, z, w, 0.045, h, cerulean)
    for j in range(23):
        xx = x + random.uniform(-0.43, 0.43) * w
        zz = z + random.uniform(-0.43, 0.43) * h
        sphere('star', xx, y - 0.035, zz, 0.012, 0.008, 0.012, star)
    sphere('moon', x - 0.16, y - 0.04, z + 0.47, 0.3, 0.02, 0.3, moon)
    for v in [-0.32, 0, 0.32]:
        cube('window lead', x + w * v, y - 0.09, z, 0.055, 0.07, h, dwood)
    for v in [-0.3, 0.04, 0.36]:
        cube('window lead', x, y - 0.1, z + h * v, w, 0.09, 0.06, dwood)
    frame(x, y - 0.13, z, w, h, 0.15, oak)
    frame(x, y - 0.16, z, w + 0.23, h + 0.22, 0.06, gold)
    cube('sill', x, y - 0.19, z - h / 2 - 0.08, w + 0.42, 0.48, 0.14, oak)
    for sign in [-1, 1]:
        curtains(x + sign * (w / 2 - 0.03), y - 0.22, 1, 3.85, 0.67, burg)

def room():
    cube('rear wall', 0, 3.36, 2.7, 14, 0.27, 5.5, wall)
    cube('stage left wall', -5.7, -0.1, 2.7, 0.24, 8, 5.5, wall)
    for i in range(12):
        x = -5.65 + i * 0.9
        cube('raised lower panel', x, 3.16, 0.61, 0.84, 0.1, 1.08, dwood)
        frame(x, 3.09, 0.59, 0.67, 0.76, 0.038, oak)
    cube('lower moulding', 0, 3.06, 1.2, 14, 0.24, 0.13, dwood)
    cube('brass rail', 0, 2.94, 1.24, 14, 0.047, 0.044, gold)
    cube('foot moulding', 0, 3.06, 0.12, 14, 0.27, 0.18, dwood)
    for j in range(24):
        y = -6 + j * 0.45
        for i in range(5):
            x = -7 + i * 3.16 + j % 2 * 0.68
            cube('individual floor plank', x, y, -0.07, 3.145, 0.446, 0.135, random.choice(fcolors), 0.01)
    for x in [-5.3, -2.8, 0, 2.8, 5.3]:
        cube('roof beam', x, 3.02, 4.95, 0.27, 0.52, 0.44, dwood)
    cube('roof cornice', 0, 3.03, 5.05, 13, 0.44, 0.32, dwood)
    cube('gilt line', 0, 2.78, 4.95, 13, 0.1, 0.07, gold)

def desk(x, y, w, d, h=1.04):
    cube('desk top', x, y, h, w, d, 0.13, oak, 0.056)
    cube('desk edge', x, y, h - 0.1, w - 0.1, d - 0.07, 0.13, dwood)
    for xx in [-1, 1]:
        for yy in [-1, 1]:
            px = x + xx * (w / 2 - 0.14)
            py = y + yy * (d / 2 - 0.14)
            cyl('turned leg', px, py, (h - 0.17) / 2, 0.075, h - 0.17, dwood, 24, 0.105)
            cyl('bronze foot', px, py, 0.11, 0.106, 0.09, gold)
    for xx in [-0.25, 0.25]:
        dx = x + xx * w
        cube('drawer front', dx, y - d / 2 - 0.005, h - 0.26, w * 0.45, 0.09, 0.25, oak)
        sphere('brass handle', dx, y - d / 2 - 0.07, h - 0.26, 0.055, 0.035, 0.055, gold)

def lamp(x, y, z, s=0.7):
    cyl('base', x, y, z + 0.06 * s, 0.29 * s, 0.12 * s, si)
    cyl('base rim', x, y, z + 0.1 * s, 0.25 * s, 0.035 * s, gold)
    cyl('post', x, y, z + 0.48 * s, 0.045 * s, 0.76 * s, gold)
    sphere('finial', x, y, z + 0.53 * s, 0.1 * s, 0.1 * s, 0.14 * s, si)
    cyl('shade', x, y, z + 1.01 * s, 0.4 * s, 0.39 * s, teal, 32, 0.18 * s)
    tor('shade trim', x, y, z + 0.815 * s, 0.39 * s, 0.025 * s, bright)
    sphere('bulb', x, y, z + 0.82 * s, 0.16 * s, 0.16 * s, 0.08 * s, bulb)
    point('lamp wash', x, y - 0.11, z + 0.79 * s, 62 * s, (1, 0.57, 0.27), 0.32)

def poster(x, y, z, w, h):
    cube('poster back', x, y, z, w, 0.12, h, dwood)
    frame(x, y - 0.08, z, w, h, 0.07, gold)
    cube('printed card', x, y - 0.07, z, w - 0.14, 0.04, h - 0.14, ivory)
    sphere('crescent card', x, y - 0.105, z + 0.1, w * 0.19, 0.016, h * 0.21, teal)
    for i in range(3):
        cube('graphic line', x, y - 0.12, z - h * 0.22 - i * 0.034, w * (0.5 - i * 0.1), 0.02, 0.012, inkmat)
inkmat = mat('printing', '4C4840')

def dress(x, y, scale, color, trim, head=True):

    def p(x1, y1, z1):
        return (x + x1 * scale, y + y1 * scale, z1 * scale)
    rod('stand', p(0, 0, 0), p(0, 0, 1.43), 0.043 * scale, gold)
    cyl('stand base', x, y, 0.07 * scale, 0.37 * scale, 0.14 * scale, dwood)
    profile = [(0.42, 0.55), (0.57, 0.53), (0.8, 0.45), (1.08, 0.38), (1.34, 0.24), (1.44, 0.235), (1.69, 0.36), (1.85, 0.35), (1.99, 0.14)]
    vs = []
    fs = []
    n = 40
    for idx, (z, r) in enumerate(profile):
        for j in range(n):
            a = 2 * pi * j / n
            rr = r * (1 + 0.085 * cos(a * 10) * (1.15 if idx < 5 else 0.45))
            vs.append(p(rr * cos(a), rr * 0.7 * sin(a), z + 0.025 * sin(a * 10) * (idx == 0)))
    for j in range(len(profile) - 1):
        for i in range(n):
            fs.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = mesh('stage gown', vs, fs, color)
    for f in o.data.polygons:
        f.use_smooth = True
    for k in [0, 1, 4, 5, 8]:
        curve('embroidered hem', vs[k * n:k * n + n], trim, 0.014 * scale, True)
    for a in [-1.98, -1.2]:
        curve('princess seam', [p(r * cos(a), r * 0.72 * sin(a), z) for z, r in profile[1:]], trim, 0.012 * scale)
    for z in [1.53, 1.62, 1.71, 1.8]:
        sphere('button', *p(0, -0.252, z), 0.025 * scale, 0.018 * scale, 0.026 * scale, bright)
    for sign in [-1, 1]:
        sphere('puff sleeve', *p(0.335 * sign, 0, 1.79), 0.19 * scale, 0.21 * scale, 0.22 * scale, color)
    if head:
        cyl('tailor neck', *p(0, 0, 2.02), 0.11 * scale, 0.19 * scale, oak)
        sphere('tailor finial', *p(0, 0, 2.15), 0.1 * scale, 0.1 * scale, 0.1 * scale, gold)

def rolls(x, y, z):
    for i in range(6):
        xx = x + i % 3 * 0.2
        yy = y + i // 3 * 0.21
        h = random.uniform(0.22, 0.45)
        cylinder = cyl('thread spool', xx, yy, z + h / 2, 0.075, h, cloths[i])
        cyl('spool rim', xx, yy, z + 0.03, 0.093, 0.06, oak)
        cyl('spool rim', xx, yy, z + h - 0.02, 0.093, 0.045, oak)
        for q in [2, 4, 6]:
            tor('winding', xx, yy, z + h * q / 8, 0.076, 0.005, cloths[i])

def costumes():
    window(-2.55, 2.0)
    poster(-4.45, 3.05, 2.44, 0.72, 1.14)
    # mirror, warmly illuminated by a practical bulb surround
    cx = 0.58
    cz = 2.6
    w = 1.64
    h = 1.65
    mirror = mat('antique smoky mirror', '4D7775', 0.64, 0.28)
    cube('mirror', cx, 2.96, cz, w, 0.13, h, mirror)
    frame(cx, 2.9, cz, w, h, 0.18, oak)
    frame(cx, 2.83, cz, w - 0.12, h - 0.12, 0.055, gold)
    for i in range(6):
        lightbulb(cx - w * 0.5, 2.78, cz - h * 0.5 + i * h / 5)
        lightbulb(cx + w * 0.5, 2.78, cz - h * 0.5 + i * h / 5)
    for i in range(1, 5):
        lightbulb(cx - w * 0.5 + i * w / 5, 2.78, cz + h * 0.5)
    point('bulbs', cx, 2.38, 2.8, 190, (1, 0.67, 0.36), 0.78)
    desk(cx, 2, 2.45, 1.05, 1.17)
    rolls(-0.35, 1.74, 1.24)
    for idx in range(3):
        px = cx + 0.2 + idx * 0.13
        py = 2
        cube('sewing pattern', px, py, 1.255 + 0.012 * idx, 0.55, 0.42, 0.012, ivory).rotation_euler.z = 0.25 + idx * 0.12
    for sign in [-1, 1]:
        tor('scissor handle', 0.98 + sign * 0.07, 1.76, 1.29, 0.057, 0.011, bright)
        rod('scissors', (0.98 + sign * 0.05, 1.8, 1.29), (0.98 - sign * 0.055, 2.06, 1.29), 0.014, si)
    for i, (x, y, s, c) in enumerate([(2.73, 1.3, 1.48, burg), (1.93, 0.4, 1.25, teal2), (-2.84, 0.45, 1.11, jade)]):
        dress(x, y, s, c, gold)
    lamp(-0.3, 2.05, 1.26, 0.52)
    # velvet costumes hanging on a brass rod against wall
    rod('costume rail', (2.13, 2.78, 3.72), (4.93, 2.78, 3.72), 0.047, gold)
    for i in range(8):
        x = 2.25 + i * 0.34
        y = 2.72
        z0 = 1.17 + 0.12 * (i % 3)
        rod('hanger', (x, y, 3.72), (x, y, 3.49), 0.016, si)
        curve('hanger', [(x - 0.16, y, 3.38), (x, y, 3.49), (x + 0.16, y, 3.38), (x - 0.16, y, 3.38)], oak, 0.022)
        curtains(x, y, z0, 3.39 - z0, 0.48, cloths[i % 6])
    desk(-2, -0.75, 1.64, 0.87, 0.72)
    cube('folded velvet', -2, -0.75, 0.83, 1.02, 0.62, 0.1, burg)
    cube('folded cloth', -2.02, -0.74, 0.91, 0.91, 0.56, 0.08, teal)
    rolls(-2.32, -0.89, 0.97)

def book(x, y, z, w, d, h, m):
    cube('book spine', x, y, z + h / 2, w, d, h, m, 0.016)
    for zz in [0.09, 0.15, 0.72, 0.89]:
        if zz * h > h - 0.025:
            continue
        cube('gold band', x, y - d / 2 - 0.005, z + zz * h, w * 0.88, 0.013, 0.015, gold, 0.001)
    if w > 0.17:
        cube('label', x, y - d / 2 - 0.009, z + 0.49 * h, w * 0.58, 0.014, 0.13, ivory, 0.004)

def shelf(x, w, h):
    y = 2.9
    for sign in [-1, 1]:
        cube('bookcase side', x + sign * (w / 2), y, h / 2, 0.13, 0.69, h, dwood)
    for i in range(5):
        z = 0.18 + i * 0.82
        cube('book shelf', x, y - 0.01, z, w + 0.2, 0.72, 0.12, oak)
        cube('brass shelf edge', x, y - 0.38, z, w + 0.17, 0.025, 0.027, gold)
        if i == 4:
            break
        xx = x - w / 2 + 0.12
        while xx < x + w / 2 - 0.26:
            bw = random.uniform(0.105, 0.235)
            bh = random.uniform(0.46, 0.7)
            book(xx + bw / 2, y - 0.08, z + 0.07, bw, 0.4, bh, random.choice(bookcols))
            xx += bw + 0.013
    cube('cornice', x, y, 3.62, w + 0.3, 0.82, 0.2, dwood)

def globe(x, y, z, r):
    base = cyl('base', x, y, z + 0.05, r * 0.83, 0.09, si)
    cyl('axle', x, y, z + r * 0.41, r * 0.09, r * 0.72, gold)
    cz = z + r * 1.65
    sphere('globe', x, y, cz, r, r, r, teal)
    for a in range(0, 180, 30):
        pts = []
        for j in range(72):
            u = 2 * pi * j / 72
            tt = math.radians(a)
            pts.append((x + r * 1.01 * cos(u) * cos(tt), y + r * 1.01 * cos(u) * sin(tt), cz + r * 1.01 * sin(u)))
        curve('meridian', pts, bright, 0.008, True)
    for a in [-55, -30, 0, 30, 55]:
        aa = math.radians(a)
        rr = r * 1.012 * cos(aa)
        curve('parallel', [(x + rr * cos(i * 2 * pi / 72), y + rr * sin(i * 2 * pi / 72), cz + r * sin(aa)) for i in range(72)], bright, 0.008, True)
    ring = tor('astrolabe surround', x, y, cz, r * 1.12, 0.026, gold, True)
    ring.rotation_euler.y = 0.35

def archives():
    window(-3.62, 1.82)
    shelf(-0.95, 2.65, 3.65)
    shelf(1.92, 2.58, 3.65)
    poster(4.12, 2.99, 2.67, 0.94, 1.47)
    # leaning ladder over the wall of books
    for side in [-1, 1]:
        rod('ladder side', (2.0 + 0.29 * side, 1.52, 0.1), (2.46 + 0.29 * side, 2.55, 3.61), 0.052, oak)
    for i in range(9):
        t = (i + 0.5) / 9
        xx = 2 + t * 0.46
        yy = 1.52 + t * 1.03
        zz = 0.1 + t * 3.51
        rod('ladder rung', (xx - 0.29, yy, zz), (xx + 0.29, yy, zz), 0.034, edge)
    desk(-0.83, -0.17, 3.11, 1.42)
    lamp(-1.93, 0.04, 1.105, 0.91)
    globe(0.17, 0.12, 1.12, 0.36)
    for q in range(4):
        xx = -1.12 + 0.025 * q
        yy = -0.36 + 0.018 * q
        zz = 1.14 + 0.06 * q
        o = cube('closed folio', xx, yy, zz, 0.81, 0.54, 0.06, bookcols[q])
        o.rotation_euler.z = 0.1 * q
    for sign in [-1, 1]:
        x = -0.26 + 0.15 * sign
        cube('open journal', x, -0.43, 1.145, 0.31, 0.43, 0.046, darkpaper).rotation_euler.y = 0.07 * sign
        for i in range(5):
            cube('journal rule', x, -0.58 + 0.05 * i, 1.173, 0.22, 0.012, 0.006, inkmat, 0)
    # The stage manager's three crates carry the same clues as the in-game notebook.
    crates = [(0.54, -1.31, mat('crimson lacquer', 'B32B39', 0.18, 0.38, 21), ['glass']), (1.94, -0.98, mat('saffron lacquer', 'E0AA27', 0.18, 0.38, 21), ['rain']), (3.34, -0.64, mat('sapphire lacquer', '236BA6', 0.18, 0.38, 21), ['glass', 'rain'])]
    for x, y, paint, symbols in crates:
        cube('protective trunk', x, y, 0.38, 1.27, 0.79, 0.68, paint, 0.065)
        cube('lacquered lid', x, y, 0.75, 1.34, 0.83, 0.15, paint, 0.055)
        for dx in [-0.48, 0.48]:
            cube('brass lid band', x + dx, y, 0.836, 0.074, 0.8, 0.024, gold)
            cube('brass edge', x + dx, y - 0.403, 0.39, 0.071, 0.035, 0.73, gold)
        cube('latch', x, y - 0.422, 0.65, 0.22, 0.047, 0.16, si)
        tor('ring', x, y - 0.456, 0.61, 0.047, 0.013, bright, True)
        for idx, symbol in enumerate(symbols):
            xx = x + (idx - (len(symbols) - 1) / 2) * 0.34
            yy = y - 0.419
            cube('enamel plaque', xx, yy, 0.34, 0.3, 0.03, 0.3, ivory, 0.023)
            if symbol == 'glass':
                shape = [(-0.083, 0.1), (0.083, 0.1), (0.063, 0.018), (0, -0.021), (-0.063, 0.018), (-0.083, 0.1)]
                curve('fragile cup', [(xx + a, yy - 0.025, 0.34 + b) for a, b in shape], inkmat, 0.013)
                rod('cup stem', (xx, yy - 0.025, 0.32), (xx, yy - 0.025, 0.249), 0.012, inkmat)
                rod('cup foot', (xx - 0.052, yy - 0.025, 0.249), (xx + 0.052, yy - 0.025, 0.249), 0.012, inkmat)
            else:
                shape = [(0, 0.108), (-0.069, 0.015), (-0.072, -0.04), (-0.041, -0.083), (0, -0.096), (0.04, -0.083), (0.072, -0.04), (0.068, 0.015)]
                curve('keep dry', [(xx + a, yy - 0.025, 0.34 + b) for a, b in shape], teal, 0.015, True)
    for i in range(3):
        book(-2.96 + i * 0.19, 0.17, 0, 0.16, 0.61, 0.77 - i * 0.08, bookcols[i])
room()
if room_name == 'costume':
    costumes()
else:
    archives()
area('side moon', (-3.15, 2.37, 3.4), (0, -0.6, 1.3), 490, 2.15, (0.35, 0.74, 1))
area('theatrical amber', (-1.8, -3.1, 5.2), (0.3, 1.5, 1.45), 570, 3.9, (1, 0.68, 0.38))
area('blue rim', (3.4, 0.5, 4.7), (0, 0.4, 1.8), 610, 2.8, (0.46, 0.79, 0.86))
area('warm bounce', (4.3, -2, 2.45), (2, 2, 1.8), 280, 1.9, (1, 0.58, 0.3))
bpy.ops.object.camera_add(location=(4.19, -9.64, 4.19))
cam = bpy.context.object
target = Vector((0.0, 1.58, 1.85))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.lens = 31.0
scene.camera = cam
# Soft bloom on brass and practical lamp blooms.
scene.use_nodes = True
nodes = scene.node_tree.nodes
nodes.clear()
rl = nodes.new('CompositorNodeRLayers')
gl = nodes.new('CompositorNodeGlare')
gl.glare_type = 'FOG_GLOW'
gl.quality = 'MEDIUM'
gl.size = 7
if hasattr(gl, 'threshold'):
    gl.threshold = 1.35
out = nodes.new('CompositorNodeComposite')
scene.node_tree.links.new(rl.outputs['Image'], gl.inputs['Image'])
scene.node_tree.links.new(gl.outputs['Image'], out.inputs['Image'])
scene.render.filepath = str(options.output_dir / (room_name + '.png'))
bpy.ops.render.render(write_still=True)
