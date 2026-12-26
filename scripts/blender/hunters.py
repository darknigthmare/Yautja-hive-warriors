"""The wardrobe of the playable hunters: rigged bodies, separate biomasks and trophies.

    python hunters.py body jungle wolf ...     python hunters.py mask scar tracker ...

A body keeps its skeleton, its skin weights and the names of its bones, so the walk and run already owned still play.
A mask is drawn in one frame shared by all of them: metres of a hunter 4.31 tall, measured from the Head joint,
+Y up and +Z ahead once exported. `js/data/hunterWardrobe.js` holds the fit of that frame on every body.
See docs/MODELS-BLENDER.md."""
import json
import math
import os
import struct
import subprocess
import sys
import time

import bpy
from mathutils import Matrix, Quaternion, Vector, noise

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bodylib import *  # noqa: E402,F403
from bodies import ROOT, SOURCE, cloak, skull  # noqa: E402

OUT = os.path.join(ROOT, 'public/models/hunters')
HEIGHT = 4.31
BASES = {
    'jungle': 'jungle-hunter-rigged', 'wolf': 'wolf-predator-unmasked-rigged', 'alpha': 'alpha-predator-unmasked-rigged',
    'samurai': 'samurai-predator-unmasked-rigged', 'viking': 'viking-predator-unmasked-rigged', 'feral': 'feral-predator-rigged',
    'city': 'city-hunter-body-corrected', 'tov': 'pack-tov-rigged', 'saar': 'pack-saar-rigged', 'harek': 'pack-harek-rigged', 'yena': 'pack-yena-rigged',
}
OWN_MASKS = {'city': 'city_hunter', 'jungle': 'jungle_hunter', 'wolf': 'wolf_predator', 'alpha': 'alpha_predator', 'samurai': 'samurai_predator', 'viking': 'viking_predator'}


def gltf_json(path):
    with open(path, 'rb') as f:
        head = f.read(20)
        return json.loads(f.read(struct.unpack('<I', head[12:16])[0]))


def head_frame(base):
    """World matrix of the Head joint of a source file (glTF axes) and the scale that makes that hunter 4.31 tall."""
    doc = gltf_json(os.path.join(SOURCE, BASES[base] + '.glb'))
    parent = {c: i for i, n in enumerate(doc['nodes']) for c in n.get('children', [])}
    at = next(i for i, n in enumerate(doc['nodes']) if n.get('name') == 'Head')
    world = Matrix()
    while at is not None:
        n = doc['nodes'][at]
        x, y, z, w = n.get('rotation', (0, 0, 0, 1))
        world = Matrix.LocRotScale(Vector(n.get('translation', (0, 0, 0))), Quaternion((w, x, y, z)), Vector(n.get('scale', (1, 1, 1)))) @ world
        at = parent.get(at)
    return world


def calibration(base):
    code = f"import('{ROOT}/js/graphics/GeneratedAssetManifest.js').then(m => console.log(JSON.stringify(m.GENERATED_ASSETS['{OWN_MASKS[base]}'].characterRig.biomask)))"
    return json.loads(subprocess.run(['node', '-e', code], capture_output=True, text=True, check=True).stdout)


TO_BLENDER = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))


def stature(base):
    """Height of a source hunter in its own units."""
    _, meshes = load(os.path.join(SOURCE, BASES[base] + '.glb'))
    lo, hi = bounds(meshes)
    return hi.z - lo.z


def shared_frame(base, tall):
    """Blender world of a source hunter -> the frame of the masks."""
    head = TO_BLENDER @ head_frame(base).to_translation()
    return Matrix.Scale(HEIGHT / tall, 4) @ Matrix.Translation(-head)


