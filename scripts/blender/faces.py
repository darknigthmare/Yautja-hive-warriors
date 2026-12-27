"""Hairless human faces for what is seen close up: Engineer, Offspring, androids. Invented faces, no actor's likeness.

One head, five rulers: how far the skull runs back, how starved it is, how it grins, how heavy the brow, how smooth the skin.
Frame: chin near z -.27, crown near z .25, facing -Y, ears near x .15.    LOOK=<folder> python faces.py  draws the four."""
import math
import os
import sys

import bpy  # First: it brings mathutils.
import numpy as np
from mathutils import Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bodylib import ball, carve, clear, curve_points, join, limb, material, rod, shape, view  # noqa: E402

BOTH = (-1, 1)


def bump(d, w):
    return math.exp(-(d / w) ** 2)


class Clay:
    """Masses that flow into one another: a smooth union of distances on a grid. `soft`: metres over which a mass melts in."""

    def __init__(self, cell=.0042, low=(-.19, -.24, -.37), high=(.19, .34, .3)):
        self.low, self.cell = np.array(low, np.float32), cell
        shape_ = [int((b - a) / cell) + 1 for a, b in zip(low, high)]
        self.at = np.stack(np.meshgrid(*[np.arange(n, dtype=np.float32) * cell + a for n, a in zip(shape_, low)], indexing='ij'), -1)
        self.field = np.full(shape_, 1., np.float32)

    def _melt(self, d, soft, dig=False):
        if dig:
            h = np.maximum(soft - np.abs(self.field + d), 0) / soft
            self.field = np.maximum(self.field, -d) + h * h * soft / 4
        else:
            h = np.maximum(soft - np.abs(self.field - d), 0) / soft
            self.field = np.minimum(self.field, d) - h * h * soft / 4
        return self

    def egg(self, centre, radii, soft=.02, dig=False):
        p, r = self.at - np.array(centre, np.float32), np.array(radii, np.float32)
        near, slope = np.linalg.norm(p / r, axis=-1), np.linalg.norm(p / (r * r), axis=-1)
        return self._melt(near * (near - 1) / np.maximum(slope, 1e-6), soft, dig)

    def tube(self, points, soft=.02):
        rows, best = np.array(curve_points([list(p) for p in points], len(points) * 5), np.float32), None
        for a, b in zip(rows, rows[1:]):
            d = b[:3] - a[:3]
            t = np.clip(((self.at - a[:3]) @ d) / max(1e-12, d @ d), 0, 1)
            reach = np.linalg.norm(self.at - a[:3] - t[..., None] * d, axis=-1) - (a[3] + (b[3] - a[3]) * t)
            best = reach if best is None else np.minimum(best, reach)
        return self._melt(best, soft)

    def fired(self, mat, name):
        """The surface where the field is zero (surface nets): one point per crossed cell, one square per crossed edge."""
        f, solid = self.field, self.field < 0
        cells = tuple(n - 1 for n in f.shape)
        total, count = np.zeros((*cells, 3), np.float32), np.zeros(cells, np.float32)
        grid = np.stack(np.meshgrid(*[np.arange(n, dtype=np.float32) for n in cells], indexing='ij'), -1)
        corner = lambda a, d: a[tuple(slice(o, o + n) for o, n in zip(d, cells))]
        for axis in range(3):
            u, v = [i for i in range(3) if i != axis]
            for i in (0, 1):
                for j in (0, 1):
                    d0 = [0, 0, 0]
                    d0[u], d0[v] = i, j
                    d1 = d0[:]
                    d1[axis] = 1
                    a, b = corner(f, d0), corner(f, d1)
                    cross = (a < 0) != (b < 0)
                    where = np.broadcast_to(np.array(d0, np.float32), (*cells, 3)).copy()
                    where[..., axis] += np.where(cross, a / np.where(cross, a - b, 1), 0)
                    total += where * cross[..., None]
                    count += cross
        live = count > 0
        index = np.full(cells, -1, np.int64)
        index[live] = np.arange(live.sum())
        points = (grid[live] + total[live] / count[live][:, None]) * self.cell + self.low
        quads = []
        for axis in range(3):
            u, v = [i for i in range(3) if i != axis]
            core = [slice(1, n) for n in cells]
            core[axis] = slice(0, cells[axis])
            ahead = core[:]
            ahead[axis] = slice(1, cells[axis] + 1)
            at = np.argwhere(solid[tuple(core)] != solid[tuple(ahead)]) + [1 if i != axis else 0 for i in range(3)]
            ring = []
            for i, j in ((0, 0), (1, 0), (1, 1), (0, 1)):
                q = at.copy()
                q[:, u] -= i
                q[:, v] -= j
                ring.append(index[q[:, 0], q[:, 1], q[:, 2]])
            quads.append(np.stack(ring, 1))
        return shape(name, points.tolist(), np.concatenate(quads).tolist(), mat)


