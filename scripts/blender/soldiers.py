"""Human infantry and service androids: one owned body, posed on its weapon, equipped trade by trade.

The body is public/models/uscm-officer-rigged.glb. Helmets, weapons and packs are sculpted here after the silhouettes of
the 1986 film and the games: studies made for this game, not measured copies of the props."""
import math
import os

from bodylib import *  # noqa: F401,F403
from bodylib import bpy, Matrix, Vector
import numpy
from mathutils import noise

SOURCE = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'models')
SIDES = ((1, 'Left'), (-1, 'Right'))
HUMAN = [(1.62, 0), (.95, -.05), (.2, 0), (2.72, 0)]  # hip, knee, ankle, shoulder: height, depth
SIZE = 3.445 / 1.85
GUN = Vector((-.27, 0, 2.2))  # Every long gun lies along this line; the muzzle looks to -y.


def reach(rig, side, target, elbow):
    """Brings a wrist to a point; `elbow` is the way the elbow falls."""
    a, b, c = (head_of(rig, side + n) for n in ('Arm', 'ForeArm', 'Hand'))
    upper, lower = (b - a).length, (c - b).length
    line = Vector(target) - a
    far = min(line.length, (upper + lower) * .995)
    ahead = line.normalized()
    pole = Vector(elbow)
    pole = (pole - ahead * pole.dot(ahead)).normalized()
    t = (upper * upper + far * far - lower * lower) / (2 * far)
    joint = a + ahead * t + pole * math.sqrt(max(0, upper * upper - t * t))
    aim(rig, side + 'Arm', side + 'ForeArm', joint - a)
    aim(rig, side + 'ForeArm', side + 'Hand', a + ahead * far - joint)


def point_hand(rig, side, before, toward, roll=0):
    """Points the hand itself: `before` is the forearm direction it was modelled along."""
    q = Vector(before).normalized().rotation_difference(Vector(toward).normalized())
    axis, angle = q.to_axis_angle()
    turn(rig, side + 'Hand', axis, math.degrees(angle))
    if roll:
        turn(rig, side + 'Hand', Vector(toward).normalized(), roll)


def source_point(p):
    """From game metres to the metres of the source body."""
    return Vector((p[0] / SIZE, p[1] / SIZE, 1.46 + (p[2] - 2.72) / SIZE if p[2] > 1.62 else p[2] / SIZE))


def recruit(trigger=(-.33, -.2, 2.06), support=(-.13, -.62, 2.12), yaw=-20, lean=5, rolls=(0, 0), elbows=((.5, .5, -1), (-.8, .5, -1))):
    """The soldier standing with both hands on a weapon, in game metres."""
    rig, meshes = load(os.path.join(SOURCE, 'uscm-officer-rigged.glb'))
    for bone in ('Spine02', 'Spine01', 'Spine'):
        turn(rig, bone, (0, 0, 1), yaw / 3)
        turn(rig, bone, (1, 0, 0), lean / 3)
    turn(rig, 'Head', (0, 0, 1), -yaw)
    turn(rig, 'Head', (1, 0, 0), -lean + 3)
    for (s, side), target, elbow, roll in zip(SIDES, (support, trigger), elbows, rolls):
        if target is None:
            aim(rig, side + 'Arm', side + 'ForeArm', (s * .22, .04, -1))
            aim(rig, side + 'ForeArm', side + 'Hand', (s * .1, -.35, -1))
            continue
        reach(rig, side, source_point(target), elbow)
        # The hand closes towards the weapon instead of hanging past it.
        point_hand(rig, side, head_of(rig, side + 'Hand') - head_of(rig, side + 'ForeArm'), (-s * .55, -.8, .12 if s > 0 else -.1))
        if roll:
            turn(rig, side + 'Hand', head_of(rig, side + 'Hand') - head_of(rig, side + 'ForeArm'), roll)
    where = []
    for name in ('UpLeg', 'Leg', 'Foot'):
        a, b = head_of(rig, 'Left' + name), head_of(rig, 'Right' + name)
        where.append(((a.z + b.z) / 2, (a.y + b.y) / 2))
    where.append((1.46, 0))
    body = freeze(rig, meshes)
    fit(body, 3.445, where, HUMAN)
    return body


# ---------------------------------------------------------------- coverings

def paints(present=False):
    return dict(
        shell=material('shell', 0x55573f if present else 0x3d4535, .62, .05, vary=.35, scale=5, bump=.35, second=0x6c6b50 if present else 0x555c46),
        cloth=material('cloth', 0x4c4a38 if present else 0x363d2e, .92, vary=.35, scale=7, bump=.7, fine=70),
        gun=material('gunmetal', 0x1d2022, .42, .6, vary=.3, scale=8, bump=.15, second=0x33383a),
        frame=material('frame', 0x33382c, .55, .2, vary=.3, scale=7, bump=.2, second=0x4a4f3e),
        steel=material('steel', 0x70767a, .34, .85, vary=.3, scale=9, bump=.15),
        rubber=material('rubber', 0x141516, .8, vary=.3, scale=12, bump=.4),
        glass=material('glass', 0x123040, .12, .1, vary=.4, scale=3, bump=0, second=0x2f6f82),
        white=material('white', 0xb9b8ae, .7, vary=.2, scale=6, bump=.4),
        red=material('red', 0x8e2a20, .6, vary=.3, scale=6),
        flag=material('flag', 0xa87c26, .9, vary=.25, scale=5, bump=.6),
        brass=material('brass', 0x9a7a3a, .35, .8, vary=.3, scale=9),
        tan=material('tan', 0x6e6146, .9, vary=.35, scale=8, bump=.6))


def skin_tone(body, gain):
    """Only the bare skin of the shared texture changes tone."""
    def fn(c):
        r, g, b = c[:, 0], c[:, 1], c[:, 2]
        bare = numpy.clip((r - g * 1.12) * 12, 0, 1) * numpy.clip((r - .22) * 8, 0, 1)
        return c * (1 + (numpy.array(gain) - 1) * bare[:, None])
    grade(texture_nodes(body.data.materials[0])[0].image, fn)


def cloth_tone(body, gain):
    """Fatigues only: green and brown areas, neither the skin nor the grey plates."""
    def fn(c):
        r, g, b = c[:, 0], c[:, 1], c[:, 2]
        worn = numpy.clip((g - b * 1.08) * 14, 0, 1) * numpy.clip((g * 1.12 - r) * 12, 0, 1)
        return c * (1 + (numpy.array(gain) - 1) * worn[:, None])
    grade(texture_nodes(body.data.materials[0])[0].image, fn)


# ---------------------------------------------------------------- headgear

def bareheaded(body):
    """Takes the peak of the officer's cap away; a helmet hides the rest."""
    peak = cut(body, {v.index for v in body.data.vertices if v.co.z > 3.135 and v.co.y < -.17 or v.co.z > 3.21})
    bpy.data.objects.remove(peak)


