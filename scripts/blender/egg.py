"""The egg: a leathery shell on its roots and four lips that the game opens. python egg.py [folder for pictures]

One texture set for the five pieces, three levels each: nodes `carapace-0..2`, `petal-0-0..2`... in public/models/battle/egg.glb."""
import math
import os
import sys

from bodies import OUT
from bodylib import apply, ball, bake_atlas, bpy, carve, clear, export, fuse, join, limb, material, plain, shape, shrink_images, view
from mathutils import Vector, noise


def radius(t):
    return .74 * math.sin(math.pi * (.13 + t * .78)) ** .6 * (1 - .32 * t)


def veins(p):
    """Forking cords under the hide, denser toward the ground."""
    a = math.atan2(p.x, p.y)
    wander = .22 * math.sin(p.z * 3.1 + a * 2) + .1 * noise.noise(p * 3)
    main = abs(math.sin((a + wander) * 4.5))
    fork = abs(math.sin((a - wander * 1.7) * 9 + p.z * 1.4))
    return .034 * math.exp(-(main / .16) ** 2) * (1.1 - .45 * p.z) + .014 * math.exp(-(fork / .2) ** 2) * (p.z < 1.35)


def build():
    hide = material('hide', 0x5a4a36, .42, vary=.5, scale=4, bump=.6, fine=48, second=0x8d7552)
    lip = material('lip', 0x62503c, .34, vary=.5, scale=5, bump=.55, fine=40, second=0x96705a)
    wet = material('wet', 0x8c3f34, .16, vary=.4, scale=9, second=0xc07a62)
    lumps = [limb('shell', [(0, 0, t * 1.58, radius(t)) for t in [i / 12 for i in range(13)]], sides=56, count=60)]
    for i in range(11):
        a = i / 11 * math.tau + math.sin(i * 5) * .2
        long, turn = .82 + (i % 3) * .13, a + .3
        lumps.append(limb('root', [(math.cos(a) * .45, math.sin(a) * .45, .5, .07), (math.cos(a) * .66, math.sin(a) * .66, .17, .09), (math.cos(turn) * long, math.sin(turn) * long, .035, .045, .032), (math.cos(turn) * (long + .24), math.sin(turn) * (long + .24), .008, .004)], sides=12, count=24))
    shell = fuse(lumps, .02, hide, 5, 'carapace')
    carve(shell, lambda p, n: veins(p) + .02 * noise.noise(Vector((p.x * 5, p.y * 5, p.z * 2.2))) + .007 * noise.noise(p * 19))
    pieces = [shell]
    for k in range(4):  # Each lip is a thick flap that leans on the three others: together they close as a cross.
        a = k * math.pi / 2
        verts, faces, wide, high = [], [], 17, 15
        for skin in (0, 1):
            for i in range(high):
                t = i / (high - 1)
                for j in range(wide):
                    s = j / (wide - 1) * 2 - 1
                    spread = (math.pi / 4 - .015) * s
                    r = (.385 * math.cos(t * math.pi / 2 * .97) ** .75 + .01) * (1 + .05 * math.sin(math.pi * t) * (1 - s * s))
                    z = 1.36 + .5 * math.sin(t * math.pi / 2) + .07 * (1 - s * s) * math.sin(math.pi * min(1, t * 1.1))
                    thick = .055 * (1 - .35 * t) * (.35 + .65 * (1 - s * s) ** .4)
                    r -= skin * thick
                    z -= skin * thick * .6
                    lean = math.pi / 2 - a  # The game counts its lips from +x toward +z: +x toward -y here.
                    verts.append(Vector((math.sin(lean + spread) * r, -math.cos(lean + spread) * r, z)))
        n = wide * high
        for i in range(high - 1):
            for j in range(wide - 1):
                q = i * wide + j
                faces += [(q, q + 1, q + 1 + wide, q + wide), (n + q, n + q + wide, n + q + wide + 1, n + q + 1)]
        rim = [j for j in range(wide)] + [i * wide + wide - 1 for i in range(1, high)] + [(high - 1) * wide + j for j in range(wide - 2, -1, -1)] + [i * wide for i in range(high - 2, 0, -1)]
        faces += [(p, q, q + n, p + n) for p, q in zip(rim, rim[1:] + rim[:1])]
        petal = shape(f'petal-{k}', verts, faces, lip)
        apply(petal, 'SUBSURF', levels=2, render_levels=2)
        petal.data.materials.append(wet)
        for p in petal.data.polygons:
            p.use_smooth = True
            out = p.center.normalized()
            if p.normal.dot(Vector((p.center.x, p.center.y, .35))) < .02 or p.normal.z < -.2 and out.z > .5:
                p.material_index = 1
        carve(petal, lambda p, n: .008 * noise.noise(p * 12) + .003 * noise.noise(p * 40))
        pieces.append(petal)
    return pieces


def main(look=None):
    clear()
    pieces = build()
    whole = join([p for p in pieces])
    # One light copy of every piece, baked together, then told apart again.
    light = plain(whole, 7000)
    bake_atlas(whole, light, 1024, 'egg', reach=.03)
    bpy.data.objects.remove(whole)
    bpy.ops.object.select_all(action='DESELECT')
    light.select_set(True)
    bpy.context.view_layer.objects.active = light
    bpy.ops.mesh.separate(type='LOOSE')
    parts, petals = list(bpy.context.selected_objects), {}
    parts.sort(key=lambda o: -len(o.data.polygons))
    shell, rest = parts[0], parts[1:]
    for o in rest:
        c = sum((v.co for v in o.data.vertices), Vector()) / len(o.data.vertices)
        petals.setdefault(round(math.atan2(-c.y, c.x) / (math.pi / 2)) % 4, []).append(o)
    named = {'carapace': shell, **{f'petal-{k}': join(group) for k, group in petals.items()}}
    assert len(named) == 5, named.keys()
    out = []
    for name, obj in named.items():
        if name != 'carapace':
            a = int(name[-1]) * math.pi / 2
            hinge = Vector((math.cos(a) * .4, -math.sin(a) * .4, 1.53))
            for v in obj.data.vertices:
                v.co -= hinge
        for level, ratio in enumerate((1, .42, .16)):
            copy = obj.copy()
            copy.data = obj.data.copy()
            bpy.context.scene.collection.objects.link(copy)
            if ratio < 1:
                apply(copy, 'DECIMATE', ratio=ratio)
            copy.name = copy.data.name = f'{name}-{level}'
            out.append(copy)
        if look:
            if name != 'carapace':
                obj.location = hinge
    if look:
        for o in out:
            o.hide_render = True
        bpy.context.view_layer.update()
        view(os.path.join(look, 'egg'), list(named.values()), (28, 90), 460, samples=10)
    for o in named.values():
        bpy.data.objects.remove(o)
    shrink_images(1024)
    export(os.path.join(OUT, 'egg.glb'), out)
    print('EGG', [(o.name, len(o.data.polygons)) for o in out], flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:2])