def human(skin, cranium=0., gaunt=0., grin=0., brow=1., smooth=False, iris=0x3a2a1c, white=0xc9c4ba, glow=False, lids=1., neck=True, plain=False):
    """The parts of a head: one skin, two eyes behind real lids. smooth: moulded rubber, no pores and shallow lines. plain: an ordinary mouth and jaw, closer to life than the carved ones."""
    eye = [Vector((s * .053, -.122 + gaunt * .006, .0)) for s in BOTH]
    c = Clay()
    c.egg((0, .025 + cranium * .4, .075), (.146, .19 + cranium, .172 + cranium * .15)).egg((0, -.065, .075), (.118, .09, .1), .05)
    c.egg((0, -.04, -.055), (.118 - gaunt * .018, .105, .14), .05).egg((0, -.055, -.165), (.092 - gaunt * .012, .095, .07), .05)
    c.tube([(0, -.13, .035, .016), (0, -.155, -.01, .0165), (0, -.176, -.05, .0175), (0, -.186, -.073, .0185)], .022)
    c.egg((0, -.152, -.07), (.021, .026, .018), .018).egg((0, -.142, -.142), (.043, .02, .012), .016)  # Behind the nose and the lips: no air left inside.
    c.egg((0, -.112, -.135), (.056, .05, .042), .03).egg((0, -.128, -.108), (.036, .034, .026), .02).egg((0, -.128, -.222), (.036, .034, .028), .035)
    for s, e in zip(BOTH, eye):
        c.tube([(s * .03, -.145, .036, .011), (s * .06, -.146, .045, .013 * brow), (s * .094, -.118, .036, .012 * brow)], .024)
        c.tube([(s * .062, -.118, -.05, .018), (s * .095, -.095, -.042, .02), (s * .122, -.04, -.025, .014)], .035)
        c.tube([(s * (.112 - gaunt * .006), .0, -.09, .018), (s * (.102 - gaunt * .008), -.015, -.155, .02), (s * .066, -.075, -.205, .02), (s * .025, -.12, -.228, .018)], .035)
        if gaunt < .5:
            c.egg((s * .066, -.098, -.1), (.034, .032, .042), .035)
    for s, e in zip(BOTH, eye):
        c.egg((s * .056, -.168, -.004), (.031, .034, .021 + gaunt * .004), .022, dig=True)  # Socket, then the ball under its lids.
        c.egg(e, (.0275, .0268, .0258), .007).egg((s * .0165, -.167, -.078), (.0105, .014, .0105), .008)
    spread = .026 * grin
    c.tube([(-.046 - spread, -.146 + spread, -.139 + spread, .003), (-.024, -.162, -.134, .0075), (-.008, -.168, -.1295, .0092), (0, -.167, -.132, .0085), (.008, -.168, -.1295, .0092), (.024, -.162, -.134, .0075), (.046 + spread, -.146 + spread, -.139 + spread, .003)], .009)
    c.tube([(-.042 - spread, -.146 + spread, -.143 + spread, .003), (-.022, -.16, -.151, .009), (0, -.166, -.1535, .0105), (.022, -.16, -.151, .009), (.042 + spread, -.146 + spread, -.143 + spread, .003)], .009)
    if neck:
        c.tube([(0, .055, -.37, .1), (0, .05, -.24, .094), (0, .035, -.1, .1)], .04)
        for s in BOTH:
            c.tube([(s * .108, .035, -.12, .014), (s * .08, -.02, -.25, .014 + gaunt * .004), (s * .03, -.045, -.36, .014 + gaunt * .004)], .025)
    if plain:  # Flesh above and below the lips, a chin that follows them, wings to the nose, heavier upper lids.
        c.egg((0, -.138, -.112), (.04, .03, .026), .02).egg((0, -.139, -.176), (.04, .025, .026), .022).egg((0, -.127, -.212), (.034, .031, .028), .03)
        for s in BOTH:
            c.egg((s * .019, -.155, -.078), (.011, .017, .011), .01).egg((s * .052, -.112, -.15), (.03, .03, .04), .03)
            c.tube([(s * .03, -.142, .0165, .006), (s * .055, -.151, .0205, .0068), (s * .082, -.132, .013, .006)], .008)
    for s in BOTH:  # Ear: the rolled rim, the inner fold, the bowl.
        c.egg((s * .143, .022, -.012), (.009, .03, .04), .012)
        c.tube([(s * .14, -.008, -.018, .006), (s * .152, .002, .022, .007), (s * .16, .03, .034, .0075), (s * .164, .05, .008, .0075), (s * .157, .04, -.032, .0068), (s * .147, .014, -.058, .009), (s * .142, -.002, -.052, .007)], .006)
        c.tube([(s * .15, .014, .01, .0045), (s * .156, .032, .003, .005), (s * .15, .026, -.026, .005)], .006)
    head = c.fired(skin, 'head')
    fine = .25 if smooth else 1

    def features(q, n):
        x, out = abs(q.x), 0.
        front = q.y < -.07
        if front:
            # Almond between the lids, sharp at its edge; a crease above, a bag below.
            u, v = (x - .053) / .0265, (q.z + .001 - .0035 * (x - .053) / .0265) / (.0118 * lids)
            reach = u * u + abs(v) ** 1.6
            if q.y < -.105 + gaunt * .006:
                out -= .0125 / (1 + math.exp(min(60, (reach - 1) * 11)))
            out -= .0042 * bump(q.z - .0215 + .35 * (x - .053) ** 2 / .0265, .0035) * bump(x - .055, .026)
            out -= .003 * fine * bump(q.z + .0235 - 5 * (x - .053) ** 2, .004) * bump(x - .05, .024)
            out -= .006 * bump(math.hypot((x - .017) / 1.2, q.z - .012), .012)  # Inner corner beside the bridge.
            # Mouth: the line between the lips, its corners, the gutter under the nose, the hollow over the chin.
            mouth = q.z + .1425 - grin * 7 * x * x - .0018 * math.cos(min(x, .05) / .05 * math.pi * 2)
            out -= .0075 * bump(mouth, .003) * (x < .05 + grin * .022)
            out -= (.005 - .003 * grin) * bump(math.hypot(x - .053 - grin * .02, q.z + .14 - grin * .03), .009)
            out -= .0045 * bump(x, .0055) * bump(q.z + .111, .012) - .0022 * bump(x - .0095, .004) * bump(q.z + .112, .012)
            out -= .006 * bump(q.z + .181, .011) * bump(x, .035)
            # Folds from the wings of the nose to the mouth; nostrils from below.
            line = x - (.026 + (-.082 - q.z) * .5)
            out -= (.0042 * fine + .003 * gaunt) * bump(line, .0055) * (-.145 < q.z < -.078)
            out -= .0045 * bump(math.hypot(x - .031, q.z + .078), .006)
            if n.z < .1 and not smooth:
                out -= .0045 * bump(math.hypot((x - .0098) / 1.1, (q.y + .177) / 1.7), .0046) * (-.105 < q.z < -.078)
            out -= gaunt * .014 * bump(math.hypot((x - .083) / 1, (q.z + .115) / 1.5), .032)
            out -= gaunt * .007 * bump(math.hypot(x - .053, (q.z + .004) / .9), .034) * (reach > 1.1)
            if not smooth:  # Lines of the brow and at the corner of the eye.
                out -= .0013 * max(0, math.sin((q.z + 2.2 * x * x) * 300)) * bump(q.z - .1, .035) * (x < .09)
                out -= .0016 * max(0, math.sin((q.z - .001) / max(.02, x - .06) * 9)) * bump(x - .092, .01) * bump(q.z, .02)
        out -= gaunt * .012 * bump(math.hypot((q.y + .055) / 1.3, q.z - .045), .036) * (x > .08)
        if gaunt and q.z > .06:  # Veins and sutures over a skull too tight for its skin.
            out += .0022 * gaunt * bump(noise.noise(q * 9 + Vector((3, 1, 7))), .045)
        if smooth:
            return out + .0009 * noise.noise(q * 14)
        return out + .0006 * noise.noise(q * 95) + .0005 * noise.noise(q * 210) + (.0014 + .001 * gaunt) * noise.noise(q * 17)
    carve(head, features)
    ball_, ring, dark = material('eyeball', white, .1, vary=.06, scale=30, bump=0), material('iris', iris, .12, vary=.25, scale=160, bump=0), material('pupil', 0x050506, .06, vary=0, bump=0)
    parts = [head]
    for s, e in zip(BOTH, eye):
        aim = Vector((-s * .04, -1, -.02)).normalized()
        parts += [ball('eyeball', e, (.0232, .0232, .0232), ball_, detail=32), ball('iris', e + aim * .0168, (.0098 + .0022 * plain, .0072, .0098 + .0022 * plain), ring, detail=24), ball('pupil', e + aim * (.0207 if not glow else .0212), (.0046, .0036, .0046), dark, detail=16)]
    return parts


