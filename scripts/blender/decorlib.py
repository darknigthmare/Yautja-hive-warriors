"""The built parts of the places: perimeter walls, façades, bunkers, high ground, vehicles, landing beacons.

Written in the frame of the game (metres, x along, y up, +z to the front), so that every piece fills the collision
volume it already had. No texture travels with the shapes: js/graphics/ConstructionSurface.js draws the plates, boards and
courses in metres. What is baked here, per vertex, is the paint, the light hollows do not receive and the glow of the lamps.

The drawings are in decor_pieces.py; decor.py writes the file."""
import math

import bpy  # noqa: F401  (bmesh only exists once bpy is loaded)
import bmesh
import numpy as np
from mathutils import Euler, Matrix, Vector
from mathutils.bvhtree import BVHTree


def linear(value):
    parts = [(value >> shift & 255) / 255 for shift in (16, 8, 0)]
    return tuple(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in parts)


C = {name: linear(value) for name, value in dict(
    steel=0x7f8b91, dark=0x3b4347, white=0xbcc1bc, rust=0x8f573c, hazard=0xc79a34, olive=0x68714e, blue=0x46687e, red=0x8f3c33,
    concrete=0x9a9a92, grey=0x6e7070, stone=0x9b9c88, stoneDark=0x74766a, wood=0x7a5d3e, bark=0x5d4a35, canvas=0x8b8160,
    resin=0x64505c, resinDark=0x40333c, bone=0xb9ad93, bronze=0x7a6443, rubber=0x23272a, glass=0x1d2b34, sand=0xb08f66, clan=0x4d5148).items()}
L = {name: linear(value) for name, value in dict(cold=0xbfe6ff, warm=0xffd59a, amber=0xffb03a, red=0xff4a38, green=0x7dffb0, hive=0xc8ff6a, white=0xffffff).items()}


