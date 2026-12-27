"""Shared tools of the battle-body pipeline (Blender as a Python module: pip install bpy).

Everything is measured in the frame of the game once `to_game` ran: metres, feet at 0. Blender stays Z-up and the
body faces -Y, which glTF export turns into Y-up, facing +Z, the convention of js/graphics/Gait.js."""
import math

import bpy
import bmesh  # only exists once bpy is loaded
from mathutils import Matrix, Quaternion, Vector


def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def load(path, fresh=True):
    if fresh:
        clear()
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(path))
    for obj in [o for o in set(bpy.data.objects) - before if o.type == 'MESH' and len(o.data.polygons) < 200]:
        bpy.data.objects.remove(obj)  # bone gizmos
    new = [o for o in bpy.data.objects if o not in before]
    rig = next((o for o in new if o.type == 'ARMATURE'), None)
    if rig and rig.animation_data:
        rig.animation_data_clear()
    if rig:
        for bone in rig.pose.bones:
            bone.matrix_basis = Matrix()
    bpy.context.view_layer.update()
    return rig, [o for o in new if o.type == 'MESH']


def head_of(rig, name):
    return rig.matrix_world @ rig.pose.bones[name].head


def turn(rig, name, axis, degrees):
    """Turns a bone about a world axis through its own head."""
    bone = rig.pose.bones[name]
    world = rig.matrix_world @ bone.matrix
    pivot = world.to_translation()
    spin = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(degrees), 4, Vector(axis)) @ Matrix.Translation(-pivot)
    bone.matrix = rig.matrix_world.inverted() @ spin @ world
    bpy.context.view_layer.update()


def aim(rig, name, child, direction):
    """Points the segment name -> child along a world direction, by the shortest turn."""
    now = (head_of(rig, child) - head_of(rig, name)).normalized()
    q = now.rotation_difference(Vector(direction).normalized())
    axis, angle = q.to_axis_angle()
    turn(rig, name, axis, math.degrees(angle))


def orient(rig, name):
    return (rig.matrix_world @ rig.pose.bones[name].matrix).to_quaternion()


def reorient(rig, name, q):
    """Gives a bone the world orientation it had, where it now stands: a foot stays flat whatever the leg did."""
    bone = rig.pose.bones[name]
    world = rig.matrix_world @ bone.matrix
    place, _, size = world.decompose()
    bone.matrix = rig.matrix_world.inverted() @ Matrix.LocRotScale(place, q, size)
    bpy.context.view_layer.update()


def owned(obj, bones, least=.5):
    """Points that belong mostly to these bones."""
    ids = {obj.vertex_groups[b].index for b in bones if b in obj.vertex_groups}
    return {v.index for v in obj.data.vertices if sum(g.weight for g in v.groups if g.group in ids) > least}


def cut(obj, verts):
    """Removes the faces that touch only these points and returns them as an object of their own."""
    verts = set(verts)
    other = obj.copy()
    other.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(other)
    for part, keep in ((obj, False), (other, True)):
        bm = bmesh.new()
        bm.from_mesh(part.data)
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v.index in verts for v in f.verts) != keep], context='FACES')
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
        bm.to_mesh(part.data)
        bm.free()
    return other


def seam(obj, least=8):
    """Middle of the largest open edge loop: where a cut part joined the rest."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    open_verts = {v for e in bm.edges if e.is_boundary for v in e.verts}
    best, seen = [], set()
    for v in open_verts:
        if v in seen:
            continue
        loop, todo = [], [v]
        seen.add(v)
        while todo:
            a = todo.pop()
            loop.append(a.co.copy())
            for e in a.link_edges:
                b = e.other_vert(a)
                if e.is_boundary and b not in seen:
                    seen.add(b)
                    todo.append(b)
        if len(loop) > len(best):
            best = loop
    bm.free()
    return sum(best, Vector()) / max(1, len(best))


def place(obj, pivot, to, size=1., pitch=0., yaw=0., roll=0.):
    """Scales and turns a part about its pivot (degrees), then sets that pivot elsewhere."""
    spin = Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y')
    scale = Matrix.Diagonal((*(size if hasattr(size, '__len__') else (size,) * 3), 1))
    obj.data.transform(Matrix.Translation(Vector(to)) @ spin @ scale @ Matrix.Translation(-Vector(pivot)))
    return obj


def mirror(obj, axis=0.):
    """The same part for the other side, its texture kept."""
    other = obj.copy()
    other.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(other)
    for v in other.data.vertices:
        v.co.x = 2 * axis - v.co.x
    other.data.flip_normals()
    return other


def even(obj, side, low=-1e9, high=1e9, axis=0.):
    """Between two heights, one half of the body (side 1: x > axis, -1: x < axis) replaces the other."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    band = [f for f in bm.faces if low < f.calc_center_median().z < high]
    geom = band + list({e for f in band for e in f.edges}) + list({v for f in band for v in f.verts})
    bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(axis, 0, 0), plane_no=(1, 0, 0), dist=1e-5)
    bm.faces.ensure_lookup_table()
    band = [f for f in bm.faces if low < f.calc_center_median().z < high]
    bmesh.ops.delete(bm, geom=[f for f in band if (f.calc_center_median().x - axis) * side < 0], context='FACES')
    half = [f for f in bm.faces if low < f.calc_center_median().z < high]
    twin = bmesh.ops.duplicate(bm, geom=half + list({e for f in half for e in f.edges}) + list({v for f in half for v in f.verts}))['geom']
    for v in (x for x in twin if isinstance(x, bmesh.types.BMVert)):
        v.co.x = 2 * axis - v.co.x
    bmesh.ops.reverse_faces(bm, faces=[x for x in twin if isinstance(x, bmesh.types.BMFace)])
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    bmesh.ops.remove_doubles(bm, verts=[v for v in bm.verts if abs(v.co.x - axis) < 1e-3], dist=2e-4)
    bm.to_mesh(obj.data)
    bm.free()


