#!/usr/bin/env python3
"""
Verification script for Dusk Knight feel, camera, device geometry,
pinned Walled Courtyard layout, and integer-millisecond 60 Hz tick rules.

Reads:
- game-plan/BALANCE-feel.md Section 8 settings table (verifies setting presence and values).
- Five passed reference art images on disk via Pillow (verifies exact file
  dimensions and declared play-art crop boxes).

Hand-typed inputs in this script:
- Manually read horse rump-to-muzzle pixel spans on the five reference images (STATED).
- Reference device screen dimensions, DPR, PPI, and HUD height shares.
- Authored enemy attack speeds, lane widths, tells, and max travel lengths.
- Authored timing samples (0.05 s steps, Feel/Build non-multiples, LR64 lord rests).

Does NOT test:
- Rendered combat scenes or physical optical legibility at 30 cm (UNKNOWN until rendered).
- Runtime camera smoothing feel, crowd avoidance, swept projectile anti-tunnelling,
  or multi-FPS soak behaviour (build-time tests required).

Exits with status 1 if any checked assertion fails.

Run: python3 game-plan/model/check_feel.py > game-plan/model/check_feel_output.txt
"""

import math
import io
import os
import re
import subprocess
import sys
from PIL import Image

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
FEEL_MD_PATH = os.path.normpath(os.path.join(SCRIPT_DIR, "..", "BALANCE-feel.md"))
REPO_DIR = os.path.normpath(os.path.join(SCRIPT_DIR, "..", ".."))


def open_art(rel):
    """Open a picture by its path in the repo: from disk, or from git when the clone leaves it out."""
    path = os.path.join(REPO_DIR, rel)
    if os.path.isfile(path):
        return Image.open(path)
    try:
        data = subprocess.check_output(["git", "-C", REPO_DIR, "show", "HEAD:" + rel], stderr=subprocess.DEVNULL)
    except (subprocess.CalledProcessError, OSError):
        return None
    return Image.open(io.BytesIO(data))

# Fixed spine & cross-file inputs (hand-typed from SPINE / ENEMIES / BALANCE-build)
KNIGHT_SPEED_L_S = 4.0
KNIGHT_MAX_SPEED_L_S = 4.8
CLEARANCE_PAD_L = 0.15
CLEARANCE_PAD_FLOOR_L = 0.125  # LR333 point 4: ClearancePad may not be set below 0.125 L (12 px)
BOSS_REACH_MARGIN_S = 0.30
BOSS_SAFE_GAP_L = 2.10  # LR458, LR471 (10) point 9
ARENA_BAND_WIDTH_L = 0.40

# Manually read proportions from UI2-1 crop (0, 113, 1672, 1054): horse body = 190 px = 1.00 L (STATED)
KNIGHT_SPRITE_WIDTH_L = 325.0 / 190.0   # 1.71 L (cape tip to lance tip)
KNIGHT_SPRITE_HEIGHT_L = 180.0 / 190.0  # 0.95 L (plume top to lowest hoof)

# Reference art files on disk:
# (label, path, expected_disk_w, expected_disk_h, crop_box_ltrb, stated_body_px, stated_full_w, stated_full_h)
ART_FILES = [
    (
        "UI2-1 Computer 16:9",
        "references/drafts/round-3/Rouge lite Game - Round 3 UI2-1 - 1672x1054.jpg",
        1672, 1054, (0, 113, 1672, 1054), 190, 325, 180,
    ),
    (
        "UI18-1 iPad 4:3",
        "references/drafts/round-4/Rouge lite Game - Round 4 UI18-1 - 1448x1178.jpg",
        1448, 1178, (0, 92, 1448, 1178), 188, 326, 184,
    ),
    (
        "UI18-2 Upright phone",
        "references/drafts/round-4/Rouge lite Game - Round 4 UI18-2 - 941x1764.jpg",
        941, 1764, (0, 92, 941, 1764), 195, 330, 194,
    ),
    (
        "KN1 Game Size 16:9",
        "references/drafts/round-3/Rouge lite Game - Round 3 KN1 Game Size - 1280x720.jpg",
        1280, 720, (0, 0, 1280, 720), 105, 185, 125,
    ),
    (
        "Motion Test 04 ACE2",
        "research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png",
        1280, 720, (0, 0, 1280, 720), 125, 216, 128,
    ),
]