def own_mask(base, faces=26000):
    """The biomask made for a body, in the shared frame."""
    tall = stature(base)
    clear()
    cal = calibration(base)
    _, meshes = load(os.path.join(SOURCE, OWN_MASKS[base].replace('_', '-') + '-biomask.glb'))
    mask = join(meshes)
    x, y, z, w = cal['quaternion']
    local = Matrix.LocRotScale(Vector(cal['position']), Quaternion((w, x, y, z)), Vector(cal['scale']))
    place = shared_frame(base, tall) @ TO_BLENDER @ head_frame(base) @ local @ TO_BLENDER.inverted()
    world = place @ mask.matrix_world
    mask.matrix_world = Matrix()
    mask.data.transform(world)
    weld(mask)
    if len(mask.data.polygons) > faces:
        apply(mask, 'DECIMATE', ratio=faces / len(mask.data.polygons))
    return mask


# ---------------------------------------------------------------- bodies

def body(base, faces=46000, texture=2048):
    rig, meshes = load(os.path.join(SOURCE, BASES[base] + '.glb'))
    ratio = faces / sum(len(o.data.polygons) for o in meshes)
    for obj in meshes:
        if ratio < 1:
            mod = obj.modifiers.new('light', 'DECIMATE')
            mod.ratio = ratio
            bpy.context.view_layer.objects.active = obj
            with bpy.context.temp_override(object=obj, active_object=obj):
                bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
                bpy.ops.object.modifier_apply(modifier=mod.name)
    shrink_images(texture if len(meshes) < 5 else texture // 2)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in [rig] + meshes:
        obj.select_set(True)
    path = os.path.join(OUT, f'body-{base}.glb')
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_image_format='WEBP', export_image_quality=86,
                              export_animations=False, export_skins=True, export_morph=False, export_yup=True, export_def_bones=False, export_all_influences=False)
    before, after = (gltf_json(p)['nodes'] for p in (os.path.join(SOURCE, BASES[base] + '.glb'), path))
    named = {n['name']: n for n in after if 'name' in n}
    worst = max(abs(a - b) for n in before if n.get('name') in named and 'rotation' in n for a, b in zip(n['rotation'], named[n['name']].get('rotation', (0, 0, 0, 1))))
    print('HUNTER', base, sum(len(o.data.polygons) for o in meshes), f'{os.path.getsize(path) / 1e6:.1f} MB', f'bones drift {worst:.4f}', flush=True)


class Mould:
    """The smooth 1987 shell, worked like clay: grooves, ridges and pieces laid on its surface. Places are (x, height)."""

    def __init__(self):
        self.shell = own_mask('jungle', 60000)
        self.parts = [self.shell]
        self.steel = material('steel', 0x4a4d50, .34, .9, vary=.3, scale=14, bump=.2)
        self.black = material('slot', 0x0b0c0d, .7, .2)
        self.bone = material('bone', 0xc4b083, .55, 0, vary=.35, scale=12, bump=.4, second=0xe2d6b4)
        self.gold = material('gold', 0xb08a3c, .3, .95, vary=.25, scale=12, bump=.2)
        self.lens = material('lens', 0xffb14a, .12, 0, vary=.1)

    def at(self, x, z, lift=0.):
        hit, place, *_ = self.shell.ray_cast(Vector((x, -3, z)), Vector((0, 1, 0)))
        for step in range(1, 12):  # Past the rim: the nearest place that still has metal.
            if hit:
                break
            hit, place, *_ = self.shell.ray_cast(Vector((x * (1 - .05 * step), -3, z)), Vector((0, 1, 0)))
        return Vector((x, (place.y if hit else -.4) - lift, z))

    def add(self, *objs):
        self.parts += objs
        return self

    def line(self, points, depth, wide=.012, both=True):
        """Raises (depth > 0) or cuts a line drawn on the front of the shell."""
        path = [Vector(p) for p in points]

        def height(p, n):
            if n.y > .25 and depth > 0:
                return 0
            here, best = Vector((abs(p.x) if both else p.x, p.z)), 9
            for a, b in zip(path, path[1:]):
                d = b - a
                t = min(1, max(0, (here - a).dot(d) / d.length_squared))
                best = min(best, (a + d * t - here).length)
            if best > wide * 3:
                return 0
            return depth * math.exp(-(best / wide) ** 2) * (-1.15 if n.y > .25 else 1)  # The inside gives way behind a cut.
        carve(self.shell, height)
        return self

    def rib(self, points, r, mat=None, both=True, sides=8, lift=0.):
        for s in (-1, 1) if both else (1,):
            self.parts.append(limb('rib', [(*self.at(s * x, z, lift), r * k) for x, z, k in points], mat or self.steel, sides, 6 * len(points)))
        return self

    def horn(self, points, mat=None, both=True, sides=14, ringed=0., count=None, rooted=False):
        if rooted:  # The first point is moved onto the metal, the others follow.
            _, place, *_ = self.shell.closest_point_on_mesh(Vector(points[0][:3]))
            shift = place - Vector(points[0][:3])
            points = [(*(Vector(p[:3]) + shift), p[3]) for p in points]
        for s in (-1, 1) if both else (1,):
            self.parts.append(limb('horn', [(s * x, y, z, r) for x, y, z, r in points], mat or self.bone, sides, count or 10 * len(points),
                                   profile=(lambda a, t: 1 + ringed * math.sin(t * 90)) if ringed else None))
        return self

    def done(self):
        return join(self.parts)