def weld(obj, apart=1e-5):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=apart)
    bm.to_mesh(obj.data)
    bm.free()


def freeze(rig, meshes):
    """Bakes the pose into the vertices and drops the skeleton. Bone weights stay readable through owned()."""
    deps = bpy.context.evaluated_depsgraph_get()
    out = []
    for obj in meshes:
        data = bpy.data.meshes.new_from_object(obj.evaluated_get(deps), preserve_all_data_layers=True, depsgraph=deps)
        data.transform(obj.matrix_world)
        new = bpy.data.objects.new(obj.name + '-rest', data)
        bpy.context.scene.collection.objects.link(new)
        out.append(new)
    for obj in [*meshes, rig]:
        bpy.data.objects.remove(obj)
    if len(out) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for obj in out:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = out[0]
        bpy.ops.object.join()
    # The exporter splits every texture seam: closed again, or the light levels fall into confetti.
    weld(out[0])
    return out[0]


def bounds(objs):
    lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
    for obj in objs:
        for v in obj.data.vertices:
            p = obj.matrix_world @ v.co
            lo = Vector(map(min, lo, p))
            hi = Vector(map(max, hi, p))
    return lo, hi


def view(path, objs, angles=(28,), size=480, zoom=1.12, focus=None, span=None, lift=.12, samples=12):
    """Neutral-light renders, one file per angle (degrees around the body, 0 = front)."""
    lo, hi = bounds(objs)
    c = Vector(focus) if focus else (lo + hi) / 2
    h = span or max(hi.z - lo.z, .1)
    sc = bpy.context.scene
    for old in [o for o in bpy.data.objects if o.name.startswith('view-')]:
        bpy.data.objects.remove(old)
    cam = bpy.data.objects.new('view-cam', bpy.data.cameras.new('view-cam'))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.type, cam.data.ortho_scale, cam.data.clip_end = 'ORTHO', h * zoom, 1000
    for power, az in ((4, 50), (1.6, -60)):
        sun = bpy.data.objects.new('view-sun', bpy.data.lights.new('view-sun', 'SUN'))
        sun.data.energy, sun.rotation_euler = power, (math.radians(50), 0, math.radians(az))
        sc.collection.objects.link(sun)
    world = bpy.data.worlds.get('view') or bpy.data.worlds.new('view')
    sc.world, world.use_nodes = world, True
    back = world.node_tree.nodes['Background'].inputs
    back[0].default_value, back[1].default_value = (.35, .4, .45, 1), .7
    sc.render.engine, sc.cycles.samples, sc.cycles.use_denoising = 'CYCLES', samples, False
    sc.render.resolution_x = sc.render.resolution_y = size
    files = []
    for a in angles:
        r = math.radians(a)
        d = Vector((math.sin(r), -math.cos(r), lift)).normalized()
        cam.location, cam.rotation_euler = c + d * h * 4, (-d).to_track_quat('-Z', 'Y').to_euler()
        file = f'{path}-{a}.png'
        sc.render.filepath = file
        bpy.ops.render.render(write_still=True)
        files.append(file)
    return files