# Geometric pixel/pt size estimates (not optical legibility tests)
GEOMETRIC_ITEMS = [
    ("Fodder regular drawn height",        0.55, 0.0),
    ("Regular enemy wind-up pose span",    0.55, 0.0),
    ("Light regular drawn height (1x)",    0.70, 0.0),
    ("Knight hurt circle diameter",        0.64, 0.0),
    ("Danger mark dark outer border",      0.06, 2.0),   # floor from danger_border_min_pt
    ("Enemy status icon (overhead)",       0.40, 14.0),  # floor from status_icon_min_pt
    ("HUD status / buff chip",             0.00, 16.0),  # fixed hud_status_chip_pt
]

# Device shapes: (name, phys_w, phys_h, dpr, ppi, top_hud_share, is_portrait_phone)
DEVICES = [
    ("Computer 16:9 (1920x1080)",          1920, 1080, 1.0,  92.0, 0.12, False),
    ("iPad 4:3 (2048x1536 @2x)",           2048, 1536, 2.0, 264.0, 0.11, False),
    ("Upright phone 9:19.5 (1179x2556)",   1179, 2556, 3.0, 460.0, 0.16, True),
    ("Sideways phone 19.5:9 (2556x1179)",  2556, 1179, 3.0, 460.0, 0.14, False),
]

EXTRA_DEVICES = [
    ("Android upright 9:19.5 (1080x2340)", 1080, 2340, 3.0, 422.0, 0.16, True),
    ("Computer 16:9 720p (1280x720)",      1280,  720, 1.0,  92.0, 0.12, False),
    ("Ultrawide 21:9 (2560x1080)",         2560, 1080, 1.0,  96.0, 0.12, False),
]

RINGS = [
    ("Standard boss ring (6 L)",  6.0),
    ("Lord arena ring (8 L)",     8.0),
    ("Runner boss ring (9 L)",    9.0),
]

# Authored attack parameters (hand-typed from ENEMIES-behaviours / ENEMIES-bosses / ENEMIES-lords / BALANCE)
# (name, attack_class, speed_L_s, lane_width_L, tell_s, max_travel_L, can_start_offscreen)
ATTACKS = [
    ("Slow enemy approach",         "Gait Slow",      1.80, 0.48, 0.00,  0.0, True),
    ("Walk enemy approach",         "Gait Walk",      2.40, 0.48, 0.00,  0.0, True),
    ("Run enemy approach",          "Gait Run",       3.20, 0.48, 0.00,  0.0, True),
    ("Sprint burst approach",       "Gait Sprint",    4.40, 0.48, 0.00,  0.0, True),
    ("Regular Ram (on-screen)",     "Charge lane",    5.82, 0.72, 0.90,  3.2, False),
    ("Giant Ram (on-screen)",       "Charge lane",    6.86, 1.90, 1.00,  4.8, False),
    ("Crow Sweep (off-screen)",     "Stampede lane",  6.96, 1.40, 1.50, 26.5, True),
    ("Event Stampede (off-screen)", "Stampede lane",  4.40, 2.00, 1.50, 26.5, True),
    ("Skirmisher Single Bolt",      "Bolt line",      7.69, 0.22, 0.75,  5.0, False),
    ("Breaker Charge (boss)",       "Charge lane",    8.00, 1.60, 1.10,  8.0, True),
    ("Skylord Swoop (boss)",        "Stampede lane", 10.00, 1.80, 1.20, 12.0, True),
    ("Lord Vane Last Gate",         "Charge lane",   10.00, 1.50, 1.45,  5.0, True),
    ("Marksman Fan Volley (boss)",  "Bolt line",     40.00, 0.25, 0.90, 12.0, True),
    ("Marksman Bolt Wall (boss)",   "Bolt line",     30.00, 0.25, 1.20, 12.0, True),
]

# Pinned Walled Courtyard pillar coordinates in L from centre (0, 0) (LR91)
COURTYARD_PILLARS = [
    (-7.5,  7.5), ( 7.5,  7.5), ( 7.5, -7.5), (-7.5, -7.5),
    (-12.5, 12.5), (12.5, 12.5), (12.5, -12.5), (-12.5, -12.5),
]

