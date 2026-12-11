"""Finish one or more rendered PNGs with Pillow and NumPy.

Run python finish_scene.py title --output-dir renders after rendering the scene."""
from PIL import Image, ImageEnhance, ImageFilter
from pathlib import Path
import argparse
import numpy as np
parser = argparse.ArgumentParser(description='Apply the stage lighting grade and encode WebP images.')
parser.add_argument('scenes', nargs='+', choices=('title', 'stage', 'props', 'ending'))
parser.add_argument('--output-dir', type=Path, default=Path('renders'), help='Input PNG and output WebP directory (default: ./renders)')
args = parser.parse_args()
p = args.output_dir
for k in args.scenes:
    im = Image.open(p / (k + '.png')).convert('RGB')
    im = im.resize((1440, 810), Image.Resampling.LANCZOS)
    w, h = im.size
    yy, xx = np.mgrid[:h, :w]
    xx = xx / w
    yy = yy / h
    a = np.asarray(im, dtype='float32') / 255
    # Thin illumination in the air in front of the miniature; lamps get a bloom.
    luma = a @ np.array([0.28, 0.59, 0.13], dtype='float32')
    acc = a.copy()
    tot = np.ones_like(luma)
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            if not dx and (not dy):
                continue
            nb = np.roll(a, (dy, dx), axis=(0, 1))
            difference = np.roll(luma, (dy, dx), axis=(0, 1)) - luma
            weight = np.exp(-((dy * dy + dx * dx) / 3.4 + difference * difference / 0.0065))
            acc += nb * weight[:, :, None]
            tot += weight
    a = a * 0.17 + acc / tot[:, :, None] * 0.83
    s = np.maximum(np.max(a, axis=2) - 0.57, 0) * 2.1
    light = np.asarray(Image.fromarray(np.uint8(np.minimum(s, 1) * 255)).filter(ImageFilter.GaussianBlur(10))) / 255
    a += light[:, :, None] * np.array([0.088, 0.067, 0.03])
    beam = np.zeros_like(xx)
    for offset, width, weight in [(-0.126, 0.02, 0.2), (-0.088, 0.013, 0.34), (-0.06, 0.021, 0.2), (-0.018, 0.009, 0.16), (0.006, 0.015, 0.3), (0.034, 0.005, 0.08), (0.066, 0.031, 0.35)]:
        center = 0.868 + offset - (yy + 0.11) * 0.31
        beam += np.exp(-((xx - center) / (width * (1 + 0.75 * yy))) ** 2) * weight
    beam *= np.exp(-np.maximum(0, yy - 0.37) * 4.5) * (1 - np.exp(-np.maximum(0, yy + 0.1) * 3))
    if k == 'props':
        beam *= 0.39
    a += beam[:, :, None] * np.array([0.15, 0.113, 0.066])
    vig = np.minimum(0.17, 0.095 * (2 * xx - 1) ** 4 + 0.105 * (2 * yy - 1) ** 4)
    a *= 1 - vig[:, :, None]
    if k in ['title', 'ending']:
        a[:, :, 0] *= 1.035
        a[:, :, 2] *= 0.99
    out = Image.fromarray(np.uint8(np.clip(a * 255, 0, 255)), 'RGB')
    out = ImageEnhance.Color(out).enhance(1.11)
    out.save(p / (k + '.webp'), quality=90, method=6)
