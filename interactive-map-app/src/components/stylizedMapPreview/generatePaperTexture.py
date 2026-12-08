"""
Generates a seamless paper texture to give the map
a natural, printed appearance.

Requires Python, NumPy and Pillow to regenerate the texture.

The browser only loads the generated paper-grain.webp.
This script does not need to run when the website is running.
"""


from pathlib import Path
import hashlib
import json
import numpy as np
from PIL import Image, __version__ as pillow_version

SIZE = 512
SEED = 4701
CONTRAST = 32
WEIGHTS = {'tooth': .52, 'absorption': .17, 'broad': .03, 'fibers': .28}
HERE = Path(__file__).resolve().parent


def generate():
    rng = np.random.default_rng(SEED)
    fy, fx = np.meshgrid(np.fft.fftfreq(SIZE), np.fft.fftfreq(SIZE), indexing='ij')

    def field(length, width, angle=0):
        # Periodic Fourier fields join naturally on all four tile edges.
        along = fx*np.cos(angle) + fy*np.sin(angle)
        across = -fx*np.sin(angle) + fy*np.cos(angle)
        spectrum = np.fft.fft2(rng.standard_normal((SIZE, SIZE)))
        smooth = np.exp(-2*np.pi**2*((along*length)**2 + (across*width)**2))
        values = np.fft.ifft2(spectrum*smooth).real
        return (values-values.mean()) / values.std()

    tooth = field(.60, .60)
    # Paper has fine tooth and short fibres, not hard-edged pigment clumps.
    absorption = field(3.2, 3.2)
    broad = field(14, 14)
    fibers = sum(field(4, .55, angle) for angle in (0, np.pi/3, 2*np.pi/3)) / np.sqrt(3)
    surface = (WEIGHTS['tooth']*tooth + WEIGHTS['absorption']*absorption
               + WEIGHTS['broad']*broad + WEIGHTS['fibers']*fibers)
    surface -= surface.mean()
    surface /= surface.std()
    # Mid-gray is neutral under soft-light, so this adds grain rather than sepia.
    pixels = np.uint8(np.clip(128 + CONTRAST*surface, 30, 226))
    output = HERE/'textures'
    output.mkdir(exist_ok=True)
    texture = output/'paper-grain.webp'
    Image.fromarray(pixels).convert('RGB').save(texture, lossless=True, method=6)
    metadata = {
        'kind': 'Original procedural decorative paper; no geographic or depth data',
        'license': 'Original project-generated asset; no third-party texture used',
        'size': [SIZE, SIZE], 'seed': SEED, 'contrast': CONTRAST,
        'method': 'Periodic fine tooth, short fibres, soft absorption; no nonlinear pigment clumps',
        'weights': WEIGHTS,
        'fieldScalesPixels': {'tooth': .60, 'absorption': 3.2, 'broad': 14, 'fiberLength': 4, 'fiberWidth': .55},
        'rendering': 'Native-size CSS repeat; camera-linked translation, compensated zoom, one soft-light blend',
        'sha256': hashlib.sha256(texture.read_bytes()).hexdigest(),
        'tools': {'numpy': np.__version__, 'pillow': pillow_version},
    }
    (output/'paper-grain-metadata.json').write_text(json.dumps(metadata, indent=2)+'\n', encoding='utf-8')
    print(f'Generated {SIZE} x {SIZE} paper grain: {texture.stat().st_size:,} bytes')


if __name__ == '__main__':
    generate()