# Timing table (whole thousandths of a second = ms) per LR86
# (label, ms)
TIMING_SAMPLES_MS = [
    ("0.05 s tell step (3 ticks)",             50),
    ("rider_stop_s (0.06 s)",                  60),
    ("rider_accel_s / chain jump (0.08 s)",    80),
    ("facing_flip_s / RouteProbeStep (0.10 s)", 100),
    ("rider_hit_recoil_s (0.12 s)",           120),
    ("camera_shake_decay_s (0.22 s)",         220),
    ("card_input_delay_s (0.35 s)",           350),
    ("Freeze elite/big (0.375 s)",            375),
    ("arrival_grace_s (0.40 s)",              400),
    ("safety_after_hit_s (0.50 s)",           500),
    ("LR64 Lord Land 8 rest (0.586 s)",       586),
    ("LR64 Lord Land 7 rest (0.621 s)",       621),
    ("LR64 Lord Land 6 rest (0.657 s)",       657),
    ("LR64 Lord Land 5 rest (0.693 s)",       693),
    ("LR64 Lord Land 4 rest (0.729 s)",       729),
    ("LR64 Lord Land 3 rest (0.764 s)",       764),
    ("Single Bolt tell (0.75 s)",             750),
    ("Ram / Marksman Fan tell (0.90 s)",      900),
    ("Breaker Charge tell (1.10 s)",         1100),
    ("Skylord Swoop tell (1.20 s)",          1200),
    ("Lord Vane Last Gate tell (1.45 s)",    1450),
    ("Crow Sweep / Stampede tell (1.50 s)",  1500),
]


def parse_feel_settings(md_path):
    """Parse Section 8 settings table from game-plan/BALANCE-feel.md."""
    settings = {}
    in_sec8 = False
    with open(md_path, "r", encoding="utf-8") as f:
        for line in f:
            s = line.strip()
            if s.startswith("## 8."):
                in_sec8 = True
                continue
            if in_sec8 and s.startswith("## "):
                break
            if in_sec8 and s.startswith("| `"):
                parts = [p.strip() for p in s.strip("|").split("|")]
                if len(parts) >= 2:
                    m = re.match(r"^`([^`]+)`$", parts[0])
                    if m:
                        settings[m.group(1)] = parts[1]
    return settings


def ticks_from_ms(t_ms, hz=60):
    """Exact integer ceiling in whole thousandths of a second: ceil(T_ms * hz / 1000)."""
    return (t_ms * hz + 999) // 1000


def compute_view(pw, ph, dpr, top_hud_share, area_L2, min_ar, max_ar):
    raw_ar = pw / ph
    clamped_ar = max(min_ar, min(max_ar, raw_ar))
    if raw_ar > max_ar:
        h_L = math.sqrt(area_L2 / max_ar)
        w_L = h_L * raw_ar
    elif raw_ar < min_ar:
        w_L = math.sqrt(area_L2 * min_ar)
        h_L = w_L / raw_ar
    else:
        w_L = math.sqrt(area_L2 * clamped_ar)
        h_L = math.sqrt(area_L2 / clamped_ar)
    clear_h_L = h_L * (1.0 - top_hud_share)
    px_per_L = pw / w_L
    pt_per_L = (pw / dpr) / w_L
    return w_L, h_L, clear_h_L, px_per_L, pt_per_L


