"""Regenerate just the two opaque card grounds, then run node pipeline/art/ui_kit.mjs.

Pillow 13.0.0. The source cuts, frame insets and mirrored crop coordinates stay unchanged.
"""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

from PIL import Image

here = Path(__file__).resolve().parent
settings = {"quality": 98, "method": 6}
files = {}
for name in ("floor.iron", "floor.parchment"):
    original = (here.parent / "original" / f"{name}.floor.webp").read_bytes()
    image = Image.open(BytesIO(original))
    if image.mode != "RGB":
        raise ValueError(f"{name}: expected an opaque RGB floor")
    buffer = BytesIO()
    image.save(buffer, "WEBP", **settings)
    encoded = buffer.getvalue()
    if Image.open(BytesIO(encoded)).size != image.size or len(encoded) >= len(original):
        raise ValueError(f"{name}: changed dimensions or no saving")
    (here / f"{name}.webp").write_bytes(encoded)
    files[name] = {"from_sha256": sha256(original).hexdigest(), "sha256": sha256(encoded).hexdigest()}

(here / "encoded.json").write_text(json.dumps({**settings, "files": files}, indent=2) + "\n")