def fit(obj, height, joints, rows):
    """Scales the frozen body to `height`, then slides it so that its joints sit where the gait expects them.

    joints: measured (z, y) of hip, knee, ankle, shoulder at the scale of the source. rows: wanted (z, y) of the same,
    in metres. The slide is linear between two joints: legs grow or shrink by a few percent, nothing bends."""
    lo, hi = bounds([obj])
    k = height / (hi.z - lo.z)
    pairs = sorted(((z - lo.z) * k, y * k, tz, ty) for (z, y), (tz, ty) in zip(joints, rows))
    zs = [0] + [p[0] for p in pairs] + [height]
    tz = [0] + [p[2] for p in pairs] + [height]
    dy = [pairs[0][3] - pairs[0][1]] + [p[3] - p[1] for p in pairs] + [pairs[-1][3] - pairs[-1][1]]
    cx = 0

    def at(z, ys):
        for i in range(len(zs) - 1):
            if z <= zs[i + 1] or i == len(zs) - 2:
                t = (z - zs[i]) / max(1e-6, zs[i + 1] - zs[i])
                return ys[i] + (ys[i + 1] - ys[i]) * t
    for v in obj.data.vertices:
        p = v.co
        z = (p.z - lo.z) * k
        v.co = (p.x * k - cx, p.y * k + at(z, dy), at(z, tz))
    obj.data.update()
    return k


def swell(obj, centre, reach, size):
    """Scales what lies above a height about a point, with a soft border: a smaller head, a longer neck."""
    c = Vector(centre)
    for v in obj.data.vertices:
        t = min(1, max(0, (v.co.z - c.z + reach) / (2 * reach)))
        t = t * t * (3 - 2 * t)
        v.co = c + (v.co - c) * (1 + (size - 1) * t) if t else v.co
    obj.data.update()


def levels(obj, counts):
    """One object per triangle count, each collapsed from the full body so that no error adds up."""
    out = []
    bpy.context.view_layer.objects.active = obj
    for i, count in enumerate(counts):
        copy = obj.copy()
        copy.data = obj.data.copy()
        copy.name = f'level-{i}'
        bpy.context.scene.collection.objects.link(copy)
        total = sum(len(p.vertices) - 2 for p in copy.data.polygons)
        if count < total:
            mod = copy.modifiers.new('light', 'DECIMATE')
            mod.ratio, mod.use_collapse_triangulate = count / total, True
            mesh = bpy.data.meshes.new_from_object(copy.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            copy.modifiers.clear()
            copy.data = mesh
        for p in copy.data.polygons:
            p.use_smooth = True
        out.append(copy)
    return out


def shrink_images(size):
    for image in bpy.data.images:
        if image.size[0] > size:
            image.scale(size, size)


def export(path, objs):
    bpy.ops.object.select_all(action='DESELECT')
    for obj in objs:
        obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(path), export_format='GLB', use_selection=True, export_image_format='WEBP',
                              export_image_quality=82, export_animations=False, export_skins=False, export_morph=False,
                              export_yup=True, export_tangents=False, export_attributes=True)


# ---------------------------------------------------------------- tails

def trace(obj, tip, length, step=.05):
    """Follows a limb along its surface from its tip. Returns {vertex: distance} and its centre line, root first."""
    import heapq
    vs = obj.data.vertices
    tip = Vector(tip)
    start = min(vs, key=lambda v: (v.co - tip).length_squared).index
    near = [[] for _ in vs]
    for e in obj.data.edges:
        a, b = e.vertices
        d = (vs[a].co - vs[b].co).length
        near[a].append((b, d))
        near[b].append((a, d))
    found, todo = {start: 0}, [(0, start)]
    while todo:
        d, v = heapq.heappop(todo)
        if d > found[v]:
            continue
        for w, l in near[v]:
            if d + l < found.get(w, length):
                found[w] = d + l
                heapq.heappush(todo, (d + l, w))
    rings = {}
    for v, d in found.items():
        rings.setdefault(int(d / step), []).append(vs[v].co)
    line = [sum(rings[k], Vector()) / len(rings[k]) for k in sorted(rings)]
    for _ in range(3):
        line = [line[0]] + [(a + b * 2 + c) / 4 for a, b, c in zip(line, line[1:], line[2:])] + [line[-1]]
    return found, line[::-1]


def frames(line):
    out, side = [], None
    for i, p in enumerate(line):
        ahead = (line[min(i + 1, len(line) - 1)] - line[max(0, i - 1)]).normalized()
        if side is None:
            side = Vector((1, 0, 0))
        side = (side - ahead * side.dot(ahead)).normalized()
        out.append((p, side, ahead, side.cross(ahead)))
    return out


