"""Assemble a letter-only review board from an explicitly selected private key."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("key", type=Path)
    parser.add_argument("board", type=Path)
    args = parser.parse_args()
    key = json.loads(args.key.read_text())["letters"]
    if not key or list(key) != [chr(65 + i) for i in range(len(key))]:
        parser.error("expected consecutive letters beginning with A")
    width, height, gutter, label = 680, 390, 12, 32
    cols = min(2 if len(key) == 4 else 3, len(key))
    rows = (len(key) + cols - 1) // cols
    out = Image.new("RGB", (cols * (width + gutter) + gutter, rows * (height + label + gutter) + gutter), "#171c20")
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("DejaVuSans-Bold.ttf", 22)
    for i, (letter, entry) in enumerate(key.items()):
        source = Path(entry["file"])
        if source.is_absolute() or ".." in source.parts:
            parser.error("source paths must be relative to the desk")
        with Image.open(source) as im:
            view = im.convert("RGB")
        if "crop" in entry:
            view = view.crop(tuple(entry["crop"]))
        view = ImageOps.contain(view, (width, height), Image.Resampling.LANCZOS)
        x = gutter + (i % cols) * (width + gutter)
        y = gutter + (i // cols) * (height + label + gutter)
        out.paste(view, (x + (width - view.width)//2, y + label + (height - view.height)//2))
        draw.text((x + 4, y), letter, font=font, fill="white")
    out.save(args.board, quality=94, subsampling=0)


if __name__ == "__main__":
    main()