def painted_skin(name, colour, second):
    """Skin whose tone is multiplied, point by point, by the 'Tint' written on the head."""
    mat = material(name, colour, .58, vary=.14, scale=7, bump=.2, fine=90, second=second)
    n, l = mat.node_tree.nodes, mat.node_tree.links
    shader = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    before = shader.inputs['Base Color'].links[0].from_socket
    tint, mix = n.new('ShaderNodeVertexColor'), n.new('ShaderNodeVectorMath')
    tint.layer_name, mix.operation = 'Tint', 'MULTIPLY'
    l.new(before, mix.inputs[0])
    l.new(tint.outputs[0], mix.inputs[1])
    l.new(mix.outputs[0], shader.inputs['Base Color'])
    return mat


# Six invented faces for the troops. tone: skin and its lighter spots. hair: colour of brows and beard. beard 0..1.
# jaw, wide: how broad the lower and the whole face are. nose: its breadth. lips: how full. age: folds and hollows.
TROOPERS = (
    dict(tone=(0x9a7259, 0xab846a), hair=0x2c1f16, beard=.6, jaw=.97, wide=1., nose=1.1, lips=.8, brow=1.15, gaunt=.1, iris=0x333c36, frown=.6),
    dict(tone=(0x4b3126, 0x5d3f31), hair=0x0e0a08, beard=.4, jaw=.96, wide=1.03, nose=1.4, lips=1.4, brow=1.05, gaunt=.0, iris=0x20140d, frown=.3),
    dict(tone=(0x8a6347, 0x9c7557), hair=0x120d0a, beard=.0, jaw=.84, wide=.95, nose=1., lips=1.2, brow=.7, gaunt=.0, iris=0x2c1c14, frown=.1),
    dict(tone=(0xa88270, 0xb89582), hair=0x4d3521, beard=.35, jaw=1.02, wide=1.04, nose=1.2, lips=.8, brow=1.35, gaunt=.0, iris=0x36454d, frown=.9),
    dict(tone=(0x6d4b38, 0x815c46), hair=0x120d0a, beard=.9, jaw=.95, wide=.98, nose=1.25, lips=1., brow=1.2, gaunt=.2, iris=0x26180f, frown=.5),
    dict(tone=(0xa3806e, 0xb39180), hair=0x231812, beard=.0, jaw=.82, wide=.94, nose=.95, lips=1.1, brow=.62, gaunt=.08, iris=0x2c3a30, frown=.2))