def scar():
    """Antarctica, 2004: a tall smooth brow split by a flat keel, slotted cheeks, the mark of the first kill."""
    m = Mould()
    m.line([(.035, .3), (.055, .5), (.075, .68)], -.014, .009).line([(0, .3), (0, .66)], .012, .03)
    m.line([(.02, .27), (.12, .33), (.23, .43)], .016, .02).line([(.13, .5), (.2, .6)], -.009, .008)
    for i in range(4):
        m.line([(.05 + i * .022, .1 - i * .006), (.052 + i * .022, -.05 + i * .012)], -.012, .006)
    m.line([(.17, .13), (.22, .02)], -.012, .009)
    return m.line([(.13, .44), (.1, .52), (.15, .53), (.115, .61)], -.016, .009, both=False).done()


def celtic():
    """Antarctica, 2004: the heavy one. Stepped brows and ribs that sweep across the cheeks."""
    m = Mould()
    for i in range(3):
        m.line([(.02, .29 + i * .075), (.13, .34 + i * .08), (.24, .46 + i * .07)], .017, .017)
    for i in range(4):
        m.rib([(.085, .11 - i * .045, .5), (.15, .1 - i * .05, 1), (.215, .13 - i * .045, .6)], .014, lift=-.004)
    m.line([(.055, .13), (.06, -.07)], -.016, .009)
    return m.horn([(.19, -.42, .02, .03), (.25, -.5, -.05, .026), (.24, -.6, -.11, .012), (.21, -.66, -.12, .002)], m.steel, rooted=True).done()


def chopper():
    """Antarctica, 2004: a long narrow face, a ribbed skull-cap, a barred mouth."""
    m = Mould()
    for v in m.shell.data.vertices:
        low = min(1, max(0, (.16 - v.co.z) / .25))
        v.co.x *= .93 - .1 * low
        v.co.z -= .07 * low
        v.co.y -= .05 * low
    m.shell.data.update()
    for i in range(4):
        m.line([(.022 + i * .045, .32 + i * .02), (.026 + i * .055, .5), (.03 + i * .062, .7)], .015, .012)
    for i in range(5):
        m.line([(0, .08 - i * .042), (.075, .085 - i * .042)], -.017, .009)
    return m.horn([(.12, -.6, -.08, .02), (.14, -.68, -.1, .017), (.13, -.75, -.06, .002)], rooted=True).done()