def rebend(obj, found, line, path, thick=1.):
    """Lays a traced limb along another curve, root first; thickness and length are kept."""
    lengths = [0]
    for a, b in zip(line, line[1:]):
        lengths.append(lengths[-1] + (b - a).length)
    fine = [Vector(p[:3]) for p in curve_points(path, 400)]
    run = [0]
    for a, b in zip(fine, fine[1:]):
        run.append(run[-1] + (b - a).length)
    stretch = run[-1] / lengths[-1]
    fresh, k = [], 0
    for want in lengths:
        while k < len(run) - 2 and run[k + 1] < want * stretch:
            k += 1
        t = (want * stretch - run[k]) / max(1e-9, run[k + 1] - run[k])
        fresh.append(fine[k].lerp(fine[k + 1], t))
    old, new = frames(line), frames(fresh)
    n = len(line)
    for index in found:
        v = obj.data.vertices[index]
        guess = min(n - 1, max(0, n - 1 - int(found[index] / (lengths[-1] / (n - 1)))))
        i = min(range(max(0, guess - 4), min(n, guess + 5)), key=lambda j: (v.co - old[j][0]).length_squared)
        out = Vector()
        total = 0
        for j in (i - 1, i, i + 1):  # Three frames share a point: no crease between two rings.
            if 0 <= j < n:
                p, x, y, z = old[j]
                d = v.co - p
                w = 1 / (1e-4 + d.dot(y) ** 2)
                q, a, b, c = new[j]
                out += (q + a * d.dot(x) * thick + b * d.dot(y) * stretch + c * d.dot(z) * thick) * w
                total += w
        v.co = out / total
    obj.data.update()
    return stretch


def bind(obj, verts, bone):
    """Gives these points to one bone alone."""
    verts = list(verts)
    for group in obj.vertex_groups:
        group.remove(verts)
    (obj.vertex_groups.get(bone) or obj.vertex_groups.new(name=bone)).add(verts, 1, 'REPLACE')


# ---------------------------------------------------------------- textures

def texture_nodes(mat):
    """(colour, metal-rough) image nodes of an imported glTF material."""
    shader = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')

    def image(socket):
        todo = [l.from_node for l in shader.inputs[socket].links]
        while todo:
            node = todo.pop()
            if node.type == 'TEX_IMAGE':
                return node
            todo += [l.from_node for i in node.inputs for l in i.links]
        return None
    return image('Base Color'), image('Roughness')


def grade(image, fn):
    """Runs fn(rgb array 0-1, sRGB values as painted) over a colour image."""
    import numpy as np
    w, h = image.size
    data = np.empty(w * h * 4, np.float32)
    image.pixels.foreach_get(data)
    data = data.reshape(-1, 4)
    data[:, :3] = np.clip(fn(data[:, :3]), 0, 1)
    image.pixels.foreach_set(data.ravel())
    image.update()


def paint_vertices(obj, image_of):
    """Point colours (linear) averaged from the texture under each corner. image_of: material index -> image."""
    import numpy as np
    me = obj.data
    uv = np.empty(len(me.loops) * 2, np.float32)
    me.uv_layers.active.data.foreach_get('uv', uv)
    uv = uv.reshape(-1, 2) % 1.0
    vert = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get('vertex_index', vert)
    slot = np.empty(len(me.loops), np.int32)
    for p in me.polygons:
        slot[p.loop_start:p.loop_start + p.loop_total] = p.material_index
    total, count = np.zeros((len(me.vertices), 3)), np.zeros(len(me.vertices))
    for index in np.unique(slot):
        image, tint = image_of(int(index))
        pick = slot == index
        if image is None:
            c = np.tile(np.array(tint[:3], np.float32), (pick.sum(), 1))
        else:
            w, h = image.size
            px = np.empty(w * h * 4, np.float32)
            image.pixels.foreach_get(px)
            px = px.reshape(h, w, 4)
            c = px[(uv[pick, 1] * (h - 1)).astype(int), (uv[pick, 0] * (w - 1)).astype(int), :3]
            c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4) * np.array(tint[:3])
        np.add.at(total, vert[pick], c)
        np.add.at(count, vert[pick], 1)
    colour = np.ones((len(me.vertices), 4), np.float32)
    colour[:, :3] = total / np.maximum(1, count)[:, None]
    layer = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    layer.data.foreach_set('color', colour.ravel())
    me.color_attributes.active_color = layer


