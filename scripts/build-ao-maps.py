"""Ambient occlusion of the photographic surfaces, worked out from their own normal maps (numpy, Pillow).
Slopes are integrated into a height (Frankot-Chellappa, which tiles), then each texel is compared with its surroundings."""
import numpy as np
from PIL import Image
FOLDER = 'public/assets/textures/'
for name in ['xeno-hive-resin', 'jungle-basalt-stone', 'colony-steel-grate', 'volcanic-ash-soil', 'jungle-ancient-bark', 'sawn-timber-wood']:
    n = np.asarray(Image.open(f'{FOLDER}{name}-normal.png').convert('RGB').resize((1024, 1024)), float) / 127.5 - 1
    z = np.maximum(n[..., 2], .2); p, q = -n[..., 0] / z, n[..., 1] / z  # green points up the image
    p -= p.mean(); q -= q.mean()
    u, v = np.meshgrid(np.fft.fftfreq(1024) * 2 * np.pi, np.fft.fftfreq(1024) * 2 * np.pi); d = u * u + v * v; d[0, 0] = 1
    H = (-1j * u * np.fft.fft2(p) - 1j * v * np.fft.fft2(q)) / d; H[0, 0] = 0
    ao = np.zeros((1024, 1024)); h = np.fft.ifft2(H).real
    for radius in (3, 9, 27):  # a hollow lies below its blurred surroundings
        blur = np.fft.ifft2(H * np.exp(-d * radius * radius / 2)).real; ao += np.maximum(0, blur - h) / radius
    ao /= np.percentile(ao, 98) + 1e-6
    Image.fromarray((255 * (1 - .72 * np.clip(ao, 0, 1) ** .8)).astype('uint8')).save(f'{FOLDER}{name}-ao.jpg', quality=82)
    print(name, round(float(1 - .72 * np.clip(ao, 0, 1).mean()), 2))