def berserker():
    """The game preserve, 2010: black iron with the jaw of a trophy tied under it."""
    m = Mould()
    m.line([(.03, .29), (.14, .35), (.25, .5)], .02, .02).line([(.0, .34), (.0, .7)], -.016, .012).line([(.1, .42), (.16, .68)], -.012, .01)
    jaw = [(.225, -.22, .22, .008), (.245, -.3, .1, .026), (.25, -.42, .0, .036), (.2, -.6, -.09, .04), (.1, -.73, -.13, .04), (0, -.77, -.14, .042)]
    m.horn(jaw, ringed=.05, sides=16)
    for i in range(-5, 6):
        x = i * .036
        y, z = -.77 + abs(x) * .62 - .02, -.12 + abs(x) * .18
        long = .075 if abs(i) != 3 else .13
        m.add(limb('tooth', [(x, y, z, .015), (x * 1.02, y - .018, z + long * .6, .012), (x * 1.02, y - .01, z + long, .002)], m.bone, 8, 8))
    for i in range(3):
        m.horn([(.24 + i * .02, -.3 + i * .09, .45 + i * .08, .02), (.3 + i * .02, -.29 + i * .1, .5 + i * .085, .012), (.33 + i * .02, -.24 + i * .1, .56 + i * .09, .002)], m.steel, rooted=True)
    return m.done()


def tracker():
    """The game preserve, 2010: two great tusks beside the muzzle."""
    m = Mould()
    m.line([(.03, .3), (.12, .34), (.23, .45)], .018, .022).line([(.06, .38), (.1, .55), (.16, .7)], -.012, .01).line([(0, .32), (0, .5)], .014, .02)
    for i in range(3):
        m.line([(.05, .09 - i * .05), (.09, .08 - i * .05)], -.013, .008)
    m.horn([(.17, -.52, .02, .05), (.25, -.62, -.04, .048), (.29, -.76, -.02, .038), (.26, -.88, .08, .024), (.2, -.93, .19, .003)], ringed=.03, sides=18)
    return m.horn([(.17, -.52, .02, .058), (.215, -.57, -.015, .06), (.24, -.61, -.035, .054)], m.steel, sides=18, count=10).done()


def falconer():
    """The game preserve, 2010: a sleek bird-like shell, fins swept back along the temples."""
    m = Mould()
    carve(m.shell, lambda p, n: .035 * math.exp(-(p.x / .07) ** 2) * min(1, max(0, (p.z - .15) / .2)))
    m.line([(.04, .27), (.13, .37), (.2, .55), (.24, .72)], -.014, .009).line([(.05, .14), (.07, -.04)], -.012, .008).line([(.12, .12), (.2, .06)], -.012, .01)
    for i in range(3):
        z = .3 + i * .1
        m.horn([(.24 + i * .015, -.42 + i * .1, z, .03), (.33, -.3 + i * .1, z + .07, .02), (.38, -.1 + i * .1, z + .17, .003)], m.steel, sides=6, rooted=True)
    return m.done()


def horned():
    """The horns of a chief, ringed with age."""
    m = Mould()
    m.line([(.03, .29), (.13, .35), (.24, .48)], .02, .022).line([(.05, .12), (.055, -.06)], -.013, .008)
    m.horn([(.17, -.4, .52, .062), (.32, -.38, .6, .06), (.45, -.3, .78, .046), (.44, -.34, 1.0, .03), (.35, -.44, 1.15, .003)], ringed=.07, sides=20)
    m.horn([(.15, -.4, .5, .07), (.22, -.4, .54, .07)], m.steel, sides=20, count=6)
    return m.horn([(.12, -.6, -.03, .022), (.17, -.7, -.08, .02), (.16, -.79, -.03, .002)], rooted=True).done()


def fanged():
    """A demon of the theatre: knotted brows, short horns, a wide mouth of tusks."""
    m = Mould()
    m.line([(.02, .24), (.09, .33), (.2, .33)], .034, .03).line([(.0, .28), (.03, .42)], .016, .02).line([(.06, .4), (.16, .42)], .016, .016)
    m.line([(0, .02), (.1, .03), (.18, .08)], -.026, .016).line([(0, -.045), (.1, -.03), (.17, .04)], .014, .012)
    for x, long in ((.035, .05), (.075, .06), (.12, .12)):
        p = m.at(x, .035, .012)
        m.horn([(x, p.y, .045, .014), (x * 1.04, p.y - .02, .045 - long * .5, .012), (x * 1.06, p.y - .012, .045 - long, .002)])
    m.horn([(.13, -.5, .42, .045), (.19, -.56, .56, .036), (.2, -.52, .72, .02), (.16, -.46, .84, .002)], m.gold, ringed=.05)
    return m.done()


