#!/usr/bin/env python3
"""
Verification script for game-plan/GAME-PLAN-settings.md.

Reads from files:
- Eight passed land pictures: LA1 to LA6 from references/drafts/round-3/ and
  LA7 to LA8 from git HEAD references/drafts/round-4/clean/.
- game-plan/GAME-PLAN-settings.md (parses Master settings, Save and About, and
  Bindings tables to verify row counts, groups, palette hexes, and sample
  export code length).

Typed by hand in this script:
- Three danger-mark palette hex dictionaries (default, red_green, blue_yellow).
- Land paths and the 60%-per-axis (36%-of-area) central crop bounds.
- CURRENT_ACCOUNT_SCHEMA_VERSION = 1 and CURRENT_RUN_SCHEMA_VERSION = 1.
- Known land IDs and portable Account save setting keys for reference validation.
- Standard CRC32C check vector ("123456789" -> 0xe3069283) and positive/negative
  export-code fixtures (including the audit pair DK1.eyJ4IjoxfQ.bda3d084 vs
  DK1.eyJ4IjoxfR.bda3d084).

Does NOT test:
- Rendered in-engine compositing of translucent MarkFill, overdraw, or weapon
  layering (UNKNOWN until drawn in engine).
- Live UI text reflow, OS prefers-reduced-motion hookup, atomic import UI flow,
  or runtime input/focus behaviour.
"""

import base64
import io
import json
import math
import subprocess
import sys
from pathlib import Path
from PIL import Image
import numpy as np

REPO = str(Path(__file__).resolve().parents[2])
SETTINGS_MD = Path(__file__).resolve().parents[1] / "GAME-PLAN-settings.md"

CURRENT_ACCOUNT_SCHEMA_VERSION = 1
CURRENT_RUN_SCHEMA_VERSION = 1

BASE64URL_CHARS = set(
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
)
LOWER_HEX_CHARS = set("0123456789abcdef")

KNOWN_LAND_IDS = {"LA1", "LA2", "LA3", "LA4", "LA5", "LA6", "LA7", "LA8"}

KNOWN_ACCOUNT_SETTINGS = {
    "audio_master_pct",
    "audio_music_pct",
    "audio_sfx_pct",
    "show_mount_health_bar",
    "blood_effects",
    "vfx_brightness_pct",
    "screen_shake_pct",
    "flashing",
    "damage_numbers",
    "offscreen_arrows",
    "text_size_pct",
    "danger_mark_palette",
    "highlight_enemy_attacks",
    "right_stick_facing",
    "gamepad_vibration",
    "key_bindings",
    "quick_chests",
    "card_input_delay_s",
    "language",
}

ALLOWED_TOP_KEYS = {
    "account_schema_version",
    "gold",
    "clears",
    "settings",
}

