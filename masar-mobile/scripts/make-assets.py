#!/usr/bin/env python3
"""
Generate the Capacitor icon and splash source images from the brand logo.

  assets/icon.png    1024 x 1024
  assets/splash.png  2732 x 2732

Then run: npx capacitor-assets generate
"""
from PIL import Image, ImageDraw, ImageFilter
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'assets')
LOGO = os.path.join(ROOT, 'public', 'assets', 'img', 'logo.png')
os.makedirs(ASSETS, exist_ok=True)

logo = Image.open(LOGO).convert('RGBA')
GOLD = (201, 162, 39)


def gradient(size, top, bottom):
    w, h = size
    strip = Image.new('RGB', (1, h))
    px = strip.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
    return strip.resize((w, h)).convert('RGBA')


def glow(size, color, radius, alpha):
    w, h = size
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    cx, cy = w // 2, h // 2
    draw.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=(*color, alpha))
    return layer.filter(ImageFilter.GaussianBlur(radius // 2))


def make(size, filename, width_ratio, framed):
    canvas = gradient((size, size), (6, 25, 18), (13, 52, 39))
    canvas.alpha_composite(glow((size, size), GOLD, int(size * 0.42), 62))

    if framed:
        pad = int(size * 0.045)
        draw = ImageDraw.Draw(canvas)
        draw.rounded_rectangle(
            [pad, pad, size - pad, size - pad],
            radius=int(size * 0.16),
            outline=(*GOLD, 150),
            width=max(2, int(size * 0.004)),
        )

    width = int(size * width_ratio)
    height = int(width * logo.height / logo.width)
    scaled = logo.resize((width, height), Image.LANCZOS)
    x = (size - width) // 2
    y = int(size * 0.30) if framed else (size - height) // 2
    canvas.alpha_composite(scaled, (x, y))

    out = os.path.join(ASSETS, filename)
    canvas.convert('RGB').save(out, 'PNG', optimize=True)
    print(f'{filename}: {size}x{size}, {os.path.getsize(out) // 1024} KB')


make(1024, 'icon.png', 0.86, framed=True)
make(2732, 'splash.png', 0.66, framed=False)