def jackal():
    """Black and gold: the long muzzle and the tall ears of the guide of the dead."""
    m = Mould()

    def muzzle(p, n):
        return .22 * math.exp(-(p.x / .085) ** 4) * math.exp(-((p.z - .05) / .1) ** 2) * max(0, -n.y)
    carve(m.shell, muzzle)
    m.line([(.03, .28), (.12, .31), (.24, .42)], .014, .016)
    for s in (-1, 1):
        ear = [(s * .15, -.3, .55, .085, .03), (s * .19, -.27, .78, .095, .028), (s * .2, -.24, 1.0, .06, .02), (s * .19, -.23, 1.2, .004, .004)]
        m.add(limb('ear', ear, m.steel, 18, 30))
        m.add(limb('inner', [(x - s * .004, y - .03, z, a * .6, b * .5) for x, y, z, a, b in ear[:-1]] + [(s * .19, -.25, 1.12, .004, .004)], m.gold, 14, 24))
        for i in range(4):
            z = .4 + i * .075
            m.rib([(.03 + i * .012, z, .6), (.1 + i * .02, z + .02, 1), (.19 + i * .015, z + .05, .6)], .01, m.gold)
    return m.rib([(.035, .27, .8), (.12, .31, 1), (.23, .4, .6)], .012, m.gold).done()


def sun():
    """A queen of the river: a rayed disc over the brow, banded lappets behind the cheeks."""
    m = Mould()
    m.line([(.03, .28), (.13, .32), (.25, .42)], .016, .016)
    heart = m.at(0, .52, .02)
    disc = ball('disc', heart, (.12, .035, .12), m.gold, turn=(-.75, 0, 0), detail=32)
    m.add(disc)
    for i in range(9):
        a = (i - 4) * .33
        side, up = Vector((1, 0, 0)), Vector((0, .56, .83))
        root, tip = (heart + side * math.sin(a) * r + up * math.cos(a) * r for r in (.1, .36 - abs(i - 4) * .025))
        m.add(limb('ray', [(*root, .022, .012), (*root.lerp(tip, .5), .015, .009), (*tip, .002, .002)], m.gold, 8, 10))
    for s in (-1, 1):
        for i in range(8):
            t = i / 7
            m.add(limb('band', [(s * (.2 + .04 * t), -.3 + .02 * t, .5 - t * .72, .05), (s * (.31 + .05 * math.sin(t * 2.6)), -.2 + .02 * t, .5 - t * .76, .056), (s * .3, -.02, .5 - t * .76, .05)], m.gold if i % 2 else m.steel, 10, 12))
    return m.rib([(.035, .265, .8), (.12, .3, 1), (.24, .38, .6)], .012, m.gold).done()


def winged():
    """A helm of the north: blades like feathers rise from the temples."""
    m = Mould()
    m.line([(0, .22), (0, .7)], .024, .02).line([(.03, .28), (.13, .32), (.25, .42)], .018, .018).line([(.09, .4), (.13, .66)], -.011, .009)
    for s in (-1, 1):
        for i in range(6):
            a, long = .25 + i * .2, .62 - i * .065
            root = Vector((s * .26, -.36 + i * .015, .42 - i * .035))
            tip = root + Vector((s * math.sin(a) * long * .55, long * .5, math.cos(a) * long))
            mid = (root + tip) / 2 + Vector((s * .05, -.02, .02))
            m.add(limb('feather', [(*root, .034, .012), (*mid, .046, .01), (*tip, .004, .003)], m.steel if i % 2 else m.gold, 8, 16, up=(0, 1, 0)))
        m.add(ball('boss', (s * .265, -.38, .37), (.05, .05, .06), m.gold))
    return m.done()


