"""Writes public/assets/decor/kit.bin + kit.json, read by js/graphics/DecorKit.js.
Usage: python scripts/blender/decor.py [piece…]   (all pieces, or the named ones replaced)"""
import json
import sys
from pathlib import Path

import numpy as np
from decorlib import PIECES, Kit
import decor_pieces  # noqa: F401  the drawings

OUT = Path(__file__).resolve().parents[2] / 'public/assets/decor'


def pack(name):
    surface, cap, draw = PIECES[name]
    kit = Kit(surface, cap)
    draw(kit)
    out, index, solid, far = kit.bake()
    assert len(out) < 65536, (name, len(out))
    low, high = out[:, :3].min(0), out[:, :3].max(0)
    reach = float(np.abs(out[:, :3]).max()) or 1
    dtype = np.dtype([('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('l', 'u1', 4)])
    rows = np.zeros(len(out), dtype)
    rows['p'][:, :3] = np.round(out[:, :3] / reach * 32767)
    rows['n'][:, :3] = np.round(out[:, 3:6] * 127)
    rows['c'][:, :3] = np.round(out[:, 6:9] * 255); rows['c'][:, 3] = 255
    rows['l'][:, :3] = np.round(out[:, 9:12] * 255)
    data = rows.tobytes() + index.astype('<u2').tobytes()
    data += b'\0' * (-len(data) % 4)
    print(name, len(index) // 3, 'triangles', far // 3, 'from afar', len(data) // 1024, 'KB', [round(float(v), 2) for v in (*low, *high)], flush=True)
    return dict(surface=surface, reach=reach, vertices=len(out), indices=len(index), solid=solid, far=far, min=[round(float(v), 3) for v in low], max=[round(float(v), 3) for v in high]), data


if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    OUT.mkdir(parents=True, exist_ok=True)
    head, body = OUT / 'kit.json', OUT / 'kit.bin'
    old = json.loads(head.read_text()) if head.exists() else {}
    raw = body.read_bytes() if body.exists() else b''
    wanted = [n for n in PIECES if not sys.argv[1:] or any(n.startswith(a) for a in sys.argv[1:])]
    with ProcessPoolExecutor(4) as pool:
        made = dict(zip(wanted, pool.map(pack, wanted)))
    blob, table = b'', {}
    for name in PIECES:
        info, data = made.get(name) or (old[name], raw[old[name]['offset']:old[name]['offset'] + old[name]['bytes']])
        table[name] = {**info, 'offset': len(blob), 'bytes': len(data)}
        blob += data
    body.write_bytes(blob)
    head.write_text(json.dumps(table, separators=(',', ':')))
    print(len(table), 'pieces', len(blob) // 1024, 'KB')
