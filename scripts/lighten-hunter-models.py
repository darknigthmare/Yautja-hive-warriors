"""Lighter copies of the hunters' own models: textures at most 2048 px in WebP, geometry, skin and joints byte for byte.

python3 scripts/lighten-hunter-models.py    writes public/models/<name>-web.glb beside each source and points the manifest at it.
The sources stay in the repository: the Blender scripts read them."""
import hashlib
import io
import json
import struct
import subprocess
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'js/graphics/GeneratedAssetManifest.js'
KEYS = [f'{name}{part}' for name in ('jungle_hunter', 'city_hunter', 'feral_predator', 'wolf_predator', 'alpha_predator', 'samurai_predator', 'viking_predator') for part in ('', '_biomask')]
SIDE, QUALITY = 2048, 90


def lighten(source):
    data = source.read_bytes()
    size = struct.unpack('<I', data[12:16])[0]
    gltf, start = json.loads(data[20:20 + size]), 28 + size
    images = {image['bufferView']: image for image in gltf['images']}
    out = bytearray()
    for index, view in enumerate(gltf['bufferViews']):
        at = start + view.get('byteOffset', 0)
        chunk = data[at:at + view['byteLength']]
        if index in images:
            picture = Image.open(io.BytesIO(chunk))
            picture = picture.convert('RGBA' if 'A' in picture.getbands() and picture.getchannel('A').getextrema()[0] < 255 else 'RGB')
            if max(picture.size) > SIDE:
                picture = picture.resize([round(edge * SIDE / max(picture.size)) for edge in picture.size], Image.LANCZOS)
            packed = io.BytesIO()
            picture.save(packed, 'WEBP', quality=QUALITY, method=6)
            chunk = packed.getvalue()
            images[index]['mimeType'] = 'image/webp'
        out += bytes(-len(out) % 4)
        view['byteOffset'], view['byteLength'] = len(out), len(chunk)
        out += chunk
    out += bytes(-len(out) % 4)
    gltf['buffers'] = [{'byteLength': len(out)}]
    for texture in gltf['textures']:
        texture['extensions'] = {**texture.get('extensions', {}), 'EXT_texture_webp': {'source': texture.pop('source')}}
    for field in ('extensionsUsed', 'extensionsRequired'):
        gltf[field] = sorted({*gltf.get(field, []), 'EXT_texture_webp'})
    head = json.dumps(gltf, separators=(',', ':')).encode()
    head += b' ' * (-len(head) % 4)
    return b'glTF' + struct.pack('<II', 2, 28 + len(head) + len(out)) + struct.pack('<I', len(head)) + b'JSON' + head + struct.pack('<I', len(out)) + b'BIN\0' + bytes(out)


def main():
    code = "import('./js/graphics/GeneratedAssetManifest.js').then(m=>console.log(JSON.stringify(m.GENERATED_ASSETS)))"
    entries = json.loads(subprocess.run(['node', '-e', code], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    text = MANIFEST.read_text()
    for key in KEYS:
        entry = entries.get(key)
        if not entry or entry['url'].endswith('-web.glb'):
            continue
        source = ROOT / 'public' / entry['url'].lstrip('/')
        target = source.with_name(source.stem + '-web.glb')
        light = lighten(source)
        target.write_bytes(light)
        old, new = hashlib.sha256(source.read_bytes()).hexdigest(), hashlib.sha256(light).hexdigest()
        assert old == entry['sha256'], key
        text = text.replace(entry['url'] + '"', '/models/' + target.name + '"').replace(old, new)
        print(f'{key}: {source.stat().st_size / 1e6:.1f} -> {len(light) / 1e6:.1f} MB  {old[:12]} -> {new[:12]}')
    MANIFEST.write_text(text)


main()