class Kit:
    def __init__(self, surface, cap=3.2):
        self.surface, self.cap, self.parts, self.lamps, self.far = surface, cap, [], [], None

    def _keep(self, bm, color, at, turn, smooth, glow, cap=None):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        limit = cap or self.cap
        for _ in range(4):  # Faces are cut finely enough to carry shade and lamp light.
            long = [e for e in bm.edges if e.calc_length() > limit]
            if not long or glow:
                break
            bmesh.ops.subdivide_edges(bm, edges=long, cuts=1)
            bmesh.ops.triangulate(bm, faces=bm.faces)
        bm.transform(Matrix.Translation(at) @ Euler(turn, 'YXZ').to_matrix().to_4x4())
        bm.normal_update()
        verts = [v.co.copy() for v in bm.verts]
        bm.verts.index_update()
        faces = [([v.index for v in f.verts], f.normal.copy(), [v.normal.copy() for v in f.verts] if smooth else None) for f in bm.faces if f.calc_area() > 1e-6]
        bm.free()
        (self.lamps if glow else self.parts).append((verts, faces, color))
        return self

    def box(self, w, h, d, x, y, z, color, bevel=.05, turn=(0, 0, 0), top=(1, 1), shift=(0, 0), glow=False, cap=None):
        """Standing on height y. top: width and depth of the upper face against the lower one. shift: its slide."""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts:
            up = v.co.y > 0
            v.co = Vector((v.co.x * w * (top[0] if up else 1) + (shift[0] if up else 0), v.co.y * h, v.co.z * d * (top[1] if up else 1) + (shift[1] if up else 0)))
        bevel = min(bevel, w * .3, h * .3, d * .3)
        if bevel > .012 and not glow:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect='EDGES', profile=.5)
        return self._keep(bm, color, (x, y + h / 2, z), turn, False, glow, cap)

    def slab(self, points, length, at, color, axis='x', bevel=.05, turn=(0, 0, 0), cap=None, glow=False):
        """A drawn outline pushed along an axis. axis x: outline in (z, y); axis z: outline in (x, y); axis y: outline in (x, z)."""
        bm = bmesh.new()
        put = {'x': lambda a, b, s: (s, b, a), 'z': lambda a, b, s: (a, b, s), 'y': lambda a, b, s: (a, s, b)}[axis]
        rings = [[bm.verts.new(put(a, b, s * length / 2)) for a, b in points] for s in (-1, 1)]
        for ring in rings:
            bm.faces.new(ring)
        for i in range(len(points)):
            j = (i + 1) % len(points)
            bm.faces.new((rings[0][i], rings[0][j], rings[1][j], rings[1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if bevel > .012:
            bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect='EDGES', profile=.5, clamp_overlap=True)
        return self._keep(bm, color, at, turn, False, glow, cap)

    def tube(self, r0, r1, h, x, y, z, color, axis='y', sides=14, bevel=.04, turn=(0, 0, 0), glow=False):
        """r0 at the foot, r1 at the top. Along x or z, the tube is centred on the point."""
        bm = bmesh.new()
        r0, r1 = max(r0, .001), max(r1, .001)
        rim = min(bevel, r0 * .3, r1 * .3, h * .2)
        loops = [(r0 - rim, 0), (r0, rim), (r1, h - rim), (r1 - rim, h)]
        rings = [[bm.verts.new((math.cos(a) * r, y1 - h / 2, math.sin(a) * r)) for a in (i / sides * math.tau for i in range(sides))] for r, y1 in loops]
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
        for a, b in zip(rings, rings[1:]):
            for i in range(sides):
                j = (i + 1) % sides
                bm.faces.new((a[i], a[j], b[j], b[i]))
        spin = {'y': (0, 0, 0), 'x': (0, 0, -math.pi / 2), 'z': (math.pi / 2, 0, 0)}[axis]
        bm.transform(Euler(spin, 'YXZ').to_matrix().to_4x4())
        return self._keep(bm, color, (x, y + (h / 2 if axis == 'y' else 0), z), turn, sides > 9, glow)

    def ball(self, r, x, y, z, color, scale=(1, 1, 1), detail=2, rough=0, seed=0, turn=(0, 0, 0), glow=False):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=detail, radius=r)
        for v in bm.verts:
            n = v.co.normalized()
            wave = math.sin(n.x * 4.1 + seed) * math.sin(n.y * 5.3 + seed * 1.7) + .6 * math.sin(n.z * 7.9 - seed) * math.sin(n.x * 9.1 + seed * 2.3)
            v.co = Vector(a * b for a, b in zip(v.co * (1 + rough * wave), scale))
        return self._keep(bm, color, (x, y, z), turn, rough < .12, glow)

    def ring(self, r, t, x, y, z, color, axis='z', sides=20, arc=math.tau, start=0, thick=6, turn=(0, 0, 0), glow=False):
        points = [(math.cos(start + arc * i / sides) * r, math.sin(start + arc * i / sides) * r) for i in range(sides + (arc < math.tau - .01))]
        put = {'z': lambda a, b: (a, b, 0), 'x': lambda a, b: (0, b, a), 'y': lambda a, b: (a, 0, b)}[axis]
        return self.pipe([put(a, b) for a, b in points], t, color, closed=arc > math.tau - .01, sides=thick, at=(x, y, z), turn=turn, glow=glow)

    def pipe(self, points, r, color, closed=False, sides=7, at=(0, 0, 0), turn=(0, 0, 0), glow=False):
        """A tube through points. r: one radius, or one per point."""
        bm = bmesh.new()
        points = [Vector(p) for p in points]
        n, rings = len(points), []
        for i, p in enumerate(points):
            before, after = points[i - 1] if i or closed else p, points[(i + 1) % n] if i < n - 1 or closed else p
            way = (after - before).normalized()
            side = way.cross(Vector((0, 1, 0)) if abs(way.y) < .95 else Vector((1, 0, 0))).normalized()
            up = side.cross(way)
            size = r[i] if isinstance(r, (list, tuple)) else r
            rings.append([bm.verts.new(p + (side * math.cos(a) + up * math.sin(a)) * size) for a in (k / sides * math.tau for k in range(sides))])
        for i in range(n if closed else n - 1):
            a, b = rings[i], rings[(i + 1) % n]
            for k in range(sides):
                j = (k + 1) % sides
                bm.faces.new((a[k], a[j], b[j], b[k]))
        if not closed:
            bm.faces.new(rings[0]); bm.faces.new(rings[-1])
        return self._keep(bm, color, at, turn, True, glow)

    def sheet(self, height, w, h, at, color, nx=16, ny=9, back=.6, smooth=False, tint=None):
        """A vertical relief: height(u, v) pushes it to +z. u runs along x, v upward; the foot goes below the ground."""
        for face in (1, -1):
            bm = bmesh.new()
            grid = [[None] * (nx + 1) for _ in range(ny + 1)]
            for j in range(ny + 1):
                for i in range(nx + 1):
                    u, v = i / nx, j / ny
                    push, lift = height(u, v, face)
                    grid[j][i] = bm.verts.new((at[0] + (u - .5) * w, at[1] + v * h + lift, at[2] + face * (back + push)))
            for j in range(ny):
                for i in range(nx):
                    bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
            bmesh.ops.triangulate(bm, faces=bm.faces)
            bm.normal_update()
            if sum(f.normal.z for f in bm.faces) * face < 0:
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
                bm.normal_update()
            verts = [v.co.copy() for v in bm.verts]
            bm.verts.index_update()
            self.parts.append((verts, [([v.index for v in f.verts], f.normal.copy(), [v.normal.copy() for v in f.verts] if smooth else None) for f in bm.faces], color))
            bm.free()
        return self

    def mark(self):
        """What is drawn so far is enough from afar."""
        self.far = len(self.parts)

    def lamp(self, w, h, d, x, y, z, color='cold', turn=(0, 0, 0)):
        return self.box(w, h, d, x, y - h / 2, z, L[color], turn=turn, glow=True)

    def bolts(self, xs, ys, z, color=None, r=.05, d=.05):
        for x in xs:
            for y in ys:
                self.tube(r, r, d, x, y, z, color or C['steel'], axis='z', sides=6, bevel=0)
        return self

    def rail(self, points, h, color, posts=True):
        """Hand rail through ground points (x, y, z)."""
        self.pipe([(x, y + h, z) for x, y, z in points], .035, color, sides=5)
        self.pipe([(x, y + h * .55, z) for x, y, z in points], .025, color, sides=4)
        if posts:
            for a, b in zip(points, points[1:]):
                n = max(1, round(math.dist(a, b) / 1.5))
                for i in range(n + 1):
                    p = [a[k] + (b[k] - a[k]) * i / n for k in range(3)]
                    self.pipe([p, (p[0], p[1] + h, p[2])], .035, color, sides=5)
        return self

    def bake(self):
        """Vertices with paint x shade, and the light of the lamps they see."""
        verts, polygons = [], []
        for part in self.parts:
            base = len(verts)
            verts += part[0]
            polygons += [[base + i for i in f[0]] for f in part[1]]
        base = len(verts)
        verts += [Vector((x, -.02, z)) for x, z in ((-60, -60), (60, -60), (60, 60), (-60, 60))]
        polygons.append([base, base + 1, base + 2, base + 3])
        tree = BVHTree.FromPolygons(verts, polygons)
        rng = np.random.default_rng(3)
        u, t = rng.random(20), np.arange(20) * 2.39996
        fan = [Vector((math.sqrt(a) * math.cos(b), math.sqrt(a) * math.sin(b), math.sqrt(1 - a))) for a, b in zip(u, t)]
        sources = []
        for points, _, color in self.lamps:
            centre = sum(points, Vector()) / len(points)
            size = max((p - centre).length for p in points)
            if size > 1.6:  # A strip lights along its length.
                far = max(points, key=lambda p: (p - centre).length)
                sources += [(centre + (far - centre) * k, color, .45) for k in (-.66, 0, .66)]
            else:
                sources.append((centre, color, .3 + size * .8))
        out, index, seen, far = [], [], {}, 0
        for order, (points, faces, color) in enumerate(self.parts):
            if order == self.far:
                far = len(index)
            for corners, normal, smooth in faces:
                middle = sum((points[i] for i in corners), Vector()) / 3
                for k, i in enumerate(corners):
                    n = smooth[k] if smooth else normal
                    key = (tuple(round(c, 3) for c in points[i]), tuple(round(c, 2) for c in n), color)
                    if key not in seen:
                        at = points[i] + (middle - points[i]) * .06 + normal * .012
                        side = n.orthogonal().normalized()
                        up = n.cross(side)
                        free = 0
                        for ray in fan:
                            hit = tree.ray_cast(at, side * ray.x + up * ray.y + n * ray.z, 3.5)
                            free += 1 if hit[0] is None else min(1, hit[3] / 3.5) ** .8
                        shade = .28 + .72 * (free / len(fan)) ** 1.25
                        glow = [0, 0, 0]
                        for where, tint, force in sources:
                            to = where - at
                            away = to.length
                            facing = n.dot(to) / max(away, .01)
                            if facing <= 0 or away > 11 or away > .45 and tree.ray_cast(at, to / away, away - .35)[0] is not None:
                                continue
                            power = 3.2 * force * facing / (1 + away * away * .35)
                            glow = [g + power * c for g, c in zip(glow, tint)]
                        seen[key] = len(out)
                        out.append((*points[i], *n, *(min(1, c * shade * 1.25) for c in color), *(min(1, (.3 * shade + g) / 2) for g in glow)))
                    index.append(seen[key])
        solid = len(index)
        for points, faces, color in self.lamps:
            for corners, normal, _ in faces:
                for i in corners:
                    out.append((*points[i], *normal, *color, 0, 0, 0))
                    index.append(len(out) - 1)
        return np.array(out), np.array(index), solid, far or solid


PIECES = {}
piece = lambda surface, cap=3.2: lambda draw: PIECES.setdefault(draw.__name__, (surface, cap, draw))[2]