def trooper_head(which=0):
    """A face under a helmet: skin, brows, stubble, a tired look. Nobody in particular."""
    f = TROOPERS[which % len(TROOPERS)]
    parts = human(painted_skin('trooper-skin', *f['tone']), gaunt=f['gaunt'], brow=f['brow'], iris=f['iris'], white=0x9a938a, lids=.66, plain=True)
    head = parts[0]

    def fold(q, n):
        x = abs(q.x)
        full = (f['lips'] - 1) * .009 * bump(q.z + .142, .016) * (x < .05) * (q.y < -.12)
        return full - .003 * bump(q.x - .0004 * math.sin(q.z * 90), .02) * bump(q.z - .035, .006) * (q.y < -.1)
    carve(head, fold)
    for o in parts:
        for v in o.data.vertices:
            x, y, z = v.co
            low, mid = min(1, max(0, (-.05 - z) / .1)), bump(z + .07, .035) * (y < -.13) * bump(x, .045)
            v.co.x = x * f['wide'] * (1 + (f['jaw'] - 1) * low) * (1 + (f['nose'] - 1) * mid)
    tint = head.data.color_attributes.new('Tint', 'FLOAT_COLOR', 'POINT')
    hair = [((f['hair'] >> s & 255) / 255) ** 2.2 for s in (16, 8, 0)]
    skin = [((f['tone'][0] >> s & 255) / 255) ** 2.2 for s in (16, 8, 0)]
    to_hair = [min(1, h / k) for h, k in zip(hair, skin)]
    for v, out in zip(head.data.vertices, tint.data):
        x, y, z = abs(v.co.x) / f['wide'], v.co.y, v.co.z
        front = 1 / (1 + math.exp(min(60, (y + .075) * 60)))
        c = [1., 1., 1.]

        def lay(colour, k):
            for i in range(3):
                c[i] *= 1 + (colour[i] - 1) * max(0, min(1, k))
        speck = .5 + .5 * noise.noise(v.co * 160)
        lay((1.06, .86, .82), .5 * bump(math.hypot((x - .07) / 1.3, z + .055), .04) * front + .6 * bump(math.hypot(x, z + .068), .026) * front)  # Blood under the cheeks and the nose.
        lay((.92, .66, .62), .9 * front * bump(z + .1425, .0125) * (x < .043) * (y < -.135))
        lay((.6, .55, .56), .75 * front * bump(math.hypot((x - .053) / 1.35, z + .002), .024))  # The hollow of the eye, tired.
        lay((.8, .76, .74), .55 * front * bump(math.hypot(x - .053, z + .026), .014))
        jaw = max(0, min(1, (-.092 - z) / .02)) * max(0, min(1, (z + .275) / .04)) * max(0, min(1, (.03 - y) / .04))
        lips = bump(z + .1425, .014) * (x < .05)
        lay([.35 + .65 * h for h in to_hair], f['beard'] * jaw * (1 - lips) * (.45 + .75 * speck))
        arch = z - (.0365 - .004 * f['frown'] * (1 - min(1, x / .05)) + .0035 * math.sin(min(1, max(0, (x - .02) / .075)) * math.pi) - .18 * max(0, x - .075))
        lay(to_hair, 1.3 * front * bump(arch, .0072 + .005 * (f['brow'] - 1)) * (.018 < x < .1) * min(1, (x - .014) / .012) * (.7 + .5 * speck))  # Brows.
        temple = max(0, min(1, (y + .035) / .03)) * max(0, min(1, (z - .01) / .02))
        lay(to_hair, .85 * temple * (.6 + .6 * speck))  # Cropped hair, what a helmet leaves in sight.
        out.color = (*c, 1)
    return parts