def crested():
    """A champion of the arena: a comb of plates from brow to nape and guards on the cheeks."""
    m = Mould()
    m.line([(.03, .28), (.13, .33), (.25, .44)], .016, .02)
    for i in range(16):
        t = i / 15
        root = m.at(0, .29 + .43 * t, -.012)
        up = Vector((0, -.75 + .5 * t, .66 + .3 * t)).normalized()
        tip = root + up * (.12 + .13 * math.sin(.4 + t * 2.2)) + Vector((0, .05, 0))
        m.add(limb('comb', [(*root, .03, .034), (*((root + tip) / 2), .022, .036), (*tip, .007, .02)], m.gold if i % 2 else m.steel, 10, 8, up=(1, 0, 0)))
    for s in (-1, 1):
        m.add(limb('guard', [(s * .25, -.3, .22, .06, .018), (s * .255, -.42, .06, .085, .02), (s * .2, -.55, -.08, .06, .018), (s * .15, -.62, -.16, .01, .008)], m.steel, 14, 22, up=(1, 0, 0)))
    return m.rib([(.05, .13, .7), (.055, .02, 1), (.05, -.08, .6)], .012, m.gold).done()


def crown():
    """A sovereign: long blades fan out behind the brow."""
    m = Mould()
    m.line([(.03, .29), (.12, .34), (.23, .47)], .02, .02).line([(0, .3), (0, .68)], .018, .02).line([(.07, .36), (.11, .56)], -.012, .009)
    for i in range(7):
        a = (i - 3) * .3
        tall = .62 - abs(i - 3) * .075
        root = Vector((math.sin(a) * .22, -.3, .5 + math.cos(a) * .12))
        tip = root + Vector((math.sin(a) * tall, .14, math.cos(a) * tall))
        m.add(limb('blade', [(*root, .05, .018), (*(root.lerp(tip, .45)), .058, .014), (*tip, .003, .002)], m.gold, 8, 18, up=(0, 1, 0)))
    return m.rib([(.03, .275, .8), (.12, .32, 1), (.23, .44, .6)], .013, m.gold).done()


def cyber():
    """Rebuilt by machines: one great optic, bolted plates, cables to the nape."""
    m = Mould()
    m.line([(.0, .32), (.0, .7)], -.012, .008).line([(.09, .36), (.2, .4)], -.012, .008).line([(.1, .56), (.22, .6)], -.012, .008)
    eye = m.at(-.12, .2, .005)
    for r, out, mat in ((.088, 0, m.steel), (.07, .035, m.black), (.05, .045, m.lens)):
        m.add(rod('optic', (eye.x, eye.y + .06, eye.z), (eye.x, eye.y - .03 - out, eye.z), r, mat, sides=28))
    for x, z in ((.06, .4), (.15, .43), (.2, .56), (.08, .6), (.17, .06), (.09, -.05)):
        for s in (-1, 1):
            m.add(ball('bolt', m.at(s * x, z, 0), (.012, .012, .012), m.steel, detail=10))
    for i in range(3):
        m.add(limb('hose', [(.1 + i * .045, -.62 + i * .03, -.05, .018), (.2 + i * .035, -.52, -.13 + i * .03, .018), (.27 + i * .015, -.32, -.05 + i * .06, .018), (.27, -.1, .06 + i * .07, .018)], m.black if i % 2 else m.steel, 10, 30, profile=lambda a, t: 1 + .1 * math.sin(t * 200)))
    return m.add(block('sensor', (.2, -.36, .5), (.07, .2, .08), m.steel, bevel=.15), rod('beam', (.2, -.5, .5), (.2, -.42, .5), .022, m.lens)).done()


def fit(base):
    """Where the shared frame of the masks sits in the Head joint of a body: the numbers of `HEADS` in the wardrobe."""
    tall = stature(base)
    head = head_frame(base)
    place = head.inverted() @ Matrix.Translation(head.to_translation()) @ Matrix.Scale(tall / HEIGHT, 4)
    at, turn_, size = place.decompose()
    print('FIT', json.dumps({base: {'turn': [round(turn_.x, 5), round(turn_.y, 5), round(turn_.z, 5), round(turn_.w, 5)], 'size': round(size.x, 4)}}), [round(v, 5) for v in at], flush=True)