def shell_of(name, mat, top, rims, radii, centre=-.02, flare=.02, thick=.022, ridge=.0):
    """A helmet shell. rims: height of the edge at the front, the side and the back."""
    around, down, verts, faces = 72, 30, [], []
    front, flank, back = rims
    for r in range(down + 1):
        t = r / down
        for c in range(around):
            a = c / around * math.tau
            f, s = math.cos(a), math.sin(a)
            edge = flank + (front - flank) * max(0, f) ** 1.6 + (back - flank) * max(0, -f) ** 1.6
            w = math.sin(min(1, t * 1.02) * math.pi / 2) ** .8
            out = 1 + flare / radii[0] * max(0, t - .86) / .14 + ridge * math.exp(-(s / .16) ** 2) * math.sin(math.pi * min(1, t * 1.1)) * .5
            z = edge + (top - edge) * math.cos(t * math.pi / 2) ** .82 if t < 1 else edge
            verts.append((s * radii[0] * w * out, centre - f * radii[1] * w * out, z))
        if r:
            for c in range(around):
                a, b = (r - 1) * around + c, (r - 1) * around + (c + 1) % around
                faces.append((a, a + around, b + around, b))
    return apply(shape(name, verts, faces, mat), 'SOLIDIFY', thickness=thick)


def helmet_m10(p, dressed=0):
    """Colonial helmet: deep over the ears, ridge on the crown, sight arm and camera on the left."""
    out = [shell_of('m10', p['shell'], 3.475, (3.195, 3.02, 2.985), (.205, .245), flare=.014, ridge=.05)]
    rim = [(math.sin(a) * .217, -.02 - math.cos(a) * .257, (3.02 + .175 * max(0, math.cos(a)) ** 1.6 - .035 * max(0, -math.cos(a)) ** 1.6), .011) for a in [i / 40 * math.tau for i in range(41)]]
    out.append(limb('rim', rim, p['rubber'], 8, 90))
    for s in (-1, 1):
        out += [block('ear', (s * .218, -.01, 3.075), (.035, .15, .15), p['shell'], bevel=.35, taper=.8), rod('pivot', (s * .225, -.01, 3.075), (s * .246, -.01, 3.075), .03, p['gun'])]
        out += [block('vent', (s * .239, .035, 3.05 + i * .022), (.006, .05, .008), p['rubber'], bevel=.2) for i in range(3)]
        out.append(limb('strap', [(s * .175, -.06, 3.03, .014, .006), (s * .13, -.13, 2.96, .014, .006), (0, -.175, 2.925, .016, .006)], p['cloth'], 8, 14))
    # Camera and targeting eyepiece.
    out += [rod('camera', (.17, -.06, 3.40), (.17, -.21, 3.395), .022, p['gun']), rod('lens', (.17, -.21, 3.395), (.17, -.222, 3.395), .017, p['glass']), block('mount', (.18, -.04, 3.36), (.04, .09, .05), p['gun'])]
    if dressed == 1:  # Goggles pushed up.
        out.append(limb('band', [(math.sin(a) * .206, -.02 - math.cos(a) * .246, 3.27, .018, .008) for a in [i / 30 * math.tau for i in range(31)]], p['rubber'], 8, 60))
        out += [ball('goggle', (s * .07, -.26, 3.285), (.055, .03, .036), p['glass'], detail=16) for s in (-1, 1)]
    if dressed == 2:  # A strip of cloth and a pack tucked in the band.
        out.append(limb('band', [(math.sin(a) * .209, -.02 - math.cos(a) * .249, 3.235, .02, .007) for a in [i / 30 * math.tau for i in range(31)]], p['tan'], 8, 60))
        out.append(block('packet', (-.14, -.2, 3.28), (.05, .018, .075), p['white'], turn=(0, 0, -.6)))
    return out


def helmet_modern(p):
    """Present-day combat helmet: cloth cover, night-sight plate, side rails."""
    out = [shell_of('ach', p['cloth'], 3.47, (3.18, 3.08, 3.0), (.2, .238), flare=.004)]
    out += [block('plate', (0, -.25, 3.3), (.06, .02, .06), p['gun']), limb('band', [(math.sin(a) * .203, -.02 - math.cos(a) * .24, 3.235, .015, .006) for a in [i / 30 * math.tau for i in range(31)]], p['shell'], 8, 60)]
    for s in (-1, 1):
        out += [block('rail', (s * .204, -.02, 3.2), (.015, .16, .03), p['gun']), limb('strap', [(s * .17, -.06, 3.08, .012, .005), (s * .13, -.13, 2.97, .012, .005), (0, -.175, 2.93, .015, .006)], p['cloth'], 8, 14)]
    out += [ball('goggle', (s * .065, -.235, 3.37), (.055, .03, .035), p['glass'], detail=16) for s in (-1, 1)]
    return out


# ---------------------------------------------------------------- weapons: f forward, u up, s to the soldier's left

def at(f, u, s=0):
    return (GUN.x + s, -f, GUN.z + u)