def point_to_segment_dist(px, py, x1, y1, x2, y2):
    dx, dy = x2 - x1, y2 - y1
    if dx == 0 and dy == 0:
        return math.hypot(px - x1, py - y1)
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def main():
    failures = []

    def check(cond, msg):
        if not cond:
            failures.append(msg)

    print("=" * 88)
    print("DUSK KNIGHT FEEL CHECK (check_feel.py)")
    print("=" * 88)

    # 0. Parse game-plan/BALANCE-feel.md Section 8 and verify live owner values
    settings = parse_feel_settings(FEEL_MD_PATH)
    required_numeric = [
        "view_area_L2", "view_min_aspect", "view_max_aspect",
        "boss_camera_max_zoom_out", "boss_camera_phone_portrait_max_zoom_out",
        "danger_border_min_pt", "status_icon_min_pt", "hud_status_chip_pt",
        "rider_hurt_radius_L", "rider_body_radius_L", "rider_accel_s",
        "camera_lead_s", "camera_lead_max_L", "touch_stick_deadzone",
        "courtyard_size_L", "courtyard_pillar_count", "bridge_width_L",
        "escape_gate_width_L", "prop_small_radius_L", "prop_min_gap_L",
        "prop_start_clear_L", "arrival_grace_s", "card_input_delay_s",
        "sim_step_hz", "sim_max_frame_dt_s",
    ]
    print(f"\n0. PARSED OWNER FILE: {os.path.relpath(FEEL_MD_PATH, REPO_DIR)} ({len(settings)} Section 8 settings)")
    print("-" * 88)
    vals = {}
    for k in required_numeric:
        if k not in settings:
            check(False, f"Missing setting `{k}` in BALANCE-feel.md Section 8")
        else:
            vals[k] = float(settings[k])
    check("offscreen_arrows" in settings, "Missing `offscreen_arrows` in Section 8")
    check(settings.get("right_stick_facing") == "off", "Expected `right_stick_facing` = off")
    if failures:
        for f in failures:
            print(f"  FAIL: {f}")
        sys.exit(1)

    view_area_L2 = vals["view_area_L2"]
    view_min_ar = vals["view_min_aspect"]
    view_max_ar = vals["view_max_aspect"]
    boss_zoom_cap = vals["boss_camera_max_zoom_out"]
    boss_zoom_cap_port = vals["boss_camera_phone_portrait_max_zoom_out"]
    rider_hurt_r = vals["rider_hurt_radius_L"]
    rider_body_r = vals["rider_body_radius_L"]
    rider_accel_s = vals["rider_accel_s"]
    cam_lead_s = vals["camera_lead_s"]
    cam_lead_max = vals["camera_lead_max_L"]
    stick_dz = vals["touch_stick_deadzone"]
    courtyard_size = vals["courtyard_size_L"]
    courtyard_pillars_n = int(round(vals["courtyard_pillar_count"]))
    bridge_width = vals["bridge_width_L"]
    gate_width = vals["escape_gate_width_L"]
    pillar_r = vals["prop_small_radius_L"]
    prop_min_gap = vals["prop_min_gap_L"]
    prop_start_clear = vals["prop_start_clear_L"]
    sim_hz = int(round(vals["sim_step_hz"]))
    sim_max_dt = vals["sim_max_frame_dt_s"]
    print(f"  Verified {len(required_numeric)} numeric settings parsed directly from BALANCE-feel.md.")

    # 1. Verify exact on-disk art file dimensions via Pillow + crop arithmetic
    print("\n1. REFERENCE ART FILES (Disk size MEASURED by Pillow; horse body px STATED by eye)")
    print("-" * 88)
    print(f"{'Picture':22s} {'Disk px':11s} {'Crop (L,T,R,B)':18s} {'Crop px':10s} {'Body px':8s} {'View W x H (L)':16s} {'Area':6s}")
    for label, path, exp_w, exp_h, crop, body_px, full_w, full_h in ART_FILES:
        im = open_art(path)
        check(im is not None, f"Art file missing on disk and in git: {path}")
        if im is None:
            continue
        with im:
            dw, dh = im.size
        check((dw, dh) == (exp_w, exp_h), f"{label} disk size {(dw, dh)} != expected {(exp_w, exp_h)}")
        l, t, r, b = crop
        check(0 <= l < r <= dw and 0 <= t < b <= dh, f"{label} invalid crop box {crop} for {(dw, dh)}")
        cw, ch = r - l, b - t
        wL, hL = cw / body_px, ch / body_px
        print(f"{label:22s} {dw:4d}x{dh:<4d}   {str(crop):18s} {cw:4d}x{ch:<4d}  {body_px:4d} px  {wL:5.2f} x {hL:5.2f} L  {wL*hL:5.1f}")

    # 2. Screen sizes in L per device shape
    print(f"\n2. VISIBLE PLAY AREA IN L (Equal-area rule: view_area_L2 = {view_area_L2:.1f})")
    print("-" * 88)
    print(f"{'Device shape':35s} {'View W x H (L)':16s} {'Clear H':8s} {'Area':7s} {'px/L':7s} {'pt/L':7s} {'mm/L':6s}")
    all_devs = DEVICES + EXTRA_DEVICES
    for idx, (name, pw, ph, dpr, ppi, hud, is_port) in enumerate(all_devs):
        if idx == len(DEVICES):
            print("  -- Extra aspect/size checks --")
        wL, hL, clearH, pxL, ptL = compute_view(pw, ph, dpr, hud, view_area_L2, view_min_ar, view_max_ar)
        if idx < len(DEVICES):
            check(abs(wL * hL - view_area_L2) < 1e-6, f"Equal-area mismatch on {name}")
        mmL = (pxL / ppi) * 25.4
        print(f"{name:35s} {wL:5.2f} x {hL:5.2f} L  {clearH:5.2f} L  {wL*hL:5.1f}  {pxL:6.1f}  {ptL:6.1f}  {mmL:5.2f}")

    # 3. Ring fit and boss_camera_fit
    print("\n3. ARENA RING FIT & BOSS CAMERA PULL-BACK (required zoom vs applied cap)")
    print("-" * 88)
    print(f"Caps: landscape/iPad max zoom-out = {boss_zoom_cap:.2f}x; upright phone max zoom-out = {boss_zoom_cap_port:.2f}x")
    for name, pw, ph, dpr, ppi, hud, is_port in DEVICES:
        wL, hL, clearH, pxL, ptL = compute_view(pw, ph, dpr, hud, view_area_L2, view_min_ar, view_max_ar)
        cap = boss_zoom_cap_port if is_port else boss_zoom_cap
        print(f"\n  {name} (base {wL:.2f} x {hL:.2f} L, HUD-clear H = {clearH:.2f} L, {pxL:.1f} px/L / {ptL:.1f} pt/L):")
        for rname, rad in RINGS:
            floor_d = 2.0 * rad
            outer_d = floor_d + 2.0 * ARENA_BAND_WIDTH_L
            min_clear = min(wL, clearH)
            need_zoom = outer_d / min_clear if min_clear < outer_d else 1.0
            applied_zoom = min(need_zoom, cap)
            eff_w = wL * applied_zoom
            eff_clear_h = clearH * applied_zoom
            fits_after_outer = min(eff_w, eff_clear_h) >= outer_d - 1e-6
            fits_after_floor = min(eff_w, eff_clear_h) >= floor_d - 1e-6
            if rad == 6.0 and not is_port:
                check(fits_after_outer, f"6 L boss ring fails to fit {name} under {cap:.2f}x cap")
            if rad == 6.0 and is_port:
                check(fits_after_floor, f"6 L boss floor fails to fit {name} at {cap:.2f}x")
            eff_pxL = pxL / applied_zoom
            eff_ptL = ptL / applied_zoom
            knight_w_px = KNIGHT_SPRITE_WIDTH_L * eff_pxL
            knight_h_px = KNIGHT_SPRITE_HEIGHT_L * eff_pxL
            marker_note = "Always-on boss/gate/lane chevrons (if clipped)" if not fits_after_outer else "Full ring in view"
            print(
                f"    {rname:26s}: need={need_zoom:.2f}x, cap={cap:.2f}x -> applied={applied_zoom:.2f}x | "
                f"{eff_w:5.2f}x{eff_clear_h:5.2f} L | outer={str(fits_after_outer):5s} floor={str(fits_after_floor):5s} | "
                f"1L={eff_pxL:5.1f} px ({eff_ptL:4.1f} pt) | knight={knight_w_px:5.1f}x{knight_h_px:4.1f} px | {marker_note}"
            )

    # 4. Centred full-speed warning-time scenario (NOT worst-case)
    print("\n4. CENTRED FULL-SPEED WARNING SCENARIO (rider = 4.0 L/s at HUD-clear centre; NOT worst-case)")
    print("-" * 88)
    print("Uses eff_dist = min(shortest_half_axis, max_travel_L) when max_travel_L > 0.")
    print("Checks tell_s >= dodge_need_from_rest (includes rider_accel_s = 0.08 s startup + 0.30 s margin).")
    print("Off-screen attack-entry chevrons are ALWAYS ON under LR83 (never hidden by offscreen_arrows).")
    pad_ok = CLEARANCE_PAD_L >= CLEARANCE_PAD_FLOOR_L  # LR333 point 4
    check(pad_ok, f"ClearancePad {CLEARANCE_PAD_L:.3f} L < floor {CLEARANCE_PAD_FLOOR_L:.3f} L (LR333 point 4)")
    print(f"ClearancePad floor (LR333 point 4): {CLEARANCE_PAD_L:.3f} L >= {CLEARANCE_PAD_FLOOR_L:.3f} L -> {'PASS' if pad_ok else 'FAIL'}")
    for name, pw, ph, dpr, ppi, hud, is_port in DEVICES:
        wL, hL, clearH, pxL, ptL = compute_view(pw, ph, dpr, hud, view_area_L2, view_min_ar, view_max_ar)
        half_w = wL / 2.0
        half_h = clearH / 2.0
        short_half = min(half_w, half_h)
        short_axis = "side (X)" if half_w < half_h else "top/bot (Y)"
        print(f"\n  {name}: half-W = {half_w:.2f} L, half-clear-H = {half_h:.2f} L (tighter axis: {short_axis} = {short_half:.2f} L)")
        print(f"    {'Attack / speed class':28s} {'Spd':5s} {'Dist':5s} {'Tell':6s} {'Travel':6s} {'Centred':7s} {'Need(+acc)':10s} {'Tell>=Need':10s}")
        for aname, aclass, spd, lw, tell, max_t, offscr in ATTACKS:
            eff_dist = min(short_half, max_t) if max_t > 0.0 else short_half
            edge_travel = eff_dist / spd
            centred_warn = tell + edge_travel
            if tell > 0.0:
                dodge_need = (lw / 2.0 + rider_hurt_r + CLEARANCE_PAD_L) / KNIGHT_SPEED_L_S + BOSS_REACH_MARGIN_S + rider_accel_s
                tell_ok = tell >= dodge_need
                check(tell_ok, f"{name} / {aname}: tell {tell:.2f}s < dodge_need_from_rest {dodge_need:.2f}s")
                need_str = f"{dodge_need:.2f} s"
                ok_str = "PASS" if tell_ok else "FAIL"
            else:
                need_str = "n/a (gait)"
                ok_str = "n/a"
            print(f"    {aname:28s} {spd:5.2f} {eff_dist:4.2f}L {tell:5.2f}s {edge_travel:5.2f}s  {centred_warn:6.2f}s  {need_str:10s} {ok_str:10s}")

    # 5. Geometric pixel/pt estimates (NOT optical readability proofs)
    print("\n5. GEOMETRIC PIXEL / POINT ESTIMATES (optical legibility at 30 cm is UNKNOWN until rendered)")
    print("-" * 88)
    check_cases = [
        ("Computer 16:9 default (1.00x)",        DEVICES[0], 1.00),
        ("iPad 4:3 default (1.00x)",             DEVICES[1], 1.00),
        ("Upright phone default & boss (1.00x)", DEVICES[2], 1.00),
        ("Sideways phone 6 L boss (1.22x)",      DEVICES[3], 1.22),
        ("Sideways phone cap (1.25x)",           DEVICES[3], 1.25),
        ("Android upright default (1.00x)",      EXTRA_DEVICES[0], 1.00),
    ]
    for label, (name, pw, ph, dpr, ppi, hud, is_port), z in check_cases:
        wL, hL, clearH, pxL, ptL = compute_view(pw, ph, dpr, hud, view_area_L2, view_min_ar, view_max_ar)
        eff_pxL = pxL / z
        eff_ptL = ptL / z
        print(f"\n  {label} ({eff_pxL:.1f} px/L, {eff_ptL:.1f} pt/L):")
        for item, size_L, floor_pt in GEOMETRIC_ITEMS:
            pt_val = max(size_L * eff_ptL, floor_pt)
            px_val = pt_val * dpr
            mm_val = (px_val / ppi) * 25.4
            floor_note = " (floored)" if (floor_pt > 0 and size_L * eff_ptL < floor_pt) else ""
            print(f"    {item:36s}: {px_val:5.1f} px | {pt_val:5.1f} pt | {mm_val:4.2f} mm{floor_note}")

    # 6. Touch stick geometry on reference upright phone
    print("\n6. TOUCH STICK GEOMETRY (iPhone 15/16: 393x852 pt, 1179x2556 px @3x, 460 ppi)")
    print("-" * 88)
    ppi = 460.0
    dpr = 3.0
    px_per_mm = ppi / 25.4
    for label, radius_mm in [("Small (0.8x)", 9.6), ("Medium / Default (1.0x)", 12.0), ("Large (1.2x)", 14.4)]:
        rad_px = radius_mm * px_per_mm
        rad_pt = rad_px / dpr
        dz_mm = radius_mm * stick_dz
        dz_pt = rad_pt * stick_dz
        dz_px = rad_px * stick_dz
        print(
            f"  {label:24s}: radius {radius_mm:4.1f} mm ({rad_pt:4.1f} pt, {rad_px:5.1f} px) | "
            f"diameter {2*radius_mm:4.1f} mm ({2*rad_pt:5.1f} pt, {2*rad_px:5.1f} px) | "
            f"dead zone {stick_dz*100:.0f}% = {dz_mm:4.2f} mm ({dz_pt:4.1f} pt, {dz_px:4.1f} px)"
        )

    # 7. Map shape ring-fit, pinned 8-pillar Walled Courtyard geometry (LR91), & camera lead
    print("\n7. MAP SHAPE RING-FIT, WALLED COURTYARD PILLAR LAYOUT (LR91) & CAMERA LEAD")
    print("-" * 88)
    for mname, span_L in [("Bridge width", bridge_width), ("Walled Courtyard side", courtyard_size)]:
        for rname, rad in RINGS:
            outer_d = 2.0 * rad + 2.0 * ARENA_BAND_WIDTH_L
            spare = span_L - outer_d
            ok = spare >= 2.0
            check(ok, f"{mname} ({span_L} L) cannot fit {rname} with 2.0 L margin")
            print(f"  {mname:22s} ({span_L:4.1f} L) vs {rname:26s} (outer {outer_d:4.1f} L): spare = {spare:5.1f} L -> {'PASS' if ok else 'FAIL'}")

    # Pinned Walled Courtyard pillar check (LR91)
    half_c = courtyard_size / 2.0
    check(len(COURTYARD_PILLARS) == courtyard_pillars_n, f"Pillar list count {len(COURTYARD_PILLARS)} != courtyard_pillar_count {courtyard_pillars_n}")
    gates = [
        ("G1 North", (-gate_width / 2.0,  half_c,  gate_width / 2.0,  half_c)),
        ("G2 East",  ( half_c, -gate_width / 2.0,  half_c,  gate_width / 2.0)),
        ("G3 South", (-gate_width / 2.0, -half_c,  gate_width / 2.0, -half_c)),
        ("G4 West",  (-half_c, -gate_width / 2.0, -half_c,  gate_width / 2.0)),
    ]
    min_start_clear = min(math.hypot(x, y) - pillar_r for x, y in COURTYARD_PILLARS)
    min_wall_gap = min(min(half_c - abs(x), half_c - abs(y)) - pillar_r for x, y in COURTYARD_PILLARS)
    min_pair_gap = min(
        math.hypot(x1 - x2, y1 - y2) - 2.0 * pillar_r
        for i, (x1, y1) in enumerate(COURTYARD_PILLARS)
        for j, (x2, y2) in enumerate(COURTYARD_PILLARS) if i < j
    )
    min_gate_gap = min(
        point_to_segment_dist(x, y, gx1, gy1, gx2, gy2) - pillar_r
        for x, y in COURTYARD_PILLARS
        for _, (gx1, gy1, gx2, gy2) in gates
    )
    min_lr29_corridor = min(min_wall_gap, min_pair_gap)
    lr29_need = BOSS_SAFE_GAP_L + 2.0 * (rider_body_r + CLEARANCE_PAD_L)
    check(min_start_clear >= prop_start_clear, f"Courtyard start clear {min_start_clear:.2f} < {prop_start_clear:.2f}")
    check(min_wall_gap >= prop_min_gap, f"Courtyard pillar-wall gap {min_wall_gap:.2f} < {prop_min_gap:.2f}")
    check(min_pair_gap >= prop_min_gap, f"Courtyard pillar-pillar gap {min_pair_gap:.2f} < {prop_min_gap:.2f}")
    check(min_gate_gap >= prop_min_gap, f"Courtyard gate clearance {min_gate_gap:.2f} < {prop_min_gap:.2f}")
    check(min_lr29_corridor >= lr29_need, f"Courtyard LR29 corridor {min_lr29_corridor:.2f} < {lr29_need:.2f}")
    print(f"\n  Pinned Walled Courtyard ({courtyard_size:.1f}x{courtyard_size:.1f} L, {courtyard_pillars_n} Small solid pillars r={pillar_r:.2f} L):")
    print(f"    Coordinates: {COURTYARD_PILLARS}")
    print(f"    Min start clearance (0,0) : {min_start_clear:.2f} L >= {prop_start_clear:.2f} L -> PASS")
    print(f"    Min pillar-to-wall gap    : {min_wall_gap:.2f} L >= {prop_min_gap:.2f} L -> PASS")
    print(f"    Min pillar-to-pillar gap  : {min_pair_gap:.2f} L >= {prop_min_gap:.2f} L -> PASS")
    print(f"    Min pillar-to-gate gap    : {min_gate_gap:.2f} L >= {prop_min_gap:.2f} L -> PASS")
    print(f"    Min LR29 corridor width   : {min_lr29_corridor:.2f} L >= {lr29_need:.2f} L (2.10 safe gap + 2x0.51) -> PASS")  # LR471 (10) point 9

    for spd_name, spd in [("Base 4.0 L/s", KNIGHT_SPEED_L_S), ("Max build 4.8 L/s", KNIGHT_MAX_SPEED_L_S)]:
        lead = min(spd * cam_lead_s, cam_lead_max)
        print(f"  Camera lead at {spd_name}: raw {spd*cam_lead_s:.2f} L -> clamped {lead:.2f} L")

    # 8. Integer-millisecond 60 Hz tick quantization (LR86)
    print(f"\n8. FIXED-STEP SIMULATION CLOCK ({sim_hz} Hz; LR86 ticks = ceil(T_ms * {sim_hz} / 1000) in whole ms)")
    print("-" * 88)
    print(f"  {'Timing label':40s} {'T_ms':6s} {'Ticks':6s} {'Actual s':9s} {'Delta ms':9s}")
    for tlabel, t_ms in TIMING_SAMPLES_MS:
        tks = ticks_from_ms(t_ms, sim_hz)
        actual_s = tks / sim_hz
        delta_ms = actual_s * 1000.0 - t_ms
        check(tks * 1000 >= t_ms * sim_hz, f"Tick count shorter than authored for {tlabel}")
        if t_ms == 50:
            check(tks == 3, f"50 ms must be exactly 3 ticks, got {tks}")
        print(f"  {tlabel:40s} {t_ms:4d}ms {tks:5d}  {actual_s:8.4f}s  +{delta_ms:6.2f}ms")
    max_steps = int(round(sim_max_dt * sim_hz))
    print(f"  Slow-frame clamp: {sim_max_dt*1000:.0f} ms ({max_steps} ticks max per render frame)")
    print(f"  Swept collision note: 40 L/s bolt moves {40.0/sim_hz:.3f} L/tick (> rider_hurt_radius {rider_hurt_r:.2f} L); swept segment test REQUIRED in build.")

    # 9. View-choice arithmetic targets for Brandon (225 / 324 / 400 L^2)
    print("\n9. VIEW-CHOICE ARITHMETIC TARGETS FOR FUTURE RENDER (225 / 324 / 400 L^2)")
    print("-" * 88)
    for label, area in [("Option A: Close (225 L^2)", 225.0), ("Option B: Recommended (324 L^2)", 324.0), ("Option C: Wide (400 L^2)", 400.0)]:
        d_phone, d_ipad, d_pc = 150.0 / area, 220.0 / area, 300.0 / area
        c_phone = round(150.0 * area / view_area_L2)
        c_ipad = round(220.0 * area / view_area_L2)
        c_pc = round(300.0 * area / view_area_L2)
        print(f"\n  {label} | density at 150/220/300 = {d_phone:.2f}/{d_ipad:.2f}/{d_pc:.2f} per L^2 (exact rounded same-density caps: {c_phone}/{c_ipad}/{c_pc}):")
        for name, pw, ph, dpr, ppi, hud, is_port in DEVICES:
            wL, hL, cH, pxL, ptL = compute_view(pw, ph, dpr, hud, area, view_min_ar, view_max_ar)
            kw = KNIGHT_SPRITE_WIDTH_L * pxL
            kh = KNIGHT_SPRITE_HEIGHT_L * pxL
            sh = min(wL, cH) / 2.0
            sprint_t = sh / 4.4
            swoop_t = 1.20 + sh / 10.0
            req_zoom6 = max(1.0, 12.8 / min(wL, cH))
            cap = boss_zoom_cap_port if is_port else boss_zoom_cap
            app_zoom6 = min(req_zoom6, cap)
            fodder_px = 0.55 * pxL
            print(
                f"    {name:35s}: {wL:5.2f}x{hL:5.2f} L | {pxL:5.1f} px/L ({ptL:4.1f} pt/L) | "
                f"knight {kw:5.1f}x{kh:4.1f} px | fodder {fodder_px:4.1f} px | "
                f"sprint {sprint_t:4.2f}s | swoop {swoop_t:4.2f}s | 6L req={req_zoom6:.2f}x app={app_zoom6:.2f}x"
            )

    print("\n" + "=" * 88)
    if failures:
        print(f"RESULT: FAILED ({len(failures)} assertion failures)")
        for f in failures:
            print(f"  FAIL: {f}")
        sys.exit(1)
    else:
        print("RESULT: ALL CHECKED ASSERTIONS PASSED (exit 0)")
    print("=" * 88)


if __name__ == "__main__":
    main()
