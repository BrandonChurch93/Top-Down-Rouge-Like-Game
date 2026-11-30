#!/usr/bin/env python3
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path

root = Path(__file__).resolve().parents[2]
spec = spec_from_file_location("glade_check", root / "game/research/round6/tools/glade_check.py")
gc = module_from_spec(spec)
spec.loader.exec_module(gc)
floor = gc.clean(root / "game", 4, "LA7").convert("RGB")
out = root / "r6/tmp"
for name, point in (("amber", gc.AMBER), ("moss", gc.MOSS), ("rosette", (418, 235))):
    gc.local_floor(floor, point).save(out / f"LA7_{name}.png")