MASKS = {
    'classic': lambda: own_mask('jungle'), 'city': lambda: own_mask('city'),
    'wolf': lambda: own_mask('wolf'),
    'samurai': lambda: own_mask('samurai'),
    'viking': lambda: own_mask('viking'),
    'bone': lambda: own_mask('alpha'),
    'scar': scar, 'celtic': celtic, 'chopper': chopper, 'berserker': berserker, 'tracker': tracker, 'falconer': falconer,
    'horned': horned, 'fanged': fanged, 'jackal': jackal, 'sun': sun, 'winged': winged, 'crested': crested, 'crown': crown, 'cyber': cyber,
}


def cape():
    """Woven cloth clasped on both shoulders. Drawn on a standing hunter 4.31 tall, feet at the origin."""
    cloth, edge = material('cloth', 0xb9b4ac, .86, 0, vary=.3, scale=5, bump=.45, fine=90), material('edge', 0x8f8a82, .9, 0, vary=.4, scale=18)
    parts = cloak(cloth, edge, top=3.22, bottom=.42, width=.6, back=.4)
    gold = material('gold', 0xb08a3c, .3, .95, vary=.25, scale=12)
    return join(parts + [ball('clasp', (s * .5, -.02, 3.2), (.09, .09, .06), gold) for s in (-1, 1)])


def trophies():
    """Skulls on two staves behind the shoulders, bound with cord."""
    bone, iron, cord = material('bone', 0xc9b68c, .55, vary=.3, scale=8, second=0xe0d3b0), material('iron', 0x4c4d4c, .42, .85, vary=.35, scale=9), material('cord', 0x5b3f28, .9)
    parts = [block('mount', (0, .4, 2.75), (.5, .12, .3), iron)]
    for s, top in ((-1, 4.2), (1, 3.95)):
        parts += [rod('stave', (s * .16, .42, 2.5), (s * .46, .5, top), .028, iron), skull(bone, (s * .47, .47, top + .06), .4)]
        parts += [limb('bind', [(s * .2, .39, 2.72 + i * .05, .012), (s * .24, .47, 2.73 + i * .05, .012), (s * .2, .5, 2.72 + i * .05, .012)], cord, 6, 8) for i in range(4)]
        parts += [limb('bead', [(s * .44, .46, top - .1, .012), (s * (.5 + i * .03), .44, top - .3, .02), (s * (.5 + i * .04), .45, top - .5 - i * .08, .004)], cord, 6, 8) for i in range(3)]
    return join(parts)


GEAR = {'cape': cape, 'trophies': trophies}


def mask_sheet(name, out):
    look = os.environ.get('LOOK')
    if look:
        view(f'{look}/mask-{name}', [out], (0, 40, 90, 150), 420, samples=12)


def finish_mask(name, whole, faces=11000, texture=1024, kind='mask'):
    light = plain(whole, faces)
    bake_atlas(whole, light, texture, f'{kind}-{name}', reach=.03)
    bpy.data.objects.remove(whole)
    light.name = light.data.name = 'biomask' if kind == 'mask' else name
    path = os.path.join(OUT, f'{kind}-{name}.glb')
    export(path, [light])
    lo, hi = bounds([light])
    print('MASK', name, len(light.data.polygons), f'{os.path.getsize(path) / 1e6:.2f} MB', [round(v, 2) for v in (*lo, *hi)], flush=True)
    mask_sheet(name, light)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    kind, *names = sys.argv[1:]
    for n in names:
        start = time.time()
        clear()
        if kind == 'body':
            body(n)
        elif kind == 'fit':
            fit(n)
        elif kind == 'gear':
            finish_mask(n, GEAR[n](), 7000, kind='gear')
        else:
            finish_mask(n, MASKS[n]())
        print(f'  {time.time() - start:.0f}s', flush=True)
