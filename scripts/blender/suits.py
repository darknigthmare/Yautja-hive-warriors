"""The armour of one hunter, moulded on the body that hunter wears: plates follow the muscles under them.

    python suits.py scar celtic ...     LOOK=<folder> also draws a sheet

Metres of a hunter 4.31 tall, feet at the origin, facing -Y. Every piece follows one bone; the file holds one mesh per
bone, named after it, and `hangSuit` (HunterWardrobe.js) puts them on. Studies after the known silhouettes, from memory of
the films: no part is a measured copy. See docs/MODELS-BLENDER.md."""
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector, noise
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bodylib import *  # noqa: E402,F403
from bodies import SOURCE, skull  # noqa: E402
from hunters import BASES, HEIGHT, OUT  # noqa: E402

TAU, BOTH = math.tau, (1, -1)
TORSO = ('Hips', 'Spine', 'Spine01', 'Spine02', 'neck', 'LeftShoulder', 'RightShoulder')


def gauss(x, w):
    return math.exp(-(x / w) ** 2)


class Suit:
    def __init__(self, base):
        rig, meshes = load(os.path.join(SOURCE, BASES[base] + '.glb'))
        lo, hi = bounds(meshes)
        size = HEIGHT / (hi.z - lo.z)
        spine = rig.matrix_world @ rig.data.bones['Spine02'].head_local
        frame = Matrix.Scale(size, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, spine.y, lo.z)))
        self.joint = {b.name: frame @ rig.matrix_world @ b.head_local for b in rig.data.bones}
        self.points, self.faces, self.owner = [], [], []
        for obj in meshes:
            names, start, world = {g.index: g.name for g in obj.vertex_groups}, len(self.points), frame @ obj.matrix_world
            own = [names[max(v.groups, key=lambda g: g.weight).group] if v.groups else '' for v in obj.data.vertices]
            self.points += [world @ v.co for v in obj.data.vertices]
            for p in obj.data.polygons:
                self.faces.append([start + i for i in p.vertices])
                self.owner.append(own[p.vertices[0]])
        for obj in list(bpy.data.objects):
            if os.environ.get('LOOK') and obj in meshes:
                obj.data.transform(world)
                obj.parent, obj.matrix_world = None, Matrix()
                obj.modifiers.clear()
                obj.name = 'worn-body'
            else:
                bpy.data.objects.remove(obj)
        self.trees, self.parts = {}, []
        self.steel = material('steel', 0x74787a, .36, .92, vary=.32, scale=7, bump=.3, fine=60)
        self.black = material('black', 0x2b2c2e, .4, .85, vary=.35, scale=8, bump=.3, fine=60)
        self.bronze = material('bronze', 0x8a6a3c, .36, .92, vary=.35, scale=8, bump=.3, fine=60)
        self.gold = material('gold', 0x9a7c46, .34, .95, vary=.35, scale=9, bump=.25, fine=60)
        self.leather = material('leather', 0x4a3323, .78, 0, vary=.4, scale=7, bump=.6, fine=70)
        self.bone = material('bone', 0xc6b48a, .55, 0, vary=.35, scale=9, bump=.45, second=0xe4d9b8)
        self.cloth = material('cloth', 0x5a4c3c, .9, 0, vary=.35, scale=6, bump=.6, fine=110)
        self.glow = material('glow', 0xff5a3a, .2, 0, vary=.1)

    def tree(self, bones):
        if bones not in self.trees:
            self.trees[bones] = BVHTree.FromPolygons(self.points, [f for f, o in zip(self.faces, self.owner) if o in bones])
        return self.trees[bones]

    def put(self, bone, *objs):
        self.parts += carried(objs, bone)
        return self

    def shell(self, bone, a, b, bones, t0, t1, a0, a1, mat, lift=.03, thick=.035, relief=lambda u, v: 0, side=1, cells=(26, 26)):
        """A plate round the axis a -> b. Angles in degrees: 0 in front, towards the outside of `side`. t0, t1: numbers or functions of u."""
        A, B = (self.joint[p] if isinstance(p, str) else Vector(p) for p in (a, b))
        axis = (B - A).normalized()
        front = Vector((0, -1, 0))
        front = (front - axis * front.dot(axis)).normalized()
        out = axis.cross(front)
        if out.x * side < 0:
            out = -out
        low, high = (t if callable(t) else (lambda u, t=t: t) for t in (t0, t1))
        U, V = cells
        spread = lambda u: math.radians(a0 + (a1 - a0) * u)
        length = (B - A).length
        flat = lambda u, v: front * math.cos(spread(u)) + out * math.sin(spread(u))
        plate = self._columns(lambda u, v: A + axis * length * (low(u) + (high(u) - low(u)) * v), flat, bones, U, V, lift, thick, relief, mat)
        return self.put(bone, plate)

    def _columns(self, centre, way, bones, U, V, lift, thick, relief, mat):
        """The reach is read on the body from outside, evened, then lifted; the inner face closes the plate."""
        tree, reach = self.tree(bones), []
        for j in range(V + 1):
            reach.append([])
            for i in range(U + 1):
                c, d = centre(i / U, j / V), way(i / U, j / V)
                hit = tree.ray_cast(c + d * 1.6, -d, 1.62)
                reach[-1].append((hit[0] - c).dot(d) if hit[0] is not None else None)
        known = sorted(r for row in reach for r in row if r is not None) or [.2]
        middle = known[len(known) // 2]
        reach = [[min(max(r if r is not None else middle, middle * .6), middle * 1.6) for r in row] for row in reach]
        first = [row[:] for row in reach]
        for _ in range(6):
            reach = [[(reach[j][i] * 2 + reach[max(0, j - 1)][i] + reach[min(V, j + 1)][i] + reach[j][max(0, i - 1)] + reach[j][min(U, i + 1)]) / 6 for i in range(U + 1)] for j in range(V + 1)]
        verts, faces, n = [], [], (U + 1) * (V + 1)
        for s in (0, 1):
            for j in range(V + 1):
                for i in range(U + 1):
                    u, v = i / U, j / V
                    round_ = 1 - min(1, min(i, U - i, j, V - j) / 1.5)
                    r = max(reach[j][i], (first[j][i] + reach[j][i]) / 2) + (lift - thick if s else lift + relief(u, v) - round_ * thick * .4)
                    verts.append(centre(u, v) + way(u, v) * r)
        at = lambda i, j, s: s * n + j * (U + 1) + i
        for j in range(V):
            for i in range(U):
                faces += [(at(i, j, 0), at(i + 1, j, 0), at(i + 1, j + 1, 0), at(i, j + 1, 0)), (at(i, j, 1), at(i, j + 1, 1), at(i + 1, j + 1, 1), at(i + 1, j, 1))]
        ring = [(i, 0) for i in range(U)] + [(U, j) for j in range(V)] + [(i, V) for i in range(U, 0, -1)] + [(0, j) for j in range(V, 0, -1)]
        faces += [(at(*p, 0), at(*p, 1), at(*q, 1), at(*q, 0)) for p, q in zip(ring, ring[1:] + ring[:1])]
        return shape('plate', verts, faces, mat)

    def dome(self, side, mat, reach=78, drop=26, lift=.05, thick=.04, relief=lambda a, t: 0, tall=1., cells=(40, 16)):
        """A pauldron: a cap over the shoulder, pulled lower on its outer side. relief(angle, 0 centre..1 rim)."""
        arm = ('Left' if side > 0 else 'Right')
        c = self.joint[arm + 'Arm'] + Vector((-side * .06, 0, -.05))
        pole = Vector((side * .62, -.12, .78)).normalized()
        e1 = pole.cross(Vector((0, 1, 0))).normalized()
        e2 = pole.cross(e1)
        U, V = cells
        tree = self.tree((arm + 'Arm', arm + 'Shoulder', 'Spine'))

        def way(a, t):
            d1, d2 = math.cos(a), math.sin(a)
            flat = e1 * d1 + e2 * d2
            low = max(0, -flat.z) ** 1.5
            polar = math.radians(4 + (reach - 4 + drop * low) * t)
            return (pole * math.cos(polar) + flat * math.sin(polar)).normalized()
        rows = []
        for j in range(V + 1):
            row = []
            for i in range(U):
                d = way(i / U * TAU, j / V)
                hit = tree.ray_cast(c + d * 1.1, -d, 1.1)
                row.append((hit[0] - c).dot(d) if hit[0] is not None else None)
            rows.append(row)
        known = sorted(r for row in rows for r in row if r is not None)
        middle = known[len(known) * 6 // 10]
        rows = [[min(max(r if r is not None else middle, middle * .8), middle * 1.2) for r in row] for row in rows]
        for _ in range(9):
            rows = [[(rows[j][i] * 2 + rows[max(0, j - 1)][i] + rows[min(V, j + 1)][i] + rows[j][i - 1] + rows[j][(i + 1) % U]) / 6 for i in range(U)] for j in range(V + 1)]
        verts, faces, n = [], [], U * (V + 1)
        for s in (0, 1):
            for j in range(V + 1):
                for i in range(U):
                    a, t = i / U * TAU, j / V
                    r = rows[j][i] * (1 + (tall - 1) * (1 - t)) + (lift - thick if s else lift + relief(a, t) + .016 * gauss(t - .95, .05))
                    verts.append(c + way(a, t) * r)
        at = lambda i, j, s: s * n + j * U + i % U
        for j in range(V):
            for i in range(U):
                faces += [(at(i, j, 0), at(i, j + 1, 0), at(i + 1, j + 1, 0), at(i + 1, j, 0)), (at(i, j, 1), at(i + 1, j, 1), at(i + 1, j + 1, 1), at(i, j + 1, 1))]
        faces += [(at(i, V, 0), at(i, V, 1), at(i + 1, V, 1), at(i + 1, V, 0)) for i in range(U)]
        faces += [tuple(at(i, 0, 0) for i in range(U)), tuple(at(i, 0, 1) for i in range(U))]
        self.put(arm + 'Arm', shape('pauldron', verts, faces, mat))
        return c, pole, rows[0][0] + lift

    # ------------------------------------------------------------ whole pieces
    def lames(self, side, mat, count=3, first=.2, step=.17, lift=.05, wide=105):
        """Bands that hang below a pauldron, each one tucked under the last."""
        arm = 'Left' if side > 0 else 'Right'
        for i in range(count):
            self.shell(arm + 'Arm', arm + 'Arm', arm + 'ForeArm', (arm + 'Arm',), lambda u, i=i: first + i * step - .05 * math.sin(u * math.pi), lambda u, i=i: first + (i + 1.35) * step + .1 * math.sin(u * math.pi),
                       90 - wide, 90 + wide, mat, lift - i * .012, .03, lambda u, v: .012 * gauss(v - .9, .09), side, (24, 8))
        return self

    def gauntlet(self, side, mat, low=.16, high=.96, ribs=0, fin=0., lift=.035, trim=None):
        arm = 'Left' if side > 0 else 'Right'
        relief = lambda u, v: .012 * (gauss(v - .06, .05) + gauss(v - .94, .05)) + (.011 * max(0, math.sin(v * math.pi * 2 * ribs)) if ribs else 0) + fin * gauss(u - .5, .07) * math.sin(math.pi * v) ** .6 - .008 * (gauss(u - .3, .02) + gauss(u - .7, .02))
        self.shell(arm + 'ForeArm', arm + 'ForeArm', arm + 'Hand', (arm + 'ForeArm',), low, high, -168, 168, mat, lift, .035, relief, side, (40, 24))
        if trim:
            for t in (low + .02, high - .09):
                self.shell(arm + 'ForeArm', arm + 'ForeArm', arm + 'Hand', (arm + 'ForeArm',), t, t + .07, -178, 178, trim, lift + .018, .03, lambda u, v: .01 * math.sin(math.pi * v), side, (32, 4))
        return self

    def greave(self, side, mat, knee=True, relief=None, lift=.04, trim=None):
        leg = 'Left' if side > 0 else 'Right'
        relief = relief or (lambda u, v: .03 * gauss(u - .5, .1) * (1 - v * .5) + .012 * (gauss(v - .05, .04) + gauss(v - .95, .04)))
        self.shell(leg + 'Leg', leg + 'Leg', leg + 'Foot', (leg + 'Leg',), lambda u: .2 - .1 * gauss(u - .5, .22), lambda u: .88 + .05 * gauss(u - .5, .2), -96, 96, mat, lift, .035, relief, side, (28, 26))
        if knee:
            self.shell(leg + 'Leg', leg + 'Leg', leg + 'Foot', (leg + 'Leg', leg + 'UpLeg'), lambda u: -.12 + .16 * abs(u - .5) * 2, lambda u: .17 - .1 * abs(u - .5) * 2, -62, 62, trim or mat, lift + .035, .04, lambda u, v: .045 * gauss(u - .5, .2) * gauss(v - .5, .3), side, (18, 14))
        return self

    def cuisse(self, side, mat, relief=lambda u, v: .012 * (gauss(v - .05, .05) + gauss(v - .95, .05)), low=.2, high=.72, lift=.035, half=80):
        leg = 'Left' if side > 0 else 'Right'
        return self.shell(leg + 'UpLeg', leg + 'UpLeg', leg + 'Leg', (leg + 'UpLeg',), low, lambda u: high + .1 * gauss(u - .5, .25), 35 - half, 35 + half, mat, lift, .035, relief, side, (24, 20))

    def breast(self, mat, relief, t0=.42, t1=.98, half=78, lift=.04, bone='Spine', cells=(44, 34)):
        return self.shell(bone, 'Hips', 'neck', TORSO, t0, t1, -half, half, mat, lift, .04, relief, 1, cells)

    def back(self, mat, relief=lambda u, v: .03 * gauss(u - .5, .06) + .03 * gauss(math.hypot((abs(u - .5) - .24) / .16, (v - .62) / .3), 1) - .014 * gauss(v - .28, .03), t0=.42, t1=.95, half=62, lift=.045):
        return self.shell('Spine', 'Hips', 'neck', TORSO, lambda u: t0 - .1 * gauss(u - .5, .2), lambda u: t1 - .09 * gauss(u - .5, .25), 180 - half, 180 + half, mat, lift, .04, relief, 1, (30, 26))

    def abdomen(self, mat, rows=3, t0=.08, t1=.46, half=58, lift=.035):
        for i in range(rows):
            a, b = t1 - (i + 1.2) * (t1 - t0) / rows, t1 - i * (t1 - t0) / rows
            self.shell('Spine01' if i < rows - 1 else 'Spine02', 'Hips', 'neck', TORSO, lambda u, a=a: a - .035 * gauss(u - .5, .3), lambda u, b=b: b - .02 * gauss(u - .5, .3), -half + i * 5, half - i * 5, mat, lift - i * .006, .03,
                       lambda u, v: .016 * gauss(v - .2, .16) - .014 * gauss(u - .5, .025), 1, (30, 9))
        return self

    def belt(self, mat, buckle=None, t=.0, lift=.045):
        self.shell('Hips', 'Hips', 'neck', TORSO, t - .03, t + .07, -180, 180, mat, lift, .04, lambda u, v: .01 * math.sin(math.pi * v), 1, (56, 5))
        if buckle:
            self.shell('Hips', 'Hips', 'neck', TORSO, lambda u: t - .09 + .06 * abs(u - .5) * 2, lambda u: t + .13 - .05 * abs(u - .5) * 2, -26, 26, buckle, lift + .035, .05, lambda u, v: .03 * gauss(math.hypot(u - .5, v - .5), .2) - .012 * gauss(math.hypot(u - .5, v - .5) - .33, .05), 1, (18, 12))
        return self

    def tasset(self, mat, at, wide=.3, long=.55, bone='Hips', points=0., relief=lambda u, v: 0, lean=.12, thick=.028, top=None):
        """A plate or a cloth that hangs from the belt at an angle (degrees, 0 in front)."""
        a = math.radians(at)
        d, tangent = Vector((math.sin(a), -math.cos(a), 0)), Vector((math.cos(a), math.sin(a), 0))
        h = self.joint['Hips']
        hit = self.tree(TORSO).ray_cast(h + d * 1.6, -d, 1.6)
        r = (hit[0] - h).dot(d) if hit[0] is not None else .35
        U, V, verts = 10, 14, []
        for s in (0, 1):
            for j in range(V + 1):
                for i in range(U + 1):
                    u, v = i / U * 2 - 1, j / V
                    drop = v * long * (1 - points * u * u) if points >= 0 else v * long
                    verts.append(h + Vector((0, 0, (top or .03) - drop)) + tangent * u * wide / 2 * (1 - .15 * v) + d * (r + .06 + lean * math.sin(v * 1.5) - .05 * u * u + (relief(u, v) if not s else -thick)))
        n, faces = (U + 1) * (V + 1), []
        k = lambda i, j, s: s * n + j * (U + 1) + i
        for j in range(V):
            for i in range(U):
                faces += [(k(i, j, 0), k(i + 1, j, 0), k(i + 1, j + 1, 0), k(i, j + 1, 0)), (k(i, j, 1), k(i, j + 1, 1), k(i + 1, j + 1, 1), k(i + 1, j, 1))]
        ring = [(i, 0) for i in range(U)] + [(U, j) for j in range(V)] + [(i, V) for i in range(U, 0, -1)] + [(0, j) for j in range(V, 0, -1)]
        faces += [(k(*p, 0), k(*p, 1), k(*q, 1), k(*q, 0)) for p, q in zip(ring, ring[1:] + ring[:1])]
        return self.put(bone, shape('tasset', verts, faces, mat))

    def on(self, at, t, lift=0.):
        """A place on the torso: angle in degrees, height along Hips -> neck."""
        A, B, a = self.joint['Hips'], self.joint['neck'], math.radians(at)
        c, d = A.lerp(B, t), Vector((math.sin(a), -math.cos(a), 0))
        hit = self.tree(TORSO).ray_cast(c + d * 1.6, -d, 1.6)
        return c + d * (((hit[0] - c).dot(d) if hit[0] is not None else .3) + lift), d

    def strap(self, bone, path, mat, wide=.05, lift=.02):
        pts = [self.on(a, t, lift)[0] for a, t in path]
        return self.put(bone, limb('strap', [(*p, wide, .016) for p in pts], mat, 10, 8 * len(pts), up=(0, -1, 0)))

    def horn(self, bone, points, mat=None, sides=12):
        return self.put(bone, limb('horn', points, mat or self.bone, sides, 9 * len(points)))

    def necklace(self, drop=.62, count=9, size=.1, skulls=True, cord=None):
        spots = [self.on(-64 + 128 * i / (count - 1), .97 - drop * .5 * math.sin(math.pi * i / (count - 1)), .06)[0] for i in range(count)]
        self.put('Spine', limb('cord', [(*p, .014) for p in spots], cord or self.leather, 6, 40))
        for i, p in enumerate(spots[1:-1]):
            if skulls and i % 2:
                self.put('Spine', skull(self.bone, p + Vector((0, -.02, -.05)), size))
            else:
                self.horn('Spine', [(*(p + Vector((0, -.01, 0))), .017), (*(p + Vector((0, -.03, -.07))), .013), (*(p + Vector((0, -.015, -.13))), .002)])
        return self

    def done(self, name, triangles=13000, texture=1024):
        body = next((o for o in bpy.data.objects if o.name == 'worn-body'), None)
        whole = join(self.parts, 'whole')
        light = plain(whole, triangles)
        if body:
            body.location.y = 50
        bake_atlas(whole, light, texture, f'suit-{name}', reach=.03)
        bpy.data.objects.remove(whole)
        if body:
            body.location.y = 0
            body.hide_render = False
            bpy.context.view_layer.update()
        look = os.environ.get('LOOK')
        if look:
            view(f'{look}/suit-{name}', [light, body], (20, 150, 270), 560, samples=10)
        groups = {g.index: g.name for g in light.vertex_groups}
        owner = [groups[max(v.groups, key=lambda g: g.weight).group] for v in light.data.vertices]
        pieces = []
        for bone in sorted(set(owner)):
            part = light.copy()
            part.data = light.data.copy()
            bpy.context.scene.collection.objects.link(part)
            bm = bmesh.new()
            bm.from_mesh(part.data)
            bmesh.ops.delete(bm, geom=[f for f in bm.faces if owner[f.verts[0].index] != bone], context='FACES')
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
            bm.to_mesh(part.data)
            bm.free()
            part.vertex_groups.clear()
            part.name = part.data.name = f'on-{bone}'
            pieces.append(part)
        total = len(light.data.polygons)
        path = os.path.join(OUT, f'suit-{name}.glb')
        export(path, pieces)
        print('SUIT', name, total, 'triangles', len(pieces), 'bones', f'{os.path.getsize(path) / 1e6:.2f} MB', flush=True)


# ---------------------------------------------------------------- the eight hunters
def pectorals(keel=.03, cut=.018, deep=.035):
    """A muscled breastplate: two swells, a keel, a rim."""
    def relief(u, v):
        x = abs(u - .5) * 2
        return deep * gauss(math.hypot((x - .42) / .42, (v - .6) / .34), 1) + keel * gauss(x, .09) - cut * gauss(v - (.3 + .12 * x), .03) * (x > .06) + .014 * (gauss(v - .97, .03) + gauss(x - .97, .05))
    return relief


def scar():
    """Antarctica, 2004: polished plate from the shoulders to the shins, segmented belly, a keel down the chest."""
    s = Suit('wolf')
    mark = pectorals()
    s.breast(s.steel, lambda u, v: mark(u, v) - .013 * sum(gauss(abs(u - .5) * 2 - (.2 + .14 * i + .25 * (v - .5)), .016) * (.5 < v < .86) for i in range(3)))
    s.back(s.steel).abdomen(s.steel, 4).belt(s.leather, s.bronze)
    for side in BOTH:
        s.dome(side, s.steel, relief=lambda a, t: .022 * gauss(math.sin(a * 1 + .4), .1) * t - .012 * gauss(t - .62, .03), tall=1.08)
        s.lames(side, s.steel).gauntlet(side, s.steel, ribs=2, trim=s.bronze).greave(side, s.steel, trim=s.bronze).cuisse(side, s.steel)
        s.tasset(s.steel, side * 58, .34, .5, points=.35, relief=lambda u, v: .02 * gauss(u, .12))
    s.tasset(s.leather, 0, .26, .95, relief=lambda u, v: .008 * math.sin(v * 40)).tasset(s.leather, 180, .4, .85)
    return s


def celtic():
    """Antarctica, 2004: the heaviest. Wide ridged shoulders, ribs that sweep across the chest, a high collar."""
    s = Suit('jungle')

    def ribs(u, v):
        x = abs(u - .5) * 2
        return .02 * gauss(x, .1) + sum(.03 * gauss(v - (.2 + .2 * i + .22 * x * x), .05) for i in range(4)) * (x < .93)
    s.breast(s.steel, ribs, half=84, lift=.05).back(s.steel, lambda u, v: .04 * gauss(u - .5, .07) + .02 * max(0, math.sin(v * 25)) * (abs(u - .5) > .1), half=70)
    s.abdomen(s.black, 3).belt(s.black, s.steel)
    for side in BOTH:
        s.dome(side, s.steel, reach=88, drop=30, lift=.075, relief=lambda a, t: .03 * max(0, math.sin(a * 5 + t * 5)) * math.sin(math.pi * min(1, t * 1.05)), tall=1.16)
        s.lames(side, s.steel, 3, lift=.065).gauntlet(side, s.steel, ribs=5, lift=.045).greave(side, s.steel, lift=.07, relief=lambda u, v: .03 * gauss(u - .5, .1) + .012 * max(0, math.sin(v * 30))).cuisse(side, s.black)
        s.shell('Spine', 'Hips', 'neck', TORSO, .93, lambda u: 1.08 + .05 * math.sin(math.pi * u), 78, 172, s.steel, .06, .04, lambda u, v: .015 * gauss(v - .9, .1), side, (18, 8))
        s.tasset(s.steel, side * 48, .36, .42, points=.2, relief=lambda u, v: .015 * max(0, math.sin(v * 18))).tasset(s.steel, side * 100, .34, .4, points=.2)
    return s.tasset(s.leather, 0, .3, .8)


def chopper():
    """Antarctica, 2004: the trophy taker. Skulls on both shoulders, a barred chest, long blades behind the forearms."""
    s = Suit('wolf')
    s.breast(s.steel, lambda u, v: .02 * gauss(abs(u - .5) * 2 - .1, .05) + .022 * max(0, math.sin(v * 26 + abs(u - .5) * 9)) * (.12 < abs(u - .5) * 2 < .85), .5, .97, 66)
    s.back(s.steel, half=50).belt(s.leather, s.bone).abdomen(s.leather, 2)
    for side in BOTH:
        c, pole, r = s.dome(side, s.steel, reach=68, drop=30, relief=lambda a, t: -.015 * gauss(t - .55, .04))
        arm = 'Left' if side > 0 else 'Right'
        s.put(arm + 'Arm', skull(s.bone, c + pole * (r + .06) + Vector((0, -.06, 0)), .3))
        s.lames(side, s.steel, 2).gauntlet(side, s.steel, ribs=1, trim=s.bronze).greave(side, s.steel).cuisse(side, s.leather)
        elbow, hand = s.joint[arm + 'ForeArm'], s.joint[arm + 'Hand']
        axis = (hand - elbow).normalized()
        out = Vector((side * .75, .65, 0)).normalized()
        for off in (-.03, .03):  # Two long blades that run back past the elbow.
            flat = axis.cross(out).normalized() * off
            s.put(arm + 'ForeArm', limb('blade', [(*(hand.lerp(elbow, .1) + out * .16 + flat), .05, .012), (*(elbow + out * .2 + flat), .062, .011), (*(elbow - axis * .32 + out * .24 + flat), .05, .009), (*(elbow - axis * .62 + out * .16 + flat), .006, .003)], s.steel, 10, 40, up=tuple(axis.cross(out))))
        s.tasset(s.leather, side * 50, .3, .6)
    return s.necklace(.5, 7, .1).tasset(s.leather, 0, .28, .9)


def berserker():
    """The game preserve, 2010: black plate, one shoulder grown out of bone, a rack of spines and trophies."""
    s = Suit('wolf')
    s.breast(s.black, lambda u, v: pectorals(.02, .02, .04)(u, v) + .02 * gauss(v - .9 + .3 * abs(u - .5), .04), .46, .98, 80, .045)
    s.back(s.black, lambda u, v: .05 * gauss(u - .5, .05) * (.7 + .3 * math.sin(v * 30))).abdomen(s.black, 3, half=50).belt(s.leather, s.bone)
    c, pole, r = s.dome(1, s.black, reach=90, drop=34, lift=.08, relief=lambda a, t: .03 * max(0, math.sin(a * 3)) * t, tall=1.18)
    for i, (dx, dy) in enumerate(((.02, -.2), (.1, 0), (.06, .2))):
        root = c + (pole + Vector((dx, dy * 1.6, 0))).normalized() * (r + .0)
        s.horn('LeftArm', [(*root, .06), (*(root + Vector((.12, dy * .5, .17))), .045), (*(root + Vector((.13, dy * .8, .36 - .04 * i))), .004)])
    s.dome(-1, s.black, reach=70, drop=20, lift=.05)
    s.lames(-1, s.black, 2)
    s.lames(1, s.black, 3, lift=.07)
    for i in range(4):  # Spines of prey along the back.
        for side in BOTH:
            p, d = s.on(180 + side * 24, .58 + i * .11, .03)
            s.horn('Spine', [(*p, .036), (*(p + d * .13 + Vector((side * .05, 0, .06))), .026), (*(p + d * .2 + Vector((side * .1, 0, .2))), .003)])
    for side in BOTH:
        s.gauntlet(side, s.black, ribs=3, fin=.05, lift=.045).greave(side, s.black, trim=s.bone).cuisse(side, s.black).tasset(s.black, side * 62, .32, .46, points=.5)
    return s.necklace(.75, 11, .12).tasset(s.leather, 0, .3, .85).tasset(s.leather, 180, .42, .9)


def tracker():
    """The game preserve, 2010: the master of hounds. Hides and straps, paired tusks on the shoulders, spiked forearms."""
    s = Suit('jungle')
    s.breast(s.leather, lambda u, v: .015 * gauss(abs(u - .5) * 2 - .5, .04) + .012 * gauss(v - .5, .03) + .014 * (gauss(v - .97, .03) + gauss(abs(u - .5) * 2 - .97, .05)), .5, .96, 72, .035)
    s.back(s.leather, half=56).belt(s.leather, s.bronze)
    s.strap('Spine', [(-60, .98), (-30, .8), (5, .6), (38, .4), (70, .25)], s.bronze, .04, .075).strap('Spine', [(60, .98), (30, .8), (-5, .6), (-38, .4), (-70, .25)], s.leather, .05, .075)
    for side in BOTH:
        arm = 'Left' if side > 0 else 'Right'
        c, pole, r = s.dome(side, s.bronze, reach=74, drop=24, relief=lambda a, t: .018 * max(0, math.sin(a * 8)) * t)
        for dy, k in ((-.16, 1), (.1, .85)):  # Tusks curve forward over the arm.
            root = c + (pole + Vector((side * .25, dy * 2, 0))).normalized() * (r - .01)
            s.horn(arm + 'Arm', [(*root, .055 * k), (*(root + Vector((side * .2, -.02, .1)) * k), .045 * k), (*(root + Vector((side * .31, -.16, .24)) * k), .028 * k), (*(root + Vector((side * .27, -.32, .33)) * k), .003)])
        s.lames(side, s.leather, 2).gauntlet(side, s.leather, trim=s.bronze).greave(side, s.leather, trim=s.bronze).cuisse(side, s.leather, high=.6)
        elbow, hand = s.joint[arm + 'ForeArm'], s.joint[arm + 'Hand']
        for i in range(4):
            p = elbow.lerp(hand, .28 + i * .17) + Vector((side * .13, .07, 0))
            s.horn(arm + 'ForeArm', [(*p, .024), (*(p + Vector((side * .08, .05, .05))), .015), (*(p + Vector((side * .13, .08, .12))), .002)])
        s.tasset(s.cloth, side * 40, .36, .8, relief=lambda u, v: .012 * math.sin(u * 14)).tasset(s.cloth, side * 105, .4, .7, relief=lambda u, v: .012 * math.sin(u * 14))
    return s


def falconer():
    """The game preserve, 2010: light plate in scales, a perch and the folded machine on the right shoulder."""
    s = Suit('harek')

    def scales(u, v):
        row = v * 9
        k = row - math.floor(row)
        col = u * 12 + (math.floor(row) % 2) * .5
        return .02 * k ** 1.5 * (.5 + .5 * abs(math.sin(math.pi * col))) + .014 * (gauss(v - .98, .03) + gauss(abs(u - .5) * 2 - .97, .05))
    s.breast(s.steel, scales, .3, .97, 74, .035, cells=(60, 60)).back(s.steel, scales, .4, half=60).belt(s.leather, s.steel)
    for side in BOTH:
        s.dome(side, s.steel, reach=66 if side > 0 else 80, drop=26, relief=lambda a, t: .02 * ((t * 4) % 1) * (t > .2))
        s.lames(side, s.steel, 4, .16, .13).gauntlet(side, s.steel, ribs=4).greave(side, s.steel)
        s.tasset(s.cloth, side * 65, .34, 1.05, relief=lambda u, v: .014 * math.sin(u * 11 + 1))
    c = s.joint['RightArm'] + Vector((.02, .08, .3))  # The drone, wings shut along its body.
    bird = [ball('hull', c + Vector((0, .02, .1)), (.075, .24, .07), s.black, turn=(.25, 0, 0)), ball('head', c + Vector((0, -.2, .17)), (.05, .1, .045), s.steel, turn=(.4, 0, 0)), limb('beak', [(*(c + Vector((0, -.26, .17))), .03), (*(c + Vector((0, -.34, .13))), .018), (*(c + Vector((0, -.36, .07))), .002)], s.black, 8, 14)]
    for w in BOTH:
        bird += [limb('wing', [(*(c + Vector((w * .07, -.12, .15))), .03, .07), (*(c + Vector((w * .13, .08, .16))), .02, .11), (*(c + Vector((w * .1, .32, .1))), .012, .08), (*(c + Vector((w * .04, .5, .03))), .004, .02)], s.steel, 10, 28), ball('eye', c + Vector((w * .035, -.265, .19)), (.012, .012, .012), s.glow, detail=10), rod('claw', c + Vector((w * .04, 0, .06)), c + Vector((w * .05, .0, -.08)), .016, s.black)]
    return s.put('RightShoulder', *bird)


def greyback():
    """Los Angeles, 1990: the elder. Bare chest, tiers of gold at the neck, one great layered shoulder, a medallion belt."""
    s = Suit('jungle')
    for i in range(3):
        s.shell('Spine', 'Hips', 'neck', TORSO, lambda u, i=i: .9 - i * .085 - .1 * gauss(u - .5, .3), lambda u, i=i: 1.0 - i * .085 - .07 * gauss(u - .5, .3), -80 + i * 6, 80 - i * 6, s.gold, .055 - i * .008, .025, lambda u, v: .012 * abs(math.sin(u * 40)) * (.2 < v < .8), 1, (54, 7))
    s.necklace(.95, 11, .13, cord=s.gold).belt(s.leather, s.gold)
    for i in range(-3, 4):
        if i:
            p, d = s.on(i * 25, .02, .085)
            s.put('Hips', ball('medal', p, (.055, .055, .055), s.gold, detail=14))
    s.dome(1, s.gold, reach=88, drop=30, lift=.07, relief=lambda a, t: .024 * ((t * 3.5) % 1) * (t > .15) + .008 * math.sin(a * 24) * t, tall=1.1)
    s.lames(1, s.gold, 3, lift=.06)
    s.dome(-1, s.leather, reach=62, drop=18, relief=lambda a, t: .012 * gauss(t - .6, .05))
    for side in BOTH:
        s.gauntlet(side, s.gold, .45, .97, ribs=3).greave(side, s.leather, trim=s.gold).tasset(s.cloth, side * 48, .4, 1.1, relief=lambda u, v: .014 * math.sin(u * 10))
        arm = 'Left' if side > 0 else 'Right'
        s.shell(arm + 'Arm', arm + 'Arm', arm + 'ForeArm', (arm + 'Arm',), .62, .82, -180, 180, s.gold, .03, .03, lambda u, v: .012 * math.sin(math.pi * v), side, (32, 6))
    return s.tasset(s.cloth, 0, .34, 1.2, relief=lambda u, v: .012 * math.sin(u * 9)).tasset(s.cloth, 180, .56, 1.2, points=.12, relief=lambda u, v: .016 * math.sin(u * 14))


def dek():
    """The outcast, 2025: young, half armoured. Straps, one plated shoulder and arm, a skirt of hide."""
    s = Suit('harek')
    s.strap('Spine', [(-58, .98), (-30, .82), (4, .62), (40, .4), (82, .24)], s.leather, .07, .03).strap('Spine', [(58, .98), (32, .82), (0, .62)], s.leather, .06, .035).strap('Spine', [(122, .3), (165, .6), (205, .85), (240, .98)], s.leather, .07, .03)
    s.breast(s.steel, lambda u, v: .03 * gauss(math.hypot(u - .5, v - .5), .3) - .012 * gauss(abs(u - .5) - .28, .03), .52, .74, 24, .06, cells=(18, 14))
    s.dome(-1, s.steel, reach=84, drop=30, lift=.06, relief=lambda a, t: -.014 * gauss(math.sin(a * 2.5), .1) * t + .01 * gauss(t - .5, .05), tall=1.08)
    s.lames(-1, s.steel, 4, .2, .15).gauntlet(-1, s.steel, ribs=2, fin=.03, trim=s.leather)
    s.gauntlet(1, s.leather, .35, .95, trim=s.steel).belt(s.leather, s.steel)
    for side in BOTH:
        s.greave(side, s.leather, trim=s.steel, relief=lambda u, v: .012 * max(0, math.sin(v * 34)))
    for a in range(-150, 181, 30):
        s.tasset(s.leather, a, .22, .5 + .12 * ((a // 30) % 2), points=.4, lean=.1)
    p, d = s.on(-38, .03, .1)
    return s.put('Hips', skull(s.bone, p, .16))


def metal(name, colour, rough=.36, worn=.32):
    return material(name, colour, rough, .92, vary=worn, scale=8, bump=.3, fine=60)


def ahab():
    """Fire and Stone: the one-eyed veteran. Old patched bronze, one great shoulder for the cape, giants' teeth down the chest."""
    s = Suit('saar')
    old = metal('old-bronze', 0x4d4132, .52, .5)
    s.breast(old, lambda u, v: pectorals(.02, .02, .03)(u, v) - .016 * gauss(u - .34 - .3 * (v - .5), .012) * (.3 < v < .85) - .012 * gauss(u - .66 + .5 * (v - .6), .01) * (.45 < v < .8), .5, .96, 70, .04)
    s.back(old, half=54).abdomen(s.leather, 3, half=50).belt(s.leather, s.bone)
    c, pole, r = s.dome(1, old, reach=88, drop=32, lift=.075, relief=lambda a, t: .02 * ((t * 3) % 1) * (t > .25), tall=1.12)
    for i in range(5):  # Studs of the clasp that holds the cape.
        a = i / 5 * TAU
        s.put('LeftArm', ball('stud', c + (pole + Vector((math.cos(a) * .35, math.sin(a) * .35, 0))).normalized() * (r + .005), (.032, .032, .032), s.bone, detail=12))
    s.lames(1, old, 3, lift=.06).dome(-1, s.leather, reach=64, drop=20, relief=lambda a, t: .012 * gauss(t - .6, .05))
    s.lames(-1, s.leather, 2)
    s.strap('Spine', [(-66, .97), (-34, .8), (4, .6), (40, .4), (80, .22)], s.leather, .06, .085)
    for i in range(5):  # Teeth of things far larger than he is, one per hunt.
        p, d = s.on(-46 + i * 21, .84 - i * .1, .1)
        s.horn('Spine', [(*p, .03), (*(p + d * .035 + Vector((0, 0, -.11))), .024), (*(p + d * .01 + Vector((0, 0, -.23))), .003)])
    for side in BOTH:
        s.gauntlet(side, old, ribs=2, trim=s.leather).greave(side, old, trim=s.bone, lift=.06).cuisse(side, s.leather, high=.62)
        s.tasset(s.leather, side * 46, .36, .7, relief=lambda u, v: .01 * math.sin(v * 30)).tasset(s.cloth, side * 108, .4, .9, relief=lambda u, v: .014 * math.sin(u * 12))
    return s


def broken_tusk():
    """Ryushi, 1989: the hunt leader of the first comic. Plain steel, open flanks, square shoulders, a sash of small skulls."""
    s = Suit('jungle')
    s.breast(s.steel, lambda u, v: .03 * gauss(math.hypot((abs(u - .5) * 2 - .45) / .4, (v - .55) / .4), 1) - .022 * gauss(u - .5, .02) + .016 * (gauss(v - .97, .03) + gauss(v - .03, .03)), .56, .97, 62, .045)
    s.back(s.steel, half=46).abdomen(s.leather, 2, half=40).belt(s.steel, s.steel)
    for side in BOTH:
        s.dome(side, s.steel, reach=80, drop=16, lift=.065, relief=lambda a, t: .026 * (t > .55) - .014 * gauss(t - .55, .03), tall=1.1)
        s.lames(side, s.steel, 2, lift=.05).gauntlet(side, s.steel, ribs=1, fin=.03, trim=s.black).greave(side, s.steel, trim=s.black, lift=.08)
        s.cuisse(side, s.steel, low=.28, high=.6, half=58)
        s.tasset(s.steel, side * 40, .26, .36).tasset(s.steel, side * 74, .26, .36).tasset(s.leather, side * 112, .3, .5)
    for i, (a, t) in enumerate(((-52, .82), (-24, .66), (6, .5), (34, .34))):
        p, d = s.on(a, t, .1)
        s.put('Spine', skull(s.bone, p, .1 + .012 * i))
    return s.strap('Spine', [(-72, .95), (-52, .85), (-24, .69), (6, .53), (34, .37), (72, .2)], s.leather, .05, .07).tasset(s.leather, 0, .26, .8).tasset(s.leather, 180, .4, .8)


def bad_blood():
    """The outlaw of the comic: blackened iron driven with spikes, and the skulls of its own kind worn as ornaments."""
    s = Suit('alpha')
    iron, rust = metal('iron', 0x3a3430, .5, .6), metal('rust', 0x553224, .66, .6)
    s.breast(iron, lambda u, v: .026 * max(0, math.sin(v * 21 - abs(u - .5) * 14)) * (abs(u - .5) > .05) + .02 * noise.noise(Vector((u * 7, v * 6, 2))), .48, .95, 70, .045)
    s.back(iron, half=52).belt(s.leather, rust).abdomen(s.leather, 2, half=44)
    for side in BOTH:
        arm, leg = ('Left', 'Left') if side > 0 else ('Right', 'Right')
        c, pole, r = s.dome(side, iron, reach=76, drop=26, lift=.06, relief=lambda a, t: .02 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, t * 3 + side))))
        for i in range(5):  # Spikes round the shoulder, none of the same length.
            a = i / 5 * TAU + .3 * side
            way = (pole + Vector((math.cos(a) * .75, math.sin(a) * .75, .1))).normalized()
            root, far = c + way * (r - .01), .15 + .05 * ((i * 2 + (side > 0)) % 3)
            s.horn(arm + 'Arm', [(*root, .038), (*(root + way * far * .5), .026), (*(root + way * far + Vector((0, 0, .04))), .002)], iron if i % 2 else rust)
        s.put(arm + 'Arm', skull(s.bone, c + pole * (r + .02) + Vector((side * .02, -.17, -.02)), .25))
        s.lames(side, rust, 2).gauntlet(side, iron, ribs=0, fin=.07, trim=rust).greave(side, iron, trim=rust).cuisse(side, s.leather, high=.55)
        elbow, hand = s.joint[arm + 'ForeArm'], s.joint[arm + 'Hand']
        for i in range(3):
            p = elbow.lerp(hand, .22 + i * .2) + Vector((side * .12, .06, 0))
            s.horn(arm + 'ForeArm', [(*p, .028), (*(p + Vector((side * .1, .06, .05))), .018), (*(p + Vector((side * .17, .1, .13))), .002)], iron)
        s.tasset(s.leather, side * 44, .3, .55, points=.3, relief=lambda u, v: .014 * noise.noise(Vector((u * 4, v * 6, side)))).tasset(s.cloth, side * 100, .4, .75, points=-.1)
    p, d = s.on(0, .06, .16)
    s.put('Hips', skull(s.bone, p, .22))
    return s.necklace(.8, 9, .15)


def big_mama():
    """Deadliest of the Species: a giant among hunters. Purple bronze in broad rolled bands, a girdle, shoulders like shields."""
    s = Suit('yena')
    purple, edge = metal('purple-bronze', 0x4a3542, .46, .45), metal('edge', 0x7d6340, .42, .4)

    def bands(u, v):
        x = abs(u - .5) * 2
        return .034 * gauss(math.hypot((x - .4) / .4, (v - .66) / .26), 1) + .024 * max(0, math.sin((v + .12 * x) * 24)) * (v < .42) + .02 * (gauss(v - .97, .03) + gauss(x - .97, .05))
    s.breast(purple, bands, .3, .97, 86, .055, cells=(52, 44)).back(purple, lambda u, v: .04 * gauss(u - .5, .06) + .018 * max(0, math.sin(v * 22)), .3, half=72)
    s.shell('Spine', 'Hips', 'neck', TORSO, lambda u: .8 - .05 * gauss(u - .5, .3), lambda u: .87 - .05 * gauss(u - .5, .3), -84, 84, edge, .085, .03, lambda u, v: .014 * math.sin(math.pi * v), 1, (44, 5))
    s.shell('Hips', 'Hips', 'neck', TORSO, .04, .26, -180, 180, purple, .06, .04, lambda u, v: .02 * abs(math.sin(v * math.pi * 3)), 1, (56, 14)).belt(edge, edge, lift=.07)
    for side in BOTH:
        s.dome(side, purple, reach=96, drop=30, lift=.1, relief=lambda a, t: .03 * abs(math.sin(t * math.pi * 2.5)) + .03 * gauss(t - .97, .05), tall=1.12)
        s.lames(side, purple, 4, .22, .15, lift=.09).gauntlet(side, purple, ribs=3, lift=.055, trim=edge).greave(side, purple, trim=edge, lift=.06).cuisse(side, purple, high=.78, half=95)
        s.tasset(purple, side * 36, .36, .55, points=.25, relief=lambda u, v: .02 * abs(math.sin(v * 9))).tasset(purple, side * 78, .38, .6, points=.25, relief=lambda u, v: .02 * abs(math.sin(v * 9))).tasset(purple, side * 122, .38, .5, points=.25)
        s.shell('Spine', 'Hips', 'neck', TORSO, .95, lambda u: 1.08 + .04 * math.sin(math.pi * u), 70, 175, edge, .06, .04, lambda u, v: .015 * gauss(v - .9, .1), side, (18, 8))
    return s.tasset(s.leather, 0, .3, 1.0).tasset(s.leather, 180, .5, 1.0)


def enforcer():
    """Sent after Bad Blood: pale steel cut in clean planes, a high collar, nothing worn as a trophy."""
    s = Suit('viking')
    white = metal('white-steel', 0xb9bfc4, .26, .16)
    planes = lambda u, v: .045 * max(0, 1 - abs(u - .5) * 3.4) * (1 - abs(v - .55)) - .014 * gauss(abs(u - .5) * 2 - (.75 - .5 * v), .02) - .012 * gauss(v - .32, .014)
    s.breast(white, planes, .4, .98, 76, .085, cells=(52, 40)).back(white, lambda u, v: .05 * max(0, 1 - abs(u - .5) * 5) - .012 * gauss(v - .5, .015), lift=.1).abdomen(s.black, 4, half=54, lift=.05).belt(s.black, white)
    for side in BOTH:
        arm = 'Left' if side > 0 else 'Right'
        s.dome(side, white, reach=82, drop=30, lift=.07, relief=lambda a, t: .03 * abs(math.cos(a * 2)) ** 3 * t - .014 * gauss(t - .45, .025), tall=1.14)
        s.lames(side, white, 3, lift=.055).gauntlet(side, white, fin=.06, lift=.04, trim=s.black)
        s.greave(side, white, trim=s.black, lift=.085, relief=lambda u, v: .05 * max(0, 1 - abs(u - .5) * 5) * (1 - .6 * v) - .012 * gauss(v - .4, .015))
        s.cuisse(side, white, lift=.055, relief=lambda u, v: .04 * max(0, 1 - abs(u - .5) * 4) - .012 * gauss(v - .6, .015))
        s.shell('Spine', 'Hips', 'neck', TORSO, .94, lambda u: 1.12 + .06 * math.sin(math.pi * u), 58, 176, white, .11, .035, lambda u, v: -.01 * gauss(v - .7, .04), side, (20, 9))
        s.tasset(white, side * 34, .24, .5, points=.5, relief=lambda u, v: .03 * max(0, 1 - abs(u) * 1.6)).tasset(white, side * 72, .28, .5, points=.5, relief=lambda u, v: .03 * max(0, 1 - abs(u) * 1.6))
    return s.tasset(s.black, 0, .2, .95, points=.3).tasset(s.cloth, 180, .5, 1.05, points=.2, relief=lambda u, v: .014 * math.sin(u * 12))


def kwei():
    """The elder brother, 2025: the gear Dek does not have yet. The same clan's cut, whole, worn and without ornament."""
    s = Suit('harek')
    field = metal('field-steel', 0x54585a, .5, .45)
    s.breast(field, lambda u, v: .03 * gauss(math.hypot((abs(u - .5) * 2 - .4) / .4, (v - .55) / .36), 1) - .012 * gauss(abs(u - .5) - .28, .02) - .012 * gauss(v - .25, .02), .5, .96, 66, .045)
    s.back(field, half=50).abdomen(s.leather, 3, half=48).belt(s.leather, field)
    s.strap('Spine', [(-62, .98), (-34, .8), (-2, .58), (34, .38), (76, .22)], s.leather, .06, .085)
    for side in BOTH:
        s.dome(side, field, reach=84 if side < 0 else 72, drop=28, lift=.06, relief=lambda a, t: -.014 * gauss(math.sin(a * 2.5), .1) * t + .01 * gauss(t - .5, .05), tall=1.08)
        s.lames(side, field, 4 if side < 0 else 2, .2, .15).gauntlet(side, field, ribs=2, fin=.03, trim=s.leather)
        s.greave(side, field, trim=s.leather, relief=lambda u, v: .012 * max(0, math.sin(v * 34)) + .02 * gauss(u - .5, .1)).cuisse(side, s.leather, high=.62)
    for a in range(-150, 181, 30):
        s.tasset(s.leather, a, .24, .56 + .1 * ((a // 30) % 2), points=.35, lean=.1, relief=lambda u, v: .01 * gauss(v - .85, .05))
    return s


def njohrr():
    """The father, 2025: head of the clan. Dark plate under rows of horn, a crescent on the chest, long panels to the shins."""
    s = Suit('viking')
    dark, ember = metal('dark-plate', 0x3b352f, .42, .4), metal('ember', 0x75522f, .42, .4)

    def crest(u, v):
        x = abs(u - .5) * 2
        return pectorals(.02, .01, .035)(u, v) + .03 * gauss(math.hypot(x * 1.1, v - .86) - .42, .035) * (v < .86)
    s.breast(dark, crest, .38, .98, 80, .08, cells=(52, 42)).back(dark, half=64, lift=.1).abdomen(dark, 3).belt(ember, ember, lift=.055)
    for side in BOTH:
        arm = 'Left' if side > 0 else 'Right'
        c, pole, r = s.dome(side, dark, reach=90, drop=30, lift=.08, relief=lambda a, t: .028 * ((t * 3) % 1) * (t > .1), tall=1.12)
        for i in range(4):  # A row of horns along the ridge of each shoulder, the longest outside.
            way = (pole + Vector((side * (.05 + .16 * i), -.5 + .34 * i, .1))).normalized()
            root, k = c + way * (r - .01), .7 + .12 * i
            s.horn(arm + 'Arm', [(*root, .05 * k), (*(root + way * .12 * k + Vector((side * .03, 0, .06))), .038 * k), (*(root + way * .2 * k + Vector((side * .06, 0, .2 * k))), .003)])
        s.lames(side, dark, 3, lift=.07).gauntlet(side, dark, ribs=4, lift=.045, trim=ember).greave(side, dark, trim=ember, lift=.085).cuisse(side, dark)
        s.shell('Spine', 'Hips', 'neck', TORSO, .94, lambda u: 1.07 + .05 * math.sin(math.pi * u), 74, 174, ember, .11, .04, lambda u, v: .014 * abs(math.sin(u * 22)), side, (26, 8))
        s.tasset(dark, side * 44, .32, .85, points=.2, relief=lambda u, v: .016 * abs(math.sin(v * 12))).tasset(dark, side * 92, .34, .7, points=.2, relief=lambda u, v: .016 * abs(math.sin(v * 12)))
    return s.tasset(s.cloth, 0, .28, 1.25, relief=lambda u, v: .01 * math.sin(u * 9)).tasset(s.cloth, 180, .56, 1.25, relief=lambda u, v: .016 * math.sin(u * 14))


def elder_avp():
    """The ship above the ice, 2004: the Ancient who gives the spear. Engraved silver and gold, a tall collar over the red cape."""
    s = Suit('saar')
    silver = metal('old-silver', 0x8d8a80, .3, .3)

    def engraved(u, v):
        x = abs(u - .5) * 2
        return pectorals(.025, .014, .035)(u, v) + .009 * max(0, math.sin(math.hypot(x - .42, (v - .62) * 1.2) * 62)) * (math.hypot(x - .42, (v - .62) * 1.2) < .34)
    s.breast(silver, engraved, .4, .98, 80, .045, cells=(64, 52)).back(silver, half=64).abdomen(silver, 5, half=60).belt(s.gold, s.gold)
    s.shell('Spine', 'Hips', 'neck', TORSO, lambda u: .9 - .09 * gauss(u - .5, .25), lambda u: .99 - .07 * gauss(u - .5, .25), -80, 80, s.gold, .08, .025, lambda u, v: .012 * abs(math.sin(u * 44)) * (.2 < v < .8), 1, (54, 7))
    for side in BOTH:
        s.dome(side, silver, reach=88, drop=28, lift=.07, relief=lambda a, t: .022 * ((t * 4) % 1) * (t > .12) + .009 * math.sin(a * 20) * t, tall=1.12)
        s.lames(side, silver, 4, .2, .15, lift=.065).gauntlet(side, silver, ribs=3, trim=s.gold).greave(side, silver, trim=s.gold, lift=.06).cuisse(side, silver)
        s.shell('Spine', 'Hips', 'neck', TORSO, .95, lambda u: 1.13 + .06 * math.sin(math.pi * u), 72, 172, s.gold, .065, .035, lambda u, v: .012 * abs(math.sin(u * 18)), side, (30, 9))
        s.tasset(silver, side * 40, .32, .62, points=.3, relief=lambda u, v: .012 * math.sin(v * 26)).tasset(silver, side * 82, .34, .55, points=.3, relief=lambda u, v: .012 * math.sin(v * 26))
    p, d = s.on(0, .62, .1)
    s.put('Spine', ball('medal', p, (.075, .03, .075), s.gold, detail=18))
    return s.tasset(s.cloth, 0, .28, 1.2, relief=lambda u, v: .01 * math.sin(u * 9))


SUITS = {f.__name__: f for f in (scar, celtic, chopper, berserker, tracker, falconer, greyback, dek,
                                 ahab, broken_tusk, bad_blood, big_mama, enforcer, kwei, njohrr, elder_avp)}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for n in sys.argv[1:] or SUITS:
        start = time.time()
        clear()
        SUITS[n]().done(n)
        print(f'  {time.time() - start:.0f}s', flush=True)