def pulse_rifle(p, long=0):
    """After the M41A: deep shroud, pump grenade launcher under it, curved magazine, sliding stock."""
    out = [block('receiver', at(.42, .02), (.085, .56, .15), p['frame'], bevel=.18), block('shroud', at(.80, .035), (.092, .42, .115), p['frame'], bevel=.25, taper=.82)]
    out += [block('rail', at(.52, .118), (.045, .62, .035), p['gun'], bevel=.3), block('handle', at(.40, .165), (.035, .26, .028), p['gun'], bevel=.35), block('handle', at(.29, .14), (.03, .03, .06), p['gun']), block('handle', at(.51, .14), (.03, .03, .06), p['gun'])]
    out += [rod('barrel', at(1.0, .035), at(1.24 + long, .035), .021, p['gun']), rod('muzzle', at(1.2 + long, .035), at(1.28 + long, .035), .03, p['steel'])]
    out += [rod('launcher', at(.62, -.055), at(1.1, -.055), .036, p['gun']), rod('pump', at(.72, -.055), at(.98, -.055), .05, p['rubber'])]
    out += [block('rib', at(.75 + i * .045, -.055), (.106, .014, .106), p['rubber'], bevel=.3) for i in range(5)]
    out += [block('grip', at(.24, -.13), (.05, .075, .19), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('magazine', at(.47, -.16), (.045, .1, .24), p['gun'], turn=(.12, 0, 0)), block('guard', at(.32, -.085), (.02, .12, .012), p['gun'])]
    out += [rod('stock', at(.14, .03, s), at(-.12, .03, s), .012, p['steel']) for s in (-.025, .025)] + [block('butt', at(-.13, -.005), (.06, .035, .17), p['rubber'], bevel=.3)]
    out += [block('counter', at(.33, .035, .045), (.008, .05, .03), p['red']), block('port', at(.5, .04, -.046), (.008, .12, .045), p['steel'])]
    out += [block('slot', at(.68 + i * .055, .05, s * .044), (.01, .03, .04), p['rubber'], bevel=.2) for i in range(5) for s in (-1, 1)]
    return out


def carbine(p):
    """Present-day service carbine."""
    out = [block('receiver', at(.36, .02), (.065, .32, .13), p['gun'], bevel=.2), block('guard', at(.72, .035), (.075, .4, .085), p['gun'], bevel=.25), block('rail', at(.55, .1), (.035, .66, .02), p['gun'])]
    out += [rod('barrel', at(.92, .035), at(1.16, .035), .017, p['gun']), rod('muzzle', at(1.12, .035), at(1.2, .035), .025, p['steel']), block('sight', at(.42, .15), (.05, .1, .07), p['gun'], bevel=.3), rod('lens', at(.47, .15), at(.48, .15), .02, p['glass'])]
    out += [block('grip', at(.24, -.12), (.045, .07, .18), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('magazine', at(.45, -.15), (.04, .085, .24), p['frame'], turn=(.2, 0, 0)), block('fore', at(.75, -.06), (.035, .05, .13), p['rubber'], bevel=.3)]
    out += [rod('tube', at(.2, .02), at(-.05, .02), .025, p['gun']), block('butt', at(-.05, -.02), (.05, .16, .16), p['rubber'], bevel=.3)]
    return out


def smartgun(p):
    """After the M56: long heavy gun on a stabilised arm, breastplate mount, battery on the back."""
    out = [block('body', at(.55, .0), (.14, .62, .2), p['gun'], bevel=.18), block('top', at(.62, .13), (.1, .5, .07), p['frame'], bevel=.3), rod('jacket', at(.86, .02), at(1.42, .02), .062, p['gun'])]
    out += [rod('ring', at(.95 + i * .1, .02), at(.985 + i * .1, .02), .072, p['steel']) for i in range(5)] + [rod('barrel', at(1.4, .02), at(1.72, .02), .032, p['steel']), rod('brake', at(1.64, .02), at(1.78, .02), .05, p['gun'])]
    out += [rod('drum', at(.52, -.17, -.09), at(.52, -.17, .09), .13, p['frame']), rod('hub', at(.52, -.17, .09), at(.52, -.17, .11), .05, p['steel']), block('sight', at(.72, .2, .05), (.07, .16, .09), p['gun'], bevel=.3), rod('lens', at(.8, .2, .05), at(.815, .2, .05), .028, p['glass'])]
    out += [limb('handle', [(*at(.16, .06), .022), (*at(.1, -.04), .024), (*at(.14, -.16), .022)], p['rubber'], 10, 14), limb('handle', [(*at(.8, -.07, .04), .02), (*at(.84, -.1, .15), .022), (*at(.8, .02, .19), .02)], p['rubber'], 10, 14)]
    hip = (.24, -.16, 1.72)
    out += [limb('arm', [(*hip, .045), (.36, -.38, 1.68, .038), (.2, -.5, 1.86, .034)], p['steel'], 12, 20), limb('arm', [(.2, -.5, 1.86, .034), (.0, -.56, 1.98, .03), (*at(.5, -.1, .06), .03)], p['steel'], 12, 16)]
    out += [ball('joint', c, (.06, .06, .06), p['gun'], detail=14) for c in (hip, (.2, -.5, 1.86))] + [limb('spring', [(.28, -.24, 1.76, .022), (.34, -.4, 1.75, .022), (.2, -.48, 1.92, .02)], p['rubber'], 8, 60, profile=lambda a, t: 1 + .25 * math.sin(t * 120))]
    out += [block('battery', (0, .33, 2.2), (.46, .2, .62), p['frame'], bevel=.2), block('cap', (0, .33, 2.54), (.34, .16, .08), p['gun'], bevel=.3)]
    out += [block('fin', (0, .435, 2.0 + i * .075), (.36, .03, .022), p['steel']) for i in range(6)] + [limb('feed', [(-.2, .34, 2.0, .035), (-.44, .16, 1.9, .035), (-.42, -.2, 1.95, .035), (*at(.42, -.1, -.08), .035)], p['rubber'], 10, 70, profile=lambda a, t: 1 + .15 * math.sin(t * 150))]
    out += [limb('harness', [(s * .3, .14, 2.72, .05, .02), (s * .26, -.18, 2.66, .055, .02), (s * .16, -.26, 2.35, .05, .02), (.05, -.27, 2.1, .05, .02)], p['frame'], 10, 24) for s in (-1, 1)]
    return out


def incinerator(p):
    """After the M240: pistol grips, shrouded nozzle with its pilot flame ring, fuel bottles."""
    out = [block('body', at(.5, .0), (.11, .52, .14), p['gun'], bevel=.22), rod('jacket', at(.72, .02), at(1.22, .02), .058, p['frame']), rod('nozzle', at(1.2, .02), at(1.36, .02), .075, p['gun'], .085), rod('mouth', at(1.36, .02), at(1.365, .02), .06, p['rubber'])]
    out += [rod('ring', at(.78 + i * .09, .02), at(.8 + i * .09, .02), .067, p['steel']) for i in range(5)] + [rod('pilot', at(1.02, .1), at(1.4, .095), .014, p['steel']), rod('bottle', at(.72, -.1), at(1.0, -.1), .055, p['steel'])]
    out += [block('grip', at(.24, -.13), (.05, .075, .2), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('fore', at(.72, -.12), (.05, .07, .13), p['rubber'], bevel=.3), block('rail', at(.5, .1), (.04, .4, .04), p['frame'])]
    for s in (-1, 1):
        out += [rod('tank', (s * .145, .34, 1.9), (s * .145, .34, 2.52), .125, p['frame'], sides=28), ball('dome', (s * .145, .34, 2.52), (.125, .125, .09), p['frame']), ball('dome', (s * .145, .34, 1.9), (.125, .125, .07), p['frame']), rod('valve', (s * .145, .34, 2.58), (s * .145, .34, 2.67), .03, p['brass'])]
        out += [rod('hoop', (s * .145, .34, z), (s * .145, .34, z + .035), .131, p['steel'], sides=28) for z in (2.0, 2.36)]
    out += [block('frame', (0, .25, 2.2), (.4, .05, .66), p['gun']), limb('hose', [(-.145, .34, 2.66, .028), (-.36, .28, 2.5, .028), (-.5, .05, 2.05, .028), (-.4, -.3, 1.95, .028), (*at(.55, -.06), .028)], p['rubber'], 10, 90, profile=lambda a, t: 1 + .12 * math.sin(t * 180)), block('label', (.145, .465, 2.2), (.13, .012, .16), p['red'])]
    return out


def marksman_rifle(p):
    """Long rifle with its sight and folded legs."""
    out = [block('receiver', at(.36, .02), (.08, .5, .13), p['frame'], bevel=.2), block('fore', at(.78, .02), (.085, .42, .09), p['frame'], bevel=.25), rod('barrel', at(.95, .035), at(1.75, .035), .022, p['gun']), rod('brake', at(1.68, .035), at(1.84, .035), .036, p['steel'])]
    out += [rod('scope', at(.2, .17), at(.66, .17), .035, p['gun']), rod('bell', at(.62, .17), at(.76, .17), .05, p['gun']), rod('lens', at(.76, .17), at(.765, .17), .043, p['glass']), rod('eye', at(.16, .17), at(.22, .17), .043, p['rubber'])]
    out += [block('mount', at(f, .11), (.035, .04, .07), p['gun']) for f in (.32, .54)] + [rod('leg', at(1.02, -.0, s * .03), at(.7, -.06, s * .06), .012, p['steel']) for s in (-1, 1)]
    out += [block('grip', at(.24, -.12), (.05, .075, .18), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('magazine', at(.46, -.12), (.05, .11, .15), p['gun']), block('stock', at(-.02, -.02), (.06, .3, .12), p['frame'], bevel=.3), block('butt', at(-.18, -.03), (.065, .04, .18), p['rubber'], bevel=.3)]
    return out


def launcher(p):
    """Shoulder tube with its sight."""
    x, z = -.40, 2.93
    tube = lambda f: (x, -f, z)
    out = [rod('tube', tube(-.6), tube(.95), .12, p['frame'], sides=32), rod('mouth', tube(.95), tube(1.02), .135, p['gun'], sides=32), rod('bore', tube(1.02), tube(1.025), .1, p['rubber'], sides=32), rod('cone', tube(-.6), tube(-.78), .125, p['gun'], .17, 32), rod('vent', tube(-.78), tube(-.785), .13, p['rubber'], sides=32)]
    out += [rod('hoop', tube(f), tube(f + .05), .13, p['gun'], sides=32) for f in (-.42, .1, .7)] + [block('sight', (x + .17, -.34, z + .06), (.09, .2, .12), p['gun'], bevel=.3), rod('lens', (x + .17, -.44, z + .06), (x + .17, -.45, z + .06), .035, p['glass'])]
    out += [block('grip', (x, -.36, z - .2), (.05, .07, .2), p['rubber'], bevel=.3), block('grip', (x, -.68, z - .19), (.05, .07, .18), p['rubber'], bevel=.3), block('pad', (x, .02, z - .13), (.16, .26, .05), p['rubber'], bevel=.4)]
    return out


def machine_pistol(p):
    out = [block('body', at(.4, .01), (.075, .38, .12), p['gun'], bevel=.2), rod('barrel', at(.56, .02), at(.78, .02), .022, p['gun']), rod('muzzle', at(.7, .02), at(.8, .02), .034, p['steel']), block('rail', at(.42, .085), (.04, .3, .025), p['gun']), block('sight', at(.4, .125), (.045, .08, .05), p['gun'])]
    return out + [block('grip', at(.24, -.12), (.05, .075, .18), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('magazine', at(.42, -.14), (.038, .06, .22), p['gun']), block('fore', at(.62, -.07), (.04, .05, .12), p['rubber'], bevel=.3), rod('stock', at(.2, .02), at(-.02, .02), .014, p['steel']), block('butt', at(-.03, -.01), (.045, .03, .13), p['rubber'])]


# ---------------------------------------------------------------- packs and tools

def straps(p, key='cloth'):
    return [limb('strap', [(s * .2, .2, 2.72, .04, .014), (s * .235, .02, 2.8, .04, .014), (s * .24, -.17, 2.68, .04, .014), (s * .25, -.235, 2.42, .036, .014), (s * .33, -.05, 2.1, .03, .014)], p[key], 8, 26) for s in (-1, 1)]


def rucksack(p, key='cloth', high=.62, wide=.5, deep=.24, z=2.28):
    y = .22 + deep / 2
    out = [block('pack', (0, y, z), (wide, deep, high), p[key], bevel=.3, taper=.9), block('flap', (0, y + .02, z + high * .42), (wide * .94, deep * 1.05, high * .2), p[key], bevel=.45)]
    out += [block('pocket', (s * wide * .25, y + deep * .55, z - high * .14), (wide * .4, .09, high * .42), p[key], bevel=.35) for s in (-1, 1)] + [limb('belt', [(s * wide * .24, y + deep * .56, z + high * .42, .018, .006), (s * wide * .25, y + deep * .62, z + high * .1, .018, .006)], p['rubber'], 6, 8) for s in (-1, 1)]
    return out + straps(p, key)


def medic_kit(p):
    out = rucksack(p, 'white', .6, .52, .22) + [rod('stretcher', (-.5, .34, 2.72), (.5, .34, 2.72), .1, p['tan'], sides=24)]
    out += [rod('pole', (-.62, .34 + s * .06, 2.72), (.62, .34 + s * .06, 2.72), .018, p['steel']) for s in (-1, 1)] + [rod('tie', (x - .02, .34, 2.72), (x + .02, .34, 2.72), .106, p['rubber'], sides=24) for x in (-.28, .28)]
    out += [block('cross', (0, .505, 2.34), (.07, .02, .26), p['red'], bevel=.1), block('cross', (0, .506, 2.34), (.26, .02, .07), p['red'], bevel=.1)]
    return out + [block('badge', (.47, -.07, 2.44), (.014, .13, .13), p['white'], bevel=.2), block('cross', (.48, -.07, 2.44), (.014, .03, .1), p['red']), block('cross', (.48, -.07, 2.44), (.014, .1, .03), p['red'])]


def radio(p, dish=True):
    out = [block('set', (0, .34, 2.25), (.46, .22, .66), p['frame'], bevel=.12), block('panel', (0, .455, 2.4), (.36, .02, .22), p['gun']), block('screen', (-.07, .47, 2.42), (.16, .012, .12), p['glass']), rod('whip', (.17, .34, 2.58), (.2, .38, 3.95), .012, p['gun'], .005)] + straps(p)
    out += [rod('knob', (.05 + i * .055, .465, 2.35), (.05 + i * .055, .485, 2.35), .018, p['steel']) for i in range(3)] + [block('foot', (s * .16, .455, 2.08), (.09, .03, .2), p['cloth'], bevel=.3) for s in (-1, 1)]
    if dish:
        out.append(rod('mast', (-.17, .36, 2.56), (-.17, .38, 3.28), .025, p['steel']))
        out.append(limb('dish', [(-.17, .36, 3.30, .03), (-.17, .31, 3.34, .12), (-.17, .24, 3.37, .19), (-.17, .20, 3.39, .2)], p['steel'], 28, 12))
    return out


def shoulder_boards(p):
    return [block('board', (s * .33, .0, 2.83), (.15, .22, .03), p['brass'], turn=(0, s * .35, 0), bevel=.3) for s in (-1, 1)]


def guidon(p):
    """The leader is found by a swallow-tailed pennant above a radio pack."""
    out = radio(p, False) + shoulder_boards(p) + [rod('pole', (.28, .4, 2.0), (.28, .4, 4.75), .022, p['steel'], .016), ball('tip', (.28, .4, 4.79), (.03, .03, .06), p['brass'], detail=12)]
    cols, verts, faces = 24, [], []
    for i in range(cols + 1):
        t = i / cols
        for u in (-1, 0, 1):
            x = .28 - (.95 * t if u else .66 * t)
            verts.append((x, .4 + .06 * math.sin(t * 9 + u) * t, 4.42 + u * .28 * (1 - .08 * t) - .05 * t))
    for i in range(cols):
        for u in range(2):
            a = i * 3 + u
            faces.append((a, a + 3, a + 4, a + 1))
    return out + [apply(shape('pennant', verts, faces, p['flag']), 'SOLIDIFY', thickness=.035)]


def ammunition(p):
    out = rucksack(p, 'cloth', .56, .5, .26) + [block('box', (-.37, -.02, 1.78), (.16, .3, .26), p['frame'], bevel=.12)]
    for i in range(16):  # A belt of rounds across the chest.
        t = i / 15
        c = Vector((.27 - .52 * t, -.265 - .03 * math.sin(t * math.pi), 2.66 - .56 * t))
        out += [rod('round', c + Vector((-.045, 0, -.045)), c + Vector((.045, 0, .045)), .014, p['brass'], .011, 10)]
    return out


def light_machine_gun(p):
    out = [block('receiver', at(.4, .02), (.11, .5, .17), p['gun'], bevel=.15), block('cover', at(.46, .125), (.09, .34, .04), p['frame'], bevel=.3), rod('barrel', at(.64, .03), at(1.4, .03), .03, p['gun']), rod('muzzle', at(1.3, .03), at(1.44, .03), .045, p['steel']), rod('gas', at(.66, -.04), at(1.1, -.04), .02, p['steel'])]
    out += [block('box', at(.45, -.2, .06), (.15, .2, .22), p['frame'], bevel=.12), block('grip', at(.22, -.14), (.05, .075, .19), p['rubber'], turn=(-.3, 0, 0), bevel=.3), block('stock', at(-.02, -.02), (.06, .3, .13), p['rubber'], bevel=.3), block('carry', at(.68, .16), (.03, .18, .03), p['rubber'], bevel=.4)]
    return out + [rod('leg', at(1.12, -.02, s * .02), at(.75, -.1, s * .07), .014, p['steel']) for s in (-1, 1)] + [rod('round', at(.44, .06 - i * .03, .07 + i * .012), at(.52, .06 - i * .03, .07 + i * .012), .012, p['brass']) for i in range(6)]


def tall_shield(p):
    cols, rows, verts, faces = 20, 24, [], []
    for r in range(rows + 1):
        for c in range(cols + 1):
            u, v = c / cols * 2 - 1, r / rows
            verts.append((.12 + u * .52, -.82 + .16 * u * u, .72 + 1.95 * v - .1 * u * u * (v > .5)))
    for r in range(rows):
        for c in range(cols):
            a = r * (cols + 1) + c
            faces.append((a, a + 1, a + cols + 2, a + cols + 1))
    plate = apply(shape('shield', verts, faces, p['frame']), 'SOLIDIFY', thickness=.035)
    out = [plate, block('window', (.12, -.845, 2.38), (.42, .03, .13), p['glass'], bevel=.3), block('sill', (.12, -.845, 2.28), (.5, .04, .03), p['steel']), block('sill', (.12, -.845, 2.48), (.5, .04, .03), p['steel'])]
    out += [block('rib', (.12, -.85, z), (.86, .035, .05), p['gun'], bevel=.3) for z in (1.0, 1.95)] + [rod('bolt', (.12 + s * .4, -.80, z), (.12 + s * .4, -.83, z), .02, p['steel'], sides=12) for s in (-1, 1) for z in (.86, 1.3, 1.75, 2.15)]
    return out + [limb('handle', [(.2, -.74, 1.95, .022), (.2, -.66, 2.05, .022), (.2, -.74, 2.16, .022)], p['rubber'], 10, 14)]


def tools(p, ram=False):
    if ram:
        return rucksack(p, 'cloth', .5, .46, .2) + [rod('ram', (-.38, .4, 1.55), (-.3, .44, 2.75), .075, p['gun'], sides=24), rod('head', (-.3, .44, 2.75), (-.29, .445, 2.86), .11, p['steel'], sides=24), block('charge', (.36, -.05, 1.8), (.14, .22, .18), p['tan'], bevel=.25)] + [limb('handle', [(-.36, .46, z, .018), (-.33, .55, z + .08, .018), (-.35, .47, z + .18, .018)], p['rubber'], 8, 12) for z in (1.9, 2.3)]
    out = rucksack(p, 'tan', .58, .54, .26) + [rod('shaft', (-.26, .5, 1.7), (-.36, .5, 2.75), .02, p['tan']), block('spade', (-.375, .5, 2.86), (.17, .025, .24), p['steel'], turn=(0, -.1, 0), bevel=.2)]
    return out + [rod('coil', (.1, .5, 2.2), (.1, .56, 2.2), .13, p['rubber'], sides=28), rod('core', (.1, .5, 2.2), (.1, .575, 2.2), .06, p['tan'], sides=20), block('charge', (.37, -.05, 1.8), (.15, .24, .2), p['tan'], bevel=.25)]


def optics(p):
    out = [block('binocular', (0, -.33, 2.34), (.2, .12, .09), p['gun'], bevel=.3)] + [rod('lens', (s * .055, -.38, 2.34), (s * .055, -.42, 2.34), .036, p['gun']) for s in (-1, 1)] + [rod('glass', (s * .055, -.42, 2.34), (s * .055, -.424, 2.34), .03, p['glass']) for s in (-1, 1)]
    out += [limb('cord', [(s * .08, -.3, 2.36, .008), (s * .16, -.24, 2.62, .008), (s * .13, .05, 2.86, .008)], p['rubber'], 6, 14) for s in (-1, 1)]
    return out + [block('case', (0, .31, 2.25), (.4, .18, .5), p['cloth'], bevel=.25), rod('scope', (-.36, .3, 1.75), (-.3, .3, 2.75), .055, p['gun'], sides=20), rod('tripod', (.3, .32, 1.7), (.3, .32, 2.75), .035, p['steel'])] + straps(p)


def satchel(p):
    return [block('satchel', (.42, .05, 1.72), (.15, .38, .34), p['tan'], bevel=.25), block('flap', (.49, .05, 1.8), (.03, .39, .2), p['tan'], bevel=.35), limb('strap', [(.38, .05, 1.9, .03, .01), (.2, -.26, 2.35, .03, .01), (-.22, -.1, 2.82, .03, .01), (-.1, .22, 2.5, .03, .01), (.36, .16, 1.9, .03, .01)], p['tan'], 8, 40)] + radio(p, False)


def wrist_terminal(p):
    return [block('case', (0, .32, 2.22), (.44, .2, .56), p['frame'], bevel=.15), block('panel', (0, .425, 2.32), (.3, .02, .2), p['glass']), block('roll', (.36, .04, 1.78), (.14, .28, .2), p['tan'], bevel=.35), rod('cable', (0, .43, 2.02), (0, .5, 2.02), .1, p['rubber'], sides=24)] + straps(p)


def capture_gear(p):
    out = rucksack(p, 'cloth', .48, .44, .2) + [limb('net', [(.4 + .05 * math.sin(i * 1.3), .0 + math.cos(i / 24 * math.tau * 2) * .15, 1.75 + math.sin(i / 24 * math.tau * 2) * .15, .022) for i in range(25)], p['tan'], 8, 120)]
    return out + [rod('pole', (-.3, .42, 1.6), (-.36, .42, 3.05), .02, p['steel']), limb('loop', [(-.36 + .12 * math.sin(a), .42, 3.17 - .12 * math.cos(a), .014) for a in [i / 16 * math.tau for i in range(17)]], p['rubber'], 8, 40)]


def exosuit(p):
    """Powered frame: struts along the limbs, a power unit on the back, plated shoulders."""
    yellow = material('hazard', 0x8a6a1e, .5, .2, vary=.4, scale=5, bump=.3, second=0xa98a34)
    out = [block('unit', (0, .4, 2.35), (.72, .34, .86), p['frame'], bevel=.15, taper=.86), block('intake', (0, .585, 2.5), (.44, .03, .3), p['gun']), block('hips', (0, .26, 1.56), (.8, .26, .2), p['gun'], bevel=.25)]
    out += [block('fin', (0, .6, 2.4 + i * .05), (.4, .02, .016), p['steel']) for i in range(5)] + [rod('stack', (s * .28, .42, 2.76), (s * .28, .46, 3.02), .05, p['steel']) for s in (-1, 1)]
    for s in (-1, 1):
        out += [block('pauldron', (s * .56, 0, 2.72), (.34, .46, .3), yellow, turn=(0, s * .3, 0), bevel=.25, taper=.8), ball('ram', (s * .52, .22, 2.6), (.09, .09, .09), p['steel'], detail=16)]
        out += [rod('strut', (s * .46, .12, 1.56), (s * .47, .04, .98), .05, p['steel']), ball('knee', (s * .46, 0, .96), (.1, .12, .1), p['gun'], detail=16), block('shin', (s * .45, -.05, .58), (.12, .2, .6), yellow, bevel=.25, taper=.9), block('sole', (s * .27, -.08, .08), (.36, .72, .14), p['gun'], bevel=.25)]
        out += [rod('piston', (s * .5, .16, 1.5), (s * .5, .1, 1.04), .026, p['brass'])]
    out += [limb('cage', [(s * .3, .2, 2.8, .03), (s * .3, .0, 3.35, .028), (s * .16, -.1, 3.62, .028), (0, -.12, 3.66, .028)], yellow, 10, 24) for s in (-1, 1)]
    return out


# ---------------------------------------------------------------- the trade seen from afar, drawn larger than life

def cue(colour, *parts):
    rgb = [((colour >> k & 255) / 255) ** 2.2 for k in (16, 8, 0)]
    return stamp(join(list(parts), 'cue'), 'cue', rgb)


def box(w, h, d, x, y, z):  # Width, height, depth and place as the game writes them, mirrored to the right hand.
    return block('b', (-x, -z, y), (w, d, h), bevel=0)


CUES = dict(
    smartgunner=lambda: cue(0x3c4246, box(.26, .3, 2.0, .3, 2.2, 1.0), box(.6, .75, .4, 0, 2.3, -.45)),
    machinegunner=lambda: cue(0x3c4246, box(.22, .26, 1.7, .3, 2.2, .8), box(.7, .65, .4, 0, 2.3, -.45)),
    flametrooper=lambda: cue(0x8d4a26, rod('t', (-.24, .42, 1.8), (-.24, .42, 2.8), .2, sides=8), rod('t', (.24, .42, 1.8), (.24, .42, 2.8), .2, sides=8)),
    medic=lambda: cue(0xe6e4dc, rod('t', (-.75, .4, 2.75), (.75, .4, 2.75), .19, sides=8), box(.7, .7, .42, 0, 2.25, -.44)),
    commtech=lambda: cue(0x6f8f86, box(.6, .8, .4, 0, 2.3, -.42), rod('t', (-.17, .4, 2.6), (-.17, .4, 3.5), .05, sides=6), rod('t', (-.17, .42, 3.4), (-.17, .3, 3.5), .32, sides=10)),
    sniper=lambda: cue(0x33383a, rod('t', (-.27, -.2, 2.25), (-.27, -2.0, 2.25), .06, sides=6), box(.16, .16, .6, .27, 2.42, .45)),
    sadar=lambda: cue(0x59633f, rod('t', (-.4, .85, 2.95), (-.4, -1.1, 2.95), .19, sides=8)),
    shield_guard=lambda: cue(0x4b5559, box(1.2, 2.0, .1, -.12, 1.7, .86)),
    sapper=lambda: cue(0x9a7b3a, box(.75, .85, .5, 0, 2.3, -.48), rod('t', (-.38, .5, 1.6), (-.4, .5, 3.1), .06, sides=6)),
    officer=lambda: cue(0xb8892f, rod('t', (.28, .4, 2.4), (.28, .4, 4.8), .035, sides=6), box(.95, .5, .06, .2, 4.45, -.4)))

LONG = {}
SHORT = dict(support=(-.12, -.58, 2.1))
TRADES = {  # weapon, what is carried, cue, pose
    'marine': (pulse_rifle, None, None, LONG),
    'smartgunner': (smartgun, None, 'smartgunner', dict(trigger=(-.36, -.08, 2.12), support=(-.06, -.7, 2.2))),
    'flametrooper': (incinerator, None, 'flametrooper', LONG),
    'medic': (machine_pistol, medic_kit, 'medic', SHORT),
    'commtech': (machine_pistol, radio, 'commtech', SHORT),
    'sniper': (marksman_rifle, None, 'sniper', LONG),
    'sadar': (launcher, None, 'sadar', dict(trigger=(-.36, -.3, 2.66), support=(-.28, -.62, 2.66), yaw=-14, elbows=((.2, -.4, -1), (-.9, -.2, -.7)))),
    'exosuit': (smartgun, exosuit, None, dict(trigger=(-.36, -.08, 2.12), support=(-.06, -.7, 2.2))),
    'commander': (pulse_rifle, guidon, 'officer', LONG),
    'support': (light_machine_gun, ammunition, 'machinegunner', LONG),
    'shield_guard': (machine_pistol, tall_shield, 'shield_guard', dict(support=(.2, -.64, 2.02), yaw=-10)),
    'sapper': (pulse_rifle, tools, 'sapper', LONG),
    'breacher': (pulse_rifle, lambda p: tools(p, True), 'sapper', LONG),
    'observer': (marksman_rifle, optics, 'sniper', LONG),
    'technician': (machine_pistol, wrist_terminal, 'sapper', SHORT),
    'capture': (pulse_rifle, capture_gear, None, LONG),
    'liaison': (machine_pistol, satchel, 'commtech', SHORT)}


def soldier(trade, face=0, present=False):
    gun, load_, far, pose = TRADES[trade]
    body = recruit(**pose)
    if trade != 'commander':  # An officer is known by the cap.
        bareheaded(body)
    skin_tone(body, ((1, 1, 1), (.5, .44, .42), (.78, .7, .64))[face % 3])
    if present:
        cloth_tone(body, (1.5, 1.28, 1.05))
    p = paints(present)
    if present and gun is pulse_rifle:
        gun = carbine
    held, worn = gun(p), [] if trade == 'commander' else helmet_modern(p) if present else helmet_m10(p, face % 3)
    front = [o for o in held if sum(v.co.y for v in o.data.vertices) / len(o.data.vertices) < .02]
    if gun is launcher:  # The tube lies on the shoulder, half of it behind.
        front = held
    worn += [o for o in held if o not in front]
    back = load_(p) if load_ else []
    if trade == 'shield_guard':
        front, back = front + back, []
    elif trade != 'exosuit':  # Its struts follow the limbs they brace.
        worn, back = worn + back, []
    return join([body] + carried(front, 'LeftHand') + carried(worn, 'Spine') + back), dict(whole=True, counts=(22000, 8000, 3600, 1400, 520), far=[CUES[far]()] if far else None)


# ---------------------------------------------------------------- androids

def combat_synthetic():
    """Corporate combat android: pale service shell over a dark suit, a closed head with one optic band."""
    body = recruit(**SHORT)

    def coat(c):
        r, g, b = c[:, 0], c[:, 1], c[:, 2]
        light = c.mean(1)
        worn = numpy.clip((g - b * 1.08) * 14, 0, 1)
        plate = numpy.clip(light * 2.6, 0, .82)
        dark = light * .62
        out = plate * (1 - worn) + dark * worn
        return out[:, None] * numpy.array([.97, 1.0, 1.02])
    grade(texture_nodes(body.data.materials[0])[0].image, coat)
    head = cut(body, {v.index for v in body.data.vertices if v.co.z > 2.97})
    bpy.data.objects.remove(head)
    p = paints()
    pale, dark = material('service-shell', 0xb4b7b4, .42, .05, vary=.18, scale=5, bump=.12, second=0xc9cbc7), material('under', 0x17191b, .5, .2, vary=.3, scale=10, bump=.3)
    lumps = [ball('skull', (0, -.01, 3.27), (.165, .2, .19)), ball('jaw', (0, -.075, 3.1), (.115, .13, .13)), ball('nape', (0, .06, 3.13), (.12, .12, .14))]
    skull_ = fuse(lumps, .014, pale, 8, 'head')
    carve(skull_, lambda q, n: -.012 * math.exp(-((q.z - 3.155) / .012) ** 2) * (n.y < .3) - .008 * math.exp(-(q.x / .008) ** 2) * (q.z > 3.3) - .012 * math.exp(-((abs(q.x) - .1) / .01) ** 2) * (q.y < -.05) * (q.z < 3.16))
    band = [(math.sin(a) * .168, -.012 - math.cos(a) * .2, 3.235, .012, .036) for a in [(i / 30 - .5) * 3.5 for i in range(31)]]
    parts = [body, skull_, limb('optic', band, dark, 12, 60), limb('line', [(math.sin(a) * .181, -.012 - math.cos(a) * .213, 3.24, .004) for a in [(i / 30 - .5) * 1.9 for i in range(31)]], p['glass'], 8, 60)]
    parts += [limb('neck', [(0, .03, 2.84, .115), (0, .02, 2.97, .1), (0, .0, 3.1, .1)], dark, 24, 50, profile=lambda a, t: 1 + .06 * math.sin(t * 55))]
    for s in (-1, 1):
        parts += [rod('ear', (s * .15, .0, 3.21), (s * .182, .0, 3.21), .05, dark), rod('ear', (s * .182, .0, 3.21), (s * .19, .0, 3.21), .03, p['steel'])]
        parts += [limb('cord', [(s * .08, -.09, 3.0, .016), (s * .11, -.08, 2.9, .016), (s * .13, -.08, 2.8, .016)], p['rubber'], 8, 12)]
    parts += [block('spine', (0, .25, 2.35), (.16, .07, .62), dark, bevel=.3)] + [block('rib', (0, .29, 2.12 + i * .1), (.2, .03, .035), p['steel'], bevel=.3) for i in range(5)]
    return join(parts + carried(machine_pistol(p), 'LeftHand')), dict(whole=True, counts=(22000, 8000, 3600, 1400, 520))


def working_joe():
    """Seegson service android: a rubber mask for a face, a plain moulded coverall, bare heavy hands."""
    body = recruit(None, None, yaw=0, lean=2)
    skin_tone(body, (.62, .84, .95))
    hands = cut(body, owned(body, ['LeftHand', 'RightHand'], .5))
    boots = cut(body, {v.index for v in body.data.vertices if v.co.z < .5})
    bpy.data.objects.remove(body)
    grade(texture_nodes(boots.data.materials[0])[0].image, lambda c: numpy.where((c[:, :1] > c[:, 1:2] * 1.1) & (c[:, :1] > .3), c.mean(1, keepdims=True) * numpy.array([1.02, 1.0, .95]) * 1.05, c.mean(1, keepdims=True) * .55))
    wrist = {}
    for s in (-1, 1):
        side = [v.co for v in hands.data.vertices if v.co.x * s > 0]
        top = max(p.z for p in side)
        ring = [p for p in side if p.z > top - .05]
        wrist[s] = sum(ring, Vector()) / len(ring)
    suit = material('coverall', 0x44545c, .82, vary=.22, scale=4, bump=.55, fine=90, second=0x52646b)
    trim, rubber = material('trim', 0x23292c, .7, vary=.3, scale=9, bump=.4), material('mask', 0xa9aca4, .46, vary=.1, scale=4, bump=.1, second=0xb7b9b0)
    lumps = [limb('trunk', [(0, .0, 1.46, .2, .17), (0, .0, 1.6, .31, .205), (0, .0, 1.8, .295, .2), (0, -.01, 2.1, .325, .22), (0, -.01, 2.45, .385, .235), (0, .0, 2.62, .39, .2), (0, .01, 2.76, .27, .165), (0, .01, 2.83, .175, .14), (0, .01, 2.87, .15, .125)], None, 40, 50)]
    for s in (-1, 1):
        w = wrist[s]
        elbow = Vector((s * .56, .03, 2.2))
        lumps += [ball('shoulder', (s * .39, 0, 2.58), (.135, .14, .135)), limb('sleeve', [(s * .4, .0, 2.58, .125), (s * .5, .01, 2.4, .115), (*elbow, .112), (*elbow.lerp(w, .55), .1), (*(w + Vector((0, 0, .02))), .078)], None, 28, 40)]
        lumps += [limb('leg', [(s * .16, .0, 1.62, .185, .2), (s * .185, -.01, 1.35, .175), (s * .2, -.05, .97, .132), (s * .215, -.01, .66, .135), (s * .225, .02, .42, .12)], None, 30, 50)]
    cloth = fuse(lumps, .016, suit, 6, 'coverall')
    for part, bone in ((lambda q: abs(q.x) > .36 + max(0, 2.35 - q.z) * .15 and q.z > 1.5, 'LeftArm'), (lambda q: q.z < 1.5, 'LeftLeg')):
        mine = [v.index for v in cloth.data.vertices if part(v.co)]
        cloth.vertex_groups.new(name=bone).add(mine, 1, 'REPLACE')
    limbs = {v.index for v in cloth.data.vertices if v.groups}
    cloth.vertex_groups.new(name='Spine').add([v.index for v in cloth.data.vertices if v.index not in limbs], 1, 'REPLACE')

    def folds(q, n):
        bend = sum(math.exp(-(((q.z - z) / w) ** 2)) * k for z, w, k in ((1.62, .12, 1), (2.22, .13, .8), (.97, .16, 1), (.5, .1, 1.2), (2.5, .14, .5)))
        drape = noise.noise((q.x * 5, q.y * 5, q.z * 15)) + .5 * noise.noise((q.x * 11, q.y * 11, q.z * 26))
        return .017 * bend * drape + .006 * noise.noise((q.x * 7, q.y * 7, q.z * 4)) - .007 * math.exp(-(q.x / .007) ** 2) * (n.y < -.2) * (q.z > 1.72)
    carve(cloth, folds)
    lumps = [ball('cranium', (0, .02, 3.27), (.152, .19, .175)), ball('face', (0, -.07, 3.14), (.115, .115, .165)), ball('jaw', (0, -.085, 3.03), (.085, .09, .07)), ball('neck', (0, .04, 3.06), (.1, .1, .14)),
             ball('brow', (0, -.165, 3.215), (.095, .032, .024)), limb('nose', [(0, -.175, 3.2, .016), (0, -.2, 3.15, .02), (0, -.212, 3.115, .026), (0, -.185, 3.095, .018)], None, 14, 16), ball('chin', (0, -.155, 2.995), (.045, .035, .032)),
             ball('lip', (0, -.176, 3.062), (.046, .018, .011)), ball('lip', (0, -.172, 3.043), (.04, .018, .012))] + [ball('cheek', (s * .072, -.125, 3.12), (.04, .045, .04)) for s in (-1, 1)] + [ball('ear', (s * .15, .02, 3.16), (.02, .042, .06)) for s in (-1, 1)]
    head = fuse(lumps, .009, rubber, 5, 'head')

    def mask(q, n):
        out = sum(-.026 * math.exp(-(((q.x - s * .054) / .03) ** 2 + ((q.z - 3.178) / .017) ** 2)) for s in (-1, 1)) * (q.y < -.08)
        out -= .008 * math.exp(-((q.z - 3.0525) / .004) ** 2) * (abs(q.x) < .045) * (q.y < -.14)
        seam = abs(math.hypot(q.x / .125, (q.z - 3.15) / .19) - 1)  # The mask is a separate piece: its border shows.
        return out - .007 * math.exp(-(seam / .02) ** 2) * (q.y < -.02)
    carve(head, mask)
    for v in head.data.vertices:  # The head sits lower and wider than it was modelled.
        v.co = Vector((v.co.x * 1.13, v.co.y * 1.1, 3.44 + (v.co.z - 3.445) * 1.1))
    amber, black = material('lens', 0xffa050, .2, vary=.05, scale=5, bump=0), material('socket', 0x1b1a18, .5, vary=.2, scale=9)
    carried([head], 'Head')
    parts = [cloth, head, hands, boots]
    for s in (-1, 1):
        parts += [ball('eye', (s * .061, -.151, 3.146), (.022, .012, .013), black, detail=16), ball('iris', (s * .061, -.162, 3.146), (.0095, .005, .0095), amber, detail=12)]
        parts += [limb('seam', [(s * .15, -.11, 2.8, .008), (s * .28, -.14, 2.7, .008), (s * .37, -.13, 2.6, .008)], trim, 8, 16), block('pocket', (s * .19, -.235, 2.42), (.17, .02, .17), suit, bevel=.4), block('flap', (s * .19, -.25, 2.5), (.18, .014, .05), trim, bevel=.4)]
        parts += [limb('cuff', [(*(wrist[s] + Vector((0, 0, .05))), .088), (*(wrist[s] + Vector((0, 0, -.01))), .086)], trim, 24, 6), limb('gaiter', [(s * .225, .02, .53, .14), (s * .225, .02, .4, .135)], trim, 24, 6)]
    parts += [limb('collar', [(0, .01, 2.8, .2, .16), (0, .01, 2.89, .145, .14)], trim, 32, 10), limb('belt', [(0, 0, 1.7, .318, .222), (0, 0, 1.78, .312, .218)], trim, 40, 8), block('buckle', (0, -.225, 1.74), (.1, .03, .07), material('plate', 0x8b8f8c, .4, .7), bevel=.25)]
    parts += [limb('throat', [(0, .03, 2.88, .1), (0, .03, 3.02, .092)], rubber, 28, 40, profile=lambda a, t: 1 + .05 * math.sin(t * 36)), block('badge', (.19, -.262, 2.46), (.1, .008, .035), material('badge', 0xc4a03a, .6), bevel=.2)]
    return join(parts), dict(whole=True, counts=(22000, 8000, 3400, 1300, 480))


SOLDIERS = {'synthetic-combat': combat_synthetic, 'working-joe': working_joe}
for trade in TRADES:
    SOLDIERS[f'soldier-{trade}'] = lambda trade=trade: soldier(trade, {'smartgunner': 1, 'flametrooper': 2, 'medic': 1, 'sniper': 2, 'sadar': 0, 'support': 2}.get(trade, 0))
SOLDIERS['soldier-marine-b'] = lambda: soldier('marine', 1)
SOLDIERS['soldier-marine-c'] = lambda: soldier('marine', 2)
for trade in ('marine', 'commander', 'support', 'sapper', 'breacher', 'observer', 'commtech', 'technician', 'shield_guard', 'capture', 'liaison', 'medic'):
    SOLDIERS[f'guard-{trade}'] = lambda trade=trade: soldier(trade, 0, True)