def engineer_head():
    skin = material('pale', 0xb4bcbf, .34, vary=.12, scale=5, bump=.14, second=0xd2d6d4)
    return human(skin, cranium=.012, brow=1.35, iris=0x0b0b0d, white=0x3b3a3a)


def offspring_head():
    """A man's face stretched over something else: sunken, grinning, the skull drawn back."""
    skin = material('wax', 0xb3a68c, .28, vary=.28, scale=5, bump=.25, second=0xd8cdb6)
    parts = human(skin, cranium=.075, gaunt=1., grin=1., brow=.8, iris=0x0a0908, white=0x26211d, lids=1.1, neck=False)
    return parts


def joe_head():
    """A rubber mask, too even and a little too still: shallow lines, a parting line round the face, pale lit eyes."""
    rubber = material('mask', 0xb0aa9d, .44, vary=.07, scale=4, bump=.06, second=0xbdb7aa)
    parts = human(rubber, smooth=True, brow=.7, iris=0xcfe0e6, white=0x827e77, glow=True, lids=1.12, neck=False)

    def seam(q, n):
        edge = abs(math.hypot(q.x / .118, (q.z + .035) / .2) - 1)
        return -.0055 * bump(edge, .016) * (q.y < -.01)
    carve(parts[0], seam)
    return parts