def plain(obj, triangles):
    """A light body without texture seams: the collapse is free to go anywhere and point colours follow."""
    copy = obj.copy()
    copy.data = obj.data.copy()
    bpy.context.scene.collection.objects.link(copy)
    while copy.data.uv_layers:
        copy.data.uv_layers.remove(copy.data.uv_layers[0])
    copy.data.materials.clear()
    drop_crumbs(copy, .04)
    total = sum(len(p.vertices) - 2 for p in copy.data.polygons)
    mod = copy.modifiers.new('light', 'DECIMATE')
    mod.ratio, mod.use_collapse_triangulate = min(1, triangles / total), True
    mesh = bpy.data.meshes.new_from_object(copy.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    copy.modifiers.clear()
    copy.data = mesh
    for p in mesh.polygons:
        p.use_smooth = True
    return copy


def closed(painted, triangles, voxel):
    """A light body for the distance: one closed skin wrapped around every piece, coloured by the nearest point."""
    import numpy as np
    from mathutils.kdtree import KDTree
    copy = painted.copy()
    copy.data = painted.data.copy()
    bpy.context.scene.collection.objects.link(copy)
    bm = bmesh.new()  # An open cut has no inside: it would be hollowed out.
    bm.from_mesh(copy.data)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bm.to_mesh(copy.data)
    bm.free()
    for kind, more in (('REMESH', dict(mode='VOXEL', voxel_size=voxel)), ('SHRINKWRAP', dict(target=painted, wrap_method='NEAREST_SURFACEPOINT')), ('DECIMATE', {})):
        mod = copy.modifiers.new(kind, kind)
        for key, value in more.items():
            setattr(mod, key, value)
        if kind == 'DECIMATE':
            mod.ratio, mod.use_collapse_triangulate = min(1, triangles / sum(len(p.vertices) - 2 for p in copy.data.polygons)), True
        mesh = bpy.data.meshes.new_from_object(copy.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        copy.modifiers.clear()
        copy.data = mesh
    old = painted.data
    colours = np.empty(len(old.vertices) * 4, np.float32)
    old.color_attributes['Color'].data.foreach_get('color', colours)
    colours = colours.reshape(-1, 4)
    tree = KDTree(len(old.vertices))
    for v in old.vertices:
        tree.insert(v.co, v.index)
    tree.balance()
    out = np.ones((len(mesh.vertices), 4), np.float32)
    for v in mesh.vertices:
        near = [i for _, i, _ in tree.find_n(v.co, 5)]
        out[v.index, :3] = colours[near, :3].mean(0)
    for layer in list(mesh.color_attributes):
        mesh.color_attributes.remove(layer)
    layer = mesh.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    layer.data.foreach_set('color', out.ravel())
    mesh.color_attributes.active_color = layer
    mesh.materials.clear()
    for p in mesh.polygons:
        p.use_smooth = True
    return copy


def drop_crumbs(obj, size=None):
    """Loose pieces smaller than `size` metres cost triangles nobody sees. Without a size, only the largest piece stays."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    seen, dead, pieces = set(), [], []
    for start in bm.verts:
        if start in seen:
            continue
        piece, todo = [], [start]
        seen.add(start)
        while todo:
            v = todo.pop()
            piece.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen:
                    seen.add(w)
                    todo.append(w)
        spans = [max(v.co[i] for v in piece) - min(v.co[i] for v in piece) for i in range(3)]
        pieces.append((len(piece), piece))
        if size and max(spans) < size:
            dead += piece
    if not size:
        dead = [v for _, piece in sorted(pieces, key=lambda p: -p[0])[1:] for v in piece]
    bmesh.ops.delete(bm, geom=dead, context='VERTS')
    bm.to_mesh(obj.data)
    bm.free()


def bake_atlas(source, light, size, name, reach=.05, samples=8, face=None):
    """face: height above which the texture is twice as fine, for a head seen close up.

    Own texture set for a light body, read from the full one: colour darkened in its folds, normals, metal-rough."""
    import numpy as np
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active = light
    light.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.004)
    if face is not None:
        bm = bmesh.from_edit_mesh(light.data)
        uv = bm.loops.layers.uv.verify()
        for f in bm.faces:
            for l in f.loops:
                l.uv_select_vert = True
                if f.calc_center_median().z > face:
                    l[uv].uv *= 2
        bmesh.update_edit_mesh(light.data)
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.pack_islands(rotate=True, margin=.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    light.data.materials.append(mat)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    target = nodes.new('ShaderNodeTexImage')
    nodes.active = target
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.samples = 'CYCLES', samples
    sc.render.bake.use_selected_to_active, sc.render.bake.cage_extrusion, sc.render.bake.max_ray_distance = True, reach, reach * 2.5
    sc.render.bake.margin = 6
    source.hide_render = light.hide_render = False
    others = [o for o in bpy.data.objects if o.type == 'MESH' and o not in (source, light)]
    for o in others:
        o.hide_render = True
    source.select_set(True)

    def bake(kind, raw, **more):
        image = bpy.data.images.new(f'{name}-{kind.lower()}-{raw}', size, size, float_buffer=False)
        image.colorspace_settings.name = 'Non-Color' if raw else 'sRGB'
        target.image = image
        bpy.ops.object.bake(type=kind, **more)
        return image
    # Colour and metal-rough go through the emission so that light never enters them.
    maps = {}
    for which in ('colour', 'orm'):
        undo = []
        for m in source.data.materials:
            tree = m.node_tree
            out = next(n for n in tree.nodes if n.type == 'OUTPUT_MATERIAL')
            shader = next(n for n in tree.nodes if n.type == 'BSDF_PRINCIPLED')
            emit = tree.nodes.new('ShaderNodeEmission')
            made = [emit]

            def feed(name, to):
                socket = shader.inputs[name]
                if socket.links:
                    tree.links.new(socket.links[0].from_socket, to)
                elif to.type == 'RGBA':
                    to.default_value = socket.default_value
                else:
                    to.default_value = socket.default_value
            if which == 'colour':
                feed('Base Color', emit.inputs['Color'])
            else:
                pack = tree.nodes.new('ShaderNodeCombineColor')
                made.append(pack)
                pack.inputs[0].default_value = 1
                feed('Roughness', pack.inputs[1])
                feed('Metallic', pack.inputs[2])
                tree.links.new(pack.outputs[0], emit.inputs['Color'])
            tree.links.new(emit.outputs[0], out.inputs['Surface'])
            undo.append((tree, made, shader, out))
        maps[which] = bake('EMIT', which == 'orm')
        for tree, made, shader, out in undo:
            tree.links.new(shader.outputs[0], out.inputs['Surface'])
            for node in made:
                tree.nodes.remove(node)
    maps['normal'] = bake('NORMAL', True, normal_space='TANGENT')
    sc.cycles.samples = 24
    shade = bake('AO', True)
    w = size * size * 4
    a, c = np.empty(w, np.float32), np.empty(w, np.float32)
    shade.pixels.foreach_get(a)
    maps['colour'].pixels.foreach_get(c)
    a = np.clip(.35 + .75 * a.reshape(-1, 4), 0, 1)
    c = c.reshape(-1, 4)
    # Red of the metal-rough map is 1 wherever a ray found the full body: what it missed (thin noses, ears) takes its nearest neighbour.
    from scipy.ndimage import distance_transform_edt
    found, bent = np.empty(w, np.float32), np.empty(w, np.float32)
    maps['orm'].pixels.foreach_get(found)
    maps['normal'].pixels.foreach_get(bent)
    found, bent = found.reshape(-1, 4), bent.reshape(-1, 4)
    lost = found[:, 0].reshape(size, size) < .5
    if lost.any() and not lost.all():
        near = distance_transform_edt(lost, return_distances=False, return_indices=True)
        near = (near[0] * size + near[1]).ravel()
        c, a, found = c[near], a[near], found[near]
        bent[lost.ravel()] = (.5, .5, 1, 1)
        for kind, data in (('orm', found), ('normal', bent)):
            maps[kind].pixels.foreach_set(data.ravel())
            maps[kind].update()
    c[:, :3] *= a[:, :3]
    maps['colour'].pixels.foreach_set(c.ravel())
    maps['colour'].update()
    for o in others:
        o.hide_render = False
    shader = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
    target.image = maps['colour']
    links.new(target.outputs['Color'], shader.inputs['Base Color'])
    orm = nodes.new('ShaderNodeTexImage')
    orm.image = maps['orm']
    split = nodes.new('ShaderNodeSeparateColor')
    links.new(orm.outputs['Color'], split.inputs[0])
    links.new(split.outputs['Green'], shader.inputs['Roughness'])
    links.new(split.outputs['Blue'], shader.inputs['Metallic'])
    nt = nodes.new('ShaderNodeTexImage')
    nt.image = maps['normal']
    bump = nodes.new('ShaderNodeNormalMap')
    links.new(nt.outputs['Color'], bump.inputs['Color'])
    links.new(bump.outputs['Normal'], shader.inputs['Normal'])
    return maps


def carried(objs, bone):
    """Sculpted pieces that move with one bone: what a hand holds, what a back carries."""
    for obj in objs:
        obj.vertex_groups.new(name=bone).add(range(len(obj.data.vertices)), 1, 'REPLACE')
    return objs


def mark_limbs(body, levels_):
    """Writes on every level what the walk may move: 1 an arm, -1 a leg, 0 the trunk. Read on the skeleton the body came from."""
    from mathutils.kdtree import KDTree
    names = {g.index: g.name for g in body.vertex_groups}
    sign = {i: 1 if n.endswith(('Arm', 'ForeArm', 'Hand')) else -1 if n.endswith(('UpLeg', 'Leg', 'Foot', 'ToeBase')) else 0 for i, n in names.items()}
    known = []
    for v in body.data.vertices:
        total = sum(g.weight for g in v.groups)
        if total > .2:
            known.append((v.co.copy(), sum(g.weight * sign[g.group] for g in v.groups) / total))
    if not known or not any(w for _, w in known):
        return
    tree = KDTree(len(known))
    for i, (co, _) in enumerate(known):
        tree.insert(co, i)
    tree.balance()
    for obj in levels_:
        layer = obj.data.attributes.new('_LIMB', 'FLOAT', 'POINT')
        for v in obj.data.vertices:
            near = tree.find_n(v.co, 4)
            total = sum(1 / (d + .002) for *_, d in near)
            layer.data[v.index].value = sum(known[i][1] / (d + .002) for _, i, d in near) / total


def finish(path, body, name, counts=(20000, 7000, 3200, 1300, 480), atlas=512, texture=1024, whole=False, far=None, face=None):
    """The five levels of a battle body: two on the full textures, one on its own atlas, two on point colours.

    whole: the body is assembled from several materials; one new texture set replaces them all.
    far: objects added to the two distant levels only, the trade of a soldier drawn larger than life."""
    if whole:
        first = plain(body, counts[0])
        bake_atlas(body, first, texture, f'{name}-full', face=face)
        full = [first] + levels(first, counts[1:2])
        full[1].name = 'level-1'
    else:
        full = levels(body, counts[:2])
    near = plain(body, counts[2])
    bake_atlas(body, near, atlas, f'{name}-crowd', reach=.09)
    painted = body.copy()
    painted.data = body.data.copy()
    bpy.context.scene.collection.objects.link(painted)

    if whole:  # Point colours are read from the texture just made, through the finest body.
        bpy.data.objects.remove(painted)
        painted = full[0].copy()
        painted.data = full[0].data.copy()
        bpy.context.scene.collection.objects.link(painted)
    picture = texture_nodes(painted.data.materials[0])[0].image
    paint_vertices(painted, lambda slot: (picture, (1, 1, 1)))
    lo, hi = bounds([painted])
    small = min(1, max(hi - lo) / 3)
    light = [closed(painted, count, voxel * small) for count, voxel in zip(counts[3:], (.045, .06))]
    skin = bpy.data.materials.new(f'{name}-far')
    skin.use_nodes = True
    shader = next(n for n in skin.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    paint = skin.node_tree.nodes.new('ShaderNodeVertexColor')
    paint.layer_name = 'Color'
    skin.node_tree.links.new(paint.outputs[0], shader.inputs['Base Color'])
    for o in light:
        o.data.materials.append(skin)
    for extra in far or []:
        for i, o in enumerate(light):
            piece = extra.copy()
            piece.data = extra.data.copy()
            piece.data.materials.append(skin)
            bpy.context.scene.collection.objects.link(piece)
            bpy.ops.object.select_all(action='DESELECT')
            piece.select_set(True)
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.join()
        bpy.data.objects.remove(extra)
    out = full + [near] + light
    mark_limbs(body, out)
    bpy.data.objects.remove(painted)
    bpy.data.objects.remove(body)
    shrink_images(texture)
    for i, o in enumerate(out):
        o.name = o.data.name = f'level-{i}'
    export(path, out)
    return out


# ---------------------------------------------------------------- sculpting

def material(name, colour, rough=.6, metal=0., vary=.25, scale=6., bump=.25, fine=40., second=None):
    """A covering with two sizes of noise in its colour and relief. colour, second: sRGB hex."""
    def linear(value):
        out = []
        for shift in (16, 8, 0):
            c = (value >> shift & 255) / 255
            out.append(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)
        return (*out, 1)
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    n, l = tree.nodes, tree.links
    shader = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    shader.inputs['Metallic'].default_value = metal
    coords = n.new('ShaderNodeTexCoord')

    def noise(size, detail):
        node = n.new('ShaderNodeTexNoise')
        node.inputs['Scale'].default_value, node.inputs['Detail'].default_value = size, detail
        l.new(coords.outputs['Object'], node.inputs['Vector'])
        return node.outputs[0]
    big, small = noise(scale, 6), noise(fine, 4)
    ramp = n.new('ShaderNodeValToRGB')
    base = linear(colour)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .32, .68
    ramp.color_ramp.elements[0].color = tuple(c * (1 - vary) for c in base[:3]) + (1,)
    ramp.color_ramp.elements[1].color = linear(second) if second is not None else tuple(min(1, c * (1 + vary)) for c in base[:3]) + (1,)
    l.new(big, ramp.inputs[0])
    l.new(ramp.outputs[0], shader.inputs['Base Color'])
    spread = n.new('ShaderNodeMapRange')
    spread.inputs[3].default_value, spread.inputs[4].default_value = max(.05, rough - .14), min(1, rough + .14)
    l.new(small, spread.inputs[0])
    l.new(spread.outputs[0], shader.inputs['Roughness'])
    relief = n.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = bump, .02
    l.new(small, relief.inputs['Height'])
    l.new(relief.outputs[0], shader.inputs['Normal'])
    return mat


def shape(name, verts, faces, mat=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.validate()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = smooth
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    return obj


def curve_points(points, count):
    """Catmull-Rom through rows of numbers (position, radii...), `count` samples."""
    rows = [list(p) for p in points]
    rows = [[2 * a - b for a, b in zip(rows[0], rows[1])]] + rows + [[2 * a - b for a, b in zip(rows[-1], rows[-2])]]
    out = []
    spans = len(rows) - 3
    for i in range(count):
        t = i / (count - 1) * spans
        k = min(spans - 1, int(t))
        t -= k
        p0, p1, p2, p3 = rows[k:k + 4]
        out.append([.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(p0, p1, p2, p3)])
    return out


def limb(name, points, mat=None, sides=16, count=None, up=(0, 0, 1), profile=None):
    """A tapering tube. points: (x, y, z, r) or (x, y, z, rx, ry). profile(angle, t) scales the radius."""
    rows = [list(p) + [p[3]] if len(p) == 4 else list(p) for p in points]
    rows = curve_points(rows, count or max(8, len(rows) * 5))
    verts, faces = [], []
    side = None
    for i, row in enumerate(rows):
        here = Vector(row[:3])
        ahead = (Vector(rows[min(i + 1, len(rows) - 1)][:3]) - Vector(rows[max(0, i - 1)][:3])).normalized()
        if side is None:
            side = ahead.cross(Vector(up))
            if side.length < .05:
                side = ahead.cross(Vector((0, 1, 0)))
        side = (side - ahead * side.dot(ahead)).normalized()
        other = side.cross(ahead)
        for s in range(sides):
            a = s / sides * math.tau
            k = profile(a, i / (len(rows) - 1)) if profile else 1
            verts.append(here + side * math.cos(a) * max(1e-4, row[3]) * k + other * math.sin(a) * max(1e-4, row[4]) * k)
    n = len(rows)
    for i in range(n - 1):
        for s in range(sides):
            a, b = i * sides + s, i * sides + (s + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    faces.append(tuple(range(sides)))
    faces.append(tuple(range((n - 1) * sides, n * sides)))
    return shape(name, verts, faces, mat)


def ball(name, centre, radii, mat=None, turn=(0, 0, 0), detail=24):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=detail, v_segments=detail // 2 + 2, radius=1)
    spin = Matrix.Rotation(turn[2], 4, 'Z') @ Matrix.Rotation(turn[1], 4, 'Y') @ Matrix.Rotation(turn[0], 4, 'X')
    bm.transform(Matrix.Translation(Vector(centre)) @ spin @ Matrix.Diagonal((*radii, 1)))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return obj


def block(name, centre, size, mat=None, turn=(0, 0, 0), bevel=.2, taper=1.):
    """A machined box: every edge is rounded, `taper` narrows its top."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        if v.co.z > 0:
            v.co.x *= taper
            v.co.y *= taper
    spin = Matrix.Rotation(turn[2], 4, 'Z') @ Matrix.Rotation(turn[1], 4, 'Y') @ Matrix.Rotation(turn[0], 4, 'X')
    bm.transform(Matrix.Diagonal((*size, 1)))
    if bevel:
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(size) * bevel, segments=3, profile=.6, affect='EDGES')
    bm.transform(Matrix.Translation(Vector(centre)) @ spin)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(obj)
    if mat:
        me.materials.append(mat)
    return obj


def rod(name, a, b, r, mat=None, r2=None, sides=20):
    a, b = Vector(a), Vector(b)
    axis = (b - a)
    side = axis.cross(Vector((0, 0, 1)))
    if side.length < 1e-4:
        side = axis.cross(Vector((0, 1, 0)))
    side.normalize()
    other = side.cross(axis.normalized())
    verts = [p + (side * math.cos(i / sides * math.tau) + other * math.sin(i / sides * math.tau)) * q for p, q in ((a, r), (b, r2 or r)) for i in range(sides)]
    faces = [(i, (i + 1) % sides, sides + (i + 1) % sides, sides + i) for i in range(sides)] + [tuple(range(sides)), tuple(range(sides, 2 * sides))]
    obj = shape(name, verts, faces, mat, smooth=False)
    for p in obj.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return obj


def apply(obj, kind, **more):
    mod = obj.modifiers.new(kind, kind)
    for key, value in more.items():
        setattr(mod, key, value)
    mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    obj.modifiers.clear()
    obj.data = mesh
    return obj


def join(objs, name=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    if name:
        objs[0].name = name
    return objs[0]


def fuse(objs, voxel, mat, smooth=6, name='fused'):
    """Several lumps become one skin, as clay would."""
    body = join(objs, name)
    body.data.materials.clear()
    apply(body, 'REMESH', mode='VOXEL', voxel_size=voxel)
    if smooth:
        apply(body, 'SMOOTH', factor=.5, iterations=smooth)
    body.data.materials.clear()
    body.data.materials.append(mat)
    for p in body.data.polygons:
        p.use_smooth = True
    return body


def carve(obj, height):
    """Moves each point along its normal by height(position, normal) metres."""
    me = obj.data
    moves = [(v.co + v.normal * height(v.co, v.normal)) for v in me.vertices]
    for v, p in zip(me.vertices, moves):
        v.co = p
    me.update()
    return obj


def stamp(obj, name, colour):
    """Point colours for a far cue made of plain shapes."""
    me = obj.data
    me.materials.clear()
    layer = me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT')
    for item in layer.data:
        item.color = (*colour, 1)
    return obj