LANDS = [
    ("LA1", "Borderland Keep", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA1 - 1672x941.jpg"),
    ("LA2", "Blackwood Weald", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA2 - 1672x941.jpg"),
    ("LA3", "Blighted Mire", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA3 - 1672x941.jpg"),
    ("LA4", "Scorched Wastes", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA4 - 1672x941.jpg"),
    ("LA5", "Frostpeak Pass", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA5 - 1672x941.jpg"),
    ("LA6", "Ashen Citadel", f"{REPO}/references/drafts/round-3/Rouge lite Game - Round 3 LA6 - 1672x941.jpg"),
    ("LA7", "Gloaming Glade", "git:HEAD:references/drafts/round-4/clean/Rouge lite Game - Round 4 LA7 - Clean - 1672x941.png"),
    ("LA8", "Dawnreach Terrace", "git:HEAD:references/drafts/round-4/clean/Rouge lite Game - Round 4 LA8 - Clean - 1672x941.png"),
]

PALETTES = {
    "default": {
        "label": "Default (Magenta Crimson)",
        "outer_rim": "#240812",
        "core": "#CD2449",
        "fill": "#E63962",
        "motion": "#FF9EB5",
    },
    "red_green": {
        "label": "Red-Green Colour Blind (Cobalt and Ice)",
        "outer_rim": "#0A1633",
        "core": "#1A75FF",
        "fill": "#2E86FF",
        "motion": "#A6E9FF",
    },
    "blue_yellow": {
        "label": "Blue-Yellow Colour Blind (Vermilion and Cream)",
        "outer_rim": "#260904",
        "core": "#E03A14",
        "fill": "#F05024",
        "motion": "#FFD6C2",
    },
}


def load_image(src: str) -> Image.Image:
    """Read a picture from disk, or from git when the clone leaves it out."""
    rel = src[len("git:HEAD:"):] if src.startswith("git:HEAD:") else str(Path(src).relative_to(REPO))
    on_disk = Path(REPO) / rel
    if on_disk.is_file():
        return Image.open(on_disk).convert("RGB")
    data = subprocess.check_output(["git", "-C", REPO, "show", "HEAD:" + rel])
    return Image.open(io.BytesIO(data)).convert("RGB")


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def rgb_to_hex(rgb) -> str:
    return "#{:02X}{:02X}{:02X}".format(
        int(round(rgb[0])), int(round(rgb[1])), int(round(rgb[2]))
    )


def rel_luminance(rgb) -> float:
    out = []
    for ch in rgb:
        s = float(ch) / 255.0
        out.append(s / 12.92 if s <= 0.03928 else ((s + 0.055) / 1.055) ** 2.4)
    return 0.2126 * out[0] + 0.7152 * out[1] + 0.0722 * out[2]


def rel_luminance_array(arr: np.ndarray) -> np.ndarray:
    s = arr / 255.0
    lin = np.where(s <= 0.03928, s / 12.92, ((s + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin[:, 0] + 0.7152 * lin[:, 1] + 0.0722 * lin[:, 2]


def contrast_ratio(rgb1, rgb2) -> float:
    l1 = rel_luminance(rgb1)
    l2 = rel_luminance(rgb2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def crc32c(data: bytes) -> int:
    """Pure-Python Castagnoli CRC-32C (reversed polynomial 0x82F63B78)."""
    crc = 0xFFFFFFFF
    for b in data:
        crc ^= b
        for _ in range(8):
            if crc & 1:
                crc = (crc >> 1) ^ 0x82F63B78
            else:
                crc >>= 1
    return crc ^ 0xFFFFFFFF


def encode_export_code(obj: dict) -> str:
    raw = json.dumps(
        obj, separators=(",", ":"), sort_keys=True, ensure_ascii=False
    ).encode("utf-8")
    payload = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    check = f"{crc32c(raw):08x}"
    return f"DK1.{payload}.{check}"


def validate_run_schema_version(ver) -> None:
    if type(ver) is not int:
        raise ValueError(f"Non-integer run_schema_version: {ver!r}")
    if ver < 1:
        raise ValueError(f"Invalid lower run_schema_version: {ver}")
    if ver > CURRENT_RUN_SCHEMA_VERSION:
        raise ValueError(
            f"Unsupported newer run_schema_version: {ver} (> {CURRENT_RUN_SCHEMA_VERSION})"
        )


def validate_account_schema(obj: dict) -> None:
    if not isinstance(obj, dict):
        raise ValueError("Decoded JSON must be an object")
    if "account_schema_version" not in obj:
        raise ValueError("Missing account_schema_version")
    ver = obj["account_schema_version"]
    if type(ver) is not int:
        raise ValueError(f"Non-integer account_schema_version: {ver!r}")
    if ver < 1:
        raise ValueError(f"Invalid lower account_schema_version: {ver}")
    if ver > CURRENT_ACCOUNT_SCHEMA_VERSION:
        raise ValueError(
            f"Unsupported newer account_schema_version: {ver} (> {CURRENT_ACCOUNT_SCHEMA_VERSION})"
        )
    unknown_top = set(obj.keys()) - ALLOWED_TOP_KEYS
    if unknown_top:
        raise ValueError(f"Unknown top-level keys: {sorted(unknown_top)}")
    for req in ("gold", "clears", "settings"):
        if req not in obj:
            raise ValueError(f"Missing required key: {req}")
    if type(obj["gold"]) is not int or obj["gold"] < 0:
        raise ValueError("gold must be a non-negative integer")
    clears = obj["clears"]
    if not isinstance(clears, dict):
        raise ValueError("clears must be an object")
    for land_id, levels in clears.items():
        if land_id not in KNOWN_LAND_IDS:
            raise ValueError(f"Unknown land ID: {land_id}")
        if not isinstance(levels, list) or any(
            type(lv) is not int or not (1 <= lv <= 10) for lv in levels
        ):
            raise ValueError(f"Invalid level list for {land_id}")
    settings = obj["settings"]
    if not isinstance(settings, dict):
        raise ValueError("settings must be an object")
    for k in settings.keys():
        if k not in KNOWN_ACCOUNT_SETTINGS:
            raise ValueError(f"Unknown or non-portable setting key: {k}")


def decode_export_code(code: str, *, validate_schema: bool = True) -> dict:
    parts = code.strip().split(".")
    if len(parts) != 3 or parts[0] != "DK1":
        raise ValueError("Invalid prefix or segment count")
    _, payload, check = parts
    if not payload or len(payload) % 4 == 1:
        raise ValueError("Invalid unpadded base64url payload length")
    if any(c not in BASE64URL_CHARS for c in payload):
        raise ValueError("Invalid character in base64url payload")
    if len(check) != 8 or any(c not in LOWER_HEX_CHARS for c in check):
        raise ValueError("Invalid checksum format")
    pad = "=" * ((4 - len(payload) % 4) % 4)
    raw = base64.urlsafe_b64decode(payload + pad)
    reencoded = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    if reencoded != payload:
        raise ValueError(
            "Non-canonical base64url payload (re-encoded payload does not match letter for letter)"
        )
    expected = f"{crc32c(raw):08x}"
    if check != expected:
        raise ValueError(f"Checksum mismatch: got {check}, expected {expected}")
    try:
        obj = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError(f"Invalid UTF-8 JSON: {exc}") from exc
    if validate_schema:
        validate_account_schema(obj)
    return obj


def parse_markdown_table(lines: list[str], heading_prefix: str) -> list[list[str]]:
    start = None
    for idx, line in enumerate(lines):
        if line.strip().startswith(heading_prefix):
            start = idx
            break
    if start is None:
        raise ValueError(f"Heading not found: {heading_prefix}")
    rows = []
    in_table = False
    for line in lines[start + 1 :]:
        s = line.strip()
        if s.startswith("|"):
            in_table = True
            cells = [c.strip() for c in s.strip("|").split("|")]
            rows.append(cells)
        elif in_table:
            break
    if len(rows) < 3:
        raise ValueError(f"Table under {heading_prefix} has too few rows")
    # Drop header and separator rows
    return rows[2:]


def main() -> int:
    print("Dusk Knight settings verification (check_settings.py)")
    print("=" * 72)
    print()

    all_pass = True

    # 1. Sample central 60% of each axis (36% of area) from all 8 passed land pictures
    grounds = []
    print("1. Sampled playable ground colours (central 60% per axis = 36% of area)")
    print(
        f"{'Land':<24} {'Median Hex':<11} {'Med Lum':>8} {'p15 Hex (Lum)':<18} {'p85 Hex (Lum)':<18}"
    )
    for code, name, src in LANDS:
        im = load_image(src)
        w, h = im.size
        crop = im.crop((int(w * 0.2), int(h * 0.2), int(w * 0.8), int(h * 0.8)))
        arr = np.asarray(crop, dtype=np.float32).reshape(-1, 3)
        med = tuple(np.median(arr, axis=0))
        lums = rel_luminance_array(arr)
        order = np.argsort(lums)
        p15_idx = order[int(len(order) * 0.15)]
        p85_idx = order[int(len(order) * 0.85)]
        p15_rgb = tuple(arr[p15_idx])
        p85_rgb = tuple(arr[p85_idx])
        p15_lum = float(lums[p15_idx])
        p85_lum = float(lums[p85_idx])
        grounds.append((code, name, med, rel_luminance(med)))
        print(
            f"{code + ' ' + name:<24} {rgb_to_hex(med):<11} {rel_luminance(med):>8.3f} "
            f"{rgb_to_hex(p15_rgb)} ({p15_lum:.3f})  {rgb_to_hex(p85_rgb)} ({p85_lum:.3f})"
        )

    print()
    print("2. Danger-mark palette contrast ratios (WCAG 2.1 relative luminance)")
    for key, pal in PALETTES.items():
        rim = hex_to_rgb(pal["outer_rim"])
        core = hex_to_rgb(pal["core"])
        mot = hex_to_rgb(pal["motion"])
        c_core_rim = contrast_ratio(core, rim)
        c_mot_rim = contrast_ratio(mot, rim)
        theo_floor = math.sqrt(c_mot_rim)
        print(f"\nPalette: {pal['label']} ({key})")
        print(
            f"  Outer rim {pal['outer_rim']} | Core {pal['core']} | "
            f"Fill {pal['fill']} (25-35%) | Motion {pal['motion']}"
        )
        print(
            f"  Internal contrast: Core vs Outer rim = {c_core_rim:.2f}:1 | "
            f"Motion vs Outer rim = {c_mot_rim:.2f}:1 | "
            f"Theoretical opaque floor over any floor luminance = {theo_floor:.3f}:1"
        )
        print(
            f"  {'Land':<24} {'Rim/Ground':>11} {'Core/Ground':>12} {'Motion/Ground':>14} {'Best Edge':>10}"
        )
        worst = 999.0
        for code, name, g_rgb, _ in grounds:
            r_g = contrast_ratio(rim, g_rgb)
            c_g = contrast_ratio(core, g_rgb)
            m_g = contrast_ratio(mot, g_rgb)
            best = max(r_g, m_g)
            worst = min(worst, best)
            print(
                f"  {code + ' ' + name:<24} {r_g:>10.2f}:1 {c_g:>11.2f}:1 {m_g:>13.2f}:1 {best:>9.2f}:1"
            )
        passed = (
            worst >= 3.0
            and c_core_rim >= 3.0
            and c_mot_rim >= 3.0
            and theo_floor >= 3.0
        )
        if not passed:
            all_pass = False
        status = "PASS (>= 3.00:1)" if passed else "FAIL"
        print(
            f"  Worst-case 8-median best-edge: {worst:.2f}:1 | "
            f"Theoretical floor: {theo_floor:.3f}:1 -> {status}"
        )

    print()
    print("3. Export code format (DK1.<payload>.<check>) and schema version tests")
    vec = crc32c(b"123456789")
    if vec != 0xE3069283:
        print(f"  CRC32C standard vector ('123456789'): 0x{vec:08x} -> FAIL")
        all_pass = False
    else:
        print(f"  CRC32C standard vector ('123456789'): 0x{vec:08x} -> PASS")

    sample_save = {
        "account_schema_version": CURRENT_ACCOUNT_SCHEMA_VERSION,
        "gold": 1240,
        "clears": {"LA1": [1, 2, 3]},
        "settings": {
            "audio_master_pct": 100,
            "show_mount_health_bar": True,
            "danger_mark_palette": "default",
        },
    }
    code = encode_export_code(sample_save)
    decoded = decode_export_code(code)
    if decoded != sample_save or len(code) != 229:
        print(f"  Sample round-trip / length (got {len(code)}): FAIL")
        all_pass = False
    else:
        print(f"  Sample code length: {len(code)} chars | Round-trip decode: PASS")
        print(f"  Sample code: {code}")

    def expect_reject(label: str, fn) -> None:
        nonlocal all_pass
        try:
            fn()
            print(f"  {label}: FAIL (unexpectedly accepted)")
            all_pass = False
        except ValueError as exc:
            print(f"  {label}: PASS (rejected: {exc})")

    # Audit non-canonical trailing-bit pair
    pair_canonical = "DK1.eyJ4IjoxfQ.bda3d084"
    pair_noncanonical = "DK1.eyJ4IjoxfR.bda3d084"
    try:
        transport_ok = decode_export_code(pair_canonical, validate_schema=False)
        assert transport_ok == {"x": 1}
        print(
            f"  Canonical transport check ({pair_canonical}): PASS (transport ok, schema checked next)"
        )
    except Exception as exc:
        print(f"  Canonical transport check ({pair_canonical}): FAIL ({exc})")
        all_pass = False

    expect_reject(
        f"Audit non-canonical trailing bits ({pair_noncanonical})",
        lambda: decode_export_code(pair_noncanonical, validate_schema=False),
    )
    expect_reject(
        f"Audit minimal JSON missing schema ({pair_canonical})",
        lambda: decode_export_code(pair_canonical, validate_schema=True),
    )

    # Edited payload character (mid-payload)
    mid_tampered = code[:10] + ("A" if code[10] != "A" else "B") + code[11:]
    expect_reject(
        "Edited payload character",
        lambda: decode_export_code(mid_tampered),
    )

    # Edited checksum value
    bad_check_char = "0" if code[-1] != "0" else "1"
    check_tampered = code[:-1] + bad_check_char
    expect_reject(
        "Edited check value",
        lambda: decode_export_code(check_tampered),
    )

    # Uppercase checksum rejected
    prefix_part, payload_part, check_part = code.split(".")
    upper_check = f"{prefix_part}.{payload_part}.{check_part.upper()}"
    if upper_check == code:
        # Force at least one letter if all digits
        upper_check = f"{prefix_part}.{payload_part}.ABCDEF01"
    expect_reject(
        "Uppercase check value",
        lambda: decode_export_code(upper_check),
    )

    # Padded base64url rejected
    padded_code = f"{prefix_part}.{payload_part}=.{check_part}"
    expect_reject(
        "Padded base64url payload",
        lambda: decode_export_code(padded_code),
    )

    # Wrong account_schema_version (lower and higher)
    for bad_ver, desc in [(0, "lower (0)"), (2, "higher (2)"), ("1", "string ('1')")]:
        bad_obj = dict(sample_save, account_schema_version=bad_ver)
        bad_code = encode_export_code(bad_obj)
        expect_reject(
            f"Wrong account_schema_version {desc}",
            lambda c=bad_code: decode_export_code(c),
        )

    # run_schema_version checks
    try:
        validate_run_schema_version(CURRENT_RUN_SCHEMA_VERSION)
        print(f"  Valid run_schema_version ({CURRENT_RUN_SCHEMA_VERSION}): PASS")
    except ValueError as exc:
        print(f"  Valid run_schema_version ({CURRENT_RUN_SCHEMA_VERSION}): FAIL ({exc})")
        all_pass = False
    expect_reject(
        "Wrong run_schema_version lower (0)",
        lambda: validate_run_schema_version(0),
    )
    expect_reject(
        "Wrong run_schema_version higher (2)",
        lambda: validate_run_schema_version(2),
    )

    # Unknown land ID and unknown setting key
    bad_land = dict(sample_save, clears={"LA99": [1]})
    expect_reject(
        "Unknown land ID (LA99)",
        lambda: decode_export_code(encode_export_code(bad_land)),
    )
    bad_setting = dict(
        sample_save,
        settings={"effect_brightness_pct": 80},
    )
    expect_reject(
        "Unknown setting key (effect_brightness_pct)",
        lambda: decode_export_code(encode_export_code(bad_setting)),
    )

    print()
    print("4. Markdown document count and consistency checks (game-plan/GAME-PLAN-settings.md)")
    md_text = SETTINGS_MD.read_text(encoding="utf-8")
    md_lines = md_text.splitlines()

    settings_rows = parse_markdown_table(md_lines, "### Master settings table")
    save_rows = parse_markdown_table(md_lines, "### Save and About rows")
    binding_rows = parse_markdown_table(md_lines, "### Bindings for every screen")

    groups = []
    for row in settings_rows:
        if row[0] not in groups:
            groups.append(row[0])
    hidden_rows = [r for r in settings_rows if "hidden in the English-only browser build" in r[6]]
    active_count = len(settings_rows) - len(hidden_rows)

    checks = [
        ("Master settings rows == 32", len(settings_rows) == 32, f"got {len(settings_rows)}"),
        ("Active settings in English browser build == 31", active_count == 31, f"got {active_count}"),
        ("Setting groups == 6", len(groups) == 6, f"got {len(groups)} ({', '.join(groups)})"),
        ("Save and About action rows == 5", len(save_rows) == 5, f"got {len(save_rows)}"),
        ("Binding rows == 20", len(binding_rows) == 20, f"got {len(binding_rows)}"),
        ("Sample code length 229 stated in doc", "229 characters" in md_text, "checked text"),
    ]
    for key, pal in PALETTES.items():
        for field in ("outer_rim", "core", "fill", "motion"):
            hx = pal[field]
            checks.append((f"Palette {key} {field} ({hx}) in doc", hx in md_text, hx))

    for label, ok, detail in checks:
        if not ok:
            all_pass = False
        print(f"  {label}: {'PASS' if ok else 'FAIL'} ({detail})")

    print()
    print("OVERALL:", "ALL CHECKS PASSED" if all_pass else "FAILED")
    return 0 if all_pass else 1


if __name__ == "__main__":
    sys.exit(main())