def synthetic_head():
    """The combat model: a service face moulded in hard shell, panel lines, one optic band where the eyes would be."""
    shell, under, lens = material('service-shell', 0xb4b7b4, .36, .05, vary=.12, scale=5, bump=.08, second=0xc9cbc7), material('under', 0x17191b, .42, .3, vary=.3, scale=10, bump=.2), material('optic', 0xd06a2a, .12, 0, vary=.1)
    head = human(shell, smooth=True, brow=1.1, neck=False)[0]
    for o in [o for o in bpy.data.objects if o.name.startswith(('eyeball', 'iris', 'pupil'))]:
        bpy.data.objects.remove(o)

    def panels(q, n):
        x, out = abs(q.x), 0.
        if q.y < .02:
            out -= .006 * bump(q.z - .063, .003) * (x < .14) + .006 * bump(x - (.062 + max(0, -.05 - q.z) * .18), .003) * (q.z < -.05)  # Brow plate, jaw plates.
        return out - .006 * bump(q.x, .0028) * (q.z > .063) - .005 * bump(q.y - .055, .003) * (q.z > -.02)
    carve(head, panels)
    arc = [(i / 30 - .5) * 2.9 for i in range(31)]
    parts = [head, limb('visor', [(math.sin(a) * .148, .012 - math.cos(a) * .19, .004, .012, .03) for a in arc], under, 14, 60), limb('optic', [(math.sin(a) * .157, .012 - math.cos(a) * .2005, .006, .0045, .009) for a in arc[6:25]], lens, 10, 50)]
    for s in BOTH:
        parts += [rod('hub', (s * .135, .02, -.01), (s * .172, .02, -.01), .042, under), rod('hub', (s * .172, .02, -.01), (s * .18, .02, -.01), .026, shell), limb('cord', [(s * .165, .03, -.04, .008), (s * .15, .04, -.12, .009), (s * .1, .06, -.2, .009)], under, 8, 16)]
    return parts


HEADS = {'engineer': engineer_head, 'offspring': offspring_head, 'joe': joe_head, 'synthetic': synthetic_head, **{f'trooper{i}': (lambda i=i: trooper_head(i)) for i in range(6)}}

if __name__ == '__main__':
    for name in sys.argv[1:] or HEADS:
        clear()
        view(f"{os.environ['LOOK']}/face-{name}", [join(HEADS[name]())], (0, 35, 90), 460, samples=10, lift=.0)
