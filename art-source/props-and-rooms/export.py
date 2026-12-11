"""Rebuild the game artwork using Blender 4.3, Pillow and NumPy.

Example: python export.py all --output-dir ../../dist/assets
"""

import argparse
import os
from pathlib import Path
import subprocess
import tempfile

import numpy as np
from PIL import Image, ImageFilter


HERE = Path(__file__).resolve().parent
ITEMS = ("script", "glass", "rain", "paper")


def render(blender, threads, script, png_dir, *script_options):
    command = [
        blender, "--background", "--threads", str(threads), "--python-exit-code", "1",
        "--python", str(HERE / script), "--", *script_options, "--output-dir", str(png_dir),
    ]
    subprocess.run(command, check=True)


def encode_item(source, output):
    with Image.open(source) as rendered:
        silhouette = rendered.convert("RGBA")
    box = silhouette.getchannel("A").getbbox()
    if not box:
        raise ValueError(f"The render has no visible model: {source}")
    item = silhouette.crop(box)
    item.thumbnail((216, 216), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (240, 240))
    canvas.alpha_composite(item, ((240 - item.width) // 2, (240 - item.height) // 2))
    canvas.save(output, "WEBP", quality=95, method=6)


def encode_room(source, output):
    with Image.open(source) as rendered:
        frame = rendered.convert("RGB")
    frame = Image.blend(frame, frame.filter(ImageFilter.MedianFilter(3)), 0.64)
    pixels = np.asarray(frame, dtype=np.float32) / 255
    height, width = pixels.shape[:2]
    y, x = np.mgrid[:height, :width]
    distance = ((x / width - 0.54) * 1.55) ** 2 + ((y / height - 0.5) * 1.10) ** 2
    vignette = (1 - 0.29 * np.minimum(1.3, distance))[:, :, None]
    grade = np.maximum(0, pixels - 0.016) ** 1.075 * 1.06 * vignette
    image = Image.fromarray((np.clip(grade, 0, 1) * 255 + 0.5).astype("uint8"))
    image.save(output, "WEBP", quality=92, method=5)


def main():
    parser = argparse.ArgumentParser(description="Render and encode theatre rooms and evidence.")
    parser.add_argument("group", choices=("all", "inventory", "costume", "archive"))
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--blender", default="blender", help="Blender executable on PATH or its full path")
    parser.add_argument("--threads", type=int, default=min(6, os.cpu_count() or 1))
    options = parser.parse_args()
    if options.threads < 1:
        parser.error("--threads must be at least one")
    options.output_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as directory:
        pngs = Path(directory)
        if options.group in ("all", "inventory"):
            render(options.blender, options.threads, "inventory.py", pngs)
            for item in ITEMS:
                name = "item-" + item
                encode_item(pngs / (name + ".png"), options.output_dir / (name + ".webp"))

        for room in ("costume", "archive"):
            if options.group in ("all", room):
                render(options.blender, options.threads, "rooms.py", pngs, room)
                encode_room(pngs / (room + ".png"), options.output_dir / (room + ".webp"))


if __name__ == "__main__":
    main()
